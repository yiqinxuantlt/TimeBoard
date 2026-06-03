import { useMemo, useState } from "react";
import { BottomNav } from "./components/BottomNav";
import { DailyReviewSheet } from "./components/DailyReviewSheet";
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
  AppTab,
  DailyReview,
  Task,
  TaskDraft,
  TaskStatus,
  TaskTemplate,
  TimeBoardSettings,
} from "./types/task";
import { getTodayKey } from "./utils/date";
import { getInboxTasks, getOverdueTasks, getTomorrowKey } from "./utils/reschedule";
import { getReviewForDate } from "./utils/reviewStats";
import {
  createExportPayload,
  defaultSettings,
  defaultTaskTemplates,
  parseImportPayload,
  REVIEWS_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
  TASKS_STORAGE_KEY,
  TEMPLATES_STORAGE_KEY,
} from "./utils/storage";
import { getCompletionRate, getStatusCounts, getTasksForDate } from "./utils/taskStats";
import { taskToTemplate } from "./utils/templates";

export default function App() {
  const todayKey = getTodayKey();
  const tomorrowKey = getTomorrowKey(todayKey);
  const [tasks, setTasks] = useLocalStorage<Task[]>(
    TASKS_STORAGE_KEY,
    createSampleTasks(todayKey),
  );
  const [settings, setSettings] = useLocalStorage<TimeBoardSettings>(
    SETTINGS_STORAGE_KEY,
    defaultSettings,
  );
  const [dailyReviews, setDailyReviews] = useLocalStorage<DailyReview[]>(
    REVIEWS_STORAGE_KEY,
    [],
  );
  const [taskTemplates, setTaskTemplates] = useLocalStorage<TaskTemplate[]>(
    TEMPLATES_STORAGE_KEY,
    defaultTaskTemplates,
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

  const selectedTask = useMemo(
    () => tasks.find((task) => task.id === selectedTaskId) || null,
    [selectedTaskId, tasks],
  );
  const editingTask = useMemo(
    () => tasks.find((task) => task.id === editingTaskId) || null,
    [editingTaskId, tasks],
  );
  const overdueTasks = useMemo(() => getOverdueTasks(tasks, todayKey), [tasks, todayKey]);
  const inboxTasks = useMemo(() => getInboxTasks(tasks), [tasks]);
  const reviewTasks = getTasksForDate(tasks, reviewDate || todayKey);
  const reviewCounts = getStatusCounts(reviewTasks);
  const currentReview = getReviewForDate(dailyReviews, reviewDate || todayKey);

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
    const task: Task = {
      ...draft,
      createdAt: now,
      id: createId(),
      updatedAt: now,
    };

    setTasks((current) => [task, ...current]);
  }

  function updateTask(taskId: string, draft: TaskDraft) {
    const now = new Date().toISOString();
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? {
              ...task,
              ...draft,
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
      current.map((task) => (task.id === taskId ? { ...task, date, updatedAt: now } : task)),
    );
  }

  function moveTaskToInbox(taskId: string) {
    const now = new Date().toISOString();
    setTasks((current) =>
      current.map((task) =>
        task.id === taskId
          ? { ...task, date: "", endTime: "", startTime: "", updatedAt: now }
          : task,
      ),
    );
  }

  function saveDailyReview(reviewDraft: Omit<DailyReview, "createdAt" | "id" | "updatedAt">) {
    const now = new Date().toISOString();
    setDailyReviews((current) => {
      const existing = current.find((review) => review.date === reviewDraft.date);
      if (existing) {
        return current.map((review) =>
          review.date === reviewDraft.date
            ? { ...review, ...reviewDraft, updatedAt: now }
            : review,
        );
      }

      return [
        {
          ...reviewDraft,
          createdAt: now,
          id: createId(),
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
    const payload = createExportPayload(tasks, settings, dailyReviews, taskTemplates);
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
      if (payload.version === 2) {
        setDailyReviews(payload.dailyReviews);
        setTaskTemplates(payload.taskTemplates);
      }
      setImportMessage("导入成功，TimeBoard 已恢复本地数据。");
    } catch {
      setImportMessage("导入失败：请选择 TimeBoard 导出的 JSON 文件。");
    }
  }

  function clearData() {
    if (!window.confirm("确认清空全部 TimeBoard 本地数据吗？此操作无法撤销。")) return;
    setTasks([]);
    setSettings(defaultSettings);
    setDailyReviews([]);
    setTaskTemplates(defaultTaskTemplates);
    setSelectedTaskId(null);
    setEditingTaskId(null);
    setFocusTaskId(null);
    setReviewDate(null);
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
          importMessage={importMessage}
          onClearData={clearData}
          onExportData={exportData}
          onImportData={importData}
          onSettingsChange={setSettings}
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
    <div className="min-h-[100dvh] bg-[linear-gradient(135deg,#DDE8F8,#F7F9FE)] text-[#111827]">
      <div className="mx-auto min-h-[100dvh] w-full max-w-[430px] overflow-hidden bg-[#EEF4FB] shadow-[0_0_70px_rgba(48,62,90,0.18)]">
        {renderActivePage()}
      </div>

      <BottomNav activeTab={activeTab} onChange={setActiveTab} />
      <TaskDetailSheet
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
    </div>
  );
}

function createId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
