import type {
  Task,
  TaskPriority,
  TaskStatus,
  TimeBoardExport,
  TimeBoardSettings,
} from "../types/task";

export const TASKS_STORAGE_KEY = "timeboard.tasks";
export const SETTINGS_STORAGE_KEY = "timeboard.settings";

const statuses: TaskStatus[] = ["todo", "doing", "done"];
const priorities: TaskPriority[] = ["low", "medium", "high"];

export const defaultSettings: TimeBoardSettings = {
  focusMinutes: 25,
  theme: "light",
};

export function createExportPayload(
  tasks: Task[],
  settings: TimeBoardSettings,
): TimeBoardExport {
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

  const validTasks = parsed.tasks.every(isTask);
  if (!validTasks) {
    throw new Error("invalid_timeboard_tasks");
  }

  return {
    exportedAt: parsed.exportedAt || new Date().toISOString(),
    settings: {
      focusMinutes:
        typeof parsed.settings.focusMinutes === "number"
          ? parsed.settings.focusMinutes
          : defaultSettings.focusMinutes,
      theme:
        parsed.settings.theme === "dark" ||
        parsed.settings.theme === "light" ||
        parsed.settings.theme === "system"
          ? parsed.settings.theme
          : defaultSettings.theme,
    },
    tasks: parsed.tasks,
    version: 1,
  };
}

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const task = value as Partial<Task>;

  return (
    typeof task.id === "string" &&
    typeof task.title === "string" &&
    typeof task.description === "string" &&
    typeof task.date === "string" &&
    typeof task.startTime === "string" &&
    typeof task.endTime === "string" &&
    Boolean(task.status && statuses.includes(task.status)) &&
    Boolean(task.priority && priorities.includes(task.priority)) &&
    Array.isArray(task.tags) &&
    Array.isArray(task.subtasks) &&
    typeof task.createdAt === "string" &&
    typeof task.updatedAt === "string"
  );
}
