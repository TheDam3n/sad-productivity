const DAY = 24 * 60 * 60 * 1000;

function dateAt(daysAgo = 0, hour = 12, minute = 0) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date;
}

function dateKey(daysAgo = 0) {
  return dateAt(daysAgo).toISOString().slice(0, 10);
}

function task(id, title, project, options = {}) {
  const daysAgo = options.daysAgo ?? 0;
  return {
    id: `demo-${id}`,
    title,
    project,
    time: options.time || "",
    priority: options.priority || "Normal",
    plannedDate: options.inbox ? null : dateKey(daysAgo),
    due: options.dueInDays === null ? null : dateKey(-(options.dueInDays ?? 0)),
    done: Boolean(options.done),
    completedAt: options.done ? dateAt(daysAgo, options.completedHour || 16).toISOString() : null,
    note: options.note || "",
    topPriority: options.topPriority || null,
    createdAt: dateAt(daysAgo + 5, 9).toISOString()
  };
}

function focusSession(id, taskId, taskTitle, project, seconds, daysAgo, hour, note) {
  return { id: `demo-focus-${id}`, taskId: `demo-${taskId}`, taskTitle, project, seconds, note, savedAt: dateAt(daysAgo, hour).getTime() };
}

function workoutSet(sessionId, exerciseId, exerciseName, setNumber, weight, reps, unit, loggedAt) {
  return { id: `${sessionId}-${exerciseId}-${setNumber}`, sessionId, exerciseId, exerciseName, setNumber, weight, reps, unit, loggedAt };
}

function workoutSession(id, templateId, templateName, daysAgo, durationSeconds, notes, exercises) {
  const completedAt = dateAt(daysAgo, 18, 20).getTime();
  const startedAt = completedAt - durationSeconds * 1000;
  const sessionId = `demo-workout-${id}`;
  const sets = exercises.flatMap((exercise, exerciseIndex) => exercise.sets.map((entry, setIndex) =>
    workoutSet(sessionId, exercise.id, exercise.name, setIndex + 1, entry[0], entry[1], exercise.unit, startedAt + (exerciseIndex * 15 + setIndex * 4) * 60_000)
  ));
  return { id: sessionId, templateId, templateName, status: "completed", startedAt, completedAt, durationSeconds, notes, sets };
}

function readingSession(id, itemId, itemTitle, daysAgo, minutes, startPosition, endPosition, unit, note) {
  const completedAt = dateAt(daysAgo, 20, 15).getTime();
  const seconds = minutes * 60;
  return {
    id: `demo-reading-${id}`,
    itemId,
    itemTitle,
    status: "completed",
    durationMinutes: minutes,
    startedAt: completedAt - seconds * 1000,
    endsAt: completedAt,
    completedAt,
    seconds,
    startPosition,
    endPosition,
    unit,
    note,
    keepAwake: false
  };
}

function routineCheckins() {
  const habits = ["default-prayer", "default-bible", "default-planning", "default-review", "default-prepare"];
  return Array.from({ length: 10 }, (_, daysAgo) => habits.flatMap((habitId, index) => {
    const date = dateAt(daysAgo);
    const weekday = date.getDay();
    if (habitId === "default-planning" && [0, 6].includes(weekday)) return [];
    if (daysAgo === 0 && index >= 3) return [];
    const status = daysAgo === 2 && habitId === "default-review" ? "skipped" : "completed";
    return [{
      id: `demo-checkin-${daysAgo}-${habitId}`,
      habitId,
      date: dateKey(daysAgo),
      status,
      completedAt: status === "completed" ? dateAt(daysAgo, index < 3 ? 7 : 21, index * 5).getTime() : null,
      rescheduledTo: null
    }];
  })).flat();
}

export const DEMO_DATA_VERSION = 2;

