# TimeBoard Design Spec

Date: 2026-06-02

## Product Goal

TimeBoard is a personal, local-only schedule and task planning web app. It combines a "today timeline" with a simple task board, focus timer, statistics, and local settings. There is no account system, backend, cloud sync, or collaboration. All task data is stored in browser `localStorage`.

The first version should feel like a high-fidelity mobile app rather than a plain web page. The visual direction follows the provided reference: a light, soft, mobile-first Today experience; a darker Kanban workbench; and bottom-sheet task detail/add flows.

## Scope

In scope:

- React + TypeScript + Vite + Tailwind CSS.
- `localStorage` persistence.
- Bottom navigation: Today, Board, Focus, Stats, Mine.
- Add, edit, delete, complete, and switch task status.
- Subtasks.
- Import, export, and clear all local data.
- Second confirmation before clearing data.
- Bottom-sheet task form and task detail UI.

Out of scope:

- Login, registration, user profile, phone number, email binding.
- Backend APIs, database, cloud sync, multi-user collaboration.
- Drag-and-drop board behavior in the first version.
- Notifications and calendar integration.

## Visual Direction

The app should follow the reference image closely:

- Phone-first layout with a centered mobile app canvas on larger screens.
- Background: light gray-blue, soft glow, clean depth.
- Primary color: `#4F7CFF`.
- Secondary purple: `#8B5CF6`.
- Success green: `#26C485`.
- Warning yellow: `#F7B731`.
- Danger red: `#FF6B7A`.
- Primary text: `#111827`.
- Secondary text: `#7B879C`.
- Border: `#E7ECF4`.

Page-level style:

- Today uses a light background and a strong dark gradient completion card.
- Board uses a dark blue/purple "task management workbench" style.
- Task detail/add sheets use large rounded bottom-sheet surfaces with a small drag handle.
- Bottom nav is fixed, translucent, rounded, and app-like.
- Cards have soft shadows, rounded corners, and clear spacing.
- Iconography uses `lucide-react`, not emoji.

## Information Architecture

The app has five main pages:

- Today: daily rhythm, completion card, week strip, timeline, unscheduled tasks, status overview.
- Board: total tasks, weekly completion rate, and three status columns.
- Focus: selected task and Pomodoro timer.
- Stats: task completion summaries.
- Mine: local settings only.

Navigation is client-side state in React. No router is required for the MVP unless the implementation naturally benefits from one.

## Data Model

`Task` fields:

- `id: string`
- `title: string`
- `description: string`
- `date: string`
- `startTime: string`
- `endTime: string`
- `status: "todo" | "doing" | "done"`
- `priority: "low" | "medium" | "high"`
- `tags: string[]`
- `subtasks: Subtask[]`
- `createdAt: string`
- `updatedAt: string`

`Subtask` fields:

- `id: string`
- `title: string`
- `done: boolean`

Local settings:

- `theme: "system" | "light" | "dark"` for the first version, with light as the effective default.
- `focusMinutes: number`, default `25`.

Storage keys:

- `timeboard.tasks`
- `timeboard.settings`

The app should tolerate invalid or missing localStorage values by falling back to empty/default state.

## Today Page

Top area:

- Show current date, weekday, and title `今天的节奏`.
- Include a compact icon button for quick search/filter styling if useful, but it does not need full search behavior in MVP.

Completion card:

- Dark gradient card inspired by the reference.
- Shows percent complete, completed/total count, a brief suggestion line, and circular progress.
- Completion percent is calculated from tasks for today.

Week strip:

- Seven date pills for the current week.
- Current day is highlighted in primary blue.
- Clicking a date changes the selected date for the Today page.

Timeline area:

- A segmented control toggles between timeline and status overview.
- Timed tasks are sorted by `startTime`.
- Timeline rows show left time, center rail/dot, and right task card.
- Untimed tasks appear in a separate `未安排任务` area.
- Task cards show title, short description, status, priority, tags, and subtask progress when present.
- Floating add button opens the add-task bottom sheet with the selected date prefilled.

