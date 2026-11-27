export const DEFAULT_READING_ITEMS = [
  {
    id: "default-war-of-art",
    title: "The War of Art",
    author: "Steven Pressfield",
    itemType: "book",
    unit: "page",
    currentPosition: 74,
    goalPosition: null,
    status: "active"
  }
];

export function readingItemFromRow(row) {
  return {
    id: row.id,
    title: row.title,
    author: row.author || "",
    itemType: row.item_type || "book",
    unit: row.unit || "page",
    currentPosition: Number(row.current_position || 0),
    goalPosition: row.goal_position === null ? null : Number(row.goal_position),
    status: row.status || "active",
    createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now()
  };
}

export function readingSessionFromRow(row) {
  return {
    id: row.id,
    itemId: row.item_id,
    itemTitle: row.item_title,
    status: row.status,
    durationMinutes: Math.max(1, Math.round(Number(row.planned_seconds || 0) / 60)),
    startedAt: new Date(row.started_at).getTime(),
    endsAt: new Date(row.started_at).getTime() + Number(row.planned_seconds || 0) * 1000,
    completedAt: row.completed_at ? new Date(row.completed_at).getTime() : null,
    seconds: Number(row.actual_seconds || 0),
    startPosition: Number(row.start_position || 0),
    endPosition: row.end_position === null ? null : Number(row.end_position),
    unit: row.unit || "page",
    note: row.note || "",
    keepAwake: Boolean(row.keep_screen_awake)
  };
}

export function readingProgress(item) {
  if (!item?.goalPosition || item.goalPosition <= 0) return null;
  return Math.min(100, Math.max(0, Math.round(item.currentPosition / item.goalPosition * 100)));
}

export function readingSessionSummary(session) {
  const end = session.endPosition ?? session.startPosition;
  return {
    seconds: Number(session.seconds || 0),
    progress: Math.max(0, end - Number(session.startPosition || 0)),
    unit: session.unit || "page"
  };
}

export function weeklyReading(sessions, date = new Date()) {
  const current = new Date(date);
  const weekday = current.getDay() || 7;
  const start = new Date(current);
  start.setDate(current.getDate() - weekday + 1);
  start.setHours(0, 0, 0, 0);
  const end = start.getTime() + 7 * 24 * 60 * 60 * 1000;
  const completed = sessions.filter(session => session.status === "completed" && session.completedAt >= start.getTime() && session.completedAt < end);
  return {
    count: completed.length,
    seconds: completed.reduce((total, session) => total + Number(session.seconds || 0), 0),
    progress: completed.reduce((total, session) => total + readingSessionSummary(session).progress, 0),
    sessions: completed
  };
}
