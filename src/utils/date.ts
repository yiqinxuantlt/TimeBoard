import type { Task } from "../types/task";

export interface WeekDayInfo {
  date: Date;
  day: string;
  isToday: boolean;
  key: string;
  weekday: string;
}

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  day: "numeric",
  month: "long",
  weekday: "short",
});

const weekdayFormatter = new Intl.DateTimeFormat("zh-CN", {
  weekday: "short",
});

export function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTodayKey() {
  return toDateKey(new Date());
}

export function fromDateKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatChineseDate(key: string) {
  const date = fromDateKey(key);
  return dateFormatter.format(date).replace("周", "周");
}

export function formatMonthDay(key: string) {
  const date = fromDateKey(key);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

export function getWeekDays(selectedDateKey: string): WeekDayInfo[] {
  const selectedDate = fromDateKey(selectedDateKey);
  const day = selectedDate.getDay() || 7;
  const monday = new Date(selectedDate);
  monday.setDate(selectedDate.getDate() - day + 1);
  const todayKey = getTodayKey();

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    const key = toDateKey(date);

    return {
      date,
      day: String(date.getDate()),
      isToday: key === todayKey,
      key,
      weekday: weekdayFormatter.format(date).replace("周", ""),
    };
  });
}

export function isSameWeek(dateKey: string, referenceKey = getTodayKey()) {
  const weekKeys = new Set(getWeekDays(referenceKey).map((day) => day.key));
  return weekKeys.has(dateKey);
}

export function sortByStartTime(tasks: Task[]) {
  return [...tasks].sort((first, second) => {
    if (!first.startTime && !second.startTime) {
      return first.createdAt.localeCompare(second.createdAt);
    }
    if (!first.startTime) return 1;
    if (!second.startTime) return -1;
    return first.startTime.localeCompare(second.startTime);
  });
}

export function formatTaskTime(task: Pick<Task, "date" | "endTime" | "startTime">) {
  if (!task.startTime && !task.endTime) return "未安排时间";
  if (task.startTime && task.endTime) return `${task.startTime} - ${task.endTime}`;
  return task.startTime || task.endTime;
}
