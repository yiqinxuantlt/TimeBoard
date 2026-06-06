import { useEffect, useMemo, useState } from "react";
import { AiPlanningSheet } from "./components/AiPlanningSheet";
import { AiSubtaskSheet } from "./components/AiSubtaskSheet";
import { BottomNav } from "./components/BottomNav";
import { DailyReviewSheet } from "./components/DailyReviewSheet";
import { DesktopInspector } from "./components/DesktopInspector";
import { DesktopSidebar } from "./components/DesktopSidebar";
import { DesktopWorkspace } from "./components/DesktopWorkspace";
import { TaskBottomSheet } from "./components/TaskBottomSheet";
import { TaskDetailSheet } from "./components/TaskDetailSheet";
import { createSampleTasks } from "./data/sampleTasks";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { BoardPage } from "./pages/BoardPage";
import { FocusPage } from "./pages/FocusPage";
import { SettingsPage } from "./pages/SettingsPage";
import { StatsPage } from "./pages/StatsPage";
import { TodayPage } from "./pages/TodayPage";
import type {
  AiPlanSuggestion,
  AiSettings,
  AiSubtaskSuggestion,
  AppTab,
  AiNewTaskSuggestion,
  DailyReview,
  DailyReviewDraft,
  Project,
  Subtask,
  Task,
  TaskDraft,
  TaskStatus,
  TaskTemplate,
  TimeBoardSettings,
} from "./types/task";
import { generateAiPlan, generateAiSubtasks, isAiConfigured, testAiConnection } from "./utils/aiPlanner";
import { getTodayKey } from "./utils/date";
import { getInboxTasks, getOverdueTasks, getTomorrowKey } from "./utils/reschedule";
import { getReviewForDate } from "./utils/reviewStats";
import {
  createExportPayload,
  completeDailyReviewDraft,
  defaultProjects,
  defaultSettings,
  defaultTaskTemplates,
  normalizeDailyReviews,
  normalizeProjects,
  normalizeSettings,
  normalizeTaskTemplates,
  normalizeTasks,
  parseImportPayload,
  PROJECTS_STORAGE_KEY,
  REVIEWS_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
  TASKS_STORAGE_KEY,
  TEMPLATES_STORAGE_KEY,
  AI_SETTINGS_STORAGE_KEY,
  defaultAiSettings,
  normalizeAiSettings,
} from "./utils/storage";
import { getCompletionRate, getStatusCounts, getTasksForDate } from "./utils/taskStats";
import { taskToTemplate } from "./utils/templates";

