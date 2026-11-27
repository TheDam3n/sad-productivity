import { STORAGE_KEY, elapsedSeconds, formatDuration, pauseSession, resumeSession, secondsRemaining, weeklyFocus } from "./core.js";
import { taskFromRow, taskPayload, topThree } from "./task-model.js";
import { DEFAULT_WORKOUT_TEMPLATES, exerciseStorageUnit, plannedTemplate, previousSetsForExercise, sessionFromRow, suggestedSet, templateFromRow, templateStorageName, weeklyWorkouts, workoutSummary } from "./workout-model.js";
import { DEFAULT_READING_ITEMS, readingItemFromRow, readingProgress, readingSessionFromRow, readingSessionSummary, weeklyReading } from "./reading-model.js";
import { DEFAULT_ROUTINES, checkinFromRow, routineDaySummary, routineFromRow, weeklyRoutineSummary } from "./routine-model.js";

const supabase = window.sadAuth?.supabase;
const currentUser = window.sadAuth?.user;
const isDemo = Boolean(window.sadAuth?.isDemo);
const ACTIVE_STORAGE_KEY = isDemo ? `${STORAGE_KEY}-demo` : STORAGE_KEY;

const icons = {
  sun: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>',
  calendar: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>',
  plus: '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>',
  history: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/></svg>',
  person: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/></svg>',
  play: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="m8 5 11 7-11 7z"/></svg>',
  pause: '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>',
  stop: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m5 12 4 4L19 6"/></svg>',
  close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  bolt: '<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m13 2-8 12h7l-1 8 8-12h-7z"/></svg>',
  gym: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 7v10M3 9v6m15-8v10m3-8v6M6 12h12"/></svg>',
  book: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H11v18H7.5A3.5 3.5 0 0 0 4 23zM20 5.5A3.5 3.5 0 0 0 16.5 2H13v18h3.5a3.5 3.5 0 0 1 3.5 3z"/></svg>',
  routine: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m4 6 2 2 4-4M4 13l2 2 4-4M4 20l2 2 4-4M13 6h7M13 13h7M13 20h7"/></svg>',
  chevron: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>',
  clock: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  inbox: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4h16l2 11v5H2v-5z"/><path d="M2 15h6l2 2h4l2-2h6"/></svg>'
};

const todayKey = () => new Date().toISOString().slice(0, 10);
const demoTasks = () => [
  { id: "demo-launch", title: "Ship the landing page", project: "Launch", time: "09:00", priority: "High", plannedDate: todayKey(), due: todayKey(), done: false, completedAt: null, note: "Polish the final copy and publish.", topPriority: 1, createdAt: new Date().toISOString() },
  { id: "demo-proposal", title: "Finish client proposal", project: "Client work", time: "11:30", priority: "High", plannedDate: todayKey(), due: todayKey(), done: false, completedAt: null, note: "Add pricing and delivery milestones.", topPriority: 2, createdAt: new Date().toISOString() },
  { id: "demo-workout", title: "Upper-body workout", project: "Health", time: "17:30", priority: "Normal", plannedDate: todayKey(), due: null, done: false, completedAt: null, note: "Track every working set.", topPriority: 3, createdAt: new Date().toISOString() },
  { id: "demo-inbox", title: "Plan next week's priorities", project: "Planning", time: "", priority: "Normal", plannedDate: null, due: null, done: false, completedAt: null, note: "", topPriority: null, createdAt: new Date().toISOString() }
];
const seed = () => ({
  selectedDate: todayKey(),
  tasks: isDemo ? demoTasks() : [], taskStatus: isDemo ? "ready" : "loading", taskError: "",
  focusSessions: [], activeSession: null, currentView: "today",
  routines: structuredClone(DEFAULT_ROUTINES), routineCheckins: [], routineStatus: isDemo ? "local" : "loading", routineError: isDemo ? "Demo changes stay in this browser." : "",
  workoutTemplates: DEFAULT_WORKOUT_TEMPLATES, workoutProgramMode: "regular",
  workoutSessions: [], activeWorkout: null, workoutStatus: isDemo ? "local" : "loading", workoutError: isDemo ? "Demo changes stay in this browser." : "",
  readingItems: DEFAULT_READING_ITEMS, readingSessions: [], activeReading: null, readingStatus: isDemo ? "local" : "loading", readingError: isDemo ? "Demo changes stay in this browser." : ""
});

let state = loadState();
let modal = null;
let timerInterval;
let readingWakeLock = null;

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(ACTIVE_STORAGE_KEY));
    if (isDemo) return { ...seed(), ...saved, taskStatus: "ready", workoutStatus: "local", readingStatus: "local", routineStatus: "local" };
    return { ...seed(), ...saved, tasks: [], taskStatus: "loading", taskError: "" };
  }
  catch { return seed(); }
}
function persist() {
  if (isDemo) {
    localStorage.setItem(ACTIVE_STORAGE_KEY, JSON.stringify(state));
    return;
  }
  const { tasks: _tasks, taskStatus: _taskStatus, taskError: _taskError, ...localState } = state;
  localStorage.setItem(ACTIVE_STORAGE_KEY, JSON.stringify(localState));
}
function esc(value = "") { return String(value).replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[c]); }
function icon(name) { return icons[name] || ""; }
function taskById(id) { return state.tasks.find((task) => task.id === id); }
function prettyDate(date = new Date()) { return new Intl.DateTimeFormat("en-ZA", { weekday: "long", day: "numeric", month: "long" }).format(date); }
function timeLabel(time) { if (!time) return "Anytime"; const [hour, minute] = time.split(":").map(Number); return new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(new Date(2020, 1, 1, hour, minute)); }
function focusMinutes(seconds) { const minutes = Math.round(seconds / 60); return `${minutes} min`; }
function workoutMinutes(seconds) { return `${Math.max(1, Math.round(seconds / 60))} min`; }
function workoutById(id) { return state.workoutTemplates.find(template => template.id === id); }
function activeWorkoutTemplate() { return workoutById(state.activeWorkout?.templateId) || state.workoutTemplates.find(template => template.name === state.activeWorkout?.templateName); }
function currentExercise() { return activeWorkoutTemplate()?.exercises[state.activeWorkout?.exerciseIndex || 0]; }
function plannedWorkout(date = new Date()) { return plannedTemplate(state.workoutTemplates, date, state.workoutProgramMode || "regular"); }
function completedWorkoutToday() { const today = todayKey(); return state.workoutSessions.find(session => session.status === "completed" && new Date(session.completedAt).toISOString().slice(0, 10) === today); }
function readingItemById(id) { return state.readingItems.find(item => item.id === id); }
function currentReadingItem() { return readingItemById(state.activeReading?.itemId) || state.readingItems.find(item => item.title === state.activeReading?.itemTitle) || state.readingItems.find(item => item.status === "active"); }
function routineById(id) { return state.routines.find(routine => routine.id === id); }
function habitById(id) { return state.routines.flatMap(routine => routine.habits).find(habit => habit.id === id); }
function positionLabel(value, unit = "page") { const label = unit === "page" ? "Page" : unit === "chapter" ? "Chapter" : "Section"; return `${label} ${Number(value || 0)}`; }

async function loadTasks() {
  if (!supabase || !currentUser) return;
  state.taskStatus = "loading";
  state.taskError = "";
  render();
  const { data, error } = await supabase.from("tasks").select("*").order("created_at", { ascending: false });
  if (error) {
    state.taskStatus = "error";
    state.taskError = error.code === "PGRST205" || error.code === "42P01"
      ? "Tasks need one database setup step before they can sync."
      : error.message;
  } else {
    state.tasks = data.map(taskFromRow);
    state.taskStatus = "ready";
  }
  render();
}

async function clearPrioritySlot(position, exceptId = null) {
  if (!position) return;
  if (!supabase) {
    state.tasks.forEach(task => { if (task.id !== exceptId && task.topPriority === position) task.topPriority = null; });
    return;
  }
  let query = supabase.from("tasks").update({ top_priority_position: null }).eq("top_priority_position", position);
  if (exceptId) query = query.neq("id", exceptId);
  const { error } = await query;
  if (error) throw error;
  state.tasks.forEach(task => { if (task.id !== exceptId && task.topPriority === position) task.topPriority = null; });
}

async function createTask(task) {
  await clearPrioritySlot(task.topPriority);
  if (!supabase) {
    const created = { ...task, id: `demo-${crypto.randomUUID()}`, title: String(task.title || "").trim(), createdAt: new Date().toISOString() };
    if (!created.title) throw new Error("Give the task a title.");
    state.tasks.unshift(created);
    persist();
    return created;
  }
  const { data, error } = await supabase.from("tasks").insert(taskPayload(task, currentUser.id)).select().single();
  if (error) throw error;
  const created = taskFromRow(data);
  state.tasks.unshift(created);
  return created;
}

async function updateTask(task, changes) {
  const next = { ...task, ...changes };
  if (changes.topPriority && changes.topPriority !== task.topPriority) await clearPrioritySlot(changes.topPriority, task.id);
  if (!supabase) {
    state.tasks = state.tasks.map(item => item.id === task.id ? next : item);
    persist();
    return next;
  }
  const payload = taskPayload(next, currentUser.id);
  delete payload.user_id;
  const { data, error } = await supabase.from("tasks").update(payload).eq("id", task.id).select().single();
  if (error) throw error;
  const updated = taskFromRow(data);
  state.tasks = state.tasks.map(item => item.id === updated.id ? updated : item);
  return updated;
}

async function deleteTask(task) {
  if (!supabase) {
    state.tasks = state.tasks.filter(item => item.id !== task.id);
    persist();
    return;
  }
  const { error } = await supabase.from("tasks").delete().eq("id", task.id);
  if (error) throw error;
  state.tasks = state.tasks.filter(item => item.id !== task.id);
}

async function seedWorkoutTemplates(templates = DEFAULT_WORKOUT_TEMPLATES) {
  const created = [];
  for (const template of templates) {
    const { data: templateRow, error: templateError } = await supabase.from("workout_templates").insert({
      user_id: currentUser.id,
      name: template.name,
      short_name: templateStorageName(template),
      planned_weekdays: template.plannedWeekdays
    }).select().single();
    if (templateError) throw templateError;
    const rows = template.exercises.map(exercise => ({
      template_id: templateRow.id,
      user_id: currentUser.id,
      name: exercise.name,
      position: exercise.position,
      optional: exercise.optional,
      tracking_mode: exercise.trackingMode === "duration" ? "bodyweight" : exercise.trackingMode,
      unit: exerciseStorageUnit(exercise),
      target_sets: exercise.sets,
      target_reps: exercise.targetReps
    }));
    const { data: exercises, error: exerciseError } = await supabase.from("workout_exercises").insert(rows).select();
    if (exerciseError) throw exerciseError;
    created.push(templateFromRow({ ...templateRow, workout_exercises: exercises }));
  }
  return created;
}

function missingDocumentWorkoutTemplates(templates) {
  return DEFAULT_WORKOUT_TEMPLATES.filter(expected => !templates.some(template => template.name === expected.name && template.program === expected.program));
}

async function loadWorkouts() {
  if (!supabase || !currentUser) return;
  state.workoutStatus = "loading";
  const { data: templateRows, error: templateError } = await supabase
    .from("workout_templates")
    .select("*, workout_exercises(*)")
    .order("created_at", { ascending: true });
  if (templateError) {
    state.workoutTemplates = DEFAULT_WORKOUT_TEMPLATES;
    state.workoutStatus = "local";
    state.workoutError = "Workout sync needs the new database migration. Logging still works on this device.";
    persist();
    render();
    return;
  }
  try {
    state.workoutTemplates = templateRows.length ? templateRows.map(templateFromRow) : await seedWorkoutTemplates();
    const missingTemplates = missingDocumentWorkoutTemplates(state.workoutTemplates);
    if (missingTemplates.length) {
      state.workoutTemplates = [...await seedWorkoutTemplates(missingTemplates), ...state.workoutTemplates];
      state.workoutProgramMode = "regular";
    }
  } catch (error) {
    state.workoutTemplates = DEFAULT_WORKOUT_TEMPLATES;
    state.workoutStatus = "local";
    state.workoutError = error.message;
    persist();
    render();
    return;
  }
  const { data: sessionRows, error: sessionError } = await supabase
    .from("workout_sessions")
    .select("*, workout_sets(*)")
    .order("started_at", { ascending: false });
  if (sessionError) {
    state.workoutStatus = "local";
    state.workoutError = sessionError.message;
  } else {
    state.workoutSessions = sessionRows.map(sessionFromRow);
    const active = state.workoutSessions.find(session => session.status === "active");
    if (active) {
      const template = state.workoutTemplates.find(item => item.id === active.templateId || item.name === active.templateName);
      const exerciseIndex = Math.max(0, template?.exercises.findIndex(exercise => active.sets.filter(set => set.exerciseName === exercise.name).length < exercise.sets) ?? 0);
      state.activeWorkout = { ...active, exerciseIndex, extraSets: {} };
    } else if (state.activeWorkout && !String(state.activeWorkout.id).startsWith("local-")) {
      state.activeWorkout = null;
    }
    state.workoutStatus = "ready";
    state.workoutError = "";
  }
  persist();
  render();
}

function workoutTemplateDraft(template) {
  return structuredClone(template || {
    id: `local-${crypto.randomUUID()}`,
    name: "New workout",
    shortName: "Workout",
    program: state.workoutProgramMode || "regular",
    plannedWeekdays: [],
    exercises: []
  });
}

function blankWorkoutExercise(position) {
  return { id: `local-${crypto.randomUUID()}`, name: "", position, optional: false, trackingMode: "weighted", unit: "kg", sets: 3, targetReps: 8, repRange: "8–12" };
}

