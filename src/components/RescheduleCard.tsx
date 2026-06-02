import { CalendarClock } from "lucide-react";
import type { Task } from "../types/task";

interface RescheduleCardProps {
  onMoveToInbox: (taskId: string) => void;
  onSchedule: (taskId: string, date: "today" | "tomorrow") => void;
  tasks: Task[];
}

const priorityLabels = {
  high: "高",
  low: "低",
  medium: "中",
};

export function RescheduleCard({ onMoveToInbox, onSchedule, tasks }: RescheduleCardProps) {
  if (tasks.length === 0) return null;

  return (
    <section className="rounded-[26px] border border-[#DCE6F5] bg-white/82 p-4 shadow-[0_16px_34px_rgba(112,128,158,0.15)]">
      <div className="mb-3 flex items-start gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFF5DC] text-[#A56A00]">
          <CalendarClock aria-hidden="true" size={21} />
        </div>
        <div>
          <h2 className="text-lg font-black text-[#111827]">待重排任务</h2>
          <p className="mt-1 text-sm font-semibold leading-5 text-[#7B879C]">
            这些任务早于今天，还没有完成。
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {tasks.slice(0, 4).map((task) => (
          <article className="rounded-[22px] bg-[#F8FAFD] p-3" key={task.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="line-clamp-1 text-sm font-black text-[#111827]">{task.title}</p>
                <p className="mt-1 line-clamp-1 text-xs font-bold text-[#7B879C]">
                  原日期 {task.date} · {priorityLabels[task.priority]}优先级
                </p>
              </div>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              <button
                className="min-h-10 rounded-2xl bg-[#EAF0FF] text-xs font-black text-[#4F7CFF]"
                onClick={() => onSchedule(task.id, "today")}
                type="button"
              >
                今天
              </button>
              <button
                className="min-h-10 rounded-2xl bg-[#F3EEFF] text-xs font-black text-[#8B5CF6]"
                onClick={() => onSchedule(task.id, "tomorrow")}
                type="button"
              >
                明天
              </button>
              <button
                className="min-h-10 rounded-2xl bg-white text-xs font-black text-[#7B879C]"
                onClick={() => onMoveToInbox(task.id)}
                type="button"
              >
                暂不处理
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
