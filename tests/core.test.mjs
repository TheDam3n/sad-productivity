import test from "node:test";
import assert from "node:assert/strict";
import { elapsedSeconds, formatDuration, pauseSession, resumeSession, secondsRemaining, weeklyFocus } from "../core.js";

test("formats timer values", () => {
  assert.equal(formatDuration(1500), "25:00");
  assert.equal(formatDuration(9), "00:09");
});

test("timer remains accurate based on wall-clock time", () => {
  const session = { status: "running", endsAt: 130_000, durationMinutes: 1 };
  assert.equal(secondsRemaining(session, 100_000), 30);
  const paused = pauseSession(session, 105_000);
  assert.equal(paused.remainingSeconds, 25);
  const resumed = resumeSession(paused, 200_000);
  assert.equal(resumed.endsAt, 225_000);
  assert.equal(elapsedSeconds(resumed, 210_000), 45);
});

test("weekly focus totals include project breakdown", () => {
  const now = new Date("2026-11-18T12:00:00Z");
  const stats = weeklyFocus([
    { savedAt: new Date("2026-11-17T10:00:00Z").getTime(), seconds: 1500, project: "MoneyWise" },
    { savedAt: new Date("2026-11-18T10:00:00Z").getTime(), seconds: 900, project: "MoneyWise" }
  ], now);
  assert.equal(stats.count, 2);
  assert.equal(stats.seconds, 2400);
  assert.equal(stats.byProject.MoneyWise, 2400);
});