async function saveWorkoutTemplate(draft) {
  const clean = {
    ...draft,
    name: String(draft.name || "").trim(),
    shortName: String(draft.shortName || draft.name || "Workout").trim(),
    plannedWeekdays: [...new Set(draft.plannedWeekdays.map(Number))],
    exercises: draft.exercises.map((exercise, index) => ({
      ...exercise,
      name: String(exercise.name || "").trim(),
      position: index + 1,
      sets: Math.max(1, Number(exercise.sets) || 1),
      targetReps: Math.max(1, Number(String(exercise.repRange || "").match(/\d+/)?.[0]) || Number(exercise.targetReps) || 1),
      repRange: String(exercise.repRange || exercise.targetReps || "1").trim(),
      unit: exercise.trackingMode === "duration" ? "minutes" : exercise.trackingMode === "bodyweight" ? "bodyweight" : (exercise.unit || "kg")
    })).filter(exercise => exercise.name)
  };
  if (!clean.name || !clean.exercises.length) throw new Error("Add a workout name and at least one exercise.");
  if (state.workoutStatus !== "ready") {
    const index = state.workoutTemplates.findIndex(template => template.id === clean.id);
    if (index >= 0) state.workoutTemplates[index] = clean;
    else state.workoutTemplates.push(clean);
    persist();
    return clean;
  }
  if (String(clean.id).startsWith("local-") || String(clean.id).startsWith("program-") || String(clean.id).startsWith("default-")) {
    const [saved] = await seedWorkoutTemplates([clean]);
    const index = state.workoutTemplates.findIndex(template => template.id === clean.id);
    if (index >= 0) state.workoutTemplates[index] = saved;
    else state.workoutTemplates.push(saved);
    persist();
    return saved;
  }
  const { error: templateError } = await supabase.from("workout_templates").update({
    name: clean.name,
    short_name: templateStorageName(clean),
    planned_weekdays: clean.plannedWeekdays,
    updated_at: new Date().toISOString()
  }).eq("id", clean.id);
  if (templateError) throw templateError;
  const original = state.workoutTemplates.find(template => template.id === clean.id);
  const remoteOriginal = original?.exercises.filter(exercise => !String(exercise.id).startsWith("local-")) || [];
  for (let index = 0; index < remoteOriginal.length; index += 1) {
    const { error } = await supabase.from("workout_exercises").update({ position: 100 + index }).eq("id", remoteOriginal[index].id);
    if (error) throw error;
  }
  const savedExercises = [];
  for (const exercise of clean.exercises) {
    const payload = {
      template_id: clean.id,
      user_id: currentUser.id,
      name: exercise.name,
      position: exercise.position,
      optional: exercise.optional,
      tracking_mode: exercise.trackingMode === "duration" ? "bodyweight" : exercise.trackingMode,
      unit: exerciseStorageUnit(exercise),
      target_sets: exercise.sets,
      target_reps: exercise.targetReps
    };
    if (String(exercise.id).startsWith("local-")) {
      const { data, error } = await supabase.from("workout_exercises").insert(payload).select().single();
      if (error) throw error;
      savedExercises.push(data);
    } else {
      const { data, error } = await supabase.from("workout_exercises").update(payload).eq("id", exercise.id).select().single();
      if (error) throw error;
      savedExercises.push(data);
    }
  }
  const keptIds = new Set(clean.exercises.filter(exercise => !String(exercise.id).startsWith("local-")).map(exercise => exercise.id));
  for (const exercise of remoteOriginal.filter(exercise => !keptIds.has(exercise.id))) {
    const { error } = await supabase.from("workout_exercises").delete().eq("id", exercise.id);
    if (error) throw error;
  }
  const saved = templateFromRow({ id: clean.id, name: clean.name, short_name: templateStorageName(clean), planned_weekdays: clean.plannedWeekdays, workout_exercises: savedExercises });
  state.workoutTemplates = state.workoutTemplates.map(template => template.id === saved.id ? saved : template);
  persist();
  return saved;
}

async function startWorkout(templateId) {
  if (state.activeWorkout) { state.currentView = "gym"; render(); return; }
  const template = workoutById(templateId) || state.workoutTemplates[0];
  let session = {
    id: `local-${crypto.randomUUID()}`,
    templateId: template.id,
    templateName: template.name,
    status: "active",
    startedAt: Date.now(),
    completedAt: null,
    durationSeconds: 0,
    notes: "",
    sets: [],
    exerciseIndex: 0,
    extraSets: {}
  };
  if (state.workoutStatus === "ready" && !String(template.id).startsWith("default-")) {
    const { data, error } = await supabase.from("workout_sessions").insert({ user_id: currentUser.id, template_id: template.id, template_name: template.name }).select().single();
    if (!error) session = { ...session, id: data.id, startedAt: new Date(data.started_at).getTime() };
    else toast(`Workout started locally: ${error.message}`);
  }
  state.activeWorkout = session;
  state.currentView = "gym";
  persist();
  render();
}

async function logWorkoutSet(form) {
  const exercise = currentExercise();
  if (!exercise || !state.activeWorkout) return;
  const data = new FormData(form);
  const setNumber = Number(data.get("setNumber"));
  const reps = Math.max(0, Number(data.get("reps")) || 0);
  const weightValue = data.get("weight");
  const set = {
    id: `local-${crypto.randomUUID()}`,
    sessionId: state.activeWorkout.id,
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    setNumber,
    weight: ["bodyweight", "duration"].includes(exercise.trackingMode) ? null : Math.max(0, Number(weightValue) || 0),
    reps,
    unit: exercise.unit,
    loggedAt: Date.now()
  };
  if (!String(state.activeWorkout.id).startsWith("local-") && !String(exercise.id).startsWith("default-")) {
    const { data: row, error } = await supabase.from("workout_sets").insert({
      user_id: currentUser.id,
      session_id: state.activeWorkout.id,
      exercise_id: exercise.id,
      exercise_name: exercise.name,
      set_number: setNumber,
      weight: set.weight,
      reps: set.reps,
      unit: set.unit
    }).select().single();
    if (error) throw error;
    set.id = row.id;
    set.loggedAt = new Date(row.logged_at).getTime();
  }
  state.activeWorkout.sets.push(set);
  state.activeWorkout.restStartedAt = Date.now();
  persist();
  render();
  toast(`${exercise.name} set ${setNumber} logged`);
}

async function completeWorkout(note = "") {
  const session = state.activeWorkout;
  if (!session) return;
  const completedAt = Date.now();
  const durationSeconds = Math.max(1, Math.floor((completedAt - session.startedAt) / 1000));
  const completed = { ...session, status: "completed", completedAt, durationSeconds, notes: note };
  delete completed.exerciseIndex;
  delete completed.extraSets;
  if (!String(session.id).startsWith("local-")) {
    const { error } = await supabase.from("workout_sessions").update({ status: "completed", completed_at: new Date(completedAt).toISOString(), duration_seconds: durationSeconds, notes: note || null }).eq("id", session.id);
    if (error) throw error;
  }
  state.workoutSessions = [completed, ...state.workoutSessions.filter(item => item.id !== completed.id)];
  state.activeWorkout = null;
  state.currentView = "history";
  modal = null;
  persist();
  render();
  toast("Workout saved");
}

async function seedReadingItems() {
  const seedItem = DEFAULT_READING_ITEMS[0];
  const { data, error } = await supabase.from("reading_items").insert({
    user_id: currentUser.id,
    title: seedItem.title,
    author: seedItem.author,
    item_type: seedItem.itemType,
    unit: seedItem.unit,
    current_position: seedItem.currentPosition,
    goal_position: seedItem.goalPosition,
    status: seedItem.status
  }).select().single();
  if (error) throw error;
  return [readingItemFromRow(data)];
}

async function loadReading() {
  if (!supabase || !currentUser) return;
  state.readingStatus = "loading";
  const { data: itemRows, error: itemError } = await supabase.from("reading_items").select("*").order("created_at", { ascending: true });
  if (itemError) {
    state.readingItems = state.readingItems?.length ? state.readingItems : DEFAULT_READING_ITEMS;
    state.readingStatus = "local";
    state.readingError = "Reading sync needs the new database migration. Sessions still save on this device.";
    persist(); render(); return;
  }
  try { state.readingItems = itemRows.length ? itemRows.map(readingItemFromRow) : await seedReadingItems(); }
  catch (error) {
    state.readingItems = DEFAULT_READING_ITEMS;
    state.readingStatus = "local";
    state.readingError = error.message;
    persist(); render(); return;
  }
  const { data: sessionRows, error: sessionError } = await supabase.from("reading_sessions").select("*").order("started_at", { ascending: false });
  if (sessionError) {
    state.readingStatus = "local";
    state.readingError = sessionError.message;
  } else {
    state.readingSessions = sessionRows.map(readingSessionFromRow);
    const active = state.readingSessions.find(session => session.status === "active");
    if (active) state.activeReading = state.activeReading?.id === active.id ? state.activeReading : { ...active, status: "running" };
    else if (state.activeReading && !String(state.activeReading.id).startsWith("local-")) state.activeReading = null;
    state.readingStatus = "ready";
    state.readingError = "";
  }
  persist(); render();
}

async function seedRoutines() {
  const groups = [];
  for (const routine of DEFAULT_ROUTINES) {
    const { data: group, error: groupError } = await supabase.from("routine_groups").insert({ user_id: currentUser.id, name: routine.name, time_of_day: routine.time || null, position: routine.position }).select().single();
    if (groupError) throw groupError;
    const rows = routine.habits.map(habit => ({ routine_id: group.id, user_id: currentUser.id, name: habit.name, weekdays: habit.weekdays, linked_type: habit.linkedType, position: habit.position }));
    const { data: habits, error: habitError } = await supabase.from("habits").insert(rows).select();
    if (habitError) throw habitError;
    groups.push(routineFromRow({ ...group, habits }));
  }
  return groups;
}

async function loadRoutines() {
  if (!supabase || !currentUser) return;
  state.routineStatus = "loading";
  const { data: groupRows, error: groupError } = await supabase.from("routine_groups").select("*, habits(*)").order("position", { ascending: true });
  if (groupError) {
    state.routines = state.routines?.length ? state.routines : structuredClone(DEFAULT_ROUTINES);
    state.routineStatus = "local";
    state.routineError = "Routine sync needs the new database migration. Check-ins still save on this device.";
    persist(); render(); return;
  }
  try { state.routines = groupRows.length ? groupRows.map(routineFromRow) : await seedRoutines(); }
  catch (error) { state.routineStatus = "local"; state.routineError = error.message; persist(); render(); return; }
  const { data: checkinRows, error: checkinError } = await supabase.from("habit_checkins").select("*").order("occurrence_date", { ascending: false });
  if (checkinError) {
    state.routineStatus = "local";
    state.routineError = checkinError.message;
  } else {
    state.routineCheckins = checkinRows.map(checkinFromRow);
    state.routineStatus = "ready";
    state.routineError = "";
  }
  persist(); render();
}

async function createRoutine({ name, time }) {
  let routine = { id: `local-${crypto.randomUUID()}`, name: String(name).trim(), time: time || "", position: state.routines.length + 1, habits: [] };
  if (!routine.name) throw new Error("Give the routine a name.");
  if (state.routineStatus === "ready") {
    const { data, error } = await supabase.from("routine_groups").insert({ user_id: currentUser.id, name: routine.name, time_of_day: routine.time || null, position: routine.position }).select().single();
    if (error) throw error;
    routine = routineFromRow({ ...data, habits: [] });
  }
  state.routines.push(routine); persist(); return routine;
}

async function saveHabit(values, existing = null) {
  const routine = routineById(values.routineId);
  if (!routine) throw new Error("Choose a routine.");
  let habit = { id: existing?.id || `local-${crypto.randomUUID()}`, routineId: routine.id, name: String(values.name).trim(), weekdays: values.weekdays.map(Number), linkedType: values.linkedType || "simple", position: existing?.position || routine.habits.length + 1, active: true };
  if (!habit.name || !habit.weekdays.length) throw new Error("Add a habit name and at least one day.");
  if (state.routineStatus === "ready" && !String(routine.id).startsWith("local-")) {
    const payload = { routine_id: routine.id, user_id: currentUser.id, name: habit.name, weekdays: habit.weekdays, linked_type: habit.linkedType, position: habit.position, active: true, updated_at: new Date().toISOString() };
    const query = existing && !String(existing.id).startsWith("local-") ? supabase.from("habits").update(payload).eq("id", existing.id) : supabase.from("habits").insert(payload);
    const { data, error } = await query.select().single();
    if (error) throw error;
    habit = routineFromRow({ id: routine.id, name: routine.name, habits: [data] }).habits[0];
  }
  state.routines.forEach(group => { group.habits = group.habits.filter(item => item.id !== habit.id && item.id !== existing?.id); });
  routine.habits.push(habit); routine.habits.sort((a, b) => a.position - b.position); persist(); return habit;
}

