export type ControllerInfo = { controller_index: number; name: string };
export type ControllerAxes = {
  controller_index: number;
  joystick_left: { x: number; y: number };
  joystick_right: { x: number; y: number };
  trigger_left: number;
  trigger_right: number;
};
export type ControllerButtons = { controller_index: number; [key: string]: unknown };
type Notification<T> = { Body(): { toObject(): T } };
type Reply<T> = Notification<T> & { BSuccess(): boolean };
type Registration = { unregister(): void };
type Flow = { controller_index: number; flow_mode: number };
export interface ControllerStateService {
  GetControllerList(request: object): Promise<Reply<{ controllers?: ControllerInfo[] }>>;
  RegisterForNotifyButtonStateChanged(callback: (message: Notification<ControllerButtons>) => number): Registration;
  RegisterForNotifyAxesStateChanged(callback: (message: Notification<ControllerAxes>) => number): Registration;
  StartControllerStateFlow(request: Flow): Promise<Reply<object>>;
  EndControllerStateFlow(request: Flow): Promise<Reply<object>>;
}

export function isControllerStateService(value: unknown): value is ControllerStateService {
  return typeof value === "object" && value !== null &&
    "GetControllerList" in value && typeof value.GetControllerList === "function" &&
    "RegisterForNotifyButtonStateChanged" in value && typeof value.RegisterForNotifyButtonStateChanged === "function" &&
    "RegisterForNotifyAxesStateChanged" in value && typeof value.RegisterForNotifyAxesStateChanged === "function" &&
    "StartControllerStateFlow" in value && typeof value.StartControllerStateFlow === "function" &&
    "EndControllerStateFlow" in value && typeof value.EndControllerStateFlow === "function";
}

export type ControllerSnapshot = {
  buttons: Record<number, boolean>;
  tested: Record<number, boolean>;
  left: { x: number; y: number };
  right: { x: number; y: number };
  lt: number;
  rt: number;
};

export function emptyController(): ControllerSnapshot {
  return { buttons: {}, tested: {}, left: { x: 0, y: 0 }, right: { x: 0, y: 0 }, lt: 0, rt: 0 };
}

const axis = (value: number) => Math.max(-1, Math.min(1, value));

export function updateControllerAxes(current: ControllerSnapshot, message: ControllerAxes): ControllerSnapshot {
  return {
    ...current,
    left: { x: axis(message.joystick_left.x), y: axis(message.joystick_left.y) },
    right: { x: axis(message.joystick_right.x), y: axis(message.joystick_right.y) },
    lt: Math.max(0, axis(message.trigger_left)),
    rt: Math.max(0, axis(message.trigger_right)),
  };
}

const BUTTON_FIELDS: Record<number, string> = {
  0: "button_south", 1: "button_east", 2: "button_west", 3: "button_north",
  4: "dpad_up", 5: "dpad_right", 6: "dpad_down", 7: "dpad_left",
  8: "button_start_options", 9: "button_back_view",
  25: "left_stick_click", 41: "right_stick_click",
  28: "left_trigger", 29: "right_trigger", 30: "left_bumper", 31: "right_bumper",
  44: "l4", 32: "l5", 45: "r4", 33: "r5",
};

export function updateControllerButtons(current: ControllerSnapshot, message: ControllerButtons): ControllerSnapshot {
  const buttons: Record<number, boolean> = {};
  const tested = { ...current.tested };
  for (const [code, field] of Object.entries(BUTTON_FIELDS)) {
    buttons[Number(code)] = message[field] === true;
    if (buttons[Number(code)]) tested[Number(code)] = true;
  }
  return {
    ...current,
    buttons, tested,
  };
}

export function subscribeControllerState(
  service: ControllerStateService,
  index: number,
  onButtons: (message: ControllerButtons) => void,
  onAxes: (message: ControllerAxes) => void,
  onError: (error: unknown) => void,
): () => void {
  const registrations: Registration[] = [];
  const flows: Flow[] = [];
  let active = true;
  const stop = () => {
    if (!active) return;
    active = false;
    registrations.forEach((registration) => registration.unregister());
    flows.forEach((flow) => {
      service.EndControllerStateFlow(flow).then((reply) => {
        if (!reply.BSuccess()) throw new Error("Steam could not stop the controller test flow");
      }).catch((error: unknown) => console.error("DeckHub controller test cleanup failed", error));
    });
  };
  const fail = (error: unknown) => {
    if (!active) return;
    stop();
    onError(error);
  };
  try {
    registrations.push(service.RegisterForNotifyButtonStateChanged((notification) => {
      const message = notification.Body().toObject();
      if (!active || message.controller_index !== index) return 2;
      onButtons(message);
      return 1;
    }));
    registrations.push(service.RegisterForNotifyAxesStateChanged((notification) => {
      const message = notification.Body().toObject();
      if (!active || message.controller_index !== index) return 2;
      onAxes(message);
      return 1;
    }));
    // Steam's raw ControllerState protocol: 0 = buttons, 1 = normalized axes.
    for (const mode of [0, 1]) {
      const flow = { controller_index: index, flow_mode: mode };
      flows.push(flow);
      service.StartControllerStateFlow(flow).then((reply) => {
        if (!reply.BSuccess()) throw new Error("Steam could not start the controller test flow");
      }).catch(fail);
    }
  } catch (error) {
    fail(error);
  }
  return stop;
}
