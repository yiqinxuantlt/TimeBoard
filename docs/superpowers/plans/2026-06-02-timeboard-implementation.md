# TimeBoard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the TimeBoard local-first mobile web app MVP with Today timeline, Kanban board, Focus timer, Stats, and Mine settings.

**Architecture:** Use a Vite React TypeScript app with a single top-level `App` state owner. Keep task data in typed utilities and persist it through `localStorage`; pages receive derived data and callbacks. Components stay small and visual, with task mutations centralized in `App.tsx`.

**Tech Stack:** React, TypeScript, Vite, Tailwind CSS through `@tailwindcss/vite`, localStorage, lucide-react.

---

## File Structure

- Create `package.json`: scripts and dependencies.
- Create `index.html`: Vite app entry.
- Create `vite.config.ts`: React and Tailwind Vite plugins.
- Create `tsconfig.json`: TypeScript compiler settings.
- Create `src/main.tsx`: React root mount.
- Create `src/App.tsx`: app state, navigation, sheets, task mutation handlers.
- Create `src/index.css`: Tailwind import, theme tokens, base app styling.
- Create `src/types/task.ts`: `Task`, `Subtask`, settings, tab, status, and priority types.
- Create `src/data/sampleTasks.ts`: first-run demo tasks matching the reference visual tone.
- Create `src/hooks/useLocalStorage.ts`: safe localStorage state hook.
- Create `src/utils/date.ts`: date formatting, week strip, today/week helpers.
- Create `src/utils/taskStats.ts`: completion, counts, grouping, sorting helpers.
- Create `src/utils/storage.ts`: import/export payload validation.
- Create `src/components/BottomNav.tsx`: fixed translucent bottom navigation.
- Create `src/components/Header.tsx`: reusable title/date header.
- Create `src/components/DateStrip.tsx`: current week selector.
- Create `src/components/ProgressCard.tsx`: dark gradient completion card with ring.
- Create `src/components/Timeline.tsx`: timed and untimed task sections.
- Create `src/components/TimelineTaskCard.tsx`: Today task card.
- Create `src/components/KanbanBoard.tsx`: dark board shell.
- Create `src/components/KanbanColumn.tsx`: status column.
- Create `src/components/KanbanCard.tsx`: board task card.
- Create `src/components/TaskBottomSheet.tsx`: add/edit form.
- Create `src/components/TaskDetailSheet.tsx`: details, status switch, edit, delete.
- Create `src/components/FocusTimer.tsx`: Pomodoro timer and controls.
- Create `src/components/StatsCard.tsx`: small stat tile.
- Create `src/pages/TodayPage.tsx`: Today screen composition.
- Create `src/pages/BoardPage.tsx`: Board screen composition.
- Create `src/pages/FocusPage.tsx`: Focus screen composition.
- Create `src/pages/StatsPage.tsx`: Stats screen composition.
- Create `src/pages/SettingsPage.tsx`: Mine local settings composition.

## Task 1: Scaffold React, TypeScript, Vite, Tailwind

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `src/main.tsx`
- Create: `src/index.css`

- [ ] **Step 1: Create package manifest**

Use this `package.json`:

```json
{
  "name": "timeboard",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@tailwindcss/vite": "latest",
    "@vitejs/plugin-react": "latest",
    "lucide-react": "latest",
    "react": "latest",
    "react-dom": "latest",
    "tailwindcss": "latest",
    "vite": "latest"
  },
  "devDependencies": {
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "typescript": "latest"
  }
}
```

- [ ] **Step 2: Install dependencies**

Run:

```bash
npm install
```

Expected: `node_modules` and `package-lock.json` are created without dependency errors.

- [ ] **Step 3: Create Vite and TypeScript entry files**

Use `vite.config.ts`:

```ts
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

Use `tsconfig.json`:

```json
{
  "compilerOptions": {
    "allowSyntheticDefaultImports": true,
    "composite": true,
    "jsx": "react-jsx",
    "lib": ["DOM", "DOM.Iterable", "ES2022"],
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "noEmit": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "skipLibCheck": true,
    "strict": true,
    "target": "ES2022",
    "useDefineForClassFields": true
  },
  "include": ["src"]
}
```

Use `index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>TimeBoard</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Use `src/main.tsx`:

```tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 4: Add global CSS tokens**

Use `src/index.css`:

```css
@import "tailwindcss";

:root {
  color: #111827;
  background: #eaf1fa;
  font-family:
    Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
    "Segoe UI", sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

* {
  box-sizing: border-box;
}

html {
  min-height: 100%;
}

body {
  min-height: 100vh;
  margin: 0;
  overflow-x: hidden;
}

button,
input,
select,
textarea {
  font: inherit;
}

button {
  cursor: pointer;
}

#root {
  min-height: 100vh;
}
```

- [ ] **Step 5: Add a temporary App shell and build**

Create `src/App.tsx`:

```tsx
export default function App() {
  return <div className="min-h-screen bg-[#EAF1FA] p-6 text-[#111827]">TimeBoard</div>;
}
```

Run:

```bash
npm run build
```

Expected: TypeScript and Vite build complete successfully.

- [ ] **Step 6: Commit scaffold**

```bash
git add package.json package-lock.json index.html vite.config.ts tsconfig.json src
git commit -m "feat: scaffold TimeBoard app"
```

## Task 2: Create Types, Sample Data, and Utilities

**Files:**
- Create: `src/types/task.ts`
- Create: `src/data/sampleTasks.ts`
- Create: `src/hooks/useLocalStorage.ts`
- Create: `src/utils/date.ts`
- Create: `src/utils/taskStats.ts`
- Create: `src/utils/storage.ts`

- [ ] **Step 1: Add task and app types**

Create `src/types/task.ts` with:

```ts
export type TaskStatus = "todo" | "doing" | "done";
export type TaskPriority = "low" | "medium" | "high";
export type AppTab = "today" | "board" | "focus" | "stats" | "settings";
export type ThemeSetting = "system" | "light" | "dark";

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  date: string;
  startTime: string;
  endTime: string;
  status: TaskStatus;
  priority: TaskPriority;
  tags: string[];
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface TimeBoardSettings {
  focusMinutes: number;
  theme: ThemeSetting;
}