async function setHabitOccurrence(habitId, date, status, rescheduledTo = null) {
  const existing = state.routineCheckins.find(checkin => checkin.habitId === habitId && checkin.date === date);
  if (status === "pending") {
    if (existing && state.routineStatus === "ready" && !String(existing.id).startsWith("local-")) {
      const { error } = await supabase.from("habit_checkins").delete().eq("id", existing.id); if (error) throw error;
    }
    state.routineCheckins = state.routineCheckins.filter(checkin => checkin !== existing); persist(); return;
  }
  let checkin = { id: existing?.id || `local-${crypto.randomUUID()}`, habitId, date, status, completedAt: status === "completed" ? Date.now() : null, rescheduledTo };
  if (state.routineStatus === "ready" && !String(habitId).startsWith("default-") && !String(habitId).startsWith("local-")) {
    const { data, error } = await supabase.from("habit_checkins").upsert({ user_id: currentUser.id, habit_id: habitId, occurrence_date: date, status, completed_at: status === "completed" ? new Date().toISOString() : null, rescheduled_to: rescheduledTo }, { onConflict: "habit_id,occurrence_date" }).select().single();
    if (error) throw error;
    checkin = checkinFromRow(data);
  }
  state.routineCheckins = [checkin, ...state.routineCheckins.filter(item => !(item.habitId === habitId && item.date === date))]; persist();
}

async function createReadingItem(values) {
  let item = {
    id: `local-${crypto.randomUUID()}`,
    title: String(values.title).trim(),
    author: String(values.author || "").trim(),
    itemType: values.itemType || "book",
    unit: values.unit || "page",
    currentPosition: Number(values.currentPosition || 0),
    goalPosition: values.goalPosition ? Number(values.goalPosition) : null,
    status: "active",
    createdAt: Date.now()
  };
  if (state.readingStatus === "ready") {
    const { data, error } = await supabase.from("reading_items").insert({ user_id: currentUser.id, title: item.title, author: item.author || null, item_type: item.itemType, unit: item.unit, current_position: item.currentPosition, goal_position: item.goalPosition }).select().single();
    if (error) throw error;
    item = readingItemFromRow(data);
  }
  state.readingItems.push(item);
  persist();
  return item;
}

async function requestReadingWakeLock() {
  if (!("wakeLock" in navigator) || readingWakeLock) return;
  try { readingWakeLock = await navigator.wakeLock.request("screen"); readingWakeLock.addEventListener("release", () => { readingWakeLock = null; }); }
  catch { readingWakeLock = null; }
}

async function releaseReadingWakeLock() {
  if (!readingWakeLock) return;
  try { await readingWakeLock.release(); } catch { /* already released by the browser */ }
  readingWakeLock = null;
}

async function startReadingSession({ itemId, durationMinutes, startPosition, goalPosition, keepAwake }) {
  if (state.activeSession) throw new Error("End your current focus session before starting Reading.");
  if (state.activeWorkout) throw new Error("Finish your active workout before starting Reading.");
  const item = readingItemById(itemId) || state.readingItems[0];
  if (keepAwake) await requestReadingWakeLock();
  const startedAt = Date.now();
  let session = {
    id: `local-${crypto.randomUUID()}`,
    itemId: item.id,
    itemTitle: item.title,
    durationMinutes,
    status: "running",
    startedAt,
    endsAt: startedAt + durationMinutes * 60_000,
    startPosition,
    endPosition: null,
    unit: item.unit,
    note: "",
    keepAwake
  };
  if (goalPosition) item.goalPosition = goalPosition;
  if (state.readingStatus === "ready" && !String(item.id).startsWith("local-")) {
    const { data, error } = await supabase.from("reading_sessions").insert({ user_id: currentUser.id, item_id: item.id, item_title: item.title, planned_seconds: durationMinutes * 60, start_position: startPosition, unit: item.unit, keep_screen_awake: keepAwake }).select().single();
    if (error) throw error;
    session = { ...session, id: data.id, startedAt: new Date(data.started_at).getTime(), endsAt: new Date(data.started_at).getTime() + durationMinutes * 60_000 };
    if (goalPosition) await supabase.from("reading_items").update({ goal_position: goalPosition }).eq("id", item.id);
  }
  state.activeReading = session;
  state.currentView = "reading";
  modal = null;
  persist(); render();
}

async function finishReadingSession({ endPosition, note }) {
  const session = state.activeReading;
  if (!session) return;
  const item = currentReadingItem();
  const completedAt = Date.now();
  const seconds = Math.max(1, elapsedSeconds(session, completedAt));
  const completed = { ...session, status: "completed", completedAt, seconds, endPosition, note };
  if (!String(session.id).startsWith("local-")) {
    const { error } = await supabase.from("reading_sessions").update({ status: "completed", actual_seconds: seconds, end_position: endPosition, note: note || null, completed_at: new Date(completedAt).toISOString() }).eq("id", session.id);
    if (error) throw error;
    const { error: itemError } = await supabase.from("reading_items").update({ current_position: endPosition, status: item.goalPosition && endPosition >= item.goalPosition ? "completed" : "active" }).eq("id", item.id);
    if (itemError) throw itemError;
  }
  item.currentPosition = endPosition;
  if (item.goalPosition && endPosition >= item.goalPosition) item.status = "completed";
  state.readingSessions = [completed, ...state.readingSessions.filter(entry => entry.id !== completed.id)];
  state.activeReading = null;
  state.currentView = "history";
  modal = null;
  await releaseReadingWakeLock();
  persist(); render(); toast("Reading session saved");
}

async function discardReadingSession() {
  if (!state.activeReading) return;
  if (!String(state.activeReading.id).startsWith("local-")) await supabase.from("reading_sessions").update({ status: "discarded", completed_at: new Date().toISOString() }).eq("id", state.activeReading.id);
  state.activeReading = null;
  modal = null;
  await releaseReadingWakeLock();
  persist(); render(); toast("Reading session discarded");
}

function taskErrorView() {
  if (state.taskStatus === "loading") return '<div class="task-state"><div class="auth-loader"></div><p>Loading your tasks…</p></div>';
  if (state.taskStatus === "error") return `<div class="task-state"><strong>Task sync is paused</strong><p>${esc(state.taskError)}</p><button class="pill-button" data-action="reload-tasks">Try again</button></div>`;
  return "";
}

function dateStrip() {
  const base = new Date();
  return Array.from({ length: 9 }, (_, index) => {
    const date = new Date(base); date.setDate(base.getDate() + index - 3);
    const key = date.toISOString().slice(0, 10);
    const count = state.tasks.filter((task) => task.plannedDate === key && !task.done).length;
    return `<button class="day-tile ${key === state.selectedDate ? "is-selected" : ""}" data-action="select-day" data-date="${key}">
      ${count ? `<span class="day-count">${count}</span>` : ""}<strong>${date.getDate()}</strong><small>${date.toLocaleDateString("en", { weekday: "short" })}</small>
    </button>`;
  }).join("");
}

function taskCard(task) {
  return `<article class="task-card ${task.done ? "is-done" : ""}" data-action="task-detail" data-task="${task.id}">
    <div>${task.topPriority ? `<span class="top-rank">Priority ${task.topPriority}</span>` : ""}<span class="task-time">${esc(timeLabel(task.time))}</span><h3>${esc(task.title)}</h3><p class="task-project">${esc(task.project || "No project")}</p></div>
    <div class="task-actions"><span class="priority ${task.priority.toLowerCase()}">${esc(task.priority)}</span>
      <span><button class="check-button" data-action="toggle-task" data-task="${task.id}" aria-label="Mark task ${task.done ? "open" : "done"}">${task.done ? icon("check") : ""}</button>
      <button class="task-focus" data-action="start-focus" data-task="${task.id}" aria-label="Focus on task">${icon("play")}</button></span>
    </div>
  </article>`;
}

function activeBar() {
  if (state.activeSession) {
    const task = taskById(state.activeSession.taskId);
    return `<button class="active-session-bar" data-action="open-focus"><span><small>${state.activeSession.status === "paused" ? "Paused" : "Focusing"}</small><strong>${esc(task?.title || "Standalone focus")}</strong></span><time data-live-timer>${formatDuration(secondsRemaining(state.activeSession))}</time></button>`;
  }
  if (state.activeReading) {
    return `<button class="active-session-bar reading-session-bar" data-action="open-reading"><span><small>${state.activeReading.status === "paused" ? "Reading paused" : "Reading"}</small><strong>${esc(state.activeReading.itemTitle)}</strong></span><time data-reading-timer>${formatDuration(secondsRemaining(state.activeReading))}</time></button>`;
  }
  return "";
}

function gymTodayCard() {
  const active = state.activeWorkout;
  const completed = completedWorkoutToday();
  const planned = plannedWorkout() || state.workoutTemplates.find(template => template.program === state.workoutProgramMode || template.program === "both") || state.workoutTemplates[0];
  if (active) {
    return `<button class="activity-card gym-card" data-action="open-gym"><div class="activity-top">${icon("gym")}<span>In progress</span></div><h3>${esc(active.templateName)}</h3><p>${active.sets.length} set${active.sets.length === 1 ? "" : "s"} logged · workout stays open</p><span class="activity-link">Resume workout ${icon("chevron")}</span></button>`;
  }
  if (completed) {
    return `<button class="activity-card gym-card is-complete" data-action="open-gym"><div class="activity-top">${icon("check")}<span>Complete</span></div><h3>${esc(completed.templateName)}</h3><p>${completed.sets.length} sets logged · ${workoutMinutes(completed.durationSeconds)}</p><span class="activity-link">View session ${icon("chevron")}</span></button>`;
  }
  return `<button class="activity-card gym-card" data-action="start-workout" data-template="${planned.id}"><div class="activity-top">${icon("gym")}<span>${plannedWorkout() ? "Today" : "Choose"}</span></div><h3>${esc(planned?.name || "Gym")}</h3><p>${planned ? `${esc(planned.exercises.slice(0, 2).map(item => item.name).join(", "))}${planned.exercises.length > 2 ? ` + ${planned.exercises.length - 2} more` : ""}` : "Start a workout"}</p><span class="activity-link">Start workout ${icon("chevron")}</span></button>`;
}

function readingTodayCard() {
  const item = currentReadingItem() || state.readingItems[0];
  if (state.activeReading) return `<button class="activity-card reading-card is-active" data-action="open-reading"><div class="activity-top">${icon("book")}<span data-reading-timer>${formatDuration(secondsRemaining(state.activeReading))}</span></div><h3>Reading</h3><p>${esc(state.activeReading.itemTitle)}<br>${positionLabel(state.activeReading.startPosition, state.activeReading.unit)}</p><span class="activity-link">Return to timer ${icon("chevron")}</span></button>`;
  const progress = readingProgress(item);
  return `<button class="activity-card reading-card" data-action="open-reading"><div class="activity-top">${icon("book")}${progress === null ? '<span>Ready</span>' : `<div class="progress-ring" style="background:conic-gradient(var(--lime) 0 ${progress}%, #3c463a ${progress}%)" data-value="${progress}%"></div>`}</div><h3>Reading</h3><p>${esc(item?.title || "Choose something to read")}<br>${item ? positionLabel(item.currentPosition, item.unit) : ""}</p><span class="activity-link">Start reading ${icon("chevron")}</span></button>`;
}

function routinesTodayCard() {
  const date = new Date(`${state.selectedDate}T12:00:00`);
  const summary = routineDaySummary(state.routines, state.routineCheckins, date);
  const next = summary.pending[0];
  return `<article class="activity-card routine-card"><div class="activity-top"><span>${icon("routine")}</span><span>${summary.completed}/${summary.total}</span></div><button class="routine-card-open" data-action="open-routines"><h3>Routines</h3><p>${next ? `${esc(next.routineName)} · ${esc(next.routineTime || "Anytime")}<br>${summary.pending.length} item${summary.pending.length === 1 ? "" : "s"} remaining` : summary.total ? "Everything scheduled is complete." : "Nothing scheduled for this day."}</p></button>${next ? `<button class="routine-quick-check" data-action="toggle-habit" data-habit="${next.id}" data-date="${state.selectedDate}">${icon("check")} ${esc(next.name)}</button>` : `<button class="activity-link routine-link" data-action="open-routines">View routines ${icon("chevron")}</button>`}</article>`;
}

function renderToday() {
  const tasks = state.tasks.filter((task) => task.plannedDate === state.selectedDate);
  const priorities = topThree(state.tasks);
  const priorityCards = [1, 2, 3].map(position => {
    const task = priorities.find(item => item.topPriority === position);
    return task ? taskCard(task) : `<button class="task-card empty-priority" data-action="capture" data-priority-position="${position}"><span class="top-rank">Priority ${position}</span><span class="empty-plus">${icon("plus")}</span><h3>Choose this priority</h3><p>Put the work that matters most here.</p></button>`;
  }).join("");
  return `<div class="screen">
    <header class="hero">
      <div class="brand-row"><div class="brand"><img src="/assets/sad-mark.svg" alt="S.A.D sad face"><div><p class="eyebrow">Speed · Aggression · Diligence</p><p class="brand-name">S.A.D</p></div></div><button class="icon-button" data-nav="profile">${icon("person")}</button></div>
      <div class="today-heading"><p class="eyebrow">Run the day</p><h1>Today</h1><span class="date">${prettyDate()}</span></div>
    </header>
    <div class="day-strip">${dateStrip()}</div>
    <div class="content">
      ${state.taskStatus !== "ready" ? taskErrorView() : `
      <section class="section"><div class="section-head"><div><h2>Top three</h2><p>${priorities.length}/3 priorities chosen</p></div><button class="pill-button" data-action="capture">Add task</button></div>
        <div class="task-rail">${priorityCards}</div>
      </section>
      <section class="section"><div class="section-head"><div><h2>Day tasks</h2><p>${tasks.filter(t => !t.done).length} left · planned separately from deadlines</p></div><button class="text-button" data-action="replan">Replan</button></div>
        <div class="panel day-task-list">${tasks.length ? tasks.map(listTask).join("") : '<div class="empty empty-ink">Nothing planned here yet.</div>'}</div>
      </section>`}
      <section class="section"><div class="section-head"><div><h2>Momentum</h2><p>Your next useful action in every area</p></div></div>
        <div class="activity-grid">
          <button class="activity-card featured" data-action="start-focus"><div class="activity-top"><span>${icon("bolt")}</span><span>${state.activeSession ? "In progress" : "25 min"}</span></div><h3>${state.activeSession ? "Return to focus" : "Start focus"}</h3><p>${state.activeSession ? "Your timer is keeping accurate time." : "Choose a task or clear the noise with a standalone session."}</p><span class="activity-link">${state.activeSession ? "Open timer" : "Begin session"} ${icon("chevron")}</span></button>
          ${gymTodayCard()}
          ${readingTodayCard()}
          ${routinesTodayCard()}
          <button class="activity-card" data-action="evening-review"><div class="activity-top">${icon("sun")}<span>5 min</span></div><h3>Evening review</h3><p>Close the loops and set up tomorrow.</p></button>
        </div>
      </section>
    </div>${activeBar()}
  </div>`;
}

