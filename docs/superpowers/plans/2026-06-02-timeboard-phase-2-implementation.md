# TimeBoard Phase 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add automatic rescheduling, Inbox, daily reviews, task templates, and full local data import/export to TimeBoard.

**Architecture:** Keep the current React state-owner pattern in `App.tsx`, but add local collections for daily reviews and task templates. Derive overdue and Inbox lists from task data through utilities, then pass scheduling/review/template callbacks into page components. All data remains in browser `localStorage`.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS, localStorage, lucide-react.

---

## File Structure

- Modify `src/types/task.ts`: add `DailyReview`, `TaskTemplate`, and versioned export types.
- Modify `src/utils/storage.ts`: add new storage keys, version 2 export/import, validation, and default templates.
- Create `src/utils/reschedule.ts`: overdue and Inbox derivation plus scheduling helpers.
- Create `src/utils/reviewStats.ts`: recent review sorting and date review lookup.
- Create `src/utils/templates.ts`: template-to-task draft helpers.
- Create `src/components/RescheduleCard.tsx`: Today overdue card.
- Create `src/components/InboxSection.tsx`: Inbox cards, filters, schedule actions.
- Create `src/components/DailyReviewSheet.tsx`: daily review bottom sheet.
- Create `src/components/TemplatePickerSheet.tsx`: template picker bottom sheet.
- Modify `src/components/TaskBottomSheet.tsx`: add template picker entry and allow date/time to remain empty.
- Modify `src/components/TaskDetailSheet.tsx`: add save-as-template action.
- Modify `src/pages/TodayPage.tsx`: show reschedule card, Inbox, and review entry.
- Modify `src/pages/BoardPage.tsx`: add compact Inbox strip/section.
- Modify `src/pages/StatsPage.tsx`: show recent 7 review records.
- Modify `src/pages/SettingsPage.tsx`: keep full data import/export controls.
- Modify `src/App.tsx`: own reviews/templates state and wire all new actions.

## Task 1: Extend Local Data Model

**Files:**
- Modify: `src/types/task.ts`
- Modify: `src/utils/storage.ts`
- Create: `src/utils/templates.ts`

- [ ] **Step 1: Add Phase 2 types**

Add `DailyReview`, `TaskTemplate`, `TimeBoardExportV1`, `TimeBoardExportV2`, and `TimeBoardExport` to `src/types/task.ts`. Keep existing `Task` fields unchanged and allow empty `date/startTime/endTime` strings.

- [ ] **Step 2: Add storage keys and default templates**

In `src/utils/storage.ts`, add `REVIEWS_STORAGE_KEY = "timeboard.dailyReviews"` and `TEMPLATES_STORAGE_KEY = "timeboard.taskTemplates"`. Add `defaultTaskTemplates` containing `学习复习`, `代码调试`, `实验报告`, and `每日复盘`.

- [ ] **Step 3: Upgrade export payload**

Change `createExportPayload` to accept `tasks`, `settings`, `dailyReviews`, and `taskTemplates`, and return a version 2 object:

```ts
{
  version: 2,
  exportedAt: new Date().toISOString(),
  tasks,
  settings,
  dailyReviews,
  taskTemplates
}
```

- [ ] **Step 4: Support version 1 and version 2 imports**

Update `parseImportPayload` so version 1 imports tasks/settings and fills `dailyReviews: []`, `taskTemplates: defaultTaskTemplates`; version 2 validates and imports all collections.

- [ ] **Step 5: Add template helper**

Create `src/utils/templates.ts` with `templateToDraft(template, date)` that returns a `TaskDraft` using template fields, empty times, `status: "todo"`, cloned subtasks, and the supplied date.

- [ ] **Step 6: Build**

Run:

```bash
npm run build
```

Expected: build passes.

## Task 2: Add Reschedule and Inbox Utilities/UI

