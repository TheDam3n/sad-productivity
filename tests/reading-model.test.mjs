import test from "node:test";
import assert from "node:assert/strict";
import { readingProgress, readingSessionSummary, weeklyReading } from "../reading-model.js";

test("calculates progress through a reading item", () => {
  assert.equal(readingProgress({ currentPosition: 75, goalPosition: 300 }), 25);
  assert.equal(readingProgress({ currentPosition: 5, goalPosition: null }), null);
});

test("summarises pages completed in a reading session", () => {
  assert.deepEqual(readingSessionSummary({ seconds: 1500, startPosition: 74, endPosition: 90, unit: "page" }), { seconds: 1500, progress: 16, unit: "page" });
});

test("totals reading sessions for the current week", () => {
  const completedAt = Date.parse("2026-11-18T18:00:00Z");
  const result = weeklyReading([{ status: "completed", completedAt, seconds: 1500, startPosition: 74, endPosition: 90, unit: "page" }], new Date("2026-11-18T20:00:00Z"));
  assert.equal(result.count, 1);
  assert.equal(result.seconds, 1500);
  assert.equal(result.progress, 16);
});
