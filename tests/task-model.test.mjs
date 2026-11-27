import test from "node:test";
import assert from "node:assert/strict";
import { taskFromRow, taskPayload, topThree } from "../task-model.js";

test("maps Supabase task rows into the UI model", () => {
  const task = taskFromRow({ id: "1", title: "Write proposal", planned_time: "09:30:00", priority: "Urgent", top_priority_position: 2, completed_at: null });
  assert.equal(task.time, "09:30");
  assert.equal(task.topPriority, 2);
  assert.equal(task.done, false);
});

test("creates a user-owned database payload", () => {
  const payload = taskPayload({ title: "  Train  ", priority: "Medium", done: false }, "user-1");
  assert.equal(payload.user_id, "user-1");
  assert.equal(payload.title, "Train");
  assert.equal(payload.completed_at, null);
});

test("returns open top priorities in rank order", () => {
  const tasks = [
    { id: "2", topPriority: 2, done: false },
    { id: "1", topPriority: 1, done: false },
    { id: "3", topPriority: 3, done: true }
  ];
  assert.deepEqual(topThree(tasks).map(task => task.id), ["1", "2"]);
});
