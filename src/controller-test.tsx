import { ButtonItem, DropdownItem, Field, Focusable, PanelSection, PanelSectionRow, findModuleExport } from "@decky/ui";
import type { GamepadEvent } from "@decky/ui";
import { useEffect, useRef, useState } from "react";
import { FaGamepad } from "react-icons/fa";
import {
  ControllerInfo, ControllerStateService, ControllerSnapshot, emptyController, isControllerStateService,
  subscribeControllerState, updateControllerAxes, updateControllerButtons,
} from "./controller-input";
import { t } from "./i18n";

function Stick({ label, position }: { label: string; position: { x: number; y: number } }) {
  return (
    <div style={{ textAlign: "center" }}>
      <div>{label}</div>
      <svg viewBox="0 0 100 100" width="90" height="90" aria-label={`${label}: X ${position.x.toFixed(2)}, Y ${position.y.toFixed(2)}`}>
        <circle cx="50" cy="50" r="43" fill="#182331" stroke="#8192a4" />
        <path d="M7 50H93M50 7V93" stroke="#8192a4" />
        <circle cx={50 + position.x * 40} cy={50 - position.y * 40} r="7" fill="#66c0f4" />
      </svg>
      <div style={{ fontSize: "12px" }}>X {position.x.toFixed(2)} · Y {position.y.toFixed(2)}</div>
    </div>
  );
}

function TestView({ onClose }: { onClose(): void }) {
  const root = useRef<HTMLDivElement>(null);
  const [pads, setPads] = useState<Record<number, ControllerSnapshot>>({});
  const [controllers, setControllers] = useState<ControllerInfo[]>([]);
  const [service, setService] = useState<ControllerStateService | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [listError, setListError] = useState(false);
  const [flowError, setFlowError] = useState(false);
  const error = listError || flowError;
  useEffect(() => {
    const nativeService: unknown = findModuleExport(isControllerStateService);
    if (!isControllerStateService(nativeService)) {
      setListError(true);
      return;
    }
    setService(nativeService);
    let alive = true;
    let loading = false;
    const load = async () => {
      if (loading) return;
      loading = true;
      try {
        const response = await nativeService.GetControllerList({});
        if (!response.BSuccess()) throw new Error("Steam could not list controllers");
        if (!alive) return;
        const list = response.Body().toObject().controllers ?? [];
        setControllers(list);
        setPads((previous) => Object.fromEntries(list.map((controller) => [
          controller.controller_index, previous[controller.controller_index] ?? emptyController(),
        ])));
        setSelected((current) => list.some((controller) => controller.controller_index === current)
          ? current : list[0]?.controller_index ?? null);
        setListError(false);
      } catch (cause) {
        if (alive) {
          console.error("DeckHub could not list controllers", cause);
          setListError(true);
        }
      } finally {
        loading = false;
      }
    };
    load();
    const timer = setInterval(load, 2000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    if (!service || selected == null) return;
    root.current?.focus();
    setFlowError(false);
    let cancelTimer: ReturnType<typeof setTimeout> | undefined;
    let snapshot = emptyController();
    const stop = subscribeControllerState(service, selected, (message) => {
      const wasPressed = snapshot.buttons[1];
      snapshot = updateControllerButtons(snapshot, message);
      if (wasPressed !== snapshot.buttons[1]) {
        if (snapshot.buttons[1]) cancelTimer = setTimeout(onClose, 2000);
        else {
          clearTimeout(cancelTimer);
          cancelTimer = undefined;
        }
      }
      setPads((previous) => ({ ...previous, [selected]: snapshot }));
    }, (message) => {
      snapshot = updateControllerAxes(snapshot, message);
      setPads((previous) => ({ ...previous, [selected]: snapshot }));
    }, (cause) => {
      clearTimeout(cancelTimer);
      console.error("DeckHub controller test could not start", cause);
      setFlowError(true);
    });
    return () => {
      clearTimeout(cancelTimer);
      stop();
    };
  }, [service, selected, onClose]);

  const pad = selected == null ? null : pads[selected];
  const buttons: [number, string][] = [
    [0, "A"], [1, "B"], [2, "X"], [3, "Y"],
    [4, t("padUp")], [5, t("padRight")], [6, t("padDown")], [7, t("padLeft")],
    [30, "L1"], [31, "R1"], [28, "L2"], [29, "R2"],
    [25, "L3"], [41, "R3"], [8, t("menuButton")], [9, t("viewButton")],
    [44, "L4"], [45, "R4"], [32, "L5"], [33, "R5"],
  ];
  const blockNavigation = (event: GamepadEvent) => {
    event.preventDefault();
    event.stopPropagation();
    return true;
  };
  return (
    <Focusable
      ref={root}
      data-deckhub-controller-test
      autoFocus
      tabIndex={0}
      onButtonDown={blockNavigation}
      onButtonUp={blockNavigation}
      onGamepadDirection={blockNavigation}
    >
      <PanelSectionRow>
        <Field description={t(error ? "controllerTestUnavailable" : "controllerTestHint")} bottomSeparator="none" />
      </PanelSectionRow>
      {controllers.length > 0 && (
        <PanelSectionRow>
          <DropdownItem
            label={t("controller")}
            rgOptions={controllers.map((controller) => ({
              data: controller.controller_index,
              label: controller.name || t("controllerNumber", { n: controller.controller_index + 1 }),
            }))}
            selectedOption={selected ?? undefined}
            onChange={(option) => {
              setSelected(option.data);
              root.current?.focus();
            }}
          />
        </PanelSectionRow>
      )}
      <div>
        {pad ? (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px", margin: "8px 0" }}>
              {buttons.map(([code, label]) => (
                <div
                  key={code}
                  data-controller-button={code}
                  data-pressed={!!pad.buttons[code]}
                  style={{
                    textAlign: "center", padding: "8px 0", borderRadius: "5px",
                    background: pad.buttons[code] ? "#66c0f4" : "#182331",
                    color: pad.buttons[code] ? "#101820" : "#fff",
                    border: `2px solid ${pad.tested[code] ? "#66c0f4" : "#4a5868"}`,
                  }}
                >{label}</div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-around", margin: "10px 0" }}>
              <Stick label={t("leftStick")} position={pad.left} />
              <Stick label={t("rightStick")} position={pad.right} />
            </div>
            {([["L2", pad.lt], ["R2", pad.rt]] as const).map(([label, value]) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: "8px", margin: "6px 0" }}>
                <span>{label}</span><progress aria-label={label} max={1} value={value} style={{ flex: 1 }} />
                <span>{Math.round(value * 100)}%</span>
              </div>
            ))}
            <div style={{ fontSize: "12px", margin: "8px 0" }}>{t("controllerTestLegend")}</div>
          </>
        ) : !error && <div style={{ padding: "12px 0" }}>{t("controllerTestWaiting")}</div>}
      </div>
      <PanelSectionRow>
        <ButtonItem layout="below" onClick={onClose}>{t("closeControllerTest")}</ButtonItem>
      </PanelSectionRow>
    </Focusable>
  );
}

export function ControllerTesting() {
  const [testing, setTesting] = useState(false);
  return (
    <PanelSection title={t("controllerTest")}>
      {testing ? <TestView onClose={() => setTesting(false)} /> : (
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => setTesting(true)}>
            <FaGamepad aria-hidden="true" /> {t("openControllerTest")}
          </ButtonItem>
        </PanelSectionRow>
      )}
    </PanelSection>
  );
}
