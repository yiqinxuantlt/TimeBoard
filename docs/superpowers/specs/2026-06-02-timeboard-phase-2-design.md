# TimeBoard Phase 2 Design Spec

Date: 2026-06-02

## Goal

Phase 2 enhances the existing local-only TimeBoard app with automatic rescheduling, an Inbox task pool, daily reviews, task templates, and full-data import/export. The app remains personal-use only: no account, no login, no backend, no cloud sync, and no collaboration.

## Existing Context

The current app is a React + TypeScript + Vite + Tailwind CSS mobile-first app. `App.tsx` owns task state and persists tasks/settings to `localStorage`. The app already has Today, Board, Focus, Stats, and Mine pages, plus task add/edit/detail bottom sheets.

Phase 2 should extend this structure rather than rewrite it.

## Product Decisions

### Auto-Reschedule Rule

Any task whose `date` is earlier than today and whose `status` is not `done` is considered overdue and appears in the "待重排任务" area on the Today page.

Actions:

- `安排到今天`: update the same task's `date` to today.
- `安排到明天`: update the same task's `date` to tomorrow.
- `暂不处理`: clear `date`, `startTime`, and `endTime`, moving the same task into Inbox.

The task is not copied. It keeps its title, description, tags, priority, status, and subtasks.

### Inbox Rule

Inbox contains tasks without a date or without a start time. This means:

- `date === ""` always belongs to Inbox.
- `date !== ""` but `startTime === ""` also appears in Inbox as an unscheduled task.

Inbox tasks can be scheduled to today, tomorrow, or a specific date. Scheduling sets `date`; if the task still has no time, it remains a date-only unscheduled task and can also appear under Today’s "未安排任务".

### Project Filtering

The current data model does not have a project field. For Phase 2, "项目" filtering uses tags as the practical project grouping. This avoids adding a separate project system before it is truly needed.

## Data Model Changes

Existing `Task` remains compatible:

- `date`, `startTime`, and `endTime` stay strings.
- Empty strings are valid for Inbox and unscheduled tasks.

New types:

- `DailyReview`
  - `id`
  - `date`
  - `summary`
  - `blockers`
  - `tomorrowFocus`
  - `createdAt`
  - `updatedAt`

- `TaskTemplate`
  - `id`
  - `title`
  - `description`
  - `priority`
  - `tags`
  - `subtasks`
  - `createdAt`
  - `updatedAt`
  - `isDefault`

Settings can stay unchanged in this phase.

Storage keys:

- Existing: `timeboard.tasks`
- Existing: `timeboard.settings`
- New: `timeboard.dailyReviews`
- New: `timeboard.taskTemplates`

Export payload upgrades to include:

- `version: 2`
- `tasks`
- `settings`
- `dailyReviews`
- `taskTemplates`
- `exportedAt`

Import should accept both version 1 and version 2 payloads:

- Version 1 imports tasks/settings and creates default reviews/templates.
- Version 2 imports all collections after validation.

## Today Page

Add a "待重排任务" card near the top, below the header and above the completion card.

Display rules:

- Only show it when overdue unfinished tasks exist.
- Header copy: `待重排任务`.
- Supporting copy: `这些任务早于今天，还没有完成。`
- Each item shows title, old date, priority, and short description.
- Actions per item: `今天`, `明天`, `暂不处理`.

Add Inbox section after the timeline/status area:

- Title: `任务池 Inbox`.
- Lightweight cards so the time axis remains the visual focus.
- Filter controls: priority, tag/project.
- Actions: `今天`, `明天`, `指定日期`.
- Specific-date scheduling can use a native date input inside the card or an inline small control.

Add daily review entry:

- A compact evening-style card or button near the bottom of Today.
- Opens DailyReviewSheet for the selected date.

Add template entry in the add-task flow:

- Add task bottom sheet gets a `从模板创建` button.
- Tapping opens TemplatePickerSheet.

## Board Page

Add a lightweight Inbox area above or below the Kanban columns:

