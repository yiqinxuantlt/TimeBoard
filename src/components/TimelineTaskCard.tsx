import { Check, Clock, Flag } from "lucide-react";
import type { Task } from "../types/task";
import { getSubtaskProgress, statusLabels } from "../utils/taskStats";

interface TimelineTaskCardProps {
  onCompleteTask: (taskId: string) => void;
  onOpenTask: (taskId: string) => void;
  task: Task;
}

const flagClass: Record<string, string> = {
  high: "is-p1",
  medium: "is-p2",
  low: "is-p4",
};

const stripeClass: Record<string, string> = {
  high: "is-p1",
  medium: "is-p2",
};

export function TimelineTaskCard({ onCompleteTask, onOpenTask, task }: TimelineTaskCardProps) {
  const progress = getSubtaskProgress(task);
  const isDone = task.status === "done";
  const showStripe = task.priority === "high" || task.priority === "medium";
  const hasMeta = Boolean(task.startTime) || !isDone || progress.total > 0;

  return (
    <article className={`task-row relative${isDone ? " is-done" : ""}`}>
      {/* Priority stripe (high / medium only) */}
      {showStripe ? (
        <span
          aria-hidden="true"
          className={`task-row-stripe ${stripeClass[task.priority]}`}
          style={{ position: "absolute", left: 0, top: 0, bottom: 0 }}
        />
      ) : null}

      {/* Circular checkbox */}
      <button
        aria-label={isDone ? "已完成" : "标记完成"}
        className={`task-row-check${isDone ? " is-done" : ""}${task.priority === "high" ? " is-p1" : task.priority === "medium" ? " is-p2" : ""}`}
        onClick={!isDone ? () => onCompleteTask(task.id) : undefined}
        type="button"
      >
        {isDone ? <Check size={12} strokeWidth={3} /> : null}
      </button>

      {/* Task body */}
      <div className="task-row-body">
        <button
          className="task-row-title"
          onClick={() => onOpenTask(task.id)}
          type="button"
        >
          {task.title}
        </button>

        {hasMeta ? (
          <div className="task-row-meta">
            {task.startTime ? (
              <span className="task-row-time">
                <Clock size={12} />
                {task.startTime}
              </span>
            ) : null}

            {!isDone ? (
              <span>{statusLabels[task.status]}</span>
            ) : null}

            {progress.total > 0 ? (
              <span>子任务 {progress.completed}/{progress.total}</span>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Priority flag */}
      <Flag
        aria-hidden="true"
        className={`task-row-flag ${flagClass[task.priority] ?? "is-p4"}`}
        size={16}
      />
    </article>
  );
}
