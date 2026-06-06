import type {
  AiSettings,
  DailyReview,
  DailyReviewDraft,
  Project,
  Subtask,
  Task,
  TaskPriority,
  TaskStatus,
  TaskTemplate,
  ThemeSetting,
  TimeBoardExport,
  TimeBoardExportV3,
  TimeBoardSettings,
} from "../types/task";

export const TASKS_STORAGE_KEY = "timeboard.tasks";
export const SETTINGS_STORAGE_KEY = "timeboard.settings";
export const REVIEWS_STORAGE_KEY = "timeboard.dailyReviews";
export const TEMPLATES_STORAGE_KEY = "timeboard.taskTemplates";
export const PROJECTS_STORAGE_KEY = "timeboard.projects";
export const AI_SETTINGS_STORAGE_KEY = "timeboard.aiSettings";

const statuses: TaskStatus[] = ["inbox", "todo", "doing", "done"];
const priorities: TaskPriority[] = ["low", "medium", "high"];
const themes: ThemeSetting[] = ["dark", "light", "system"];
const defaultTimestamp = "2026-06-02T00:00:00.000Z";

export const defaultSettings: TimeBoardSettings = {
  accentColor: "#4F7CFF",
  focusMinutes: 25,
  theme: "light",
};

export const defaultAiSettings: AiSettings = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
  enabled: false,
  model: "gpt-4.1-mini",
};

export const defaultProjects: Project[] = [
  createDefaultProject("project-optics", "应用光学", "#4F7CFF", "aperture"),
  createDefaultProject("project-mcu", "单片机实验", "#26C485", "cpu"),
  createDefaultProject("project-quantum", "量子力学", "#8B5CF6", "orbit"),
  createDefaultProject("project-codex", "Codex 项目", "#F7B731", "terminal"),
  createDefaultProject("project-daily", "日常", "#7B879C", "calendar"),
];

export const defaultTaskTemplates: TaskTemplate[] = [
  {
    createdAt: defaultTimestamp,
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
    updatedAt: defaultTimestamp,
  },
  {
    createdAt: defaultTimestamp,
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
    updatedAt: defaultTimestamp,
  },
  {
    createdAt: defaultTimestamp,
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
    updatedAt: defaultTimestamp,
  },
  {
    createdAt: defaultTimestamp,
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
    updatedAt: defaultTimestamp,
  },
];

export function createExportPayload(
  tasks: Task[],
  settings: TimeBoardSettings,
  dailyReviews: DailyReview[] = [],
  taskTemplates: TaskTemplate[] = defaultTaskTemplates,
  projects: Project[] = defaultProjects,
): TimeBoardExportV3 {
  return {
    dailyReviews: normalizeDailyReviews(dailyReviews),
    exportedAt: new Date().toISOString(),
    projects: normalizeProjects(projects),
    settings: normalizeSettings(settings),
    taskTemplates: normalizeTaskTemplates(taskTemplates),
    tasks: normalizeTasks(tasks),
    version: 3,
  };
}

export function parseImportPayload(raw: string): TimeBoardExportV3 {
  const parsed = JSON.parse(raw) as Partial<TimeBoardExport>;

  if (!parsed || typeof parsed !== "object") {
    throw new Error("invalid_timeboard_export");
  }

  if (parsed.version === 1) {
    if (!Array.isArray(parsed.tasks) || !parsed.settings) {
      throw new Error("invalid_timeboard_export");
    }

    return createExportPayload(parsed.tasks, parsed.settings, [], defaultTaskTemplates, defaultProjects);
  }

  if (parsed.version === 2) {
    if (!Array.isArray(parsed.tasks) || !parsed.settings) {
      throw new Error("invalid_timeboard_export");
    }

    return createExportPayload(
      parsed.tasks,
      parsed.settings,
      Array.isArray(parsed.dailyReviews) ? parsed.dailyReviews : [],
      Array.isArray(parsed.taskTemplates) ? parsed.taskTemplates : defaultTaskTemplates,
      defaultProjects,
    );
  }

  if (parsed.version === 3) {
    if (
      !Array.isArray(parsed.tasks) ||
      !Array.isArray(parsed.projects) ||
      !Array.isArray(parsed.dailyReviews) ||
      !Array.isArray(parsed.taskTemplates) ||
      !parsed.settings
    ) {
      throw new Error("invalid_timeboard_export");
    }

    return createExportPayload(
      parsed.tasks,
      parsed.settings,
      parsed.dailyReviews,
      parsed.taskTemplates,
      parsed.projects,
    );
  }

  throw new Error("invalid_timeboard_export");
}

