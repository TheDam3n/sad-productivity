export const DEFAULT_ROUTINES = [
  {
    id: "default-morning",
    name: "Morning",
    time: "06:30",
    position: 1,
    habits: [
      { id: "default-prayer", name: "Prayer", weekdays: [0,1,2,3,4,5,6], linkedType: "simple", position: 1 },
      { id: "default-bible", name: "Bible reading", weekdays: [0,1,2,3,4,5,6], linkedType: "reading", position: 2 },
      { id: "default-planning", name: "Plan the day", weekdays: [1,2,3,4,5], linkedType: "simple", position: 3 }
    ]
  },
  {
    id: "default-evening",
    name: "Evening",
    time: "20:30",
    position: 2,
    habits: [
      { id: "default-review", name: "Evening review", weekdays: [0,1,2,3,4,5,6], linkedType: "simple", position: 1 },
      { id: "default-prepare", name: "Prepare tomorrow", weekdays: [0,1,2,3,4,5,6], linkedType: "simple", position: 2 }
    ]
  }
];

export function routineFromRow(row) {
  return {
    id: row.id,
    name: row.name,
    time: row.time_of_day ? String(row.time_of_day).slice(0, 5) : "",
    position: row.position || 0,
    habits: [...(row.habits || [])].sort((a, b) => a.position - b.position).map(habit => ({
      id: habit.id,
      routineId: habit.routine_id,
      name: habit.name,
      weekdays: habit.weekdays || [],
      linkedType: habit.linked_type || "simple",
      position: habit.position || 0,
      active: habit.active !== false
    }))
  };
}

export function checkinFromRow(row) {
  return {
    id: row.id,
    habitId: row.habit_id,
    date: row.occurrence_date,
    status: row.status,
    completedAt: row.completed_at ? new Date(row.completed_at).getTime() : null,
    rescheduledTo: row.rescheduled_to || null
  };
}

export function habitsForDate(routines, date = new Date()) {
  const weekday = date.getDay();
  return routines.flatMap(routine => routine.habits.filter(habit => habit.active !== false && habit.weekdays.includes(weekday)).map(habit => ({ ...habit, routineId: routine.id, routineName: routine.name, routineTime: routine.time })));
}

export function checkinFor(checkins, habitId, dateKey) {
  return checkins.find(checkin => checkin.habitId === habitId && checkin.date === dateKey) || null;
}

export function routineDaySummary(routines, checkins, date = new Date()) {
  const dateKey = date.toISOString().slice(0, 10);
  const habits = habitsForDate(routines, date);
  const entries = habits.map(habit => ({ ...habit, checkin: checkinFor(checkins, habit.id, dateKey) }));
  return {
    total: entries.length,
    completed: entries.filter(entry => entry.checkin?.status === "completed").length,
    skipped: entries.filter(entry => entry.checkin?.status === "skipped" || entry.checkin?.status === "rescheduled").length,
    pending: entries.filter(entry => !entry.checkin || entry.checkin.status === "pending"),
    entries
  };
}

export function weeklyRoutineSummary(routines, checkins, date = new Date()) {
  const current = new Date(date);
  const weekday = current.getDay() || 7;
  const start = new Date(current);
  start.setDate(current.getDate() - weekday + 1);
  start.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(start); day.setDate(start.getDate() + index);
    return { date: day, ...routineDaySummary(routines, checkins, day) };
  });
  const total = days.reduce((sum, day) => sum + day.total, 0);
  const completed = days.reduce((sum, day) => sum + day.completed, 0);
  return { days, total, completed, rate: total ? Math.round(completed / total * 100) : 0 };
}
