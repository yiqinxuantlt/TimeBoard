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

export interface TaskDraft {
  date: string;
  description: string;
  endTime: string;
  priority: TaskPriority;
  startTime: string;
  status: TaskStatus;
  subtasks: Subtask[];
  tags: string[];
  title: string;
}
