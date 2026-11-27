export const DEFAULT_WORKOUT_TEMPLATES = [
  {
    id: "program-push",
    name: "Push",
    program: "regular",
    shortName: "Push",
    plannedWeekdays: [1],
    exercises: [
      { id: "push-bench", name: "Bench press", position: 1, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 6, repRange: "6–10" },
      { id: "push-overhead", name: "Overhead press", position: 2, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 6, repRange: "6–10" },
      { id: "push-triceps", name: "Triceps extensions", position: 3, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 10, repRange: "10–15" }
    ]
  },
  {
    id: "program-pull",
    name: "Pull",
    program: "regular",
    shortName: "Pull",
    plannedWeekdays: [2],
    exercises: [
      { id: "pull-pulldown", name: "Pull-ups or lat pulldowns", position: 1, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 6, repRange: "6–10" },
      { id: "pull-rows", name: "Inverted rows", position: 2, optional: false, trackingMode: "bodyweight", unit: "bodyweight", sets: 3, targetReps: 8, repRange: "8–12" },
      { id: "pull-curls", name: "Dumbbell curls", position: 3, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 10, repRange: "10–15" }
    ]
  },
  {
    id: "program-legs",
    name: "Legs",
    program: "regular",
    shortName: "Legs",
    plannedWeekdays: [4],
    exercises: [
      { id: "legs-squats", name: "Squats", position: 1, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 6, repRange: "6–10" },
      { id: "legs-rdl", name: "Romanian deadlifts", position: 2, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 8, repRange: "8–12" },
      { id: "legs-lunges", name: "Walking lunges", position: 3, optional: false, trackingMode: "per_leg", unit: "kg", sets: 2, targetReps: 8, repRange: "8–12 per leg" },
      { id: "legs-calves", name: "Standing calf raises", position: 4, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 12, repRange: "12–20" }
    ]
  },
  {
    id: "program-cardio",
    name: "Cardio",
    program: "regular",
    shortName: "Cardio",
    plannedWeekdays: [5],
    exercises: [
      { id: "cardio-easy", name: "Brisk walk, cycling or easy jog", position: 1, optional: false, trackingMode: "duration", unit: "minutes", sets: 1, targetReps: 20, repRange: "20–30 min · conversational pace" }
    ]
  },
  {
    id: "program-calisthenics",
    name: "Calisthenics",
    program: "both",
    shortName: "Calisthenics",
    plannedWeekdays: [6],
    exercises: [
      { id: "cal-chinups", name: "Chin-ups", position: 1, optional: false, trackingMode: "bodyweight", unit: "bodyweight", sets: 3, targetReps: 5, repRange: "5–10" },
      { id: "cal-dips", name: "Dips or close-grip push-ups", position: 2, optional: false, trackingMode: "bodyweight", unit: "bodyweight", sets: 3, targetReps: 6, repRange: "6–15" },
      { id: "cal-calves", name: "Single-leg calf raises", position: 3, optional: false, trackingMode: "per_leg", unit: "bodyweight", sets: 3, targetReps: 12, repRange: "12–20 per leg" },
      { id: "cal-curls", name: "Dumbbell curls", position: 4, optional: true, trackingMode: "weighted", unit: "kg", sets: 2, targetReps: 10, repRange: "10–15" }
    ]
  },
  {
    id: "program-upper",
    name: "Upper",
    program: "busy",
    shortName: "Upper",
    plannedWeekdays: [1],
    exercises: [
      { id: "upper-bench", name: "Bench press", position: 1, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 6, repRange: "6–10" },
      { id: "upper-pulldown", name: "Pull-ups or lat pulldowns", position: 2, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 6, repRange: "6–10" },
      { id: "upper-rows", name: "Inverted rows", position: 3, optional: false, trackingMode: "bodyweight", unit: "bodyweight", sets: 3, targetReps: 8, repRange: "8–12" },
      { id: "upper-overhead", name: "Overhead press", position: 4, optional: false, trackingMode: "weighted", unit: "kg", sets: 2, targetReps: 6, repRange: "6–10" },
      { id: "upper-curls", name: "Dumbbell curls", position: 5, optional: false, trackingMode: "weighted", unit: "kg", sets: 2, targetReps: 10, repRange: "10–15" },
      { id: "upper-triceps", name: "Triceps extensions", position: 6, optional: false, trackingMode: "weighted", unit: "kg", sets: 2, targetReps: 10, repRange: "10–15" }
    ]
  },
  {
    id: "program-lower",
    name: "Lower",
    program: "busy",
    shortName: "Lower",
    plannedWeekdays: [4],
    exercises: [
      { id: "lower-squats", name: "Squats", position: 1, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 6, repRange: "6–10" },
      { id: "lower-rdl", name: "Romanian deadlifts", position: 2, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 8, repRange: "8–12" },
      { id: "lower-lunges", name: "Walking lunges", position: 3, optional: false, trackingMode: "per_leg", unit: "kg", sets: 2, targetReps: 8, repRange: "8–12 per leg" },
      { id: "lower-calves", name: "Standing calf raises", position: 4, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 12, repRange: "12–20" }
    ]
  }
];