function renderPlan() {
  const inbox = state.tasks.filter(t => !t.plannedDate);
  const upcoming = state.tasks.filter(t => !t.done);
  return `<div class="screen page"><div class="screen-title"><div><p class="eyebrow">Clear head, clear plan</p><h1 class="page-heading">Plan</h1></div><button class="pill-button" data-action="capture">Add</button></div>
    <div class="panel"><h3>Inbox</h3><p>${inbox.length ? "Things waiting for a decision" : "Captured thoughts land here"}</p>${inbox.length ? inbox.map(listTask).join("") : '<div class="list-row"><span class="list-icon">'+icon("inbox")+'</span><div><strong>Inbox zero</strong><small>Capture anything without breaking focus.</small></div></div>'}</div>
    <div class="section-head" style="margin-top:28px"><div><h2>Upcoming</h2><p>Planned separately from the deadline</p></div></div>
    <div class="panel">${upcoming.map(listTask).join("")}</div>
    <div class="section-head" style="margin-top:28px"><div><h2>Projects</h2></div></div>
    <div class="panel dark"><h3>MoneyWise</h3><p>${upcoming.filter(t => t.project === "MoneyWise").length} open tasks · updated today</p></div>
    <div class="section-head" style="margin-top:28px"><div><h2>Recurring routines</h2><p>Manage your weekly rhythm.</p></div><button class="pill-button" data-action="open-routines">Open</button></div>
    <div class="panel">${state.routines.map(routine => `<button class="workout-history-row" data-action="open-routines"><span class="workout-history-icon">${icon("routine")}</span><span><strong>${esc(routine.name)}</strong><small>${routine.habits.length} habits · ${esc(routine.time || "Anytime")}</small></span><span class="spacer"></span>${icon("chevron")}</button>`).join("")}</div>
    ${activeBar()}</div>`;
}

function listTask(task) {
  return `<button class="list-row" style="width:100%;border-left:0;border-right:0;border-top:0;background:transparent;text-align:left" data-action="task-detail" data-task="${task.id}"><span class="list-icon">${icon("check")}</span><div><strong>${esc(task.title)}</strong><small>${esc(task.plannedDate ? timeLabel(task.time) : "Inbox")} · Due ${esc(task.due || "someday")}</small></div><span class="spacer"></span>${icon("chevron")}</button>`;
}

function workoutSyncNotice() {
  if (state.workoutStatus !== "local") return "";
  return `<div class="sync-notice"><strong>Workout sync is local for now.</strong><span>${esc(state.workoutError)}</span></div>`;
}

function templateCard(template, featured = false) {
  const previous = state.workoutSessions.find(session => session.status === "completed" && session.templateName === template.name);
  return `<article class="workout-template ${featured ? "featured" : ""}">
    <div><span class="workout-kicker">${featured ? "Planned today" : `${template.exercises.length} exercises`}</span><h3>${esc(template.name)}</h3><p>${esc(template.exercises.slice(0, 3).map(exercise => exercise.name).join(" · "))}${template.exercises.length > 3 ? " + more" : ""}</p></div>
    <div class="template-footer"><small>${previous ? `Last trained ${new Date(previous.completedAt).toLocaleDateString("en-ZA", { day: "numeric", month: "short" })}` : `${template.exercises.reduce((total, exercise) => total + exercise.sets, 0)} working sets`}</small><div class="template-actions"><button class="template-edit" data-action="edit-workout-template" data-template="${template.id}">Edit</button><button class="pill-button" data-action="start-workout" data-template="${template.id}">Start</button></div></div>
  </article>`;
}

function workoutHistoryRow(session) {
  const summary = workoutSummary(session);
  return `<button class="workout-history-row" data-action="view-workout" data-session="${session.id}"><span class="workout-history-icon">${icon("gym")}</span><span><strong>${esc(session.templateName)}</strong><small>${new Date(session.completedAt).toLocaleDateString("en-ZA", { weekday: "short", day: "numeric", month: "short" })} · ${summary.setCount} sets · ${workoutMinutes(summary.durationSeconds)}</small></span><span class="spacer"></span>${icon("chevron")}</button>`;
}

function activeExerciseRows(exercise) {
  const logged = state.activeWorkout.sets.filter(set => set.exerciseName === exercise.name);
  const previous = previousSetsForExercise(state.workoutSessions, exercise.name);
  const count = exercise.sets + Number(state.activeWorkout.extraSets?.[exercise.id] || 0);
  return Array.from({ length: count }, (_, index) => {
    const setNumber = index + 1;
    const saved = logged.find(set => set.setNumber === setNumber);
    const prior = previous.find(set => set.setNumber === setNumber);
    const suggestion = suggestedSet(exercise, setNumber, state.workoutSessions);
    const setLabel = set => exercise.trackingMode === "duration" ? `${set.reps} min` : `${set.weight === null ? "Bodyweight" : `${set.weight} ${set.unit}`} × ${set.reps}`;
    const previousLabel = prior ? setLabel(prior) : "No previous set";
    if (saved) {
      return `<div class="workout-set-row is-logged"><span class="set-number">${setNumber}</span><span class="previous-set"><small>Last session</small>${esc(previousLabel)}</span><span class="today-set"><strong>${esc(setLabel(saved))}</strong><small>Logged today</small></span><span class="logged-mark">${icon("check")} Logged</span></div>`;
    }
    return `<form class="workout-set-row" data-form="log-workout-set"><input type="hidden" name="setNumber" value="${setNumber}"><span class="set-number">${setNumber}</span><span class="previous-set"><small>Last session</small>${esc(previousLabel)}</span><span class="today-set set-inputs">${["bodyweight", "duration"].includes(exercise.trackingMode) ? `<span class="bodyweight-label">${exercise.trackingMode === "duration" ? "Timed" : "Bodyweight"}</span><input type="hidden" name="weight" value="">` : `<label><small>Weight</small><input name="weight" type="number" inputmode="decimal" min="0" step="0.5" value="${suggestion.weight}"></label>`}<label><small>${exercise.trackingMode === "duration" ? "Minutes" : exercise.trackingMode === "per_leg" ? "Reps / leg" : "Reps"}</small><input name="reps" type="number" inputmode="numeric" min="0" max="1000" value="${suggestion.reps}" required></label></span><button class="log-set-button">Log set</button></form>`;
  }).join("");
}

function renderActiveWorkout() {
  const template = activeWorkoutTemplate();
  const exercise = currentExercise();
  if (!template || !exercise) return `<div class="screen page"><div class="task-state"><strong>Workout unavailable</strong><p>The template for this session could not be loaded.</p></div></div>`;
  const exerciseSets = state.activeWorkout.sets.filter(set => set.exerciseName === exercise.name);
  const latest = state.activeWorkout.sets.at(-1);
  const restStartedAt = state.activeWorkout.restStartedAt || latest?.loggedAt;
  const rest = restStartedAt ? Math.max(0, 90 - Math.floor((Date.now() - restStartedAt) / 1000)) : 0;
  return `<div class="screen workout-page">
    <header class="workout-header"><div><p class="eyebrow">Workout in progress · autosaved</p><h1>${esc(template.name)}</h1><p>${workoutMinutes((Date.now() - state.activeWorkout.startedAt) / 1000)} elapsed</p></div><button class="finish-workout" data-action="finish-workout">Finish workout</button></header>
    ${workoutSyncNotice()}
    <div class="workout-layout">
      <aside class="exercise-queue"><div class="mobile-section-label">Exercises</div>${template.exercises.map((item, index) => {
        const count = state.activeWorkout.sets.filter(set => set.exerciseName === item.name).length;
        return `<button class="exercise-queue-item ${index === state.activeWorkout.exerciseIndex ? "is-active" : ""}" data-action="select-exercise" data-index="${index}"><span><strong>${esc(item.name)}</strong>${item.optional ? '<em>Optional</em>' : ""}</span><small>${count}/${item.sets} sets</small></button>`;
      }).join("")}</aside>
      <section class="active-exercise-card">
        <div class="active-exercise-head"><div><p class="workout-kicker">Exercise ${state.activeWorkout.exerciseIndex + 1} of ${template.exercises.length}</p><h2>${esc(exercise.name)}</h2><p>${esc(exercise.repRange)} · ${exercise.trackingMode === "duration" ? "track minutes" : exercise.trackingMode === "bodyweight" ? "bodyweight" : `${exercise.unit} · suggestions from last time`}</p></div><span class="exercise-progress">${exerciseSets.length}/${exercise.sets}</span></div>
        <div class="set-column-head"><span>Set</span><span>Previous</span><span>Today</span><span>Log</span></div>
        <div class="workout-sets">${activeExerciseRows(exercise)}</div>
        <div class="exercise-footer"><div><button class="quiet-button" data-action="add-workout-set">+ Add set</button><button class="quiet-button" data-action="skip-exercise">Skip exercise</button></div><button class="next-exercise-button" data-action="next-exercise">Next exercise ${icon("chevron")}</button></div>
      </section>
      <aside class="live-workout-panel">
        <p class="workout-kicker">Live session</p><div class="live-stats"><span><strong>${state.activeWorkout.sets.length}</strong><small>sets logged</small></span><span><strong>${new Set(state.activeWorkout.sets.map(set => set.exerciseName)).size}</strong><small>exercises</small></span></div>
        <div class="rest-timer"><small>Rest timer</small><strong data-rest-timer>${formatDuration(rest)}</strong><div><i style="width:${Math.round(rest / 90 * 100)}%"></i></div><button data-action="reset-rest">Reset 90 sec</button></div>
        <label class="workout-note"><span>Session note</span><textarea data-workout-note placeholder="How is the session going?">${esc(state.activeWorkout.notes || "")}</textarea></label>
        <p class="autosave-copy">Your confirmed sets stay saved if you switch screens or lock your phone.</p>
      </aside>
    </div>
  </div>`;
}

function renderGym() {
  if (state.activeWorkout) return renderActiveWorkout();
  const visibleTemplates = state.workoutTemplates.filter(template => template.program === state.workoutProgramMode || template.program === "both");
  const planned = plannedWorkout() || visibleTemplates[0] || state.workoutTemplates[0];
  const recent = state.workoutSessions.filter(session => session.status === "completed").slice(0, 5);
  return `<div class="screen page gym-home"><div class="screen-title"><div><p class="eyebrow">Show up. Log it. Progress.</p><h1 class="page-heading">Gym</h1></div><span class="gym-status">${state.workoutStatus === "ready" ? "Synced" : "On this device"}</span></div>
    ${workoutSyncNotice()}
    <div class="program-switch" role="group" aria-label="Training schedule"><button class="${state.workoutProgramMode === "regular" ? "is-active" : ""}" data-action="workout-program" data-program="regular">Regular week</button><button class="${state.workoutProgramMode === "busy" ? "is-active" : ""}" data-action="workout-program" data-program="busy">Busy week</button></div>
    <section class="gym-hero"><div><p class="workout-kicker">${plannedWorkout() ? "Today’s training" : "Train today"}</p><h2>${esc(planned.name)}</h2><p>${esc(planned.exercises.map(exercise => `${exercise.name} · ${exercise.sets} × ${exercise.repRange}`).join(" · "))}</p></div><button class="primary-button" data-action="start-workout" data-template="${planned.id}">Start ${esc(planned.shortName)}</button></section>
    <div class="section-head gym-section-head"><div><h2>${state.workoutProgramMode === "regular" ? "Regular week" : "Busy week"}</h2><p>${state.workoutProgramMode === "regular" ? "Five training days from your program." : "Three focused training days for busy weeks."}</p></div><button class="pill-button" data-action="add-workout-template">+ Add workout</button></div>
    <div class="template-grid">${visibleTemplates.map(template => templateCard(template, template.id === planned.id)).join("")}</div>
    <div class="section-head gym-section-head"><div><h2>Recent training</h2><p>What you actually completed.</p></div></div>
    <div class="panel workout-history-list">${recent.length ? recent.map(workoutHistoryRow).join("") : '<div class="empty empty-ink">Your completed workouts will appear here.</div>'}</div>
  </div>`;
}

function readingSyncNotice() {
  if (state.readingStatus !== "local") return "";
  return `<div class="sync-notice"><strong>Reading sync is local for now.</strong><span>${esc(state.readingError)}</span></div>`;
}

function readingHistoryRow(session) {
  const summary = readingSessionSummary(session);
  const unit = summary.unit === "page" ? "pages" : `${summary.unit}s`;
  return `<button class="workout-history-row" data-action="view-reading" data-session="${session.id}"><span class="workout-history-icon">${icon("book")}</span><span><strong>${esc(session.itemTitle)}</strong><small>${new Date(session.completedAt).toLocaleDateString("en-ZA", { weekday: "short", day: "numeric", month: "short" })} · ${focusMinutes(summary.seconds)} · ${summary.progress} ${unit}</small></span><span class="spacer"></span>${icon("chevron")}</button>`;
}

