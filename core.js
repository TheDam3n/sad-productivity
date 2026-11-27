export const STORAGE_KEY = "sad-productivity-v1";

export function formatDuration(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(safe / 60)).padStart(2, "0")}:${String(safe % 60).padStart(2, "0")}`;
}

export function secondsRemaining(session, now = Date.now()) {
  if (!session) return 0;
  if (session.status === "paused") return Math.max(0, session.remainingSeconds);
  return Math.max(0, Math.ceil((session.endsAt - now) / 1000));
}

export function pauseSession(session, now = Date.now()) {
  return { ...session, status: "paused", remainingSeconds: secondsRemaining(session, now), pausedAt: now };
}

export function resumeSession(session, now = Date.now()) {
  return { ...session, status: "running", endsAt: now + session.remainingSeconds * 1000, resumedAt: now };
}

export function elapsedSeconds(session, now = Date.now()) {
  return Math.max(0, session.durationMinutes * 60 - secondsRemaining(session, now));
}

export function weekStart(date = new Date()) {
  const value = new Date(date);
  const day = value.getDay() || 7;
  value.setDate(value.getDate() - day + 1);
  value.setHours(0, 0, 0, 0);
  return value;
}

export function weeklyFocus(sessions, date = new Date()) {
  const start = weekStart(date).getTime();
  const end = start + 7 * 24 * 60 * 60 * 1000;
  const current = sessions.filter((session) => session.savedAt >= start && session.savedAt < end);
  return {
    count: current.length,
    seconds: current.reduce((sum, session) => sum + session.seconds, 0),
    byProject: current.reduce((result, session) => {
      const project = session.project || "Standalone";
      result[project] = (result[project] || 0) + session.seconds;
      return result;
    }, {})
  };
}
