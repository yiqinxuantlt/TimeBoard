import type { Task, TaskStatus } from "../types/task";
import { isSameWeek, sortByStartTime } from "./date";

export interface StatusCounts {
  doing: number;
  done: number;
  todo: number;
}

export const statusLabels: Record<TaskStatus, string> = {
  doing: "进行中",
  done: "已完成",
  todo: "待处理",
};

export function getTasksForDate(tasks: Task[], dateKey: string) {
  return tasks.filter((task) => task.date === dateKey);
}

export function getTimedTasks(tasks: Task[]) {
  return sortByStartTime(tasks.filter((task) => task.startTime));
}

export function getUntimedTasks(tasks: Task[]) {
  return sortByStartTime(tasks.filter((task) => !task.startTime));
}

export function getStatusCounts(tasks: Task[]): StatusCounts {
  return tasks.reduce<StatusCounts>(
    (counts, task) => {
      counts[task.status] += 1;
      return counts;
    },
    { doing: 0, done: 0, todo: 0 },
  );
}

export function getCompletionRate(tasks: Task[]) {
  if (tasks.length === 0) return 0;
  const done = tasks.filter((task) => task.status === "done").length;
  return Math.round((done / tasks.length) * 100);
}

export function getWeeklyTasks(tasks: Task[], referenceKey: string) {
  return tasks.filter((task) => isSameWeek(task.date, referenceKey));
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
