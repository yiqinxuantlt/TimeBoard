import { Target } from "lucide-react";
import { FocusTimer } from "../components/FocusTimer";
import { Header } from "../components/Header";
import type { Task } from "../types/task";
import { statusLabels } from "../utils/taskStats";

interface FocusPageProps {
  focusMinutes: number;
  focusTaskId: string | null;
  onCompleteTask: (taskId: string) => void;
  onSelectFocusTask: (taskId: string) => void;
  tasks: Task[];
}

export function FocusPage({
  focusMinutes,
  focusTaskId,
  onCompleteTask,
  onSelectFocusTask,
  tasks,
}: FocusPageProps) {
  const activeTasks = tasks.filter((task) => task.status !== "done");
  const focusTask = tasks.find((task) => task.id === focusTaskId) || activeTasks[0] || null;

  return (
    <div className="page-content page-fade-enter bg-[var(--tb-page-bg)]">
      <Header eyebrow="番茄钟 · 深度推进" title="专注时间" />

      <div className="mt-4">
        <FocusTimer
          disabled={!focusTask}
          minutes={focusMinutes}
          onCompleteTask={() => {
            if (focusTask) onCompleteTask(focusTask.id);
          }}
          taskTitle={focusTask?.title || ""}
        />
      </div>

      <section className="mt-5">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold text-[var(--tb-text)]">
          <Target aria-hidden="true" size={21} />
          选择任务
        </h2>
        <div className="space-y-3">
          {activeTasks.length > 0 ? (
            activeTasks.map((task) => (
              <button
                className={`min-h-14 w-full min-w-0 rounded-[20px] border p-3.5 text-left shadow-sm transition ${
                  focusTask?.id === task.id
                    ? "border-[var(--tb-primary)] bg-[var(--tb-primary-soft)]"
                    : "border-[var(--tb-border)] bg-[var(--tb-card)]"
                }`}
                key={task.id}
                onClick={() => onSelectFocusTask(task.id)}
                type="button"
              >
                <p className="line-clamp-2 text-base font-semibold leading-5 text-[var(--tb-text)]">{task.title}</p>
                <p className="mt-1 text-sm font-semibold text-[var(--tb-muted)]">
                  {task.startTime || "未安排"} · {statusLabels[task.status]}
                </p>
              </button>
            ))
          ) : (
            <div className="rounded-[var(--radius-xl)] border border-dashed border-[var(--tb-border)] bg-[var(--tb-card)] p-6 text-center text-sm font-bold leading-6 text-[var(--tb-muted)]">
              所有任务都完成了，今天可以收工复盘。
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
