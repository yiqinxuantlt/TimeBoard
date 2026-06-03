import type { Task } from "../types/task";
import { TimelineTaskCard } from "./TimelineTaskCard";

interface TimelineProps {
  onCompleteTask: (taskId: string) => void;
  onOpenTask: (taskId: string) => void;
  timedTasks: Task[];
  untimedTasks: Task[];
}

export function Timeline({
  onCompleteTask,
  onOpenTask,
  timedTasks,
  untimedTasks,
}: TimelineProps) {
  const hasTasks = timedTasks.length > 0 || untimedTasks.length > 0;

  if (!hasTasks) {
    return (
      <div className="min-w-0 rounded-[26px] border border-dashed border-[var(--tb-border)] bg-[var(--tb-card)] px-6 pb-24 pt-8 text-center">
        <p className="text-lg font-black text-[var(--tb-text)]">今天还很安静</p>
        <p className="mt-2 text-sm font-semibold leading-6 text-[var(--tb-muted)]">
          点右下角的添加按钮，把今天要推进的事情放进时间轴。
        </p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6">
      {timedTasks.length > 0 ? (
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-black text-[var(--tb-text)]">今日安排</h2>
            <span className="text-sm font-extrabold text-[var(--tb-muted)]">当前 09:00</span>
          </div>
          <div className="space-y-3">
            {timedTasks.map((task) => (
              <div className="grid min-w-0 grid-cols-[44px_16px_minmax(0,1fr)] gap-2" key={task.id}>
                <div className="pt-5 text-sm font-black text-[var(--tb-muted)]">{task.startTime}</div>
                <div className="flex flex-col items-center pt-6">
                  <span
                    className={`h-4 w-4 rounded-full border-[3px] border-white shadow-[0_0_0_3px_rgba(79,124,255,0.16)] ${
                      task.status === "done"
                        ? "bg-[#26C485]"
                        : task.priority === "high"
                          ? "bg-[#8B5CF6]"
                          : "bg-[#4F7CFF]"
                    }`}
                  />
                  <span className="mt-1 min-h-10 flex-1 border-l-2 border-[var(--tb-line)]" />
                </div>
                <TimelineTaskCard
                  onCompleteTask={onCompleteTask}
                  onOpenTask={onOpenTask}
                  task={task}
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {untimedTasks.length > 0 ? (
        <section>
          <h2 className="mb-3 text-xl font-black text-[var(--tb-text)]">未安排任务</h2>
          <div className="space-y-3">
            {untimedTasks.map((task) => (
              <TimelineTaskCard
                key={task.id}
                onCompleteTask={onCompleteTask}
                onOpenTask={onOpenTask}
                task={task}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
