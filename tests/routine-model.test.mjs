import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_ROUTINES, habitsForDate, routineDaySummary, weeklyRoutineSummary } from "../routine-model.js";

test("selects habits scheduled for a weekday", () => {
  const monday = habitsForDate(DEFAULT_ROUTINES, new Date("2026-11-16T12:00:00Z"));
  assert.equal(monday.length, 5);
  assert.ok(monday.some(habit => habit.name === "Plan the day"));
});

test("summarises daily and weekly routine completion", () => {
  const date = new Date("2026-11-16T12:00:00Z");
  const habits = habitsForDate(DEFAULT_ROUTINES, date);
  const checkins = habits.slice(0, 2).map((habit, index) => ({ id: String(index), habitId: habit.id, date: "2026-11-16", status: "completed" }));
  assert.equal(routineDaySummary(DEFAULT_ROUTINES, checkins, date).completed, 2);
  assert.equal(weeklyRoutineSummary(DEFAULT_ROUTINES, checkins, date).completed, 2);
});
