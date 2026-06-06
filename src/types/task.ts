export type TaskStatus = "inbox" | "todo" | "doing" | "done";
export type BoardTaskStatus = Exclude<TaskStatus, "inbox">;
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
  projectId?: string;
  tags: string[];
  subtasks: Subtask[];
  focusMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface TimeBoardSettings {
  accentColor: string;
  focusMinutes: number;
  nickname?: string;
  theme: ThemeSetting;
}

export interface AiSettings {
  apiKey: string;
  baseUrl: string;
  enabled: boolean;
  model: string;
}

export interface Project {
  archived: boolean;
  color: string;
  createdAt: string;
  icon?: string;
  id: string;
  name: string;
  updatedAt: string;
}

export interface DailyReviewDraft {
  blockers: string;
  completedTaskIds?: string[];
  date: string;
  focusMinutes?: number;
  summary: string;
  tomorrowFocus: string;
  unfinishedTaskIds?: string[];
}

export interface DailyReview {
  blockers: string;
  completedTaskIds: string[];
  createdAt: string;
  date: string;
  focusMinutes: number;
  id: string;
  summary: string;
  tomorrowFocus: string;
  unfinishedTaskIds: string[];
  updatedAt: string;
}

export interface TaskTemplate {
  createdAt: string;
  description: string;
  id: string;
  isDefault: boolean;
  priority: TaskPriority;
  projectId?: string;
  subtasks: Subtask[];
  tags: string[];
  title: string;
  updatedAt: string;
}

export interface TimeBoardExportV1 {
  exportedAt: string;
  settings: TimeBoardSettings;
  tasks: Task[];
  version: 1;
}

export interface TimeBoardExportV2 {
  dailyReviews: DailyReview[];
  exportedAt: string;
  settings: TimeBoardSettings;
  taskTemplates: TaskTemplate[];
  tasks: Task[];
  version: 2;
}

export interface TimeBoardExportV3 {
  dailyReviews: DailyReview[];
  exportedAt: string;
  projects: Project[];
  settings: TimeBoardSettings;
  taskTemplates: TaskTemplate[];
  tasks: Task[];
  version: 3;
}

export type TimeBoardExport = TimeBoardExportV1 | TimeBoardExportV2 | TimeBoardExportV3;

export interface TaskDraft {
  date: string;
  description: string;
  endTime: string;
  priority: TaskPriority;
  projectId?: string;
  startTime: string;
  status: TaskStatus;
  subtasks: Subtask[];
  tags: string[];
  title: string;
}

export interface AiTaskUpdateSuggestion {
  date?: string;
  endTime?: string;
  priority?: TaskPriority;
  reason: string;
  startTime?: string;
  status?: TaskStatus;
  subtaskTitles?: string[];
  taskId: string;
}

export interface AiNewTaskSuggestion {
  date?: string;
  description?: string;
  endTime?: string;
  priority?: TaskPriority;
  startTime?: string;
  status?: TaskStatus;
  subtaskTitles?: string[];
  tags?: string[];
  title: string;
}

export interface AiPlanSuggestion {
  generatedAt: string;
  newTasks: AiNewTaskSuggestion[];
  principles: string[];
  summary: string;
  updates: AiTaskUpdateSuggestion[];
}

export interface AiSubtaskSuggestion {
  generatedAt: string;
  reason: string;
  subtaskTitles: string[];
}
