import { CalendarDays, Circle } from "lucide-react";
import type { Task } from "../types/task";
import { formatTaskTime } from "../utils/date";
import { getSubtaskProgress } from "../utils/taskStats";

interface KanbanCardProps {
  onOpenTask: (taskId: string) => void;
  task: Task;
}

const priorityMeta = {
  high: { color: "#FF6B7A", label: "高" },
  low: { color: "#7B879C", label: "低" },
  medium: { color: "#F7B731", label: "中" },
};

export function KanbanCard({ onOpenTask, task }: KanbanCardProps) {
  const subtaskProgress = getSubtaskProgress(task);
  const priority = priorityMeta[task.priority];

  return (
    <button
      className="w-full rounded-[var(--radius-md)] border border-white bg-white p-2.5 text-left shadow-[0_1px_3px_var(--tb-card-shadow)] transition active:scale-[0.99]"
      onClick={() => onOpenTask(task.id)}
      type="button"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="rounded-full bg-[#EAF0FF] px-2.5 py-1 text-[11px] font-semibold text-[var(--tb-primary)]">
          {task.startTime ? `今天 ${task.startTime}` : "未安排"}
        </span>
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F6F8FB]">
          <Circle aria-hidden="true" fill={priority.color} size={9} strokeWidth={0} />
        </span>
      </div>

      <h3 className="mt-2 line-clamp-1 text-[15px] font-bold leading-5 text-[var(--tb-text)]">
        {task.title}
      </h3>
      {task.description ? (
        <p className="mt-1 line-clamp-1 text-xs font-semibold leading-4 text-[var(--tb-muted)]">
          {task.description}
        </p>
      ) : null}

      <div className="mt-2 flex flex-wrap gap-1.5">
        <span
          className="rounded-full px-2.5 py-1 text-[11px] font-semibold"
          style={{ backgroundColor: `${priority.color}18`, color: priority.color }}
        >
          {priority.label}优先级
        </span>
        {task.tags.slice(0, 2).map((tag) => (
          <span
            className="rounded-full bg-[#F4F7FB] px-2.5 py-1 text-[11px] font-medium text-[var(--tb-muted)]"
            key={tag}
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-xs font-medium text-[#8A96AA]">
        <span className="flex min-w-0 items-center gap-1.5">
          <CalendarDays aria-hidden="true" size={14} />
          <span className="truncate">{formatTaskTime(task)}</span>
        </span>
        {subtaskProgress.total > 0 ? (
          <span className="shrink-0 text-[#26C485]">
            {subtaskProgress.completed}/{subtaskProgress.total}
          </span>
        ) : null}
      </div>

      {subtaskProgress.total > 0 ? (
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#E7ECF4]">
          <div
            className="h-full rounded-full bg-[#26C485]"
            style={{ width: `${subtaskProgress.percent}%` }}
          />
        </div>
      ) : null}
    </button>
  );
}