**Files:**
- Create: `src/utils/reschedule.ts`
- Create: `src/components/RescheduleCard.tsx`
- Create: `src/components/InboxSection.tsx`
- Modify: `src/pages/TodayPage.tsx`
- Modify: `src/pages/BoardPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Add derivation helpers**

Create helpers:

- `getOverdueTasks(tasks, todayKey)`: tasks with non-empty date earlier than today and status not `done`.
- `getInboxTasks(tasks)`: tasks with empty date or empty startTime and status not `done`.
- `getTomorrowKey(todayKey)`: next date key.

- [ ] **Step 2: Add `RescheduleCard`**

Render overdue tasks with title, old date, priority, description preview, and buttons `今天`, `明天`, `暂不处理`.

- [ ] **Step 3: Add `InboxSection`**

Render lightweight Inbox cards with priority and tag filters. Each card supports `今天`, `明天`, and `指定日期` through a native date input.

- [ ] **Step 4: Wire Today**

Today page receives overdue tasks, inbox tasks, and scheduling callbacks. It renders `RescheduleCard` above `ProgressCard` and `InboxSection` below timeline/status.

- [ ] **Step 5: Wire Board**

Board page receives Inbox tasks and scheduling callbacks. It renders a compact Inbox section above the Kanban board.

- [ ] **Step 6: Add App scheduling actions**

Add `scheduleTask(taskId, date)` and `moveTaskToInbox(taskId)` in `App.tsx`. Scheduling sets date and updates `updatedAt`; moving to Inbox clears date, startTime, and endTime.

- [ ] **Step 7: Build**

Run `npm run build`. Expected: build passes.

## Task 3: Add Daily Reviews

**Files:**
- Create: `src/components/DailyReviewSheet.tsx`
- Create: `src/utils/reviewStats.ts`
- Modify: `src/pages/TodayPage.tsx`
- Modify: `src/pages/StatsPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Add review utilities**

Create `getReviewForDate(reviews, date)` and `getRecentReviews(reviews, limit)` in `src/utils/reviewStats.ts`.

- [ ] **Step 2: Add `DailyReviewSheet`**

Bottom sheet shows completed count, unfinished count, completion rate, and fields `今日总结`, `卡住的问题`, `明日重点`. Save creates or updates one review per date.

- [ ] **Step 3: Add Today review entry**

Today page shows a compact `每日复盘` card near the bottom that opens the review sheet for selected date.

- [ ] **Step 4: Add Stats recent reviews**

Stats page receives reviews and tasks. Add `最近 7 天复盘` list with date, completion rate, and summary preview.

- [ ] **Step 5: Wire App review state**

Add `dailyReviews` state through `useLocalStorage`, `saveDailyReview`, selected review date state, and `DailyReviewSheet`.

- [ ] **Step 6: Build**

Run `npm run build`. Expected: build passes.

## Task 4: Add Task Templates

**Files:**
- Create: `src/components/TemplatePickerSheet.tsx`
- Modify: `src/components/TaskBottomSheet.tsx`
- Modify: `src/components/TaskDetailSheet.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Add template picker**

Render template cards with title, description, tags, priority, and subtask count. Selecting a template calls `onSelectTemplate(template)`.

- [ ] **Step 2: Update task form**

Add a `从模板创建` button to `TaskBottomSheet`. It opens `TemplatePickerSheet` and fills title, description, priority, tags, and subtasks while preserving current date/time.

- [ ] **Step 3: Add save-as-template action**

Task detail sheet gets `保存为模板`. It calls `saveTaskAsTemplate(taskId)`.

- [ ] **Step 4: Wire App templates state**

Add `taskTemplates` state initialized from `defaultTaskTemplates`. Add `saveTaskAsTemplate` that stores title, description, priority, tags, cloned subtasks, timestamps, and `isDefault: false`.

- [ ] **Step 5: Build**

Run `npm run build`. Expected: build passes.

## Task 5: Upgrade Import/Export, Verify, and Polish

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/pages/SettingsPage.tsx`
- Modify as needed: Phase 2 components and pages

- [ ] **Step 1: Wire full export**

Export `tasks`, `settings`, `dailyReviews`, and `taskTemplates` using version 2 payload.

- [ ] **Step 2: Wire full import**

Import applies all validated collections. Version 1 imports should preserve compatibility and seed default templates.

- [ ] **Step 3: Wire clear-all**

Clear tasks, settings, daily reviews, templates, selected task, focus task, and open sheets after second confirmation.

- [ ] **Step 4: Browser verification**

Use the local app at `http://localhost:5173/` and verify:

- Overdue unfinished task appears in `待重排任务`.
- Overdue task can be scheduled today/tomorrow or moved to Inbox.
- Inbox task can be scheduled today/tomorrow/specific date.
- Daily review saves and appears in Stats.
- Default template creates a task.
- Existing task can be saved as template.
- Export includes version 2 local data.
- Mine page contains no account/login copy.

- [ ] **Step 5: Final build and commit**

Run:

```bash
npm run build
git status --short
```

Expected: build passes and only intended files are changed. Commit with:

```bash
git add src docs/superpowers/plans/2026-06-02-timeboard-phase-2-implementation.md
git commit -m "feat: add TimeBoard phase 2 planning features"
```

## Self-Review Notes

- Spec coverage: auto-reschedule, Inbox, reviews, templates, full import/export, clear confirmation, and no-account requirement are covered.
- Type consistency: `Task` remains compatible; new collections are `DailyReview[]` and `TaskTemplate[]`.
- Verification: build plus mobile browser checks cover the requested feature paths.
