import assert from "node:assert/strict";
import test from "node:test";
import { createDemoData, DEMO_DATA_VERSION } from "../demo-data.js";
import { weeklyFocus } from "../core.js";
import { weeklyReading } from "../reading-model.js";
import { weeklyRoutineSummary, DEFAULT_ROUTINES } from "../routine-model.js";
import { weeklyWorkouts } from "../workout-model.js";

test("demo workspace looks established and well organised", () => {
  const data = createDemoData();
  assert.equal(DEMO_DATA_VERSION, 2);
  assert.ok(data.tasks.length >= 18);
  assert.equal(data.tasks.filter(task => task.topPriority).length, 3);
  assert.ok(data.tasks.filter(task => task.done).length >= 6);
  assert.ok(data.tasks.filter(task => !task.plannedDate).length >= 4);
  assert.ok(data.focusSessions.length >= 10);
  assert.ok(new Set(data.focusSessions.map(session => session.project)).size >= 6);
  assert.ok(data.workoutSessions.length >= 6);
  assert.ok(data.workoutSessions.every(session => session.sets.length > 0));
  assert.ok(data.readingItems.length >= 4);
  assert.ok(data.readingSessions.length >= 8);
  assert.ok(data.routineCheckins.length >= 35);
  assert.ok(weeklyFocus(data.focusSessions).count >= 4);
  assert.ok(weeklyWorkouts(data.workoutSessions).count >= 1);
  assert.ok(weeklyReading(data.readingSessions).count >= 1);
  assert.ok(weeklyRoutineSummary(DEFAULT_ROUTINES, data.routineCheckins).completed >= 2);
});