export function normalizeTasks(value: unknown): Task[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item, index) => normalizeTask(item, index))
    .filter((task): task is Task => Boolean(task));
}

export function normalizeProjects(value: unknown): Project[] {
  const projects = Array.isArray(value)
    ? value
        .map((item, index) => normalizeProject(item, index))
        .filter((project): project is Project => Boolean(project))
    : [];

  return mergeById(defaultProjects, projects);
}

export function normalizeTaskTemplates(value: unknown): TaskTemplate[] {
  const templates = Array.isArray(value)
    ? value
        .map((item, index) => normalizeTaskTemplate(item, index))
        .filter((template): template is TaskTemplate => Boolean(template))
    : [];

  return mergeById(defaultTaskTemplates, templates);
}

export function normalizeDailyReviews(value: unknown): DailyReview[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item, index) => normalizeDailyReview(item, index))
    .filter((review): review is DailyReview => Boolean(review));
}

export function normalizeSettings(value: unknown): TimeBoardSettings {
  const settings = isRecord(value) ? value : {};
  const theme = typeof settings.theme === "string" && themes.includes(settings.theme as ThemeSetting)
    ? (settings.theme as ThemeSetting)
    : defaultSettings.theme;

  return {
    accentColor:
      typeof settings.accentColor === "string" && settings.accentColor.trim()
        ? settings.accentColor
        : defaultSettings.accentColor,
    focusMinutes:
      typeof settings.focusMinutes === "number" && Number.isFinite(settings.focusMinutes)
        ? Math.max(1, Math.round(settings.focusMinutes))
        : defaultSettings.focusMinutes,
    nickname:
      typeof settings.nickname === "string" && settings.nickname.trim()
        ? settings.nickname.trim()
        : undefined,
    theme,
  };
}

export function normalizeAiSettings(value: unknown): AiSettings {
  const settings = isRecord(value) ? value : {};

  return {
    apiKey: typeof settings.apiKey === "string" ? settings.apiKey : defaultAiSettings.apiKey,
    baseUrl:
      typeof settings.baseUrl === "string" && settings.baseUrl.trim()
        ? settings.baseUrl.trim()
        : defaultAiSettings.baseUrl,
    enabled: Boolean(settings.enabled),
    model:
      typeof settings.model === "string" && settings.model.trim()
        ? settings.model.trim()
        : defaultAiSettings.model,
  };
}

export function completeDailyReviewDraft(draft: DailyReviewDraft, tasks: Task[]): DailyReviewDraft {
  const dayTasks = tasks.filter((task) => task.date === draft.date);

  return {
    ...draft,
    completedTaskIds: draft.completedTaskIds ?? dayTasks.filter((task) => task.status === "done").map((task) => task.id),
    focusMinutes:
      draft.focusMinutes ??
      dayTasks.reduce((total, task) => total + (Number.isFinite(task.focusMinutes) ? task.focusMinutes : 0), 0),
    unfinishedTaskIds:
      draft.unfinishedTaskIds ??
      dayTasks.filter((task) => task.status !== "done" && task.status !== "inbox").map((task) => task.id),
  };
}

function normalizeTask(value: unknown, index: number): Task | null {
  if (!isRecord(value)) return null;

  const now = new Date().toISOString();
  const date = typeof value.date === "string" ? value.date : "";
  const startTime = typeof value.startTime === "string" ? value.startTime : "";
  const endTime = typeof value.endTime === "string" ? value.endTime : "";
  const rawStatus = typeof value.status === "string" && statuses.includes(value.status as TaskStatus)
    ? (value.status as TaskStatus)
    : "todo";
  const status = resolveTaskStatus(rawStatus, date);

  return {
    createdAt: typeof value.createdAt === "string" ? value.createdAt : now,
    date,
    description: typeof value.description === "string" ? value.description : "",
    endTime: date ? endTime : "",
    focusMinutes:
      typeof value.focusMinutes === "number" && Number.isFinite(value.focusMinutes)
        ? Math.max(0, Math.round(value.focusMinutes))
        : 0,
    id: typeof value.id === "string" && value.id.trim() ? value.id : createId(`task-${index}`),
    priority:
      typeof value.priority === "string" && priorities.includes(value.priority as TaskPriority)
        ? (value.priority as TaskPriority)
        : "medium",
    projectId: typeof value.projectId === "string" && value.projectId.trim() ? value.projectId : undefined,
    startTime: date ? startTime : "",
    status,
    subtasks: normalizeSubtasks(value.subtasks),
    tags: normalizeTags(value.tags),
    title: typeof value.title === "string" && value.title.trim() ? value.title.trim() : "未命名任务",
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : now,
  };
}

