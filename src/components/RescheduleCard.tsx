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
    <section className="border-b border-[var(--tb-line)] pb-3 mb-1">
      <div className="mb-2 flex items-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-[var(--radius-md)] bg-[var(--tb-warning-soft)] text-[var(--tb-warning)]">
          <CalendarClock aria-hidden="true" size={16} />
        </div>
        <span className="text-sm font-semibold text-[var(--tb-text)]">待重排任务</span>
        <span className="text-xs text-[var(--tb-muted)]">{tasks.length} 项逾期</span>
      </div>

      <div>
        {tasks.slice(0, 4).map((task) => (
          <div
            className="flex items-center gap-3 border-b border-[var(--tb-line)] py-2 last:border-b-0"
            key={task.id}
          >
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-sm text-[var(--tb-text)]">{task.title}</p>
              <p className="line-clamp-1 text-xs text-[var(--tb-muted)]">
                {task.date} · {priorityLabels[task.priority]}优先级
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                className="rounded-[var(--radius-sm)] bg-[var(--tb-primary-soft)] px-2 py-1 text-[11px] font-medium text-[var(--tb-primary)]"
                onClick={() => onSchedule(task.id, "today")}
                type="button"
              >
                今天
              </button>
              <button
                className="rounded-[var(--radius-sm)] bg-[var(--tb-purple-soft)] px-2 py-1 text-[11px] font-medium text-[var(--tb-purple)]"
                onClick={() => onSchedule(task.id, "tomorrow")}
                type="button"
              >
                明天
              </button>
              <button
                className="px-2 py-1 text-[11px] font-medium text-[var(--tb-muted)]"
                onClick={() => onMoveToInbox(task.id)}
                type="button"
              >
                暂不处理
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
