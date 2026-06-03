import type { BoardTaskStatus, Task, TaskStatus } from "../types/task";
import { isSameWeek, sortByStartTime } from "./date";

export interface StatusCounts {
  doing: number;
  done: number;
  inbox: number;
  todo: number;
}

export const statusLabels: Record<TaskStatus, string> = {
  doing: "进行中",
  done: "已完成",
  inbox: "任务池",
  todo: "待处理",
};

export const boardStatuses: BoardTaskStatus[] = ["todo", "doing", "done"];

export function getTasksForDate(tasks: Task[], dateKey: string) {
  return tasks.filter((task) => task.date === dateKey && task.status !== "inbox");
}

export function getTimedTasks(tasks: Task[]) {
  return sortByStartTime(tasks.filter((task) => task.startTime && task.status !== "inbox"));
}

export function getUntimedTasks(tasks: Task[]) {
  return sortByStartTime(tasks.filter((task) => !task.startTime && task.status !== "inbox"));
}

export function getStatusCounts(tasks: Task[]): StatusCounts {
  return tasks.reduce<StatusCounts>(
    (counts, task) => {
      counts[task.status] += 1;
      return counts;
    },
    { doing: 0, done: 0, inbox: 0, todo: 0 },
  );
}

export function getCompletionRate(tasks: Task[]) {
  const plannedTasks = tasks.filter((task) => task.status !== "inbox");
  if (plannedTasks.length === 0) return 0;
  const done = plannedTasks.filter((task) => task.status === "done").length;
  return Math.round((done / plannedTasks.length) * 100);
}

export function getWeeklyTasks(tasks: Task[], referenceKey: string) {
  return tasks.filter((task) => task.status !== "inbox" && isSameWeek(task.date, referenceKey));
}

export function getWeeklyCompletedCount(tasks: Task[], referenceKey: string) {
  return getWeeklyTasks(tasks, referenceKey).filter((task) => task.status === "done").length;
}

export function getWeeklyCompletionRate(tasks: Task[], referenceKey: string) {
  return getCompletionRate(getWeeklyTasks(tasks, referenceKey));
}

export function groupTasksByStatus(tasks: Task[]) {
  return {
    doing: sortByStartTime(tasks.filter((task) => task.status === "doing")),
    done: sortByStartTime(tasks.filter((task) => task.status === "done")),
    todo: sortByStartTime(tasks.filter((task) => task.status === "todo")),
  };
}

export function getSubtaskProgress(task: Task) {
  const total = task.subtasks.length;
  if (total === 0) return { completed: 0, percent: 0, total };
  const completed = task.subtasks.filter((subtask) => subtask.done).length;
  return {
    completed,
    percent: Math.round((completed / total) * 100),
    total,
  };
}