export function templateStorageName(template) {
  return `${template.shortName || template.name}::${template.program || "both"}`;
}

export function exerciseStorageUnit(exercise) {
  return `${exercise.unit || "kg"}::${exercise.repRange || exercise.targetReps}`;
}

export function templateFromRow(row) {
  const [shortName, program = "custom"] = String(row.short_name || row.name).split("::");
  return {
    id: row.id,
    name: row.name,
    shortName,
    program,
    plannedWeekdays: row.planned_weekdays || [],
    exercises: [...(row.workout_exercises || [])]
      .sort((a, b) => a.position - b.position)
      .map(exercise => {
        const [storedUnit, repRange] = String(exercise.unit || "kg").split("::");
        const trackingMode = storedUnit === "minutes" ? "duration" : exercise.tracking_mode;
        return ({
        id: exercise.id,
        name: exercise.name,
        position: exercise.position,
        optional: Boolean(exercise.optional),
        trackingMode,
        unit: storedUnit,
        sets: exercise.target_sets,
        targetReps: exercise.target_reps,
        repRange: repRange || String(exercise.target_reps)
      }); })
  };
}

export function sessionFromRow(row) {
  return {
    id: row.id,
    templateId: row.template_id,
    templateName: row.template_name,
    status: row.status,
    startedAt: new Date(row.started_at).getTime(),
    completedAt: row.completed_at ? new Date(row.completed_at).getTime() : null,
    durationSeconds: row.duration_seconds || 0,
    notes: row.notes || "",
    sets: [...(row.workout_sets || [])]
      .sort((a, b) => new Date(a.logged_at) - new Date(b.logged_at))
      .map(set => ({
        id: set.id,
        sessionId: set.session_id,
        exerciseId: set.exercise_id,
        exerciseName: set.exercise_name,
        setNumber: set.set_number,
        weight: set.weight === null ? null : Number(set.weight),
        reps: set.reps,
        unit: set.unit,
        loggedAt: new Date(set.logged_at).getTime()
      }))
  };
}

export function plannedTemplate(templates, date = new Date(), program = null) {
  const weekday = date.getDay();
  return templates.find(template => (!program || template.program === program || template.program === "both") && template.plannedWeekdays.includes(weekday)) || null;
}

export function previousSetsForExercise(sessions, exerciseName, before = Date.now()) {
  return sessions
    .filter(session => session.status === "completed" && session.completedAt < before && session.sets.some(set => set.exerciseName === exerciseName))
    .sort((a, b) => b.completedAt - a.completedAt)[0]?.sets
    .filter(set => set.exerciseName === exerciseName)
    .sort((a, b) => a.setNumber - b.setNumber) || [];
}

export function suggestedSet(exercise, setNumber, sessions) {
  const previous = previousSetsForExercise(sessions, exercise.name);
  const matching = previous.find(set => set.setNumber === setNumber) || previous.at(-1);
  return {
    weight: ["bodyweight", "duration"].includes(exercise.trackingMode) ? null : (matching?.weight ?? 0),
    reps: matching?.reps ?? exercise.targetReps
  };
}

export function workoutSummary(session, now = Date.now()) {
  const durationSeconds = session.durationSeconds || Math.max(0, Math.floor(((session.completedAt || now) - session.startedAt) / 1000));
  return {
    durationSeconds,
    setCount: session.sets.length,
    exerciseCount: new Set(session.sets.map(set => set.exerciseName)).size,
    totalReps: session.sets.reduce((total, set) => total + Number(set.reps || 0), 0)
  };
}

export function weeklyWorkouts(sessions, date = new Date()) {
  const current = new Date(date);
  const weekday = current.getDay() || 7;
  const start = new Date(current);
  start.setDate(current.getDate() - weekday + 1);
  start.setHours(0, 0, 0, 0);
  const end = start.getTime() + 7 * 24 * 60 * 60 * 1000;
  const completed = sessions.filter(session => session.status === "completed" && session.completedAt >= start.getTime() && session.completedAt < end);
  return {
    count: completed.length,
    sets: completed.reduce((total, session) => total + session.sets.length, 0),
    seconds: completed.reduce((total, session) => total + workoutSummary(session).durationSeconds, 0),
    sessions: completed
  };
}
