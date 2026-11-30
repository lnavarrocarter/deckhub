const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const test = require("node:test");
const ts = require("typescript");
const source = fs.readFileSync(require.resolve("../src/controller-input.ts"), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
});
const exportsObject = {};
vm.runInNewContext(outputText, { exports: exportsObject });
const { emptyController, updateControllerButtons, updateControllerAxes, subscribeControllerState } = exportsObject;
const axes = (overrides = {}) => ({
  controller_index: 15, joystick_left: { x: 0, y: 0 }, joystick_right: { x: 0, y: 0 },
  trigger_left: 0, trigger_right: 0, ...overrides,
});
const reply = (data = {}) => ({ BSuccess: () => true, Body: () => ({ toObject: () => data }) });

test("button release clears the pressed state but preserves test history", () => {
  const initial = emptyController();
  const pressed = updateControllerButtons(initial, { controller_index: 15, button_south: true });
  const released = updateControllerButtons(pressed, { controller_index: 15, button_south: false });
  assert.equal(released.buttons[0], false);
  assert.equal(released.tested[0], true);
  assert.equal(initial.buttons[0], undefined);
});

test("raw RPC stick coordinates are already normalized, not 16-bit integers", () => {
  const result = updateControllerAxes(emptyController(), axes({
    joystick_left: { x: -0.75, y: 1.01 }, joystick_right: { x: 0.5, y: -0.5 },
  }));
  assert.equal(result.left.x, -0.75);
  assert.equal(result.left.y, 1);
  assert.equal(result.right.x, 0.5);
  assert.equal(result.right.y, -0.5);
});

test("raw triggers are independent and preserve button state", () => {
  const pressed = updateControllerButtons(emptyController(), { controller_index: 15, button_south: true });
  const both = updateControllerAxes(pressed, axes({ trigger_left: 1, trigger_right: -0.1 }));
  assert.equal(both.lt, 1);
  assert.equal(both.rt, 0);
  assert.equal(both.buttons[0], true);
});

test("separate controller snapshots do not share pressed buttons", () => {
  const first = updateControllerButtons(emptyController(), { controller_index: 15, button_east: true });
  const second = updateControllerButtons(emptyController(), { controller_index: 0, button_west: true });
  assert.equal(first.buttons[2], false);
  assert.equal(second.buttons[1], false);
});

test("closing the tester ends both raw flows exactly once and releases listeners", () => {
  const events = [];
  const stop = subscribeControllerState({
    RegisterForNotifyButtonStateChanged(fn) {
      assert.equal(fn(reply({ controller_index: 0 })), 2);
      return { unregister: () => events.push("digital off") };
    },
    RegisterForNotifyAxesStateChanged(fn) {
      assert.equal(fn(reply(axes())), 1);
      return { unregister: () => events.push("analog off") };
    },
    StartControllerStateFlow(flow) { events.push(["start", flow.flow_mode]); return Promise.resolve(reply()); },
    EndControllerStateFlow(flow) { events.push(["end", flow.flow_mode]); return Promise.resolve(reply()); },
  }, 15, () => assert.fail("another controller must be ignored"), () => {}, assert.fail);
  stop();
  stop();
  assert.deepEqual(events, [["start", 0], ["start", 1], "digital off", "analog off", ["end", 0], ["end", 1]]);
});

test("a failed second subscription releases the first listener", () => {
  let released = false;
  let reported;
  subscribeControllerState({
    RegisterForNotifyButtonStateChanged() { return { unregister() { released = true; } }; },
    RegisterForNotifyAxesStateChanged() { throw new Error("registration failed"); },
    StartControllerStateFlow() { assert.fail("must not start a flow"); },
  }, 15, () => {}, () => {}, (error) => { reported = error; });
  assert.equal(released, true);
  assert.match(reported.message, /registration failed/);
});

test("a rejected raw flow reports the error and stops both requested modes", async () => {
  let released = 0;
  let reported;
  const ended = [];
  subscribeControllerState({
    RegisterForNotifyButtonStateChanged() { return { unregister() { released++; } }; },
    RegisterForNotifyAxesStateChanged() { return { unregister() { released++; } }; },
    StartControllerStateFlow(flow) {
      return Promise.resolve(flow.flow_mode === 1 ? { BSuccess: () => false } : reply());
    },
    EndControllerStateFlow(flow) { ended.push(flow.flow_mode); return Promise.resolve(reply()); },
  }, 15, () => {}, () => {}, (error) => { reported = error; });
  await new Promise(setImmediate);
  assert.equal(released, 2);
  assert.deepEqual(ended, [0, 1]);
  assert.match(reported.message, /could not start/);
});