- It should not visually compete with the dark Kanban workbench.
- It can be a horizontal strip of small cards.
- Provide the same scheduling actions as the Today Inbox.

Board Kanban columns should continue to show tasks grouped by status. Inbox tasks can still appear on the board when viewing all tasks, but the Inbox strip gives them a clearer scheduling workflow.

## Daily Review

DailyReviewSheet is a bottom sheet optimized for evening use:

- Shows today completed task count.
- Shows today unfinished task count.
- Shows today completion rate.
- Textarea fields:
  - `今日总结`
  - `卡住的问题`
  - `明日重点`
- Save action persists to `timeboard.dailyReviews`.

If a review already exists for the date, the sheet edits it instead of creating a duplicate.

Stats page adds "最近 7 天复盘":

- List the seven most recent dates that have reviews.
- Each record shows date, completion rate snapshot computed live from tasks for that date, and the first line/short preview of the summary.

## Task Templates

Default templates:

- `学习复习`
- `代码调试`
- `实验报告`
- `每日复盘`

TemplatePickerSheet:

- Opens from TaskBottomSheet.
- Shows default and user-saved templates as selectable cards.
- Selecting a template fills title, description, tags, priority, and subtasks.
- Does not overwrite the selected date/time unless the user chooses those fields separately.

Saving a task as a template:

- Add action in TaskDetailSheet: `保存为模板`.
- Template stores title, description, tags, priority, and subtasks.
- Template does not store task status, date, startTime, or endTime.

## Mine Page

Keep import/export/clear in Mine.

Changes:

- Export now writes the full version 2 local data package.
- Import validates all included collections before applying data.
- Clear all data removes tasks, settings, daily reviews, and task templates.
- Clear all still requires second confirmation.

The Mine page must still not mention login, registration, account, phone number, email binding, membership, or cloud sync.

## Components To Add

- `RescheduleCard`
- `InboxSection`
- `DailyReviewSheet`
- `TemplatePickerSheet`

Components to update:

- `TaskBottomSheet`
- `TaskDetailSheet`
- `TodayPage`
- `BoardPage`
- `StatsPage`
- `SettingsPage`
- `App`

Utilities to add/update:

- `utils/reschedule.ts`
- `utils/reviewStats.ts`
- `utils/templates.ts`
- `utils/storage.ts`
- `utils/taskStats.ts`
- `types/task.ts`

## Error Handling

- Import invalid JSON: show existing import error style.
- Import version unsupported: reject with clear message.
- Empty review fields are allowed; saving an empty review is allowed if the user wants a record.
- Template creation requires a non-empty title.
- Scheduling to a specific date requires a valid date string.

## UI Quality Requirements

- Keep high-fidelity mobile app style.
- Today page completion card remains the strongest visual element.
- Reschedule card is noticeable but smaller than the completion card.
- Inbox cards are light and compact.
- Daily review sheet uses calm surfaces and large text fields for quick evening typing.
- Template picker uses bottom-sheet card selection, not browser prompts.
- All controls meet mobile touch size expectations.

## Verification

Manual checks:

- Create a past unfinished task and confirm it appears in "待重排任务".
- Schedule overdue task to today and tomorrow.
- Move overdue task to Inbox with `暂不处理`.
- Create a task without date/time and confirm it appears in Inbox.
- Schedule Inbox task to today, tomorrow, and specified date.
- Filter Inbox by priority and tag/project.
- Fill and save a daily review; reopen and edit it.
- Confirm Stats shows recent review records.
- Create task from each default template.
- Save an existing task as a template and create a new task from it.
- Export data and confirm JSON includes tasks, settings, reviews, and templates.
- Import exported data and confirm all collections restore.
- Clear all data with confirmation and confirm all collections reset.

Automated checks:

- `npm run build`

## Out Of Scope

- Cloud sync.
- Account/login.
- Push notifications.
- Calendar integration.
- Drag-and-drop Kanban.
- A separate project management model beyond tag-based project filtering.
