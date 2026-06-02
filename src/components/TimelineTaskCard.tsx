import { CheckCircle2 } from "lucide-react";
import type { Task } from "../types/task";
import { getSubtaskProgress, statusLabels } from "../utils/taskStats";

interface TimelineTaskCardProps {
  onCompleteTask: (taskId: string) => void;
  onOpenTask: (taskId: string) => void;
  task: Task;
}

const priorityStyles = {
  high: "bg-[#FFECEF] text-[#E85A6C]",
  low: "bg-[#F1F5FA] text-[#7B879C]",
  medium: "bg-[#FFF5DC] text-[#9B6800]",
};

const priorityLabels = {
  high: "高优先级",
  low: "低优先级",
  medium: "中优先级",
};

const statusStyles = {
  doing: "bg-[#EAF0FF] text-[#4F7CFF]",
  done: "bg-[#E9FBF3] text-[#16865B]",
  todo: "bg-[#F2F5F9] text-[#69758A]",
};

export function TimelineTaskCard({ onCompleteTask, onOpenTask, task }: TimelineTaskCardProps) {
  const progress = getSubtaskProgress(task);

  return (
    <article
      className={`rounded-[24px] border bg-white/92 p-4 text-left shadow-[0_14px_34px_rgba(112,128,158,0.14)] ${
        task.priority === "high" ? "border-[#F7D7DF]" : "border-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <button
          className="min-w-0 flex-1 text-left"
          onClick={() => onOpenTask(task.id)}
          type="button"
        >
          <h3 className="line-clamp-2 text-[17px] font-black leading-6 text-[#111827]">
            {task.title}
          </h3>
          {task.description ? (
            <p className="mt-1 line-clamp-2 text-sm font-semibold leading-5 text-[#7B879C]">
              {task.description}
            </p>
          ) : null}
        </button>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-black ${statusStyles[task.status]}`}>
          {statusLabels[task.status]}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-black ${priorityStyles[task.priority]}`}>
          {priorityLabels[task.priority]}
        </span>
        {task.tags.map((tag) => (
          <span
            className="rounded-full border border-[#E7ECF4] bg-white px-3 py-1 text-xs font-extrabold text-[#7B879C]"
            key={tag}
          >
            {tag}
          </span>
        ))}
      </div>

      {progress.total > 0 ? (
        <div className="mt-4 flex items-center gap-2 text-xs font-extrabold text-[#7B879C]">
          <CheckCircle2 aria-hidden="true" size={15} />
          子任务 {progress.completed}/{progress.total}
          <div className="h-1.5 flex-1 rounded-full bg-[#EDF2F8]">
            <div
              className="h-full rounded-full bg-[#26C485]"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        </div>
      ) : null}

      {task.status !== "done" ? (
        <button
          className="mt-4 min-h-10 w-full rounded-2xl bg-[#F4F7FB] text-sm font-black text-[#4F7CFF] transition hover:bg-[#EAF0FF]"
          onClick={() => onCompleteTask(task.id)}
          type="button"
        >
          标记完成
        </button>
      ) : null}
    </article>
  );
}