export function createDemoData() {
  const tasks = [
    task("launch", "Ship the landing page", "Launch", { time: "09:00", priority: "High", topPriority: 1, note: "Polish the final copy, check mobile, and publish." }),
    task("proposal", "Finish client proposal", "Client work", { time: "11:30", priority: "High", topPriority: 2, note: "Add pricing, milestones, and the delivery timeline." }),
    task("workout", "Complete Push workout", "Health", { time: "17:30", topPriority: 3, dueInDays: null, note: "Aim to add one rep on bench press." }),
    task("inbox-zero", "Process inbox to zero", "Operations", { time: "14:30", dueInDays: null }),
    task("review-metrics", "Review weekly product metrics", "Launch", { time: "15:30", priority: "High", note: "Capture three decisions for next week." }),
    task("call-supplier", "Call print supplier", "Operations", { time: "10:15", done: true, completedHour: 10, note: "Confirm the revised delivery date." }),
    task("send-invoice", "Send November invoice", "Finance", { time: "08:30", done: true, completedHour: 9 }),
    task("daily-plan", "Write today's execution plan", "Planning", { time: "07:30", done: true, completedHour: 8, dueInDays: null }),
    task("campaign-copy", "Draft launch email sequence", "Marketing", { daysAgo: -1, time: "09:30", priority: "High", dueInDays: 2, note: "Three emails: announce, proof, last call." }),
    task("qa-checkout", "QA the checkout flow", "Launch", { daysAgo: -1, time: "13:00", priority: "High", dueInDays: 1 }),
    task("content-calendar", "Build next week's content calendar", "Marketing", { daysAgo: -2, time: "10:00", dueInDays: 4 }),
    task("budget-review", "Reconcile monthly budget", "Finance", { daysAgo: -2, time: "16:00", dueInDays: 3 }),
    task("wireframes", "Approve dashboard wireframes", "Product", { daysAgo: 1, time: "11:00", done: true, priority: "High", completedHour: 12 }),
    task("customer-notes", "Summarise customer interviews", "Research", { daysAgo: 1, time: "14:00", done: true, completedHour: 16 }),
    task("analytics", "Install conversion analytics", "Launch", { daysAgo: 2, time: "10:00", done: true, completedHour: 13 }),
    task("pricing", "Finalise pricing tiers", "Strategy", { daysAgo: 3, time: "09:00", done: true, priority: "High", completedHour: 11 }),
    task("partner-list", "Shortlist launch partners", "Growth", { inbox: true, dueInDays: 5, note: "Prioritise aligned audiences over follower count." }),
    task("bookkeeper", "Prepare files for bookkeeper", "Finance", { inbox: true, dueInDays: 7 }),
    task("testimonial", "Ask three clients for testimonials", "Marketing", { inbox: true, priority: "High", dueInDays: 3 }),
    task("quarter-plan", "Outline the next 90-day plan", "Strategy", { inbox: true, dueInDays: 10 })
  ];

  const focusSessions = [
    focusSession("01", "daily-plan", "Write today's execution plan", "Planning", 1500, 0, 8, "Locked the top three before opening messages."),
    focusSession("02", "launch", "Ship the landing page", "Launch", 3000, 0, 9, "Completed the mobile polish and final copy pass."),
    focusSession("03", "proposal", "Finish client proposal", "Client work", 2700, 0, 12, "Pricing section and milestones drafted."),
    focusSession("04", "review-metrics", "Review weekly product metrics", "Launch", 1800, 0, 15, "Identified activation as the main constraint."),
    focusSession("05", "wireframes", "Approve dashboard wireframes", "Product", 2400, 1, 11, "Approved the simplified navigation direction."),
    focusSession("06", "customer-notes", "Summarise customer interviews", "Research", 3300, 1, 14, "Grouped notes into four repeating pain points."),
    focusSession("07", "analytics", "Install conversion analytics", "Launch", 2700, 2, 10, "Events verified from signup through checkout."),
    focusSession("08", "pricing", "Finalise pricing tiers", "Strategy", 3600, 3, 9, "Reduced the offer to three clear tiers."),
    focusSession("09", "testimonial", "Ask three clients for testimonials", "Marketing", 1500, 4, 13, "Personalised all three requests."),
    focusSession("10", "campaign-copy", "Draft launch email sequence", "Marketing", 3000, 5, 10, "First complete draft of the announcement email."),
    focusSession("11", "budget-review", "Reconcile monthly budget", "Finance", 2100, 6, 16, "Categorised outstanding software expenses."),
    focusSession("12", "partner-list", "Shortlist launch partners", "Growth", 2400, 8, 11, "Found eight high-fit collaboration targets.")
  ];

  const workoutSessions = [
    workoutSession("push-3", "program-push", "Push", 0, 3120, "Bench moved well. Added a rep to the final set.", [
      { id: "push-bench", name: "Bench press", unit: "kg", sets: [[62.5, 8], [62.5, 8], [62.5, 7]] },
      { id: "push-overhead", name: "Overhead press", unit: "kg", sets: [[37.5, 8], [37.5, 7], [35, 9]] },
      { id: "push-triceps", name: "Triceps extensions", unit: "kg", sets: [[20, 13], [20, 12], [20, 11]] }
    ]),
    workoutSession("legs-2", "program-legs", "Legs", 2, 3480, "Controlled reps and better depth across all squat sets.", [
      { id: "legs-squats", name: "Squats", unit: "kg", sets: [[82.5, 8], [82.5, 8], [82.5, 7]] },
      { id: "legs-rdl", name: "Romanian deadlifts", unit: "kg", sets: [[72.5, 10], [72.5, 9], [72.5, 9]] },
      { id: "legs-lunges", name: "Walking lunges", unit: "kg", sets: [[18, 10], [18, 10]] },
      { id: "legs-calves", name: "Standing calf raises", unit: "kg", sets: [[55, 15], [55, 14], [55, 13]] }
    ]),
    workoutSession("pull-2", "program-pull", "Pull", 4, 2940, "Strong rows; keep curl weight steady next time.", [
      { id: "pull-pulldown", name: "Pull-ups or lat pulldowns", unit: "kg", sets: [[65, 9], [65, 8], [62.5, 9]] },
      { id: "pull-rows", name: "Inverted rows", unit: "bodyweight", sets: [[null, 12], [null, 11], [null, 10]] },
      { id: "pull-curls", name: "Dumbbell curls", unit: "kg", sets: [[12, 12], [12, 11], [12, 10]] }
    ]),
    workoutSession("push-2", "program-push", "Push", 7, 3000, "Solid baseline session.", [
      { id: "push-bench", name: "Bench press", unit: "kg", sets: [[60, 8], [60, 7], [60, 7]] },
      { id: "push-overhead", name: "Overhead press", unit: "kg", sets: [[35, 8], [35, 8], [35, 7]] },
      { id: "push-triceps", name: "Triceps extensions", unit: "kg", sets: [[18, 14], [18, 13], [18, 12]] }
    ]),
    workoutSession("legs-1", "program-legs", "Legs", 9, 3360, "Good energy; increase squat load next session.", [
      { id: "legs-squats", name: "Squats", unit: "kg", sets: [[80, 8], [80, 8], [80, 8]] },
      { id: "legs-rdl", name: "Romanian deadlifts", unit: "kg", sets: [[70, 10], [70, 10], [70, 9]] },
      { id: "legs-lunges", name: "Walking lunges", unit: "kg", sets: [[16, 10], [16, 10]] },
      { id: "legs-calves", name: "Standing calf raises", unit: "kg", sets: [[50, 16], [50, 15], [50, 15]] }
    ]),
    workoutSession("pull-1", "program-pull", "Pull", 12, 2820, "Smooth first session back.", [
      { id: "pull-pulldown", name: "Pull-ups or lat pulldowns", unit: "kg", sets: [[62.5, 9], [62.5, 8], [60, 10]] },
      { id: "pull-rows", name: "Inverted rows", unit: "bodyweight", sets: [[null, 11], [null, 10], [null, 9]] },
      { id: "pull-curls", name: "Dumbbell curls", unit: "kg", sets: [[10, 14], [10, 13], [10, 12]] }
    ])
  ];

  const readingItems = [
    { id: "demo-atomic-habits", title: "Atomic Habits", author: "James Clear", itemType: "book", unit: "page", currentPosition: 168, goalPosition: 320, status: "active", createdAt: dateAt(28).getTime() },
    { id: "demo-deep-work", title: "Deep Work", author: "Cal Newport", itemType: "book", unit: "page", currentPosition: 96, goalPosition: 280, status: "active", createdAt: dateAt(20).getTime() },
    { id: "demo-proverbs", title: "Proverbs", author: "NIV", itemType: "bible", unit: "chapter", currentPosition: 18, goalPosition: 31, status: "active", createdAt: dateAt(35).getTime() },
    { id: "demo-strategy-article", title: "Good Strategy, Bad Strategy notes", author: "Study notes", itemType: "article", unit: "section", currentPosition: 7, goalPosition: 10, status: "active", createdAt: dateAt(12).getTime() }
  ];

  const readingSessions = [
    readingSession("01", "demo-atomic-habits", "Atomic Habits", 0, 28, 156, 168, "page", "Environment design makes the good choice the easy choice."),
    readingSession("02", "demo-proverbs", "Proverbs", 1, 18, 16, 18, "chapter", "Write down the contrast between haste and diligence."),
    readingSession("03", "demo-deep-work", "Deep Work", 2, 32, 82, 96, "page", "Schedule depth before shallow work fills the day."),
    readingSession("04", "demo-atomic-habits", "Atomic Habits", 3, 25, 145, 156, "page", "Track the lead measure, not only the outcome."),
    readingSession("05", "demo-strategy-article", "Good Strategy, Bad Strategy notes", 4, 22, 5, 7, "section", "A good strategy names the obstacle clearly."),
    readingSession("06", "demo-proverbs", "Proverbs", 5, 16, 14, 16, "chapter", "Patience compounds better decisions."),
    readingSession("07", "demo-deep-work", "Deep Work", 7, 30, 68, 82, "page", "Create a shutdown ritual for open loops."),
    readingSession("08", "demo-atomic-habits", "Atomic Habits", 9, 27, 132, 145, "page", "Identity-based habits make consistency easier."),
    readingSession("09", "demo-deep-work", "Deep Work", 12, 24, 58, 68, "page", "Attention residue explains slow context switching.")
  ];

  return { tasks, focusSessions, workoutSessions, readingItems, readingSessions, routineCheckins: routineCheckins() };
}