function readingClockDigits(totalSeconds = secondsRemaining(state.activeReading)) {
  const value = formatDuration(totalSeconds);
  const [minutes, seconds] = value.split(":");
  let position = 0;
  const digits = valuePart => valuePart.split("").map(digit => `<span class="scoreboard-digit" data-digit-position="${position++}" data-value="${digit}"><i class="scoreboard-digit-value">${digit}</i></span>`).join("");
  return `<div class="reading-flip-pair">${digits(minutes)}</div><b class="scoreboard-colon">:</b><div class="reading-flip-pair">${digits(seconds)}</div>`;
}

function updateReadingClock(node, remaining) {
  const [minutes, seconds] = formatDuration(remaining).split(":");
  const nextDigits = [...minutes, ...seconds];
  const digits = [...node.querySelectorAll(".scoreboard-digit")];
  if (digits.length !== nextDigits.length) {
    node.innerHTML = readingClockDigits(remaining);
    return;
  }
  digits.forEach((digit, index) => {
    const next = nextDigits[index];
    const previous = digit.dataset.value;
    if (previous === next) return;
    digit.dataset.value = next;
    digit.classList.remove("is-flipping");
    digit.innerHTML = `<i class="scoreboard-digit-value">${next}</i><i class="scoreboard-half-old">${previous}</i><i class="scoreboard-flap-old">${previous}</i><i class="scoreboard-flap-new">${next}</i>`;
    void digit.offsetWidth;
    digit.classList.add("is-flipping");
    setTimeout(() => {
      if (digit.dataset.value === next) {
        digit.classList.remove("is-flipping");
        digit.innerHTML = `<i class="scoreboard-digit-value">${next}</i>`;
      }
    }, 440);
  });
}

function renderActiveReading() {
  const session = state.activeReading;
  const item = currentReadingItem();
  const goal = item?.goalPosition;
  return `<div class="screen reading-focus-page">
    <header class="reading-focus-top"><button class="reading-round-button" data-nav="today" aria-label="Return to Today">${icon("chevron")}</button><span>Reading mode</span><span class="reading-awake">${icon(session.keepAwake ? "sun" : "clock")} ${session.keepAwake ? "Keep awake" : "Timer active"}</span></header>
    <section class="reading-focus-main"><div class="reading-book-heading"><p>Currently reading</p><h1>${esc(session.itemTitle)}</h1><span>${positionLabel(session.startPosition, session.unit)}${goal ? ` · Goal ${Number(goal)}` : ""}</span></div>
      <div class="reading-flip-clock" data-reading-clock aria-label="${formatDuration(secondsRemaining(session))} remaining">${readingClockDigits()}</div>
      <p class="reading-timer-state">${session.status === "paused" ? "Paused" : "Read · no noise"}</p>
      <div class="reading-controls"><button class="reading-control" data-action="end-reading" aria-label="End reading">${icon("stop")}</button><button class="reading-control primary" data-action="toggle-reading" aria-label="${session.status === "paused" ? "Resume" : "Pause"} reading">${session.status === "paused" ? icon("play") : icon("pause")}</button><button class="reading-control add-time" data-action="add-reading-time" aria-label="Add five minutes">+5</button></div>
      <div class="reading-position-track"><div><span>${positionLabel(session.startPosition, session.unit)}</span><span>${goal ? `Goal ${Number(goal)}` : "Open-ended"}</span></div><i><b style="width:${goal ? Math.min(100, session.startPosition / goal * 100) : 12}%"></b></i></div>
      <button class="reading-minimize" data-nav="today">Keep timer running in the background</button>
    </section>
  </div>`;
}

function readingItemCard(item) {
  const progress = readingProgress(item);
  return `<article class="reading-item-card"><div><span class="reading-type">${esc(item.itemType)}</span><h3>${esc(item.title)}</h3><p>${esc(item.author || (item.itemType === "bible" ? "Bible passage" : "No author"))}</p></div><div class="reading-item-footer"><span>${positionLabel(item.currentPosition, item.unit)}${progress !== null ? ` · ${progress}%` : ""}</span><button data-action="reading-setup" data-item="${item.id}">Read</button></div></article>`;
}

function renderReading() {
  if (state.activeReading) return renderActiveReading();
  const current = state.readingItems.find(item => item.status === "active") || state.readingItems[0];
  const recent = state.readingSessions.filter(session => session.status === "completed").slice(0, 5);
  return `<div class="screen page reading-home"><div class="screen-title"><div><p class="eyebrow">Attention, held gently.</p><h1 class="page-heading">Reading</h1></div><button class="pill-button" data-action="add-reading-item">+ Add</button></div>
    ${readingSyncNotice()}
    ${current ? `<section class="reading-hero"><div><p class="workout-kicker">Continue reading</p><h2>${esc(current.title)}</h2><p>${esc(current.author || "Your current reading")} · ${positionLabel(current.currentPosition, current.unit)}</p></div><button data-action="reading-setup" data-item="${current.id}">Start reading</button></section>` : ""}
    <div class="section-head reading-section-head"><div><h2>Your shelf</h2><p>Books and passages ready for a focused session.</p></div></div>
    <div class="reading-shelf">${state.readingItems.map(readingItemCard).join("") || '<button class="reading-empty" data-action="add-reading-item">Add your first book or passage</button>'}</div>
    <div class="section-head reading-section-head"><div><h2>Recent sessions</h2><p>Time read and where you stopped.</p></div></div>
    <div class="panel workout-history-list">${recent.length ? recent.map(readingHistoryRow).join("") : '<div class="empty empty-ink">Your completed reading sessions will appear here.</div>'}</div>
  </div>`;
}

function routineSyncNotice() {
  if (state.routineStatus !== "local") return "";
  return `<div class="sync-notice"><strong>Routine sync is local for now.</strong><span>${esc(state.routineError)}</span></div>`;
}

function habitWeekLabel(weekdays) {
  if (weekdays.length === 7) return "Every day";
  return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].filter((_, index) => weekdays.includes(index)).join(" · ");
}

function renderRoutines() {
  const date = new Date();
  const dateKey = todayKey();
  const summary = routineDaySummary(state.routines, state.routineCheckins, date);
  const weekly = weeklyRoutineSummary(state.routines, state.routineCheckins, date);
  return `<div class="screen page routines-page"><div class="screen-title"><div><p class="eyebrow">Small actions. Repeated.</p><h1 class="page-heading">Routines</h1></div><button class="pill-button" data-action="add-routine">+ Routine</button></div>${routineSyncNotice()}
    <section class="routine-week-card"><div><p class="workout-kicker">This week</p><strong>${weekly.rate}%</strong><span>${weekly.completed} of ${weekly.total} scheduled habits</span></div><div class="routine-week-days">${weekly.days.map(day => `<span class="${day.total && day.completed === day.total ? "is-complete" : ""}"><b>${day.date.toLocaleDateString("en", { weekday: "narrow" })}</b><i style="--day-progress:${day.total ? Math.round(day.completed / day.total * 100) : 0}%"></i><small>${day.completed}/${day.total}</small></span>`).join("")}</div></section>
    <div class="routine-progress-copy"><strong>${summary.completed}/${summary.total} complete today</strong><span>${summary.skipped ? `${summary.skipped} skipped or moved · ` : ""}${summary.pending.length} remaining</span></div>
    <div class="routine-groups">${state.routines.map(routine => `<section class="routine-group"><div class="routine-group-head"><div><p class="workout-kicker">${esc(routine.time || "Anytime")}</p><h2>${esc(routine.name)}</h2></div><button data-action="add-habit" data-routine="${routine.id}">+ Habit</button></div><div class="routine-habit-list">${routine.habits.map(habit => {
      const scheduled = habit.weekdays.includes(date.getDay());
      const checkin = state.routineCheckins.find(item => item.habitId === habit.id && item.date === dateKey);
      const complete = checkin?.status === "completed";
      const inactive = checkin?.status === "skipped" || checkin?.status === "rescheduled";
      return `<article class="routine-habit ${complete ? "is-complete" : ""} ${!scheduled || inactive ? "is-muted" : ""}"><button class="habit-check" data-action="toggle-habit" data-habit="${habit.id}" data-date="${dateKey}" ${!scheduled || inactive ? "disabled" : ""}>${complete ? icon("check") : ""}</button><button class="habit-copy" data-action="edit-habit" data-habit="${habit.id}" data-routine="${routine.id}"><strong>${esc(habit.name)}</strong><small>${scheduled ? (inactive ? (checkin.status === "rescheduled" ? `Moved to ${checkin.rescheduledTo}` : "Skipped today") : habit.linkedType === "simple" ? habitWeekLabel(habit.weekdays) : `Linked to ${habit.linkedType}`) : habitWeekLabel(habit.weekdays)}</small></button>${scheduled && !complete && !inactive && habit.linkedType !== "simple" ? `<button class="habit-linked" data-action="run-linked-habit" data-habit="${habit.id}">${habit.linkedType === "reading" ? icon("book") : icon("gym")}</button>` : ""}${scheduled && !complete && !inactive ? `<button class="habit-more" data-action="habit-occurrence" data-habit="${habit.id}" data-date="${dateKey}">•••</button>` : ""}</article>`;
    }).join("") || '<div class="empty empty-ink">Add the first habit in this routine.</div>'}</div></section>`).join("")}</div>
    <button class="secondary-button routine-back" data-nav="today">Back to Today</button>${activeBar()}</div>`;
}

function renderHistory() {
  const weekly = weeklyFocus(state.focusSessions);
  const training = weeklyWorkouts(state.workoutSessions);
  const reading = weeklyReading(state.readingSessions);
  const routines = weeklyRoutineSummary(state.routines, state.routineCheckins);
  const max = Math.max(1, ...Object.values(weekly.byProject));
  const taskLogs = state.tasks.filter(t => t.done);
  return `<div class="screen page"><div class="screen-title"><div><p class="eyebrow">Look back. Move forward.</p><h1 class="page-heading">History</h1></div><button class="icon-button">${icon("calendar")}</button></div>
    <div class="history-overview"><div class="panel dark"><p class="eyebrow">This week</p><h3 style="margin-top:8px">Focused work</h3><div class="stat-grid"><div class="stat"><strong>${focusMinutes(weekly.seconds)}</strong><span>Total focus time</span></div><div class="stat"><strong>${weekly.count}</strong><span>Sessions saved</span></div></div>
      ${Object.entries(weekly.byProject).map(([project, seconds]) => `<div class="project-bar"><div class="bar-label"><span>${esc(project)}</span><strong>${focusMinutes(seconds)}</strong></div><div class="bar"><i style="width:${Math.round(seconds/max*100)}%"></i></div></div>`).join("") || '<p style="margin-top:18px">Your saved focus sessions will appear here.</p>'}</div>
    <div class="panel dark training-summary"><p class="eyebrow">Training</p><h3 style="margin-top:8px">Consistency</h3><div class="stat-grid"><div class="stat"><strong>${training.count}</strong><span>Workouts</span></div><div class="stat"><strong>${training.sets}</strong><span>Sets logged</span></div></div><div class="training-week">${Array.from({ length: 7 }, (_, index) => { const day = new Date(); const weekday = day.getDay() || 7; day.setDate(day.getDate() - weekday + 1 + index); const sessions = training.sessions.filter(item => new Date(item.completedAt).toDateString() === day.toDateString()); return `<span class="${sessions.length ? "trained" : ""}"><b>${day.toLocaleDateString("en", { weekday: "narrow" })}</b><i></i></span>`; }).join("")}</div></div>
    <div class="panel dark reading-summary"><p class="eyebrow">Reading</p><h3 style="margin-top:8px">Pages with purpose</h3><div class="stat-grid"><div class="stat"><strong>${focusMinutes(reading.seconds)}</strong><span>Time reading</span></div><div class="stat"><strong>${reading.progress}</strong><span>Pages / sections</span></div></div><p style="margin-top:18px">${reading.count} focused reading session${reading.count === 1 ? "" : "s"} this week.</p></div>
    <div class="panel dark routine-summary"><p class="eyebrow">Routines</p><h3 style="margin-top:8px">Daily rhythm</h3><div class="stat-grid"><div class="stat"><strong>${routines.rate}%</strong><span>Completion</span></div><div class="stat"><strong>${routines.completed}</strong><span>Habits done</span></div></div><div class="training-week">${routines.days.map(day => `<span class="${day.total && day.completed === day.total ? "trained" : ""}"><b>${day.date.toLocaleDateString("en", { weekday: "narrow" })}</b><i></i></span>`).join("")}</div></div></div>
    <div class="section-head" style="margin-top:28px"><div><h2>Workout history</h2><p>Showing up and getting stronger.</p></div></div>
    <div class="panel workout-history-list">${state.workoutSessions.filter(session => session.status === "completed").slice(0, 8).map(workoutHistoryRow).join("") || '<div class="empty empty-ink">Complete a workout to start your training history.</div>'}</div>
    <div class="section-head" style="margin-top:28px"><div><h2>Reading history</h2><p>Time invested and progress made.</p></div></div>
    <div class="panel workout-history-list">${state.readingSessions.filter(session => session.status === "completed").slice(0, 8).map(readingHistoryRow).join("") || '<div class="empty empty-ink">Complete a reading session to start your history.</div>'}</div>
    <div class="section-head" style="margin-top:28px"><div><h2>Recent activity</h2><p>Tasks and sessions from your day</p></div></div>
    <div class="panel">${[...state.focusSessions].reverse().map(sessionRow).join("")}${taskLogs.map(t => `<div class="list-row"><span class="list-icon">${icon("check")}</span><div><strong>${esc(t.title)}</strong><small>Task completed</small></div></div>`).join("") || (state.focusSessions.length ? "" : '<div class="list-row"><div><strong>No activity yet</strong><small>Complete a task or save a focus session.</small></div></div>')}</div>
    ${activeBar()}</div>`;
}

