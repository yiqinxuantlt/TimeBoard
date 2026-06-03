import type { Task, TaskPriority } from "../types/task";
import { fromDateKey, toDateKey } from "./date";

export function getTomorrowKey(todayKey: string) {
  const tomorrow = fromDateKey(todayKey);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toDateKey(tomorrow);
}

export function getOverdueTasks(tasks: Task[], todayKey: string) {
  return tasks
    .filter((task) => task.date && task.date < todayKey && task.status !== "done" && task.status !== "inbox")
    .sort((first, second) => first.date.localeCompare(second.date));
}

export function getInboxTasks(tasks: Task[]) {
  return tasks
    .filter((task) => task.status === "inbox" || (task.status !== "done" && !task.date))
    .sort((first, second) => {
      const priorityDiff = priorityRank(second.priority) - priorityRank(first.priority);
      if (priorityDiff !== 0) return priorityDiff;
      return second.updatedAt.localeCompare(first.updatedAt);
    });
}

export function getAvailableTags(tasks: Task[]) {
  return Array.from(new Set(tasks.flatMap((task) => task.tags))).sort((first, second) =>
    first.localeCompare(second, "zh-CN"),
  );
}

function priorityRank(priority: TaskPriority) {
  if (priority === "high") return 3;
  if (priority === "medium") return 2;
  return 1;
}