export interface TimeBoardExport {
  exportedAt: string;
  settings: TimeBoardSettings;
  tasks: Task[];
  version: 1;
}
```

- [ ] **Step 2: Add safe localStorage hook**

Create `src/hooks/useLocalStorage.ts` with:

```ts
import { useEffect, useState } from "react";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    try {
      const stored = window.localStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // localStorage can fail in private or restricted browser modes.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
```

- [ ] **Step 3: Add date helpers**

Create `src/utils/date.ts` with functions named `toDateKey`, `getTodayKey`, `getWeekDays`, `formatChineseDate`, `isSameWeek`, and `sortByStartTime`. Use `Intl.DateTimeFormat("zh-CN")` for labels. `sortByStartTime` must place empty `startTime` values after timed tasks.

- [ ] **Step 4: Add task statistics helpers**

Create `src/utils/taskStats.ts` with functions named `getTasksForDate`, `getTimedTasks`, `getUntimedTasks`, `getStatusCounts`, `getCompletionRate`, `getWeeklyCompletedCount`, `getWeeklyCompletionRate`, `groupTasksByStatus`, and `getSubtaskProgress`. Use `done` status for task completion and completed subtasks divided by total subtasks for subtask progress.

- [ ] **Step 5: Add import/export validation**

Create `src/utils/storage.ts` with:

```ts
import type { Task, TimeBoardExport, TimeBoardSettings } from "../types/task";

export const TASKS_STORAGE_KEY = "timeboard.tasks";
export const SETTINGS_STORAGE_KEY = "timeboard.settings";

export const defaultSettings: TimeBoardSettings = {
  focusMinutes: 25,
  theme: "light",
};

export function createExportPayload(tasks: Task[], settings: TimeBoardSettings): TimeBoardExport {
  return {
    exportedAt: new Date().toISOString(),
    settings,
    tasks,
    version: 1,
  };
}

export function parseImportPayload(raw: string): TimeBoardExport {
  const parsed = JSON.parse(raw) as Partial<TimeBoardExport>;
  if (parsed.version !== 1 || !Array.isArray(parsed.tasks) || !parsed.settings) {
    throw new Error("invalid_timeboard_export");
  }
  return parsed as TimeBoardExport;
}
```

- [ ] **Step 6: Add sample tasks**

Create `src/data/sampleTasks.ts` exporting `createSampleTasks(todayKey: string): Task[]`. Include at least five tasks that match the reference content style: `应用光学第五章习题`, `Keil C51 显示问题调试`, `今日复盘与明日计划`, `实验报告初稿`, and one untimed review task.

- [ ] **Step 7: Build and commit utilities**

Run:

```bash
npm run build
```

Expected: build passes. Then commit:

```bash
git add src/types src/data src/hooks src/utils
git commit -m "feat: add TimeBoard data utilities"
```

## Task 3: Build App State Shell and Bottom Navigation

**Files:**
- Modify: `src/App.tsx`
- Create: `src/components/BottomNav.tsx`
- Create: `src/components/Header.tsx`

- [ ] **Step 1: Implement `BottomNav`**

Create `BottomNav` with five buttons: `今日`, `看板`, `专注`, `统计`, `我的`. Use lucide icons `Home`, `ListTodo`, `Clock`, `TrendingUp`, `UserCircle`. Active tab uses blue text and a pale blue icon surface; inactive items use muted gray.

- [ ] **Step 2: Implement `Header`**

Create a compact header component with props `eyebrow`, `title`, optional `action`, and optional `dark`. It renders left-aligned text and a right-side action button when passed.

- [ ] **Step 3: Replace temporary App with real state shell**

In `App.tsx`, own these states:

```ts
const [tasks, setTasks] = useLocalStorage<Task[]>(TASKS_STORAGE_KEY, createSampleTasks(getTodayKey()));
const [settings, setSettings] = useLocalStorage<TimeBoardSettings>(SETTINGS_STORAGE_KEY, defaultSettings);
const [activeTab, setActiveTab] = useState<AppTab>("today");
const [selectedDate, setSelectedDate] = useState(getTodayKey());
const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
const [isTaskSheetOpen, setTaskSheetOpen] = useState(false);
```

Add handlers named `addTask`, `updateTask`, `deleteTask`, `completeTask`, `changeTaskStatus`, and `toggleSubtask`.

- [ ] **Step 4: Add temporary tab verification panels**

Render five named panels for `today`, `board`, `focus`, `stats`, and `settings`, each with its Chinese tab title and one sentence describing the screen it will become. Keep `BottomNav` visible for all tabs so navigation can be verified before full page composition.

- [ ] **Step 5: Build and commit shell**

Run:

```bash
npm run build
```

Expected: build passes. Then commit:

```bash
git add src/App.tsx src/components/BottomNav.tsx src/components/Header.tsx
git commit -m "feat: add app shell navigation"
```

## Task 4: Implement Today Page

**Files:**
- Create: `src/components/DateStrip.tsx`
- Create: `src/components/ProgressCard.tsx`
- Create: `src/components/Timeline.tsx`
- Create: `src/components/TimelineTaskCard.tsx`
- Create: `src/pages/TodayPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create `ProgressCard`**

Render a dark gradient card with completion percent, completed/total summary, suggestion text, and an SVG circular ring. For empty totals show `0%` and text `还没有安排任务，先添加一项今天要做的事。`.

- [ ] **Step 2: Create `DateStrip`**

Render seven date pills for the selected week. Button labels use weekday and day number. The selected date pill uses `#4F7CFF`; all buttons meet 44px touch size.

- [ ] **Step 3: Create `TimelineTaskCard`**

Render title, description, status pill, priority pill, tags, and subtask progress. High priority uses a soft red background with `#FF6B7A` text; status uses distinct color and text.

- [ ] **Step 4: Create `Timeline`**

Accept `timedTasks`, `untimedTasks`, `onOpenTask`, and `onCompleteTask`. Timed rows show time on the left, rail/dot in the middle, and a task card on the right. Untimed tasks render under `未安排任务`.

- [ ] **Step 5: Create `TodayPage`**

Compose `Header`, `ProgressCard`, `DateStrip`, a segmented control for `时间轴` and `状态`, `Timeline`, status overview cards, and a floating add button. Use the reference layout: soft blue background, rounded white task cards, prominent completion card.

- [ ] **Step 6: Wire Today into App**

Pass selected date, tasks, and callbacks from `App.tsx`. Floating add opens `TaskBottomSheet` in create mode with `selectedDate` prefilled once Task 6 is present.

- [ ] **Step 7: Build and commit Today**

Run:

```bash
npm run build
```

Expected: build passes. Then commit:

```bash
git add src/App.tsx src/components/DateStrip.tsx src/components/ProgressCard.tsx src/components/Timeline.tsx src/components/TimelineTaskCard.tsx src/pages/TodayPage.tsx
git commit -m "feat: build today timeline"
```

## Task 5: Implement Board Page

**Files:**
- Create: `src/components/KanbanBoard.tsx`
- Create: `src/components/KanbanColumn.tsx`
- Create: `src/components/KanbanCard.tsx`
- Create: `src/pages/BoardPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create `KanbanCard`**

Render each task card with title, description, date/time, priority, tags, and subtask checklist preview. The card is a button that opens task detail. Add a small colored priority dot so color is not the only cue.

- [ ] **Step 2: Create `KanbanColumn`**

Render one status column with title, count badge, and cards. Use labels `待处理`, `进行中`, `已完成`. Empty columns show `这里暂时没有任务`.

- [ ] **Step 3: Create `KanbanBoard`**

Render horizontally scrollable columns on phone width. Use white cards inside a dark blue/purple workbench surface. Keep columns wide enough to read cards without cramped text.

- [ ] **Step 4: Create `BoardPage`**

Render dark gradient page, header `任务看板`, add button, metric cards for total tasks and weekly completion rate, segmented buttons `今天` and `全部任务`, and `KanbanBoard`.

- [ ] **Step 5: Wire Board into App**

Board filters tasks by selected board filter and opens detail sheet on card click. The add button opens the task form with today's date.

- [ ] **Step 6: Build and commit Board**

Run:

```bash
npm run build
```

Expected: build passes. Then commit:

```bash
git add src/App.tsx src/components/KanbanBoard.tsx src/components/KanbanColumn.tsx src/components/KanbanCard.tsx src/pages/BoardPage.tsx
git commit -m "feat: build task board"
```

## Task 6: Implement Task Bottom Sheet and Detail Sheet

**Files:**
- Create: `src/components/TaskBottomSheet.tsx`
- Create: `src/components/TaskDetailSheet.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create `TaskBottomSheet`**

Build a bottom sheet with scrim, drag handle, title field, description field, date, start time, end time, status segmented control, priority segmented control, tags input, subtasks editor, cancel button, and primary submit button. Validation message for empty title is `请输入任务标题`.

- [ ] **Step 2: Implement tags and subtasks form behavior**

Tags input stores comma-separated tags and trims empty values. Subtasks render editable text rows with remove buttons and an `添加子任务` button.

- [ ] **Step 3: Create `TaskDetailSheet`**

Show task title, description, schedule, status, priority, tags, subtask progress ring, subtask checklist, and action buttons: `编辑`, `标记完成`, `删除`. Status buttons change between `待处理`, `进行中`, and `已完成`.

- [ ] **Step 4: Wire sheets into App**

Use `selectedTaskId` for details and `editingTaskId` plus `isTaskSheetOpen` for create/edit mode. Delete and clear actions use `window.confirm` with Chinese confirmation text. Task add/update stamps `createdAt` and `updatedAt`.

- [ ] **Step 5: Build and commit sheets**

Run:

```bash
npm run build
```

Expected: build passes. Then commit:

```bash
git add src/App.tsx src/components/TaskBottomSheet.tsx src/components/TaskDetailSheet.tsx
git commit -m "feat: add task sheets"
```

## Task 7: Implement Focus Page

**Files:**
- Create: `src/components/FocusTimer.tsx`
- Create: `src/pages/FocusPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create `FocusTimer`**

Implement a timer that receives `minutes`, `taskTitle`, `onCompleteTask`, and `disabled`. Use `setInterval` while running. Controls are `开始`, `暂停`, `重置`, and `完成任务`.

- [ ] **Step 2: Create `FocusPage`**

Show selected active task if one exists; otherwise show a list of todo/doing tasks to choose from. The page uses light cards with a strong circular timer visual.

- [ ] **Step 3: Wire focus task selection**

In `App.tsx`, store focus task id and allow Today/Board detail to set focus task through a `开始专注` action if the detail sheet includes it.

- [ ] **Step 4: Build and commit Focus**

Run:

```bash
npm run build
```

Expected: build passes. Then commit:

```bash
git add src/App.tsx src/components/FocusTimer.tsx src/pages/FocusPage.tsx
git commit -m "feat: add focus timer"
```

## Task 8: Implement Stats and Mine Pages

**Files:**
- Create: `src/components/StatsCard.tsx`
- Create: `src/pages/StatsPage.tsx`
- Create: `src/pages/SettingsPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create `StatsCard`**

Render a compact card with icon, label, value, and optional accent color. Use consistent white surface, 18px radius, and soft shadow.

- [ ] **Step 2: Create `StatsPage`**

Render today completion rate, today completed count, this week completed count, and counts for todo/doing/done. Use `StatsCard` and a small status summary strip.

- [ ] **Step 3: Create `SettingsPage`**

Render local settings only: theme select, export button, import file input, clear data button, and about card. Do not include account, login, registration, phone, email, or cloud copy.

- [ ] **Step 4: Implement export/import/clear handlers in App**

Export downloads a JSON file named `timeboard-export-YYYY-MM-DD.json`. Import parses through `parseImportPayload`. Invalid import shows `导入失败：请选择 TimeBoard 导出的 JSON 文件`. Clear all uses confirmation text `确认清空全部 TimeBoard 本地数据吗？此操作无法撤销。`.

- [ ] **Step 5: Build and commit Stats/Mine**

Run:

```bash
npm run build
```

Expected: build passes. Then commit:

```bash
git add src/App.tsx src/components/StatsCard.tsx src/pages/StatsPage.tsx src/pages/SettingsPage.tsx
git commit -m "feat: add stats and local settings"
```

## Task 9: Visual Polish and Browser Verification

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/index.css`
- Modify: `src/components/BottomNav.tsx`
- Modify: `src/components/ProgressCard.tsx`
- Modify: `src/components/Timeline.tsx`
- Modify: `src/components/KanbanBoard.tsx`
- Modify: `src/components/TaskBottomSheet.tsx`
- Modify: `src/components/TaskDetailSheet.tsx`
- Modify: `src/pages/TodayPage.tsx`
- Modify: `src/pages/BoardPage.tsx`

- [ ] **Step 1: Start dev server**

Run:

```bash
npm run dev -- --host 127.0.0.1
```

Expected: Vite prints a local URL, usually `http://127.0.0.1:5173/`.

- [ ] **Step 2: Verify mobile viewport**

Open the local URL in the in-app browser. Check a 375px mobile viewport and confirm:

- Today completion card is prominent.
- Timeline time labels, rail, dots, and cards align cleanly.
- Board has dark workbench styling and horizontal columns.
- Bottom nav does not cover the last list item.
- Add and detail sheets fit on screen and scroll when content is tall.

- [ ] **Step 3: Verify data behavior**

Use the app manually:

- Add a task with time and tags.
- Refresh the page and confirm the task remains.
- Edit title, status, priority, and subtasks.
- Complete from detail and from Focus.
- Export data, clear all data, import exported data.

- [ ] **Step 4: Fix visible issues**

If text overflows, reduce the local component font size or allow wrapping. If a button is below 44px height, increase its padding. If the Board page loses contrast, darken the background or make cards more opaque.

- [ ] **Step 5: Final build and commit**

Run:

```bash
npm run build
```

Expected: build passes. Then commit:

```bash
git add src package.json package-lock.json index.html vite.config.ts tsconfig.json
git commit -m "polish: refine TimeBoard mobile experience"
```

## Self-Review Notes

- Spec coverage: all five pages, localStorage persistence, task CRUD, status switching, subtasks, import/export, clear confirmation, and no-account Mine page are covered.
- Visual coverage: Today light timeline, Board dark workbench, bottom nav, floating add, task sheets, colored status/priority labels, and mobile-first layout are covered.
- Type consistency: task fields match the design spec exactly; status values are `todo`, `doing`, `done`; priority values are `low`, `medium`, `high`; storage keys are `timeboard.tasks` and `timeboard.settings`.
- Verification coverage: build checks plus manual mobile browser checks and persistence checks are included.
