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
      className="w-full rounded-[24px] border border-white bg-white p-4 text-left shadow-[0_16px_34px_rgba(6,13,30,0.18)] transition hover:-translate-y-0.5 hover:shadow-[0_22px_40px_rgba(6,13,30,0.24)]"
      onClick={() => onOpenTask(task.id)}
      type="button"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full bg-[#EAF0FF] px-3 py-1 text-xs font-black text-[#4F7CFF]">
          {task.startTime ? `今天 ${task.startTime}` : "未安排"}
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F6F8FB]">
          <Circle aria-hidden="true" fill={priority.color} size={10} strokeWidth={0} />
        </span>
      </div>

      <h3 className="mt-4 line-clamp-2 text-lg font-black leading-6 text-[#111827]">
        {task.title}
      </h3>
      {task.description ? (
        <p className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-[#7B879C]">
          {task.description}
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <span
          className="rounded-full px-3 py-1 text-xs font-black"
          style={{ backgroundColor: `${priority.color}18`, color: priority.color }}
        >
          {priority.label}优先级
        </span>
        {task.tags.slice(0, 2).map((tag) => (
          <span
            className="rounded-full bg-[#F4F7FB] px-3 py-1 text-xs font-extrabold text-[#7B879C]"
            key={tag}
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs font-extrabold text-[#8A96AA]">
        <CalendarDays aria-hidden="true" size={14} />
        {formatTaskTime(task)}
      </div>

      {subtaskProgress.total > 0 ? (
        <div className="mt-3 space-y-2">
          {task.subtasks.slice(0, 2).map((subtask) => (
            <div className="flex items-center gap-2 text-xs font-bold text-[#7B879C]" key={subtask.id}>
              <span
                className={`h-4 w-4 rounded-full border ${
                  subtask.done ? "border-[#26C485] bg-[#26C485]" : "border-[#C9D3E2] bg-white"
                }`}
              />
              <span className={subtask.done ? "line-through opacity-70" : ""}>{subtask.title}</span>
            </div>
          ))}
        </div>
      ) : null}
    </button>
  );
}
