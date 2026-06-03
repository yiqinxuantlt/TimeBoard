# TimeBoard Data Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade TimeBoard's local data foundation so tasks can support Inbox, projects, focus minutes, and future review/template improvements without losing existing localStorage data.

**Architecture:** Keep the current React state shape simple, but move compatibility logic into storage utilities. Existing task data is normalized when loaded, and future exports use a versioned app-data payload that can still import older exports.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS, localStorage, lucide-react.

---

### Task 1: Extend Domain Types

**Files:**
- Modify: `src/types/task.ts`

- [ ] Add `inbox` to `TaskStatus`.
- [ ] Make `Task.date`, `Task.startTime`, and `Task.endTime` optional-friendly through empty-string compatibility.
- [ ] Add `projectId?: string` and `focusMinutes: number` to `Task`.
- [ ] Add `Project`, `TimeBoardAppData`, and export version 3 types.
- [ ] Keep existing V1/V2 export types so old backups continue to import.

### Task 2: Normalize Stored Data

**Files:**
- Modify: `src/utils/storage.ts`
- Modify: `src/data/sampleTasks.ts`

- [ ] Add default projects.
- [ ] Add `normalizeTask`, `normalizeProject`, and collection helpers.
- [ ] Map old untimed/no-date tasks into `status: "inbox"` when they have no date.
- [ ] Preserve old `todo | doing | done` statuses for dated tasks.
- [ ] Ensure all tasks have `focusMinutes`, `tags`, `subtasks`, timestamps, and valid priority.

### Task 3: Wire App State

**Files:**
- Modify: `src/App.tsx`

- [ ] Add localStorage state for projects.
- [ ] Normalize tasks, templates, reviews, and projects on initial load.
- [ ] Create new tasks with `focusMinutes: 0`.
- [ ] Move tasks to Inbox by clearing date/time and setting `status: "inbox"`.
- [ ] Scheduling an Inbox task should assign the target date and set `status: "todo"`.

### Task 4: Update Stats and Reschedule Logic

**Files:**
- Modify: `src/utils/taskStats.ts`
- Modify: `src/utils/reschedule.ts`

- [ ] Exclude `inbox` tasks from today timeline/date calculations unless they have a date.
- [ ] Treat `inbox` as a task-pool state, not a board column status.
- [ ] Keep overdue detection focused on dated, unfinished tasks.

### Task 5: Import/Export V3

**Files:**
- Modify: `src/utils/storage.ts`
- Modify: `src/App.tsx`
- Modify: `src/pages/SettingsPage.tsx` if labels need to mention projects.

- [ ] Export version 3 payloads with tasks, projects, templates, reviews, and settings.
- [ ] Import V1/V2 backups by normalizing them into the V3 app data shape.
- [ ] Import V3 backups with validation and default fallbacks.

### Task 6: Verify

**Files:**
- No source file changes.

- [ ] Run `npm run build`.
- [ ] Run `git status --short --branch`.
- [ ] Summarize what changed and any remaining UI work for the next batch.
