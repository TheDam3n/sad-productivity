# S.A.D — Personal Productivity App V1

**S.A.D** stands for **Speed, Aggression, Diligence**. Build a private, mobile-first app that brings the daily plan, tasks, routines, gym progress, reading progress, and focused work into one place. **Today is the home screen.** The user can plan the day, act on reminders, log work, and review progress without entering the same information twice.

The sad-face mark is the product signature: focused, self-aware, and understated rather than gloomy.

## 1. Today

- Show the top three priorities, scheduled tasks, routines, workout, and reading plan for the day.
- Let the user mark tasks and simple habits complete directly from Today.
- Let the user start a workout or reading session from Today. Saving the session completes the corresponding item and adds it to History.
- Add a **Replan** action for days when the schedule changes. Let the user move items to a new time, defer them to another day, or skip a routine occurrence.
- Add an **Evening Review** that shows what was finished and lets the user move, reschedule, or drop unfinished tasks.

## 2. Quick Capture and Inbox

- Keep a **Capture** button available on every main screen.
- Save a task or note from one line of text.
- Put unscheduled tasks in an Inbox for later triage.
- Schedule an inbox task, assign it to a project, or retain it for later.
- Make notes searchable and attachable to a project, workout, or reading session.

## 3. Tasks and Projects

- Create, edit, complete, and reschedule tasks.
- Give each task an optional project, notes, planned date and time, due date, and reminder.
- Keep **planned date** separate from **due date**.
- Move a task between days without changing its deadline.
- Show upcoming and overdue tasks in Plan. Project views collect their tasks and notes.

## 4. Habits and Routines

- Create recurring habits on selected weekdays, such as prayer, Bible reading, and daily planning.
- Group habits into routines such as **Morning** and **Evening**.
- Check off simple habits with one tap. Link detailed habits to reading or workout logs.
- Skip or reschedule one occurrence without changing the recurring schedule.
- Show weekly completion and individual-day history.

## 5. Gym

- Create reusable workout templates. Seed editable upper and lower workouts.

| Template | Exercises |
|---|---|
| Upper | Bench press, pull-ups, push-ups, inverted rows |
| Lower | Squats, deadlifts, walking lunges, calf raises |

- Start a template from Today and show the last logged sets, reps, and weights beside each exercise.
- Reuse a previous set and edit only what changed. Support bodyweight and weighted exercises.
- Save the date, exercises, sets, reps, weights, and optional notes.
- Show weekly workout frequency and progress by exercise.

## 6. Reading

- Track multiple active books and a Bible reading plan.
- Show the last stopping point when a book or plan opens.
- Log a page number or Bible passage with an optional takeaway.
- Show sessions and position over time. Show percentage progress for books with a known page count.
- Mark a book finished and retain its notes.

## 7. Reminders

- Set reminders for tasks and routine occurrences. Offer morning planning and evening review reminders.
- Mark an item done, snooze it, or reschedule it from the reminder flow.
- Update a pending reminder when its item is rescheduled; cancel it when the item is completed or deleted.
- Verify delivery on the actual phone while the app is closed, using local time.

## 8. History and Weekly Review

- Show daily history for completed tasks, habit check-ins, workouts, reading sessions, and focus sessions.
- Browse past dates and open the underlying records.
- Summarize workouts, reading sessions, habits, and focused work for the week.
- Surface unfinished tasks moved repeatedly so the user can schedule, defer, or drop them.
- Correct a past log and reflect the correction in the relevant progress view.

## 9. Focus Sessions

- Start a focus session from a task card or the **Focus** tile on Today. Focus on a specific task or run a standalone session.
- Default to **25 minutes**. Offer 15, 25, and 50 minutes plus a custom duration.
- Show the task name and time remaining, with pause, resume, and early-end controls. Keep the timer accurate across screens and after the phone locks.
- Keep an active session easy to reopen while browsing. Allow one active session at a time.
- At the end, save the session, add a short note, and optionally mark the linked task done. On an early end, save actual time spent or discard it.
- Show saved sessions on the linked task and in History. The weekly review shows total focus time, session count, and time by project where linked.

Example: start 25 minutes from **Draft the MoneyWise fuel station pitch**. After finishing the first draft, log 25 minutes, note where work stopped, and leave the task open for tomorrow.

## 10. Visual Direction

The supplied mobile agriculture UI screenshot is the **primary visual reference for Today**. Follow its layout, spacing, contrast, and card shapes. Carry over the muted olive background, subtle topographic contour lines, near-black green cards, off-white task cards, rounded corners, and bold sans-serif headings. Reserve orange and amber for task priorities.

| In the reference | In S.A.D |
|---|---|
| Weather header | **Today**, full date, and **Replan** action |
| Horizontal date strip | Swipeable day tiles with a white selected tile and scheduled-task counts |
| Day tasks and Add task | **Day tasks** and **Add task**, with a swipeable row of white cards; leave the next card partly visible |
| Inventory grid | A two-column grid of dark **Focus**, **Gym**, **Reading**, and **Routines** cards |
| Bottom navigation | **Today**, **Plan**, and **History**, with **Capture** always within reach |

Each activity card shows its next useful detail. **Focus** shows the active timer or **Start focus**. **Gym** shows the planned workout. **Reading** shows the current book or Bible passage and stopping point. **Routines** shows the next routine and completed-item count. Keep contours strongest in the header and date strip so task cards and the timer stay easy to read.

## Navigation

| Screen | Purpose |
|---|---|
| **Today** | Run the day, check off items, and log activities |
| **Plan** | Manage inbox, upcoming tasks, projects, and recurring routines |
| **History** | Review past days, focus, gym, reading, and weekly summaries |
| **Capture** | Add a task or note from anywhere |

## First-build acceptance check

The first build supports one complete day on the phone. The user can open Today in the morning and choose priorities, capture a task at lunch, reschedule something when the day changes, log an upper workout using previous numbers, save a reading position, and review the day in the evening. The next morning, moved tasks are in the right place, and workout and reading entries already appear in History.

Additionally, on the phone the user can open a priority task, start a focus session, leave and return to the app with the correct time remaining, and save the session **without** completing the task. Saved time appears on the task and in the weekly review.

## First implementation slice

The included prototype makes the Today visual system, planning shell, quick capture, task completion, rescheduling, evening review, focus-session lifecycle, task focus history, and weekly focus review functional. Gym, reading, routine, reminders, and long-term progress data entry remain the next implementation slices described above.