function sessionRow(session) {
  return `<div class="list-row"><span class="list-icon">${icon("clock")}</span><div><strong>${esc(session.taskTitle || "Standalone focus")}</strong><small>${focusMinutes(session.seconds)}${session.note ? ` · ${esc(session.note)}` : ""}</small></div></div>`;
}

function renderProfile() {
  const signedInEmail = window.sadAuth?.user?.email || "Private account";
  return `<div class="screen page"><div class="screen-title"><div><p class="eyebrow">Speed · Aggression · Diligence</p><h1 class="page-heading">Your S.A.D</h1></div><img src="/assets/sad-mark.svg" width="58" height="58" style="border-radius:18px" alt="S.A.D logo"></div>
    <div class="panel"><h3>${isDemo ? "An interactive local demo" : "A private system for action"}</h3><p>${isDemo ? "Explore every area freely. Your changes stay only in this browser and never reach the owner's workspace." : "Your tasks, workouts, and reading sync securely through Supabase. Focus history remains local in this build."}</p></div>
    <div class="panel"><h3>${isDemo ? "Workspace" : "Signed in"}</h3><p>${isDemo ? "Demo mode" : esc(signedInEmail)}</p></div>
    <div class="panel dark"><h3>The operating code</h3><p><strong style="color:var(--lime)">Speed</strong> — decide, then move.<br><strong style="color:var(--lime)">Aggression</strong> — protect the priority.<br><strong style="color:var(--lime)">Diligence</strong> — finish with care.</p></div>
    <button class="secondary-button" data-action="sign-out">${isDemo ? "Exit demo" : "Sign out"}</button>
    <button class="secondary-button" data-action="reset-demo">${isDemo ? "Reset demo data" : "Reset local focus data"}</button>${activeBar()}</div>`;
}

function render() {
  document.querySelector("#app").innerHTML = state.currentView === "today" ? renderToday() : state.currentView === "plan" ? renderPlan() : state.currentView === "gym" ? renderGym() : state.currentView === "reading" ? renderReading() : state.currentView === "routines" ? renderRoutines() : state.currentView === "history" ? renderHistory() : renderProfile();
  const readingActive = state.currentView === "reading" && Boolean(state.activeReading);
  document.querySelector(".app-shell").classList.toggle("reading-active", readingActive);
  document.body.classList.toggle("reading-mode-active", readingActive);
  document.querySelectorAll("[data-icon]").forEach(node => node.innerHTML = icon(node.dataset.icon));
  document.querySelectorAll("[data-nav]").forEach(node => node.classList.toggle("is-active", node.dataset.nav === state.currentView));
  renderModal();
  updateLiveTimers();
}

function renderModal() {
  const root = document.querySelector("#modal-root");
  if (!modal) { root.innerHTML = ""; return; }
  let body = "";
  if (modal.type === "capture") body = captureModal();
  if (modal.type === "focus-setup") body = focusSetupModal();
  if (modal.type === "focus") body = focusModal();
  if (modal.type === "focus-save") body = focusSaveModal();
  if (modal.type === "task") body = taskModal(modal.taskId);
  if (modal.type === "replan") body = replanModal();
  if (modal.type === "review") body = reviewModal();
  if (modal.type === "routine") body = routineModal();
  if (modal.type === "habit") body = habitModal();
  if (modal.type === "habit-occurrence") body = habitOccurrenceModal();
  if (modal.type === "workout-template") body = workoutTemplateModal();
  if (modal.type === "finish-workout") body = finishWorkoutModal();
  if (modal.type === "view-workout") body = viewWorkoutModal(modal.sessionId);
  if (modal.type === "reading-setup") body = readingSetupModal();
  if (modal.type === "add-reading-item") body = addReadingItemModal();
  if (modal.type === "finish-reading") body = finishReadingModal();
  if (modal.type === "view-reading") body = viewReadingModal(modal.sessionId);
  root.innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal ${modal.type === "focus" ? "focus-modal" : ""}" role="dialog" aria-modal="true">${body}</section></div>`;
}

const modalHead = (title) => `<div class="modal-head"><h2>${title}</h2><button class="icon-button" data-action="close-modal" aria-label="Close">${icon("close")}</button></div>`;
function priorityOptions(selected) {
  return `<option value="">Not in top three</option>${[1, 2, 3].map(position => `<option value="${position}" ${Number(selected) === position ? "selected" : ""}>Priority ${position}</option>`).join("")}`;
}
function captureModal() {
  return `${modalHead("Add task")}<form data-form="capture">
    <label class="form-field">Task title<input name="title" required autofocus maxlength="240" placeholder="What needs your attention?"></label>
    <div class="form-grid"><label class="form-field">Plan it for<select name="destination"><option value="today">Today</option><option value="inbox">Inbox</option></select></label><label class="form-field">Top three<select name="topPriority">${priorityOptions(modal.priorityPosition)}</select></label></div>
    <div class="form-grid"><label class="form-field">Time<input name="time" type="time"></label><label class="form-field">Due date<input name="due" type="date"></label></div>
    <label class="form-field">Project<input name="project" placeholder="Personal, MoneyWise…"></label>
    <label class="form-field">Priority level<select name="priority"><option>Normal</option><option>Medium</option><option>Urgent</option></select></label>
    <button class="primary-button">Create task</button>
  </form>`;
}
function focusSetupModal() {
  const task = taskById(modal.taskId);
  return `${modalHead("Set your focus")}<p style="color:#6f756c">${task ? `Working on <strong>${esc(task.title)}</strong>` : "A standalone session. One target, no noise."}</p><div class="choice-row">${[15,25,50].map(n => `<button class="choice ${modal.duration === n ? "is-selected" : ""}" data-action="duration" data-duration="${n}">${n} min</button>`).join("")}</div><label class="form-field">Custom minutes<input id="custom-duration" type="number" inputmode="numeric" min="1" max="240" placeholder="e.g. 35"></label><button class="primary-button" data-action="begin-focus">Start focus</button>`;
}
function focusModal() {
  const session = state.activeSession;
  const task = taskById(session?.taskId);
  return `${modalHead("Focus session")}<p class="focus-task">${esc(task?.title || "Standalone focus")}</p><p class="timer" data-live-timer>${formatDuration(secondsRemaining(session))}</p><p class="timer-status">${session?.status === "paused" ? "Paused" : "Stay on the move"}</p><div class="timer-controls"><button class="timer-control" data-action="toggle-focus">${session?.status === "paused" ? icon("play") : icon("pause")}</button><button class="timer-control end" data-action="end-focus">${icon("stop")}</button></div><button class="secondary-button" data-action="close-modal">Keep running in background</button>`;
}
function focusSaveModal() {
  const session = state.activeSession; const task = taskById(session?.taskId); const seconds = elapsedSeconds(session);
  return `${modalHead("Session complete")}<p>You put <strong>${focusMinutes(seconds)}</strong> into ${esc(task?.title || "focused work")}.</p><form data-form="save-focus"><label class="form-field">Where did you stop?<textarea name="note" placeholder="First draft done. Edit the numbers tomorrow…"></textarea></label>${task ? '<label class="form-field" style="display:flex;align-items:center;gap:10px"><input style="width:auto;margin:0" type="checkbox" name="complete"> Mark linked task done</label>' : ""}<button class="primary-button">Save session</button><button type="button" class="danger-button" data-action="discard-focus">Discard session</button></form>`;
}
function taskModal(id) {
  const task = taskById(id); if (!task) return "";
  const sessions = state.focusSessions.filter(s => s.taskId === id);
  return `${modalHead("Edit task")}<form data-form="edit-task" data-task="${task.id}">
    <label class="form-field">Task title<input name="title" required maxlength="240" value="${esc(task.title)}"></label>
    <div class="form-grid"><label class="form-field">Planned date<input name="plannedDate" type="date" value="${esc(task.plannedDate || "")}"></label><label class="form-field">Time<input name="time" type="time" value="${esc(task.time || "")}"></label></div>
    <div class="form-grid"><label class="form-field">Due date<input name="due" type="date" value="${esc(task.due || "")}"></label><label class="form-field">Top three<select name="topPriority">${priorityOptions(task.topPriority)}</select></label></div>
    <label class="form-field">Project<input name="project" value="${esc(task.project || "")}" placeholder="Personal, MoneyWise…"></label>
    <label class="form-field">Priority level<select name="priority">${["Normal", "Medium", "Urgent"].map(value => `<option ${task.priority === value ? "selected" : ""}>${value}</option>`).join("")}</select></label>
    <label class="form-field">Notes<textarea name="note" placeholder="Context, next action, links…">${esc(task.note || "")}</textarea></label>
    <button class="primary-button">Save changes</button>
  </form>
  <button class="secondary-button" data-action="start-focus" data-task="${task.id}">${icon("play")} Start focus session</button>
  <button class="secondary-button" data-action="toggle-task" data-task="${task.id}">${task.done ? "Reopen task" : "Mark complete"}</button>
  <button class="danger-button" data-action="delete-task" data-task="${task.id}">Delete task</button>
  ${sessions.length ? `<div style="margin-top:25px"><h3>Focus logged</h3>${sessions.map(sessionRow).join("")}</div>` : ""}`;
}
function replanModal() { const open = state.tasks.filter(t => !t.done && t.plannedDate === state.selectedDate); return `${modalHead("Replan the day")}<p>Move what no longer fits. Deadlines stay unchanged.</p>${open.map(t => `<div class="list-row"><div><strong>${esc(t.title)}</strong><small>${timeLabel(t.time)}</small></div><span class="spacer"></span><button class="choice" data-action="defer-task" data-task="${t.id}">Tomorrow</button></div>`).join("") || "<p>Everything planned is complete.</p>"}`; }
function reviewModal() { const done = state.tasks.filter(t => t.done).length; const open = state.tasks.filter(t => !t.done && t.plannedDate === todayKey()); return `${modalHead("Evening review")}<div class="panel dark"><h3>${done} finished today</h3><p>${open.length} open loop${open.length === 1 ? "" : "s"} to decide on.</p></div>${open.map(t => `<div class="review-row list-row"><div><strong>${esc(t.title)}</strong><small>Still open</small></div><button class="choice" data-action="defer-task" data-task="${t.id}">Tomorrow</button></div>`).join("")}<button class="primary-button" data-action="close-modal">Finish review</button>`; }

function routineModal() {
  return `${modalHead("Add routine")}<form data-form="routine"><label class="form-field">Routine name<input name="name" required maxlength="80" placeholder="Morning, Evening…"></label><label class="form-field">Usual time<input name="time" type="time"></label><button class="primary-button">Create routine</button></form>`;
}

function habitModal() {
  const habit = habitById(modal.habitId);
  const routine = routineById(modal.routineId || habit?.routineId) || state.routines[0];
  const selected = habit?.weekdays || [0,1,2,3,4,5,6];
  const weekdays = [[1,"Mon"],[2,"Tue"],[3,"Wed"],[4,"Thu"],[5,"Fri"],[6,"Sat"],[0,"Sun"]];
  return `${modalHead(habit ? "Edit habit" : "Add habit")}<form data-form="habit" data-habit="${habit?.id || ""}"><input type="hidden" name="routineId" value="${routine.id}"><label class="form-field">Habit name<input name="name" required maxlength="120" value="${esc(habit?.name || "")}" placeholder="Prayer, stretch, plan tomorrow…"></label><label class="form-field">When it needs a log<select name="linkedType"><option value="simple" ${habit?.linkedType === "simple" || !habit ? "selected" : ""}>Simple one-tap habit</option><option value="reading" ${habit?.linkedType === "reading" ? "selected" : ""}>Open Reading</option><option value="workout" ${habit?.linkedType === "workout" ? "selected" : ""}>Open Gym</option></select></label><fieldset class="weekday-picker"><legend>Repeat on</legend>${weekdays.map(([value,label]) => `<label><input name="weekday" type="checkbox" value="${value}" ${selected.includes(value) ? "checked" : ""}><span>${label}</span></label>`).join("")}</fieldset><button class="primary-button">Save habit</button></form>`;
}

function habitOccurrenceModal() {
  const habit = habitById(modal.habitId);
  return `${modalHead(habit?.name || "Routine item")}<p class="occurrence-copy">Change only <strong>${new Date(`${modal.date}T12:00:00`).toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long" })}</strong>. The recurring schedule stays intact.</p><button class="secondary-button" data-action="skip-habit" data-habit="${modal.habitId}" data-date="${modal.date}">Skip this occurrence</button><form data-form="reschedule-habit"><input type="hidden" name="habitId" value="${modal.habitId}"><input type="hidden" name="date" value="${modal.date}"><label class="form-field">Move it to<input name="rescheduledTo" type="date" min="${modal.date}" required></label><button class="primary-button">Reschedule once</button></form>`;
}

