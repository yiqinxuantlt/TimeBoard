import type {
  DailyReview,
  Task,
  TaskPriority,
  TaskStatus,
  TaskTemplate,
  TimeBoardExport,
  TimeBoardSettings,
} from "../types/task";

export const TASKS_STORAGE_KEY = "timeboard.tasks";
export const SETTINGS_STORAGE_KEY = "timeboard.settings";
export const REVIEWS_STORAGE_KEY = "timeboard.dailyReviews";
export const TEMPLATES_STORAGE_KEY = "timeboard.taskTemplates";

const statuses: TaskStatus[] = ["todo", "doing", "done"];
const priorities: TaskPriority[] = ["low", "medium", "high"];

export const defaultSettings: TimeBoardSettings = {
  focusMinutes: 25,
  theme: "light",
};

export const defaultTaskTemplates: TaskTemplate[] = [
  {
    createdAt: "2026-06-02T00:00:00.000Z",
    description: "复习概念、整理错题，并提炼明天要继续推进的重点。",
    id: "template-study-review",
    isDefault: true,
    priority: "medium",
    subtasks: [
      { done: false, id: "template-study-review-1", title: "回顾核心概念" },
      { done: false, id: "template-study-review-2", title: "整理错题与卡点" },
      { done: false, id: "template-study-review-3", title: "写下下一步计划" },
    ],
    tags: ["学习", "复习"],
    title: "学习复习",
    updatedAt: "2026-06-02T00:00:00.000Z",
  },
  {
    createdAt: "2026-06-02T00:00:00.000Z",
    description: "复现问题、定位日志、验证修复结果。",
    id: "template-code-debug",
    isDefault: true,
    priority: "high",
    subtasks: [
      { done: false, id: "template-code-debug-1", title: "复现问题" },
      { done: false, id: "template-code-debug-2", title: "定位原因" },
      { done: false, id: "template-code-debug-3", title: "验证修复" },
    ],
    tags: ["代码", "调试"],
    title: "代码调试",
    updatedAt: "2026-06-02T00:00:00.000Z",
  },
  {
    createdAt: "2026-06-02T00:00:00.000Z",
    description: "补充流程图、关键代码说明和实验截图。",
    id: "template-lab-report",
    isDefault: true,
    priority: "medium",
    subtasks: [
      { done: false, id: "template-lab-report-1", title: "整理实验过程" },
      { done: false, id: "template-lab-report-2", title: "补充结果截图" },
      { done: false, id: "template-lab-report-3", title: "检查格式" },
    ],
    tags: ["实验", "报告"],
    title: "实验报告",
    updatedAt: "2026-06-02T00:00:00.000Z",
  },
  {
    createdAt: "2026-06-02T00:00:00.000Z",
    description: "回顾今天、记录卡点，并确定明天最重要的一件事。",
    id: "template-daily-review",
    isDefault: true,
    priority: "low",
    subtasks: [
      { done: false, id: "template-daily-review-1", title: "总结完成情况" },
      { done: false, id: "template-daily-review-2", title: "记录卡住的问题" },
      { done: false, id: "template-daily-review-3", title: "写下明日重点" },
    ],
    tags: ["复盘", "计划"],
    title: "每日复盘",
    updatedAt: "2026-06-02T00:00:00.000Z",
  },
];

export function createExportPayload(
  tasks: Task[],
  settings: TimeBoardSettings,
  dailyReviews: DailyReview[] = [],
  taskTemplates: TaskTemplate[] = defaultTaskTemplates,
): TimeBoardExport {
  return {
    dailyReviews,
    exportedAt: new Date().toISOString(),
    settings,
    taskTemplates,
    tasks,
    version: 2,
  };
}

export function parseImportPayload(raw: string): TimeBoardExport {
  const parsed = JSON.parse(raw) as Partial<TimeBoardExport>;

  if ((parsed.version !== 1 && parsed.version !== 2) || !Array.isArray(parsed.tasks) || !parsed.settings) {
    throw new Error("invalid_timeboard_export");
  }

  const validTasks = parsed.tasks.every(isTask);
  if (!validTasks) {
    throw new Error("invalid_timeboard_tasks");
  }

  const dailyReviews =
    parsed.version === 2 && Array.isArray((parsed as Partial<Extract<TimeBoardExport, { version: 2 }>>).dailyReviews)
      ? (parsed as Extract<TimeBoardExport, { version: 2 }>).dailyReviews
      : [];
  const taskTemplates =
    parsed.version === 2 && Array.isArray((parsed as Partial<Extract<TimeBoardExport, { version: 2 }>>).taskTemplates)
      ? (parsed as Extract<TimeBoardExport, { version: 2 }>).taskTemplates
      : defaultTaskTemplates;

  if (!dailyReviews.every(isDailyReview) || !taskTemplates.every(isTaskTemplate)) {
    throw new Error("invalid_timeboard_collections");
  }

  return {
    dailyReviews,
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
    taskTemplates,
    tasks: parsed.tasks,
    version: 2,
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

function isDailyReview(value: unknown): value is DailyReview {
  if (!value || typeof value !== "object") return false;
  const review = value as Partial<DailyReview>;

  return (
    typeof review.id === "string" &&
    typeof review.date === "string" &&
    typeof review.summary === "string" &&
    typeof review.blockers === "string" &&
    typeof review.tomorrowFocus === "string" &&
    typeof review.createdAt === "string" &&
    typeof review.updatedAt === "string"
  );
}

function isTaskTemplate(value: unknown): value is TaskTemplate {
  if (!value || typeof value !== "object") return false;
  const template = value as Partial<TaskTemplate>;

  return (
    typeof template.id === "string" &&
    typeof template.title === "string" &&
    typeof template.description === "string" &&
    Boolean(template.priority && priorities.includes(template.priority)) &&
    Array.isArray(template.tags) &&
    Array.isArray(template.subtasks) &&
    typeof template.createdAt === "string" &&
    typeof template.updatedAt === "string" &&
    typeof template.isDefault === "boolean"
  );
}
