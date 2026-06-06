# TimeBoard AI Planner Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-direct AI planning assistant for TimeBoard.

**Architecture:** Add a separate AI settings store, a focused AI API utility, two bottom-sheet components, and small integrations in App, TodayPage, SettingsPage, and TaskDetailSheet. AI suggestions are previewed and only applied after user confirmation.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS, localStorage, OpenAI-compatible chat completions API.

---

### Task 1: AI Types And Storage

**Files:**
- Modify: `src/types/task.ts`
- Modify: `src/utils/storage.ts`

- [ ] Add `AiSettings`, `AiPlanSuggestion`, `AiTaskUpdateSuggestion`, and `AiSubtaskSuggestion` types.
- [ ] Add `AI_SETTINGS_STORAGE_KEY`, `defaultAiSettings`, and `normalizeAiSettings`.
- [ ] Keep AI settings separate from export/import payloads so API keys are not exported.

### Task 2: AI API Utility

**Files:**
- Create: `src/utils/aiPlanner.ts`

- [ ] Implement OpenAI-compatible chat completion requests.
- [ ] Implement JSON extraction from normal text and fenced code blocks.
- [ ] Implement connection test.
- [ ] Implement today planning and task breakdown request helpers.
- [ ] Make network and CORS failures return clear messages.

### Task 3: AI Settings UI

**Files:**
- Modify: `src/pages/SettingsPage.tsx`
- Modify: `src/components/DesktopWorkspace.tsx`
- Modify: `src/App.tsx`

- [ ] Add AI setting props to settings views.
- [ ] Add mobile AI settings card with enable switch, base URL, model, API key, and test button.
- [ ] Add desktop AI settings controls for consistency.
- [ ] Store settings through the existing `useLocalStorage` pattern.

### Task 4: Today AI Planning Sheet

**Files:**
- Create: `src/components/AiPlanningSheet.tsx`
- Modify: `src/pages/TodayPage.tsx`
- Modify: `src/App.tsx`

- [ ] Add an AI planning entry card on the Today page.
- [ ] Generate suggestions from selected-day tasks, inbox tasks, and overdue tasks.
- [ ] Preview summary, principles, and per-task update cards.
- [ ] Apply task updates only after the user taps the apply button.

### Task 5: Task Detail AI Breakdown

**Files:**
- Create: `src/components/AiSubtaskSheet.tsx`
- Modify: `src/components/TaskDetailSheet.tsx`
- Modify: `src/App.tsx`

- [ ] Add an AI breakdown action in task details.
- [ ] Preview suggested subtasks.
- [ ] Apply suggested subtasks by appending unique unfinished subtasks to the task.

### Task 6: Verification

**Files:**
- No source changes expected.

- [ ] Run `npm run build`.
- [ ] Start or reuse the local dev server.
- [ ] Manually check Settings, Today AI planning sheet, and Task Detail AI breakdown sheet.
- [ ] Confirm unrelated untracked files are not staged.