function workoutTemplateModal() {
  const draft = modal.draft;
  const weekdays = [[1, "Mon"], [2, "Tue"], [3, "Wed"], [4, "Thu"], [5, "Fri"], [6, "Sat"], [0, "Sun"]];
  const exerciseRows = draft.exercises.map((exercise, index) => `<div class="template-exercise-editor" data-exercise-index="${index}">
    <div class="template-exercise-heading"><strong>${index + 1}. ${esc(exercise.name || "New exercise")}</strong><div><button type="button" data-action="move-template-exercise" data-direction="-1" data-index="${index}" aria-label="Move up" ${index === 0 ? "disabled" : ""}>↑</button><button type="button" data-action="move-template-exercise" data-direction="1" data-index="${index}" aria-label="Move down" ${index === draft.exercises.length - 1 ? "disabled" : ""}>↓</button><button type="button" data-action="remove-template-exercise" data-index="${index}" aria-label="Remove exercise">${icon("close")}</button></div></div>
    <label class="form-field">Exercise<input data-exercise-field="name" data-index="${index}" value="${esc(exercise.name)}" required placeholder="Exercise name"></label>
    <div class="template-exercise-grid"><label class="form-field">Sets<input data-exercise-field="sets" data-index="${index}" type="number" min="1" max="20" value="${exercise.sets}"></label><label class="form-field">Rep range<input data-exercise-field="repRange" data-index="${index}" value="${esc(exercise.repRange || exercise.targetReps)}" placeholder="e.g. 8–12"></label><label class="form-field">Track<select data-exercise-field="trackingMode" data-index="${index}"><option value="weighted" ${exercise.trackingMode === "weighted" ? "selected" : ""}>Weight + reps</option><option value="bodyweight" ${exercise.trackingMode === "bodyweight" ? "selected" : ""}>Bodyweight reps</option><option value="per_leg" ${exercise.trackingMode === "per_leg" ? "selected" : ""}>Reps per leg</option><option value="duration" ${exercise.trackingMode === "duration" ? "selected" : ""}>Minutes</option></select></label></div>
    <label class="template-optional"><input data-exercise-field="optional" data-index="${index}" type="checkbox" ${exercise.optional ? "checked" : ""}> Optional exercise</label>
  </div>`).join("");
  return `${modalHead(draft.id && !String(draft.id).startsWith("local-") ? "Edit workout" : "Add workout")}<form data-form="workout-template"><label class="form-field">Workout name<input data-template-field="name" value="${esc(draft.name)}" required maxlength="80"></label><div class="form-grid"><label class="form-field">Short label<input data-template-field="shortName" value="${esc(draft.shortName)}" maxlength="30"></label><label class="form-field">Schedule<select data-template-field="program"><option value="regular" ${draft.program === "regular" ? "selected" : ""}>Regular week</option><option value="busy" ${draft.program === "busy" ? "selected" : ""}>Busy week</option><option value="both" ${draft.program === "both" ? "selected" : ""}>Both schedules</option><option value="custom" ${draft.program === "custom" ? "selected" : ""}>Other workout</option></select></label></div><fieldset class="weekday-picker"><legend>Planned days</legend>${weekdays.map(([value, label]) => `<label><input data-template-weekday type="checkbox" value="${value}" ${draft.plannedWeekdays.includes(value) ? "checked" : ""}><span>${label}</span></label>`).join("")}</fieldset><div class="template-editor-head"><div><strong>Exercises</strong><small>Drag-free ordering with the arrow controls.</small></div><button type="button" data-action="add-template-exercise">+ Add exercise</button></div><div class="template-exercise-list">${exerciseRows}</div><button class="primary-button">Save workout</button></form>`;
}

function finishWorkoutModal() {
  const session = state.activeWorkout;
  const summary = workoutSummary(session);
  const template = activeWorkoutTemplate();
  const comparisons = template.exercises.map(exercise => {
    const today = session.sets.filter(set => set.exerciseName === exercise.name);
    if (!today.length) return "";
    const previous = previousSetsForExercise(state.workoutSessions, exercise.name);
    const todayReps = today.reduce((total, set) => total + set.reps, 0);
    const previousReps = previous.reduce((total, set) => total + set.reps, 0);
    return `<div class="finish-comparison"><strong>${esc(exercise.name)}</strong><span>${todayReps} reps today${previous.length ? ` · ${previousReps} last time` : " · first logged session"}</span></div>`;
  }).join("");
  return `${modalHead("Finish workout")}<div class="finish-summary"><p class="workout-kicker">${esc(session.templateName)}</p><h3>${workoutMinutes(summary.durationSeconds)} · ${summary.setCount} sets</h3><p>You can save a short session. Skipped and optional exercises stay on the template.</p></div>${comparisons}<form data-form="finish-workout"><label class="form-field">Session note<textarea name="note" placeholder="What should you remember next time?">${esc(session.notes || "")}</textarea></label><button class="primary-button">Save workout</button><button type="button" class="secondary-button" data-action="close-modal">Keep training</button></form>`;
}

function viewWorkoutModal(sessionId) {
  const session = state.workoutSessions.find(item => item.id === sessionId);
  if (!session) return modalHead("Workout");
  const summary = workoutSummary(session);
  const grouped = Object.groupBy ? Object.groupBy(session.sets, set => set.exerciseName) : session.sets.reduce((result, set) => { (result[set.exerciseName] ||= []).push(set); return result; }, {});
  return `${modalHead(session.templateName)}<div class="finish-summary"><p class="workout-kicker">${new Date(session.completedAt).toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long" })}</p><h3>${workoutMinutes(summary.durationSeconds)} · ${summary.setCount} sets</h3><p>${esc(session.notes || "Completed workout")}</p></div>${Object.entries(grouped).map(([name, sets]) => `<div class="workout-detail-exercise"><strong>${esc(name)}</strong><span>${sets.map(set => `${set.weight === null ? "BW" : `${set.weight} ${set.unit}`} × ${set.reps}`).join(" · ")}</span></div>`).join("")}`;
}

function readingSetupModal() {
  const item = readingItemById(modal.itemId) || state.readingItems[0];
  return `${modalHead("Start reading")}<div class="reading-setup-book"><span>${icon("book")}</span><div><strong>${esc(item.title)}</strong><small>${esc(item.author || positionLabel(item.currentPosition, item.unit))}</small></div></div><form data-form="start-reading"><input type="hidden" name="itemId" value="${item.id}"><div class="choice-row">${[15, 25, 45].map(minutes => `<button type="button" class="choice ${modal.duration === minutes ? "is-selected" : ""}" data-action="reading-duration" data-duration="${minutes}">${minutes} min</button>`).join("")}</div><label class="form-field">Custom minutes<input name="customDuration" type="number" inputmode="numeric" min="1" max="240" placeholder="e.g. 35"></label><div class="form-grid"><label class="form-field">Start ${esc(item.unit)}<input name="startPosition" type="number" inputmode="decimal" min="0" step="1" value="${item.currentPosition}"></label><label class="form-field">Session goal<input name="goalPosition" type="number" inputmode="decimal" min="0" step="1" value="${item.goalPosition || ""}" placeholder="Optional"></label></div><label class="reading-wake-option"><input type="checkbox" name="keepAwake" checked><span><strong>Keep screen awake</strong><small>Show the clock while you read.</small></span></label><button class="primary-button">Begin reading</button></form>`;
}

function addReadingItemModal() {
  return `${modalHead("Add reading")}<form data-form="add-reading-item"><label class="form-field">Title or passage<input name="title" required maxlength="200" placeholder="Book title or Bible passage"></label><label class="form-field">Author or translation<input name="author" maxlength="160" placeholder="Optional"></label><div class="form-grid"><label class="form-field">Type<select name="itemType"><option value="book">Book</option><option value="bible">Bible</option><option value="article">Article</option></select></label><label class="form-field">Track by<select name="unit"><option value="page">Page</option><option value="chapter">Chapter</option><option value="section">Section</option></select></label></div><div class="form-grid"><label class="form-field">Current position<input name="currentPosition" type="number" min="0" step="1" value="0"></label><label class="form-field">Final goal<input name="goalPosition" type="number" min="0" step="1" placeholder="Optional"></label></div><button class="primary-button">Add to shelf</button></form>`;
}

function finishReadingModal() {
  const session = state.activeReading;
  const item = currentReadingItem();
  const seconds = elapsedSeconds(session);
  return `${modalHead("Finish reading")}<div class="finish-summary reading-finish-summary"><p class="workout-kicker">${esc(session.itemTitle)}</p><h3>${focusMinutes(seconds)}</h3><p>Started at ${positionLabel(session.startPosition, session.unit)}. Save where you stopped.</p></div><form data-form="finish-reading"><label class="form-field">Ending ${esc(session.unit)}<input name="endPosition" type="number" inputmode="decimal" min="${session.startPosition}" step="1" required value="${Math.max(item?.currentPosition || 0, session.startPosition)}"></label><label class="form-field">Reading note<textarea name="note" placeholder="A thought, quote, or where to continue next time…"></textarea></label><button class="primary-button">Save session</button><button type="button" class="danger-button" data-action="discard-reading">Discard session</button></form>`;
}

function viewReadingModal(sessionId) {
  const session = state.readingSessions.find(entry => entry.id === sessionId);
  if (!session) return modalHead("Reading");
  const summary = readingSessionSummary(session);
  return `${modalHead(session.itemTitle)}<div class="finish-summary reading-finish-summary"><p class="workout-kicker">${new Date(session.completedAt).toLocaleDateString("en-ZA", { weekday: "long", day: "numeric", month: "long" })}</p><h3>${focusMinutes(summary.seconds)} · ${summary.progress} ${summary.unit}${summary.progress === 1 ? "" : "s"}</h3><p>${positionLabel(session.startPosition, session.unit)} → ${positionLabel(session.endPosition, session.unit)}</p></div>${session.note ? `<div class="reading-session-note"><strong>Session note</strong><p>${esc(session.note)}</p></div>` : ""}`;
}

function toast(message) {
  const root = document.querySelector("#toast-root"); root.innerHTML = `<div class="toast">${esc(message)}</div>`;
  setTimeout(() => root.innerHTML = "", 2400);
}

function openFocus(taskId) {
  if (state.activeReading) { state.currentView = "reading"; modal = null; render(); toast("Finish or pause Reading before starting another focus session"); return; }
  if (state.activeSession) { modal = { type: "focus" }; renderModal(); return; }
  modal = { type: "focus-setup", taskId, duration: 25 }; renderModal();
}
function beginFocus() {
  const custom = Number(document.querySelector("#custom-duration")?.value);
  const minutes = custom > 0 ? Math.min(240, custom) : modal.duration;
  state.activeSession = { id: crypto.randomUUID(), taskId: modal.taskId || null, durationMinutes: minutes, status: "running", startedAt: Date.now(), endsAt: Date.now() + minutes * 60_000 };
  persist(); modal = { type: "focus" }; render();
}
async function finishFocus(note, complete) {
  const session = state.activeSession; if (!session) return;
  const task = taskById(session.taskId); const seconds = Math.max(1, elapsedSeconds(session));
  state.focusSessions.push({ id: session.id, taskId: session.taskId, taskTitle: task?.title || null, project: task?.project || null, seconds, note, savedAt: Date.now() });
  if (complete && task) await updateTask(task, { done: true, completedAt: new Date().toISOString(), topPriority: null });
  state.activeSession = null; persist(); modal = null; state.currentView = "history"; render(); toast("Focus session saved");
}
function updateLiveTimers() {
  if (state.activeSession) {
    const remaining = secondsRemaining(state.activeSession);
    document.querySelectorAll("[data-live-timer]").forEach(node => node.textContent = formatDuration(remaining));
    if (remaining === 0 && modal?.type !== "focus-save") { modal = { type: "focus-save" }; renderModal(); }
  }
  if (state.activeWorkout?.restStartedAt) {
    const rest = Math.max(0, 90 - Math.floor((Date.now() - state.activeWorkout.restStartedAt) / 1000));
    document.querySelectorAll("[data-rest-timer]").forEach(node => node.textContent = formatDuration(rest));
  }
  if (state.activeReading) {
    const remaining = secondsRemaining(state.activeReading);
    document.querySelectorAll("[data-reading-timer]").forEach(node => node.textContent = formatDuration(remaining));
    document.querySelectorAll("[data-reading-clock]").forEach(node => { updateReadingClock(node, remaining); node.setAttribute("aria-label", `${formatDuration(remaining)} remaining`); });
    if (remaining === 0 && modal?.type !== "finish-reading") { releaseReadingWakeLock(); modal = { type: "finish-reading" }; renderModal(); }
  }
}

