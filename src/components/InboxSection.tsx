import { Archive, CalendarPlus } from "lucide-react";
import { useMemo, useState } from "react";
import type { Task, TaskPriority } from "../types/task";
import { getAvailableTags } from "../utils/reschedule";

interface InboxSectionProps {
  dark?: boolean;
  onOpenTask: (taskId: string) => void;
  onScheduleTask: (taskId: string, date: string) => void;
  tasks: Task[];
  todayKey: string;
  tomorrowKey: string;
}

const priorityOptions: Array<{ label: string; value: TaskPriority | "all" }> = [
  { label: "全部", value: "all" },
  { label: "高", value: "high" },
  { label: "中", value: "medium" },
  { label: "低", value: "low" },
];

const priorityLabels = {
  high: "高优先级",
  low: "低优先级",
  medium: "中优先级",
};

export function InboxSection({
  dark = false,
  onOpenTask,
  onScheduleTask,
  tasks,
  todayKey,
  tomorrowKey,
}: InboxSectionProps) {
  const [priority, setPriority] = useState<TaskPriority | "all">("all");
  const [tag, setTag] = useState("all");
  const tags = useMemo(() => getAvailableTags(tasks), [tasks]);
  const filteredTasks = tasks.filter((task) => {
    const priorityMatch = priority === "all" || task.priority === priority;
    const tagMatch = tag === "all" || task.tags.includes(tag);
    return priorityMatch && tagMatch;
  });

  if (tasks.length === 0) return null;

  return (
    <section className={dark ? "text-white" : "text-[var(--tb-text)]"}>
      {/* Section header */}
      <div className="flex items-center gap-2 pb-2">
        <Archive
          aria-hidden="true"
          className={dark ? "text-white/60" : "text-[var(--tb-muted)]"}
          size={16}
        />
        <h2 className="text-sm font-semibold">任务池</h2>
        <span className="text-xs text-[var(--tb-muted)]">{tasks.length}</span>
      </div>

      {/* Filter bar */}
      <div className="flex gap-1 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {priorityOptions.map((option) => (
          <button
            className={`shrink-0 rounded-[var(--radius-sm)] px-2 py-0.5 text-[11px] font-medium transition ${
              priority === option.value
                ? "bg-[var(--tb-primary)] text-white"
                : dark
                  ? "bg-white/8 text-white/55"
                  : "bg-[var(--tb-segment)] text-[var(--tb-muted)]"
            }`}
            key={option.value}
            onClick={() => setPriority(option.value)}
            type="button"
          >
            {option.label}
          </button>
        ))}
        <select
          className={`shrink-0 rounded-[var(--radius-sm)] border-0 px-2 py-0.5 text-[11px] font-medium ${
            dark ? "bg-white/8 text-white" : "bg-[var(--tb-segment)] text-[var(--tb-muted)]"
          }`}
          onChange={(event) => setTag(event.target.value)}
          value={tag}
        >
          <option value="all">标签</option>
          {tags.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {/* Task list - flat rows */}
      <div>
        {filteredTasks.length > 0 ? (
          filteredTasks.slice(0, 8).map((task) => (
            <div
              className="flex items-center gap-2 border-b border-[var(--tb-line)] py-2 last:border-b-0"
              key={task.id}
            >
              <button
                className="min-w-0 flex-1 text-left"
                onClick={() => onOpenTask(task.id)}
                type="button"
              >
                <p className="line-clamp-1 text-sm text-[var(--tb-text)]">{task.title}</p>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-[var(--tb-muted)]">
                  {priorityLabels[task.priority]}
                  {task.tags.length > 0 ? ` · ${task.tags.join(" / ")}` : ""}
                </p>
              </button>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  className="rounded-[var(--radius-xs)] bg-[var(--tb-primary-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--tb-primary)]"
                  onClick={() => onScheduleTask(task.id, todayKey)}
                  type="button"
                >
                  今天
                </button>
                <button
                  className="rounded-[var(--radius-xs)] bg-[var(--tb-purple-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--tb-purple)]"
                  onClick={() => onScheduleTask(task.id, tomorrowKey)}
                  type="button"
                >
                  明天
                </button>
                <label className="flex cursor-pointer items-center rounded-[var(--radius-xs)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--tb-muted)]">
                  <CalendarPlus aria-hidden="true" className="mr-0.5" size={11} />
                  <input
                    className="sr-only"
                    onChange={(event) => {
                      if (event.target.value) onScheduleTask(task.id, event.target.value);
                      event.target.value = "";
                    }}
                    type="date"
                  />
                </label>
              </div>
            </div>
          ))
        ) : (
          <p className="py-4 text-center text-xs text-[var(--tb-muted)]">
            当前筛选下没有任务
          </p>
        )}
      </div>
    </section>
  );
}
