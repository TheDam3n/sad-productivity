export function taskFromRow(row) {
  return {
    id: row.id,
    title: row.title,
    project: row.project || "",
    time: row.planned_time ? String(row.planned_time).slice(0, 5) : "",
    priority: row.priority || "Normal",
    plannedDate: row.planned_date || null,
    due: row.due_date || null,
    done: Boolean(row.completed_at),
    completedAt: row.completed_at || null,
    note: row.notes || "",
    topPriority: row.top_priority_position || null,
    createdAt: row.created_at
  };
}

export function taskPayload(task, userId) {
  return {
    user_id: userId,
    title: String(task.title || "").trim(),
    project: String(task.project || "").trim() || null,
    notes: String(task.note || "").trim() || null,
    planned_date: task.plannedDate || null,
    planned_time: task.time || null,
    due_date: task.due || null,
    priority: task.priority || "Normal",
    top_priority_position: task.topPriority || null,
    completed_at: task.done ? (task.completedAt || new Date().toISOString()) : null
  };
}

export function topThree(tasks) {
  return tasks
    .filter(task => !task.done && task.topPriority >= 1 && task.topPriority <= 3)
    .sort((a, b) => a.topPriority - b.topPriority)
    .slice(0, 3);
}