document.addEventListener("click", async (event) => {
  const target = event.target.closest("[data-action], [data-nav]"); if (!target) return;
  if (target.classList.contains("modal-backdrop") && event.target !== target) return;
  if (target.dataset.nav) { state.currentView = target.dataset.nav; persist(); modal = null; render(); return; }
  const action = target.dataset.action;
  if (action === "backdrop-close" && event.target === target) modal = null;
  if (action === "close-modal") modal = null;
  if (action === "capture") modal = { type: "capture", priorityPosition: Number(target.dataset.priorityPosition) || null };
  if (action === "task-detail") modal = { type: "task", taskId: target.dataset.task };
  if (action === "start-focus") { event.stopPropagation(); openFocus(target.dataset.task); return; }
  if (action === "open-focus") modal = { type: "focus" };
  if (action === "duration") { modal.duration = Number(target.dataset.duration); renderModal(); return; }
  if (action === "begin-focus") { beginFocus(); return; }
  if (action === "toggle-focus") { state.activeSession = state.activeSession.status === "paused" ? resumeSession(state.activeSession) : pauseSession(state.activeSession); persist(); renderModal(); return; }
  if (action === "end-focus") { state.activeSession = pauseSession(state.activeSession); persist(); modal = { type: "focus-save" }; renderModal(); return; }
  if (action === "discard-focus") { state.activeSession = null; persist(); modal = null; render(); toast("Session discarded"); return; }
  if (action === "open-gym") { state.currentView = "gym"; modal = null; persist(); render(); return; }
  if (action === "open-routines") { state.currentView = "routines"; modal = null; persist(); render(); return; }
  if (action === "add-routine") { modal = { type: "routine" }; renderModal(); return; }
  if (action === "add-habit") { modal = { type: "habit", routineId: target.dataset.routine }; renderModal(); return; }
  if (action === "edit-habit") { modal = { type: "habit", habitId: target.dataset.habit, routineId: target.dataset.routine }; renderModal(); return; }
  if (action === "habit-occurrence") { modal = { type: "habit-occurrence", habitId: target.dataset.habit, date: target.dataset.date }; renderModal(); return; }
  if (action === "toggle-habit") {
    event.stopPropagation();
    const current = state.routineCheckins.find(checkin => checkin.habitId === target.dataset.habit && checkin.date === target.dataset.date);
    try { await setHabitOccurrence(target.dataset.habit, target.dataset.date, current?.status === "completed" ? "pending" : "completed"); render(); toast(current?.status === "completed" ? "Habit reopened" : "Habit complete"); }
    catch (error) { toast(error.message); }
    return;
  }
  if (action === "skip-habit") {
    try { await setHabitOccurrence(target.dataset.habit, target.dataset.date, "skipped"); modal = null; render(); toast("Occurrence skipped"); }
    catch (error) { toast(error.message); }
    return;
  }
  if (action === "run-linked-habit") {
    const habit = habitById(target.dataset.habit);
    state.currentView = habit?.linkedType === "workout" ? "gym" : "reading";
    modal = null; persist(); render(); return;
  }
  if (action === "workout-program") { state.workoutProgramMode = target.dataset.program; persist(); render(); return; }
  if (action === "edit-workout-template") { const template = workoutById(target.dataset.template); modal = { type: "workout-template", draft: workoutTemplateDraft(template) }; renderModal(); return; }
  if (action === "add-workout-template") { modal = { type: "workout-template", draft: workoutTemplateDraft() }; renderModal(); return; }
  if (action === "add-template-exercise") { modal.draft.exercises.push(blankWorkoutExercise(modal.draft.exercises.length + 1)); renderModal(); return; }
  if (action === "remove-template-exercise") { modal.draft.exercises.splice(Number(target.dataset.index), 1); renderModal(); return; }
  if (action === "move-template-exercise") {
    const from = Number(target.dataset.index); const to = from + Number(target.dataset.direction);
    if (to >= 0 && to < modal.draft.exercises.length) [modal.draft.exercises[from], modal.draft.exercises[to]] = [modal.draft.exercises[to], modal.draft.exercises[from]];
    renderModal(); return;
  }
  if (action === "start-workout") {
    try { await startWorkout(target.dataset.template); }
    catch (error) { toast(error.message); }
    return;
  }
  if (action === "select-exercise") { state.activeWorkout.exerciseIndex = Number(target.dataset.index); persist(); render(); return; }
  if (action === "add-workout-set") {
    const exercise = currentExercise();
    state.activeWorkout.extraSets ||= {};
    state.activeWorkout.extraSets[exercise.id] = Number(state.activeWorkout.extraSets[exercise.id] || 0) + 1;
    persist(); render(); return;
  }
  if (action === "skip-exercise" || action === "next-exercise") {
    const template = activeWorkoutTemplate();
    state.activeWorkout.exerciseIndex = Math.min(template.exercises.length - 1, state.activeWorkout.exerciseIndex + 1);
    persist(); render(); return;
  }
  if (action === "reset-rest") { state.activeWorkout.restStartedAt = Date.now(); persist(); updateLiveTimers(); return; }
  if (action === "finish-workout") {
    state.activeWorkout.notes = document.querySelector("[data-workout-note]")?.value || state.activeWorkout.notes || "";
    persist(); modal = { type: "finish-workout" }; renderModal(); return;
  }
  if (action === "view-workout") { modal = { type: "view-workout", sessionId: target.dataset.session }; renderModal(); return; }
  if (action === "open-reading") { state.currentView = "reading"; modal = null; persist(); render(); if (state.activeReading?.keepAwake && state.activeReading.status !== "paused") requestReadingWakeLock(); return; }
  if (action === "reading-setup") { modal = { type: "reading-setup", itemId: target.dataset.item, duration: 25 }; renderModal(); return; }
  if (action === "add-reading-item") { modal = { type: "add-reading-item" }; renderModal(); return; }
  if (action === "reading-duration") { modal.duration = Number(target.dataset.duration); renderModal(); return; }
  if (action === "toggle-reading") {
    if (state.activeReading.status === "paused") {
      state.activeReading = resumeSession(state.activeReading);
      if (state.activeReading.keepAwake) await requestReadingWakeLock();
    } else {
      state.activeReading = pauseSession(state.activeReading);
      await releaseReadingWakeLock();
    }
    persist(); render(); return;
  }
  if (action === "add-reading-time") {
    state.activeReading.durationMinutes += 5;
    if (state.activeReading.status === "paused") state.activeReading.remainingSeconds += 300;
    else state.activeReading.endsAt += 300_000;
    if (!String(state.activeReading.id).startsWith("local-")) {
      const { error } = await supabase.from("reading_sessions").update({ planned_seconds: state.activeReading.durationMinutes * 60 }).eq("id", state.activeReading.id);
      if (error) toast(`Added locally: ${error.message}`);
    }
    persist(); render(); toast("Added 5 minutes"); return;
  }
  if (action === "end-reading") { state.activeReading = pauseSession(state.activeReading); persist(); await releaseReadingWakeLock(); modal = { type: "finish-reading" }; renderModal(); return; }
  if (action === "discard-reading") { try { await discardReadingSession(); } catch (error) { toast(error.message); } return; }
  if (action === "view-reading") { modal = { type: "view-reading", sessionId: target.dataset.session }; renderModal(); return; }
  if (action === "toggle-task") {
    event.stopPropagation();
    const task = taskById(target.dataset.task);
    try {
      const done = !task.done;
      await updateTask(task, { done, completedAt: done ? new Date().toISOString() : null, topPriority: done ? null : task.topPriority });
      modal = null; render(); toast(done ? "Task completed" : "Task reopened");
    } catch (error) { toast(error.message); }
    return;
  }
  if (action === "select-day") { state.selectedDate = target.dataset.date; persist(); render(); return; }
  if (action === "replan") modal = { type: "replan" };
  if (action === "evening-review") modal = { type: "review" };
  if (action === "defer-task") {
    const task = taskById(target.dataset.task); const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    try { await updateTask(task, { plannedDate: tomorrow.toISOString().slice(0,10) }); render(); modal = null; toast("Moved to tomorrow"); }
    catch (error) { toast(error.message); }
    return;
  }
  if (action === "delete-task") {
    const task = taskById(target.dataset.task);
    if (task && confirm(`Delete “${task.title}”?`)) {
      try { await deleteTask(task); modal = null; render(); toast("Task deleted"); }
      catch (error) { toast(error.message); }
    }
    return;
  }
  if (action === "reload-tasks") { await loadTasks(); return; }
  if (action === "coming-soon") toast("This tracker is mapped for the next build slice");
  if (action === "reset-demo") {
    localStorage.removeItem(ACTIVE_STORAGE_KEY);
    if (isDemo) state = seed();
    else { const tasks = state.tasks; state = { ...seed(), tasks, taskStatus: "ready" }; }
    render(); toast(isDemo ? "Demo data reset" : "Local focus data reset"); return;
  }
  if (action === "sign-out") { window.sadAuth?.signOut(); return; }
  renderModal();
});

document.addEventListener("submit", async (event) => {
  event.preventDefault(); const form = event.target; const data = new FormData(form);
  if (form.dataset.form === "capture") {
    const submit = form.querySelector("button[type='submit'], .primary-button"); submit.disabled = true;
    try {
      await createTask({ title: data.get("title"), project: data.get("project"), time: data.get("time"), priority: data.get("priority"), plannedDate: data.get("destination") === "today" ? todayKey() : null, due: data.get("due") || null, topPriority: Number(data.get("topPriority")) || null, done: false, note: "" });
      modal = null; render(); toast(data.get("destination") === "today" ? "Added to Today" : "Saved to Inbox");
    } catch (error) { submit.disabled = false; toast(error.message); }
  }
  if (form.dataset.form === "edit-task") {
    const task = taskById(form.dataset.task); const submit = form.querySelector(".primary-button"); submit.disabled = true;
    try {
      await updateTask(task, { title: data.get("title"), project: data.get("project"), note: data.get("note"), plannedDate: data.get("plannedDate") || null, time: data.get("time") || "", due: data.get("due") || null, priority: data.get("priority"), topPriority: Number(data.get("topPriority")) || null });
      modal = null; render(); toast("Task updated");
    } catch (error) { submit.disabled = false; toast(error.message); }
  }
  if (form.dataset.form === "save-focus") {
    try { await finishFocus(String(data.get("note") || ""), data.get("complete") === "on"); }
    catch (error) { toast(error.message); }
  }
  if (form.dataset.form === "log-workout-set") {
    const submit = form.querySelector("button"); submit.disabled = true;
    try { await logWorkoutSet(form); }
    catch (error) { submit.disabled = false; toast(error.message); }
  }
  if (form.dataset.form === "finish-workout") {
    const submit = form.querySelector(".primary-button"); submit.disabled = true;
    try { await completeWorkout(String(data.get("note") || "")); }
    catch (error) { submit.disabled = false; toast(error.message); }
  }
  if (form.dataset.form === "workout-template") {
    const submit = form.querySelector(".primary-button"); submit.disabled = true;
    try { await saveWorkoutTemplate(modal.draft); modal = null; render(); toast("Workout saved"); }
    catch (error) { submit.disabled = false; toast(error.message); }
  }
  if (form.dataset.form === "routine") {
    const submit = form.querySelector(".primary-button"); submit.disabled = true;
    try { const routine = await createRoutine({ name: data.get("name"), time: data.get("time") }); modal = { type: "habit", routineId: routine.id }; renderModal(); toast("Routine created — add its first habit"); }
    catch (error) { submit.disabled = false; toast(error.message); }
  }
  if (form.dataset.form === "habit") {
    const submit = form.querySelector(".primary-button"); submit.disabled = true;
    try { await saveHabit({ routineId: data.get("routineId"), name: data.get("name"), linkedType: data.get("linkedType"), weekdays: data.getAll("weekday") }, habitById(form.dataset.habit)); modal = null; render(); toast("Habit saved"); }
    catch (error) { submit.disabled = false; toast(error.message); }
  }
  if (form.dataset.form === "reschedule-habit") {
    const submit = form.querySelector(".primary-button"); submit.disabled = true;
    try { await setHabitOccurrence(data.get("habitId"), data.get("date"), "rescheduled", data.get("rescheduledTo")); modal = null; render(); toast("Occurrence rescheduled"); }
    catch (error) { submit.disabled = false; toast(error.message); }
  }
  if (form.dataset.form === "start-reading") {
    const submit = form.querySelector(".primary-button"); submit.disabled = true;
    const custom = Number(data.get("customDuration"));
    try { await startReadingSession({ itemId: data.get("itemId"), durationMinutes: custom > 0 ? Math.min(240, custom) : modal.duration, startPosition: Number(data.get("startPosition") || 0), goalPosition: data.get("goalPosition") ? Number(data.get("goalPosition")) : null, keepAwake: data.get("keepAwake") === "on" }); }
    catch (error) { await releaseReadingWakeLock(); submit.disabled = false; toast(error.message); }
  }
  if (form.dataset.form === "add-reading-item") {
    const submit = form.querySelector(".primary-button"); submit.disabled = true;
    try { const item = await createReadingItem({ title: data.get("title"), author: data.get("author"), itemType: data.get("itemType"), unit: data.get("unit"), currentPosition: data.get("currentPosition"), goalPosition: data.get("goalPosition") }); modal = { type: "reading-setup", itemId: item.id, duration: 25 }; render(); }
    catch (error) { submit.disabled = false; toast(error.message); }
  }
  if (form.dataset.form === "finish-reading") {
    const submit = form.querySelector(".primary-button"); submit.disabled = true;
    try { await finishReadingSession({ endPosition: Number(data.get("endPosition")), note: String(data.get("note") || "") }); }
    catch (error) { submit.disabled = false; toast(error.message); }
  }
});

document.addEventListener("input", (event) => {
  if (modal?.type === "workout-template" && event.target.matches("[data-template-field]")) {
    modal.draft[event.target.dataset.templateField] = event.target.value;
  }
  if (modal?.type === "workout-template" && event.target.matches("[data-exercise-field]")) {
    const exercise = modal.draft.exercises[Number(event.target.dataset.index)];
    const field = event.target.dataset.exerciseField;
    exercise[field] = event.target.type === "checkbox" ? event.target.checked : field === "sets" ? Number(event.target.value) : event.target.value;
  }
  if (modal?.type === "workout-template" && event.target.matches("[data-template-weekday]")) {
    modal.draft.plannedWeekdays = [...document.querySelectorAll("[data-template-weekday]:checked")].map(input => Number(input.value));
  }
  if (event.target.matches("[data-workout-note]") && state.activeWorkout) {
    state.activeWorkout.notes = event.target.value;
    persist();
  }
});

document.addEventListener("focusin", (event) => {
  if (!event.target.matches(".modal input, .modal textarea, .modal select")) return;
  setTimeout(() => event.target.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" }), 180);
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    updateLiveTimers();
    if (state.activeReading?.keepAwake && state.activeReading.status !== "paused") requestReadingWakeLock();
  }
});
timerInterval = setInterval(updateLiveTimers, 1000);
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("/service-worker.js").catch(() => {});
render();
loadTasks();
loadWorkouts();
loadReading();
loadRoutines();
