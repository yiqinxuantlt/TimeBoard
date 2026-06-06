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
      <div className="py-16 text-center">
        <p className="text-sm text-[var(--tb-muted)]">今天还没有任务</p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6">
      {timedTasks.length > 0 ? (
        <section>
          <h2 className="section-heading">今日安排</h2>
          <div className="space-y-0">
            {timedTasks.map((task) => (
              <div
                className="grid grid-cols-[48px_minmax(0,1fr)] gap-x-2"
                key={task.id}
              >
                {/* Time column */}
                <span className="pr-1 pt-3 text-right text-xs text-[var(--tb-muted)]">
                  {task.startTime}
                </span>
                {/* Task row */}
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
          <h2 className="section-heading">未安排时间</h2>
          <div>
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