function normalizeProject(value: unknown, index: number): Project | null {
  if (!isRecord(value)) return null;
  if (typeof value.name !== "string" || !value.name.trim()) return null;

  const now = new Date().toISOString();

  return {
    archived: Boolean(value.archived),
    color: typeof value.color === "string" && value.color.trim() ? value.color : defaultProjectColors[index % defaultProjectColors.length],
    createdAt: typeof value.createdAt === "string" ? value.createdAt : now,
    icon: typeof value.icon === "string" && value.icon.trim() ? value.icon : undefined,
    id: typeof value.id === "string" && value.id.trim() ? value.id : createId(`project-${index}`),
    name: value.name.trim(),
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : now,
  };
}

function normalizeTaskTemplate(value: unknown, index: number): TaskTemplate | null {
  if (!isRecord(value)) return null;
  if (typeof value.title !== "string" || !value.title.trim()) return null;

  const now = new Date().toISOString();

  return {
    createdAt: typeof value.createdAt === "string" ? value.createdAt : now,
    description: typeof value.description === "string" ? value.description : "",
    id: typeof value.id === "string" && value.id.trim() ? value.id : createId(`template-${index}`),
    isDefault: Boolean(value.isDefault),
    priority:
      typeof value.priority === "string" && priorities.includes(value.priority as TaskPriority)
        ? (value.priority as TaskPriority)
        : "medium",
    projectId: typeof value.projectId === "string" && value.projectId.trim() ? value.projectId : undefined,
    subtasks: normalizeSubtasks(value.subtasks),
    tags: normalizeTags(value.tags),
    title: value.title.trim(),
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : now,
  };
}

function normalizeDailyReview(value: unknown, index: number): DailyReview | null {
  if (!isRecord(value)) return null;
  if (typeof value.date !== "string" || !value.date.trim()) return null;

  const now = new Date().toISOString();
  const draft = completeDailyReviewDraft(
    {
      blockers: typeof value.blockers === "string" ? value.blockers : "",
      completedTaskIds: normalizeStringArray(value.completedTaskIds),
      date: value.date,
      focusMinutes:
        typeof value.focusMinutes === "number" && Number.isFinite(value.focusMinutes)
          ? Math.max(0, Math.round(value.focusMinutes))
          : 0,
      summary: typeof value.summary === "string" ? value.summary : "",
      tomorrowFocus: typeof value.tomorrowFocus === "string" ? value.tomorrowFocus : "",
      unfinishedTaskIds: normalizeStringArray(value.unfinishedTaskIds),
    },
    [],
  );

  return {
    ...draft,
    completedTaskIds: draft.completedTaskIds ?? [],
    createdAt: typeof value.createdAt === "string" ? value.createdAt : now,
    focusMinutes: draft.focusMinutes ?? 0,
    id: typeof value.id === "string" && value.id.trim() ? value.id : createId(`review-${index}`),
    unfinishedTaskIds: draft.unfinishedTaskIds ?? [],
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : now,
  };
}

function normalizeSubtasks(value: unknown): Subtask[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item, index) => {
      if (!isRecord(item) || typeof item.title !== "string" || !item.title.trim()) return null;

      return {
        done: Boolean(item.done ?? item.completed),
        id: typeof item.id === "string" && item.id.trim() ? item.id : createId(`subtask-${index}`),
        title: item.title.trim(),
      };
    })
    .filter((subtask): subtask is Subtask => Boolean(subtask));
}

function normalizeTags(value: unknown): string[] {
  return Array.from(new Set(normalizeStringArray(value)));
}

function normalizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

function resolveTaskStatus(status: TaskStatus, date: string): TaskStatus {
  if (!date && status !== "done") return "inbox";
  if (date && status === "inbox") return "todo";
  return status;
}

function mergeById<T extends { id: string }>(defaults: T[], values: T[]): T[] {
  const merged = new Map<string, T>();
  defaults.forEach((item) => merged.set(item.id, item));
  values.forEach((item) => merged.set(item.id, item));
  return Array.from(merged.values());
}

function createDefaultProject(id: string, name: string, color: string, icon: string): Project {
  return {
    archived: false,
    color,
    createdAt: defaultTimestamp,
    icon,
    id,
    name,
    updatedAt: defaultTimestamp,
  };
}

const defaultProjectColors = ["#4F7CFF", "#8B5CF6", "#26C485", "#F7B731", "#FF6B7A"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object");
}

function createId(prefix: string) {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
