import assert from "node:assert/strict";

const endpoint = process.env.CDP_ENDPOINT || "http://127.0.0.1:9333";
const pages = await fetch(`${endpoint}/json`).then(response => response.json());
const page = pages.find(item => item.type === "page");
assert(page, "No browser page found");

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let id = 0;
const pending = new Map();
socket.addEventListener("message", event => {
  const message = JSON.parse(event.data);
  if (!message.id || !pending.has(message.id)) return;
  const { resolve, reject } = pending.get(message.id);
  pending.delete(message.id);
  message.error ? reject(new Error(message.error.message)) : resolve(message.result);
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const commandId = ++id;
  pending.set(commandId, { resolve, reject });
  socket.send(JSON.stringify({ id: commandId, method, params }));
});
const evaluate = async expression => {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
};

await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
await send("Page.navigate", { url: "http://127.0.0.1:4173" });
await new Promise(resolve => setTimeout(resolve, 1000));

const layout = await evaluate(`(() => {
  const head = document.querySelector('.section-head');
  const button = head.querySelector('button');
  return { viewport: innerWidth, head: head.getBoundingClientRect().toJSON(), button: button.getBoundingClientRect().toJSON() };
})()`);
assert(layout.button.right <= layout.viewport, `Add task button overflows: ${JSON.stringify(layout)}`);

await evaluate(`document.querySelector('[data-task="pitch"]').click()`);
await evaluate(`document.querySelector('[data-action="start-focus"][data-task="pitch"]').click()`);
assert.equal(await evaluate(`document.querySelector('.modal-head h2').textContent`), "Set your focus");
await evaluate(`document.querySelector('[data-action="begin-focus"]').click()`);
assert.equal(await evaluate(`document.querySelector('.timer-status').textContent`), "Stay on the move");
await evaluate(`document.querySelector('[data-action="close-modal"]').click()`);
assert.equal(await evaluate(`Boolean(document.querySelector('.active-session-bar'))`), true);
await evaluate(`document.querySelector('.active-session-bar').click()`);
await evaluate(`document.querySelector('[data-action="end-focus"]').click()`);
assert.equal(await evaluate(`document.querySelector('.modal-head h2').textContent`), "Session complete");
await evaluate(`document.querySelector('[name="note"]').value = 'First draft complete'`);
await evaluate(`document.querySelector('[data-form="save-focus"]').requestSubmit()`);
assert.equal(await evaluate(`document.querySelector('.page-heading').textContent`), "History");
assert.equal(await evaluate(`document.body.textContent.includes('First draft complete')`), true);
assert.equal(await evaluate(`JSON.parse(localStorage.getItem('sad-productivity-v1')).tasks.find(t => t.id === 'pitch').done`), false);

console.log("Browser flow passed", layout);
socket.close();