export default function App() {
  const todayKey = getTodayKey();
  const tomorrowKey = getTomorrowKey(todayKey);
  const [tasks, setTasks] = useLocalStorage<Task[]>(
    TASKS_STORAGE_KEY,
    createSampleTasks(todayKey),
    normalizeTasks,
  );
  const [settings, setSettings] = useLocalStorage<TimeBoardSettings>(
    SETTINGS_STORAGE_KEY,
    defaultSettings,
    normalizeSettings,
  );
  const [dailyReviews, setDailyReviews] = useLocalStorage<DailyReview[]>(
    REVIEWS_STORAGE_KEY,
    [],
    normalizeDailyReviews,
  );
  const [taskTemplates, setTaskTemplates] = useLocalStorage<TaskTemplate[]>(
    TEMPLATES_STORAGE_KEY,
    defaultTaskTemplates,
    normalizeTaskTemplates,
  );
  const [projects, setProjects] = useLocalStorage<Project[]>(
    PROJECTS_STORAGE_KEY,
    defaultProjects,
    normalizeProjects,
  );
  const [aiSettings, setAiSettings] = useLocalStorage<AiSettings>(
    AI_SETTINGS_STORAGE_KEY,
    defaultAiSettings,
    normalizeAiSettings,
  );
  const [activeTab, setActiveTab] = useState<AppTab>("today");
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const [sheetDefaultDate, setSheetDefaultDate] = useState(todayKey);
  const [isTaskSheetOpen, setTaskSheetOpen] = useState(false);
  const [reviewDate, setReviewDate] = useState<string | null>(null);
  const [importMessage, setImportMessage] = useState("");
  const [aiTestMessage, setAiTestMessage] = useState("");
  const [aiTesting, setAiTesting] = useState(false);
  const [isAiPlanSheetOpen, setAiPlanSheetOpen] = useState(false);
  const [aiPlan, setAiPlan] = useState<AiPlanSuggestion | null>(null);
  const [aiPlanError, setAiPlanError] = useState("");
  const [aiPlanLoading, setAiPlanLoading] = useState(false);
  const [aiSubtaskTaskId, setAiSubtaskTaskId] = useState<string | null>(null);
  const [aiSubtaskSuggestion, setAiSubtaskSuggestion] = useState<AiSubtaskSuggestion | null>(null);
  const [aiSubtaskError, setAiSubtaskError] = useState("");
  const [aiSubtaskLoading, setAiSubtaskLoading] = useState(false);
  const [systemPrefersDark, setSystemPrefersDark] = useState(false);
  const [isDesktopInspectorOpen, setDesktopInspectorOpen] = useState(true);

  const selectedTask = useMemo(
    () => tasks.find((task) => task.id === selectedTaskId) || null,
    [selectedTaskId, tasks],
  );
  const editingTask = useMemo(
    () => tasks.find((task) => task.id === editingTaskId) || null,
    [editingTaskId, tasks],
  );
  const aiSubtaskTask = useMemo(
    () => tasks.find((task) => task.id === aiSubtaskTaskId) || null,
    [aiSubtaskTaskId, tasks],
  );
  const overdueTasks = useMemo(() => getOverdueTasks(tasks, todayKey), [tasks, todayKey]);
  const inboxTasks = useMemo(() => getInboxTasks(tasks), [tasks]);
  const selectedDayTasks = useMemo(() => getTasksForDate(tasks, selectedDate), [selectedDate, tasks]);
  const selectedDayCounts = useMemo(() => getStatusCounts(selectedDayTasks), [selectedDayTasks]);
  const reviewTasks = getTasksForDate(tasks, reviewDate || todayKey);
  const reviewCounts = getStatusCounts(reviewTasks);
  const currentReview = getReviewForDate(dailyReviews, reviewDate || todayKey);
  const resolvedTheme =
    settings.theme === "system" ? (systemPrefersDark ? "dark" : "light") : settings.theme;

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateTheme = () => setSystemPrefersDark(media.matches);
    updateTheme();
    media.addEventListener("change", updateTheme);

    return () => media.removeEventListener("change", updateTheme);
  }, []);

  function openCreateTask(date = todayKey) {
    setSheetDefaultDate(date);
    setEditingTaskId(null);
    setTaskSheetOpen(true);
  }

  function openEditTask(taskId: string) {
    setEditingTaskId(taskId);
    setTaskSheetOpen(true);
  }

  function submitTask(draft: TaskDraft) {
    if (editingTaskId) {
      updateTask(editingTaskId, draft);
    } else {
      addTask(draft);
    }

    setTaskSheetOpen(false);
    setEditingTaskId(null);
  }

  function addTask(draft: TaskDraft) {
    const now = new Date().toISOString();
    const normalizedDraft = normalizeTaskDraft(draft);
    const task: Task = {
      ...normalizedDraft,
      createdAt: now,
      focusMinutes: 0,
      id: createId(),
      updatedAt: now,
    };

    setTasks((current) => [task, ...current]);
  }

  function updateTask(taskId: string, draft: TaskDraft) {
    const now = new Date().toISOString();
    const normalizedDraft = normalizeTaskDraft(draft);
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              ...normalizedDraft,
              updatedAt: now,
            }
          : task,
      ),
    );
  }

  function deleteTask(taskId: string) {
    setTasks((current) => current.filter((task) => task.id !== taskId));
    setSelectedTaskId(null);
    if (focusTaskId === taskId) setFocusTaskId(null);
  }

  function completeTask(taskId: string) {
    changeTaskStatus(taskId, "done");
  }

  function changeTaskStatus(taskId: string, status: TaskStatus) {
    const now = new Date().toISOString();
    setTasks((current) =>
      current.map((task) => (task.id === taskId ? { ...task, status, updatedAt: now } : task)),
    );
  }

  function toggleSubtask(taskId: string, subtaskId: string) {
    const now = new Date().toISOString();
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              subtasks: task.subtasks.map((subtask) =>
                subtask.id === subtaskId ? { ...subtask, done: !subtask.done } : subtask,
              ),
              updatedAt: now,
            }
          : task,
      ),
    );
  }

  function scheduleTask(taskId: string, date: string) {
    const now = new Date().toISOString();
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              date,
              status: task.status === "inbox" ? "todo" : task.status,
              updatedAt: now,
            }
          : task,
      ),
    );
  }

  function moveTaskToInbox(taskId: string) {
    const now = new Date().toISOString();
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? { ...task, date: "", endTime: "", startTime: "", status: "inbox", updatedAt: now }
          : task,
      ),
    );
  }

  async function testAiSettings() {
    setAiTesting(true);
    setAiTestMessage("");

    try {
      await testAiConnection(aiSettings);
      setAiTestMessage("AI 连接成功，可以开始使用智能规划。");
    } catch (error) {
      setAiTestMessage(getErrorMessage(error));
    } finally {
      setAiTesting(false);
    }
  }

  function openAiPlanSheet() {
    setAiPlanError("");
    setAiPlanSheetOpen(true);
  }

  async function requestAiPlan() {
    setAiPlanLoading(true);
    setAiPlanError("");

    try {
      const plan = await generateAiPlan(aiSettings, {
        inboxTasks,
        overdueTasks,
        selectedDate,
        tasks: selectedDayTasks,
        todayKey,
        tomorrowKey,
      });
      setAiPlan(plan);
    } catch (error) {
      setAiPlanError(getErrorMessage(error));
    } finally {
      setAiPlanLoading(false);
    }
  }

  function applyAiPlan() {
    if (!aiPlan) return;

    const now = new Date().toISOString();
    const updates = new Map(aiPlan.updates.map((update) => [update.taskId, update]));

    setTasks((current) => {
      const updatedTasks = current.map((task) => {
        const update = updates.get(task.id);
        if (!update) return task;

        const nextDate = update.date !== undefined ? update.date : task.date;
        const nextStatus = resolveDraftStatus(update.status || task.status, nextDate);
        const mergedSubtasks = mergeSubtaskTitles(task.subtasks, update.subtaskTitles || []);

        return {
          ...task,
          date: nextStatus === "inbox" ? "" : nextDate,
          endTime: nextStatus === "inbox" ? "" : update.endTime !== undefined ? update.endTime : task.endTime,
          priority: update.priority || task.priority,
          startTime: nextStatus === "inbox" ? "" : update.startTime !== undefined ? update.startTime : task.startTime,
          status: nextStatus,
          subtasks: mergedSubtasks,
          updatedAt: now,
        };
      });

      const newTasks = aiPlan.newTasks.map((suggestion) => createTaskFromAiSuggestion(suggestion, now));
      return [...newTasks, ...updatedTasks];
    });

    setImportMessage("AI 规划建议已应用到本地任务。");
    setAiPlanSheetOpen(false);
  }

  function openAiSubtaskSheet(taskId: string) {
    setAiSubtaskTaskId(taskId);
    setAiSubtaskSuggestion(null);
    setAiSubtaskError("");
  }

  async function requestAiSubtasks() {
    if (!aiSubtaskTask) return;

    setAiSubtaskLoading(true);
    setAiSubtaskError("");

    try {
      const suggestion = await generateAiSubtasks(aiSettings, aiSubtaskTask);
      setAiSubtaskSuggestion(suggestion);
    } catch (error) {
      setAiSubtaskError(getErrorMessage(error));
    } finally {
      setAiSubtaskLoading(false);
    }
  }

  function applyAiSubtasks() {
    if (!aiSubtaskTaskId || !aiSubtaskSuggestion) return;

    const now = new Date().toISOString();
    setTasks((current) =>
      current.map((task) =>
        task.id === aiSubtaskTaskId
          ? {
              ...task,
              subtasks: mergeSubtaskTitles(task.subtasks, aiSubtaskSuggestion.subtaskTitles),
              updatedAt: now,
            }
          : task,
      ),
    );
    setAiSubtaskTaskId(null);
    setAiSubtaskSuggestion(null);
    setImportMessage("AI 子任务建议已添加到当前任务。");
  }

  function saveDailyReview(reviewDraft: DailyReviewDraft) {
    const now = new Date().toISOString();
    const completedDraft = completeDailyReviewDraft(reviewDraft, tasks);
    setDailyReviews((current) => {
      const existing = current.find((review) => review.date === completedDraft.date);
      if (existing) {
        return current.map((review) =>
          review.date === completedDraft.date
            ? { ...review, ...completedDraft, updatedAt: now }
            : review,
        );
      }

      return [
        {
          ...completedDraft,
          completedTaskIds: completedDraft.completedTaskIds || [],
          createdAt: now,
          focusMinutes: completedDraft.focusMinutes || 0,
          id: createId(),
          unfinishedTaskIds: completedDraft.unfinishedTaskIds || [],
          updatedAt: now,
        },
        ...current,
      ];
    });
    setReviewDate(null);
  }

  function saveTaskAsTemplate(taskId: string) {
    const task = tasks.find((item) => item.id === taskId);
    if (!task || !task.title.trim()) return;

    const now = new Date().toISOString();
    setTaskTemplates((current) => [
      {
        ...taskToTemplate(task),
        createdAt: now,
        id: createId(),
        updatedAt: now,
      },
      ...current,
    ]);
    setImportMessage(`已将“${task.title}”保存为模板。`);
  }

  function exportData() {
    const payload = createExportPayload(tasks, settings, dailyReviews, taskTemplates, projects);
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `timeboard-export-${todayKey}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setImportMessage("数据已导出为 JSON 文件。");
  }

  async function importData(file: File) {
    try {
      const text = await file.text();
      const payload = parseImportPayload(text);
      setTasks(payload.tasks);
      setSettings(payload.settings);
      setDailyReviews(payload.dailyReviews);
      setTaskTemplates(payload.taskTemplates);
      setProjects(payload.projects);
      setImportMessage("导入成功，TimeBoard 已恢复本地数据。");
    } catch {
      setImportMessage("导入失败：请选择 TimeBoard 导出的 JSON 文件。");
    }
  }

  function clearData() {
    if (!window.confirm("确认清空全部 TimeBoard 本地数据吗？此操作无法撤销。")) return;
    setTasks([]);
    setSettings(defaultSettings);
    setAiSettings(defaultAiSettings);
    setDailyReviews([]);
    setTaskTemplates(defaultTaskTemplates);
    setProjects(defaultProjects);
    setSelectedTaskId(null);
    setEditingTaskId(null);
    setFocusTaskId(null);
    setReviewDate(null);
    setAiPlan(null);
    setAiPlanError("");
    setAiPlanLoading(false);
    setAiSubtaskTaskId(null);
    setAiSubtaskError("");
    setAiSubtaskLoading(false);
    setAiSubtaskSuggestion(null);
    setAiTestMessage("");
    setImportMessage("全部本地数据已清空。");
  }

  function renderActivePage() {
    if (activeTab === "board") {
      return (
        <BoardPage
          inboxTasks={inboxTasks}
          onAddTask={() => openCreateTask(todayKey)}
          onOpenTask={setSelectedTaskId}
          onScheduleTask={scheduleTask}
          tasks={tasks}
          todayKey={todayKey}
          tomorrowKey={tomorrowKey}
        />
      );
    }

    if (activeTab === "focus") {
      return (
        <FocusPage
          focusMinutes={settings.focusMinutes}
          focusTaskId={focusTaskId}
          onCompleteTask={completeTask}
          onSelectFocusTask={setFocusTaskId}
          tasks={tasks}
        />
      );
    }

    if (activeTab === "stats") {
      return <StatsPage reviews={dailyReviews} tasks={tasks} todayKey={todayKey} />;
    }

    if (activeTab === "settings") {
      return (
        <SettingsPage
          aiSettings={aiSettings}
          aiTestMessage={aiTestMessage}
          aiTesting={aiTesting}
          importMessage={importMessage}
          onAiSettingsChange={setAiSettings}
          onClearData={clearData}
          onExportData={exportData}
          onImportData={importData}
          onSettingsChange={setSettings}
          onTestAiConnection={testAiSettings}
          settings={settings}
        />
      );
    }

    return (
      <TodayPage
        inboxTasks={inboxTasks}
        onAddTask={openCreateTask}
        onCompleteTask={completeTask}
        onMoveTaskToInbox={moveTaskToInbox}
        onOpenAiPlan={openAiPlanSheet}
        onOpenReview={setReviewDate}
        onOpenTask={setSelectedTaskId}
        onScheduleTask={scheduleTask}
        onSelectDate={setSelectedDate}
        overdueTasks={overdueTasks}
        selectedDate={selectedDate}
        tasks={tasks}
        tomorrowKey={tomorrowKey}
      />
    );
  }

  return (
    <div
      className={`theme-${resolvedTheme} min-h-[100dvh] w-full overflow-x-hidden bg-[var(--tb-shell-bg)] text-[var(--tb-text)] transition-colors duration-300`}
    >
      <div
        className={`app-shell bg-[var(--tb-phone-bg)] shadow-[0_0_70px_var(--tb-phone-shadow)] transition-colors duration-300 ${
          isDesktopInspectorOpen ? "" : "is-inspector-collapsed"
        }`}
      >
        <DesktopSidebar
          activeTab={activeTab}
          displayName={settings.nickname || "田露涛"}
          inboxCount={inboxTasks.length}
          isInspectorOpen={isDesktopInspectorOpen}
          onAddTask={() => openCreateTask(selectedDate)}
          onChangeTab={setActiveTab}
          onToggleInspector={() => setDesktopInspectorOpen((current) => !current)}
          projects={projects}
          todayCount={selectedDayTasks.length}
        />
        <main className="app-main">
          <div className="mobile-workspace">{renderActivePage()}</div>
          <DesktopWorkspace
            activeTab={activeTab}
            aiSettings={aiSettings}
            aiTestMessage={aiTestMessage}
            aiTesting={aiTesting}
            focusMinutes={settings.focusMinutes}
            focusTaskId={focusTaskId}
            importMessage={importMessage}
            inboxTasks={inboxTasks}
            onAddTask={openCreateTask}
            onAiSettingsChange={setAiSettings}
            onClearData={clearData}
            onCompleteTask={completeTask}
            onExportData={exportData}
            onImportData={importData}
            onOpenReview={setReviewDate}
            onOpenTask={setSelectedTaskId}
            onScheduleTask={scheduleTask}
            onSelectDate={setSelectedDate}
            onSelectFocusTask={setFocusTaskId}
            onSettingsChange={setSettings}
            onTestAiConnection={testAiSettings}
            overdueTasks={overdueTasks}
            reviews={dailyReviews}
            selectedDate={selectedDate}
            settings={settings}
            tasks={tasks}
            todayKey={todayKey}
            tomorrowKey={tomorrowKey}
          />
        </main>
        {isDesktopInspectorOpen ? (
          <DesktopInspector
            activeTab={activeTab}
            completedCount={selectedDayCounts.done}
            inboxCount={inboxTasks.length}
            onChangeTab={setActiveTab}
            onClose={() => setDesktopInspectorOpen(false)}
            selectedDate={selectedDate}
            todayCount={selectedDayTasks.length}
            totalCount={tasks.length}
          />
        ) : null}
        <BottomNav activeTab={activeTab} onChange={setActiveTab} />
      </div>

      <TaskDetailSheet
        onAiBreakdown={openAiSubtaskSheet}
        onClose={() => setSelectedTaskId(null)}
        onComplete={completeTask}
        onDelete={deleteTask}
        onEdit={openEditTask}
        onFocus={(taskId) => {
          setFocusTaskId(taskId);
          setSelectedTaskId(null);
          setActiveTab("focus");
        }}
        onSaveAsTemplate={saveTaskAsTemplate}
        onStatusChange={changeTaskStatus}
        onToggleSubtask={toggleSubtask}
        task={selectedTask}
      />
      <TaskBottomSheet
        defaultDate={sheetDefaultDate}
        isOpen={isTaskSheetOpen}
        onClose={() => {
          setTaskSheetOpen(false);
          setEditingTaskId(null);
        }}
        onSubmit={submitTask}
        task={editingTask}
        templates={taskTemplates}
      />
      <DailyReviewSheet
        completed={reviewCounts.done}
        completionRate={getCompletionRate(reviewTasks)}
        date={reviewDate || todayKey}
        isOpen={Boolean(reviewDate)}
        onClose={() => setReviewDate(null)}
        onSave={saveDailyReview}
        review={currentReview}
        unfinished={reviewTasks.length - reviewCounts.done}
      />
      <AiPlanningSheet
        error={aiPlanError}
        isConfigured={isAiConfigured(aiSettings)}
        isLoading={aiPlanLoading}
        isOpen={isAiPlanSheetOpen}
        onApply={applyAiPlan}
        onClose={() => setAiPlanSheetOpen(false)}
        onGenerate={requestAiPlan}
        plan={aiPlan}
        selectedDate={selectedDate}
        tasks={[...selectedDayTasks, ...inboxTasks, ...overdueTasks]}
      />
      <AiSubtaskSheet
        error={aiSubtaskError}
        isConfigured={isAiConfigured(aiSettings)}
        isLoading={aiSubtaskLoading}
        isOpen={Boolean(aiSubtaskTaskId)}
        onApply={applyAiSubtasks}
        onClose={() => setAiSubtaskTaskId(null)}
        onGenerate={requestAiSubtasks}
        suggestion={aiSubtaskSuggestion}
        task={aiSubtaskTask}
      />
    </div>
  );
}

function createId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function normalizeTaskDraft(draft: TaskDraft): TaskDraft {
  const date = draft.date || "";
  const status = resolveDraftStatus(draft.status, date);

  return {
    ...draft,
    date,
    endTime: date ? draft.endTime : "",
    startTime: date ? draft.startTime : "",
    status,
  };
}

function resolveDraftStatus(status: TaskStatus, date: string): TaskStatus {
  if (!date && status !== "done") return "inbox";
  if (date && status === "inbox") return "todo";
  return status;
}

function createTaskFromAiSuggestion(suggestion: AiNewTaskSuggestion, timestamp: string): Task {
  const date = suggestion.date || "";
  const status = resolveDraftStatus(suggestion.status || (date ? "todo" : "inbox"), date);

  return {
    createdAt: timestamp,
    date: status === "inbox" ? "" : date,
    description: suggestion.description || "",
    endTime: status === "inbox" ? "" : suggestion.endTime || "",
    focusMinutes: 0,
    id: createId(),
    priority: suggestion.priority || "medium",
    startTime: status === "inbox" ? "" : suggestion.startTime || "",
    status,
    subtasks: (suggestion.subtaskTitles || []).map((title) => ({
      done: false,
      id: createId(),
      title,
    })),
    tags: suggestion.tags || [],
    title: suggestion.title,
    updatedAt: timestamp,
  };
}

function mergeSubtaskTitles(existing: Subtask[], titles: string[]) {
  const seen = new Set(existing.map((subtask) => subtask.title.trim().toLowerCase()));
  const appended = titles
    .map((title) => title.trim())
    .filter((title) => title && !seen.has(title.toLowerCase()))
    .map((title) => {
      seen.add(title.toLowerCase());
      return {
        done: false,
        id: createId(),
        title,
      };
    });

  return [...existing, ...appended];
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "AI 请求失败，请稍后重试。";
}