## Board Page

The Board page follows the reference dark workbench:

- Dark gradient background.
- Header title `任务看板` and add button.
- Metric cards for total tasks and weekly completion rate.
- Segmented control for `今天` and `全部任务`.
- Three columns: `待处理`, `进行中`, `已完成`.
- On mobile, columns can be horizontally scrollable, matching the reference.
- Each column displays its count.
- Cards show title, description, time/date, priority, tags, and subtasks.
- Clicking a card opens task detail. Status can be changed from the detail sheet.

No drag-and-drop is required in the first version.

## Focus Page

The Focus page includes:

- Current selected task, or a prompt-like empty state to choose a task from active tasks.
- Pomodoro timer with a large circular or radial time display.
- Controls: start, pause, reset, complete task.
- Completing from Focus sets the task status to `done`.
- Timer state can be held in React state; it does not need to persist across refresh.

## Stats Page

Stats displays:

- Today completion rate.
- Today completed task count.
- This week completed task count.
- Counts for todo, doing, done.

The MVP can use compact stat cards rather than advanced charts.

## Mine Page

The Mine page only contains local app settings:

- Theme setting.
- Data export as a JSON file.
- Data import from a JSON file.
- Clear all data.
- About TimeBoard.

It must not mention login, registration, account, phone number, email binding, membership, or cloud sync.

Clear-all action requires a second confirmation before deleting local data.

## Task Sheets

TaskBottomSheet:

- Used for adding and editing tasks.
- Appears from the bottom with a rounded top, scrim, and drag handle.
- Fields: title, description, date, start time, end time, status, priority, tags, subtasks.
- Submit button text changes by mode.
- Basic validation: title is required.

TaskDetailSheet:

- Shows task title, description, completion ring/subtask progress, schedule info, status, priority, tags, and subtasks.
- Provides actions for edit, delete, mark complete, and status switching.
- Delete action requires confirmation.

## Components

Required components:

- `BottomNav`
- `Header`
- `DateStrip`
- `ProgressCard`
- `Timeline`
- `TimelineTaskCard`
- `KanbanBoard`
- `KanbanColumn`
- `KanbanCard`
- `TaskBottomSheet`
- `TaskDetailSheet`
- `FocusTimer`
- `StatsCard`

Suggested supporting modules:

- `types/task.ts`
- `hooks/useLocalStorage.ts`
- `utils/date.ts`
- `utils/taskStats.ts`
- `utils/storage.ts`

## State And Data Flow

Top-level app state owns:

- `tasks`
- `settings`
- `activeTab`
- selected date for Today
- selected task for detail/edit/focus
- sheet mode and visibility

Task mutations update React state first and then persist to `localStorage`.

Derived data should be computed from tasks:

- today tasks
- timed tasks
- untimed tasks
- board columns
- completion rates
- status counts
- weekly completed count

## Error Handling

- If localStorage parse fails, reset to safe defaults.
- If import JSON is invalid, show a visible inline error or toast-like message.
- If required task title is empty, show field-level feedback.
- If clearing all data, require explicit confirmation.

## Accessibility And Mobile UX

- All interactive controls must be real buttons or form controls.
- Icon-only buttons need `aria-label`.
- Touch targets should be at least 44px.
- Bottom navigation should reserve enough content padding so it does not cover lists.
- Forms should use visible labels.
- Color should not be the only status cue; include status text.

## Testing And Verification

Manual verification:

- Add a task, refresh the page, confirm it persists.
- Edit a task and confirm Today/Board/Stats update.
- Switch status from detail and from board flow.
- Complete a task from Focus.
- Add subtasks and toggle them.
- Export data, clear data, import data.
- Confirm clear-all requires a second confirmation.
- Check mobile viewport around 375px wide and desktop centered preview.

Automated checks for MVP:

- TypeScript build.
- Lint if the scaffold includes linting.

## Open Decisions

The provided reference resolves the main visual direction. Implementation should prioritize matching that high-fidelity mobile app feel over adding extra features.
