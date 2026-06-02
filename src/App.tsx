import { useMemo, useState } from "react";
import { BottomNav } from "./components/BottomNav";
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
  Task,
  TaskDraft,
  TaskStatus,
  TimeBoardSettings,
} from "./types/task";
import { getTodayKey } from "./utils/date";
import {
  createExportPayload,
  defaultSettings,
  parseImportPayload,
  SETTINGS_STORAGE_KEY,
  TASKS_STORAGE_KEY,
} from "./utils/storage";

export default function App() {
  const todayKey = getTodayKey();
  const [tasks, setTasks] = useLocalStorage<Task[]>(
    TASKS_STORAGE_KEY,
    createSampleTasks(todayKey),
  );
  const [settings, setSettings] = useLocalStorage<TimeBoardSettings>(
    SETTINGS_STORAGE_KEY,
    defaultSettings,
  );
  const [activeTab, setActiveTab] = useState<AppTab>("today");
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const [sheetDefaultDate, setSheetDefaultDate] = useState(todayKey);
  const [isTaskSheetOpen, setTaskSheetOpen] = useState(false);
  const [importMessage, setImportMessage] = useState("");

  const selectedTask = useMemo(
    () => tasks.find((task) => task.id === selectedTaskId) || null,
    [selectedTaskId, tasks],
  );
  const editingTask = useMemo(
    () => tasks.find((task) => task.id === editingTaskId) || null,
    [editingTaskId, tasks],
  );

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

  function exportData() {
    const payload = createExportPayload(tasks, settings);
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
      setImportMessage("导入成功，TimeBoard 已恢复本地数据。");
    } catch {
      setImportMessage("导入失败：请选择 TimeBoard 导出的 JSON 文件。");
    }
  }

  function clearData() {
    if (!window.confirm("确认清空全部 TimeBoard 本地数据吗？此操作无法撤销。")) return;
    setTasks([]);
    setSettings(defaultSettings);
    setSelectedTaskId(null);
    setEditingTaskId(null);
    setFocusTaskId(null);
    setImportMessage("全部本地数据已清空。");
  }

  function renderActivePage() {
    if (activeTab === "board") {
      return (
        <BoardPage
          onAddTask={() => openCreateTask(todayKey)}
          onOpenTask={setSelectedTaskId}
          tasks={tasks}
          todayKey={todayKey}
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
      return <StatsPage tasks={tasks} todayKey={todayKey} />;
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
        onAddTask={openCreateTask}
        onCompleteTask={completeTask}
        onOpenTask={setSelectedTaskId}
        onSelectDate={setSelectedDate}
        selectedDate={selectedDate}
        tasks={tasks}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(135deg,#DDE8F8,#F7F9FE)] text-[#111827]">
      <div className="mx-auto min-h-screen w-full max-w-[430px] overflow-hidden bg-[#EEF4FB] shadow-[0_0_70px_rgba(48,62,90,0.18)]">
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
      />
    </div>
  );
}

function createId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
