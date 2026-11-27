import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_WORKOUT_TEMPLATES, plannedTemplate, previousSetsForExercise, suggestedSet, weeklyWorkouts, workoutSummary } from "../workout-model.js";

test("selects a workout planned for the weekday", () => {
  assert.equal(plannedTemplate(DEFAULT_WORKOUT_TEMPLATES, new Date("2026-11-17T10:00:00Z"), "regular").name, "Pull");
  assert.equal(plannedTemplate(DEFAULT_WORKOUT_TEMPLATES, new Date("2026-11-16T10:00:00Z"), "busy").name, "Upper");
  assert.equal(plannedTemplate(DEFAULT_WORKOUT_TEMPLATES, new Date("2026-11-21T10:00:00Z"), "busy").name, "Calisthenics");
});

test("prefills a set from the most recent completed session", () => {
  const sessions = [{ status: "completed", completedAt: 100, sets: [{ exerciseName: "Bench press", setNumber: 1, weight: 60, reps: 8 }] }];
  const suggestion = suggestedSet(DEFAULT_WORKOUT_TEMPLATES[0].exercises[0], 1, sessions);
  assert.deepEqual(suggestion, { weight: 60, reps: 8 });
  assert.equal(previousSetsForExercise(sessions, "Bench press", 200).length, 1);
});

test("summarises completed workouts for the current week", () => {
  const session = { status: "completed", startedAt: Date.parse("2026-11-17T10:00:00Z"), completedAt: Date.parse("2026-11-17T10:43:00Z"), durationSeconds: 2580, sets: [{ exerciseName: "Bench press", reps: 8 }, { exerciseName: "Pull-ups", reps: 6 }] };
  assert.deepEqual(workoutSummary(session), { durationSeconds: 2580, setCount: 2, exerciseCount: 2, totalReps: 14 });
  assert.equal(weeklyWorkouts([session], new Date("2026-11-18T12:00:00Z")).sets, 2);
});
