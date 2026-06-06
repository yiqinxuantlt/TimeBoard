import { CheckCircle2, Clock, CopyPlus, Edit3, PlayCircle, Sparkles, Trash2, X } from "lucide-react";
import type { BoardTaskStatus, Task, TaskStatus } from "../types/task";
import { formatTaskTime } from "../utils/date";
import { getSubtaskProgress, statusLabels } from "../utils/taskStats";

interface TaskDetailSheetProps {
  onAiBreakdown: (taskId: string) => void;
  onClose: () => void;
  onComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
  onEdit: (taskId: string) => void;
  onFocus: (taskId: string) => void;
  onSaveAsTemplate: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  task: Task | null;
}

const statuses: BoardTaskStatus[] = ["todo", "doing", "done"];
const statusClasses: Record<TaskStatus, string> = {
  doing: "bg-[var(--tb-primary-soft)] text-[var(--tb-primary)]",
  done: "bg-[var(--tb-success-soft)] text-[var(--tb-success)]",
  inbox: "bg-[var(--tb-purple-soft)] text-[var(--tb-purple)]",
  todo: "bg-[var(--tb-ink-soft)] text-[var(--tb-muted)]",
};

const priorityLabels = {
  high: "高",
  low: "低",
  medium: "中",
};

export function TaskDetailSheet({
  onAiBreakdown,
  onClose,
  onComplete,
  onDelete,
  onEdit,
  onFocus,
  onSaveAsTemplate,
  onStatusChange,
  onToggleSubtask,
  task,
}: TaskDetailSheetProps) {
  if (!task) return null;

  const progress = getSubtaskProgress(task);

  return (
    <div className="sheet-scrim-enter fixed inset-0 z-50 flex items-end justify-center bg-[var(--tb-sheet-scrim)] px-3 backdrop-blur-sm">
      <button
        aria-label="关闭任务详情"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        type="button"
      />
      <section className="sheet-panel-enter relative max-h-[92vh] w-full max-w-[430px] overflow-y-auto rounded-t-[var(--radius-3xl)] bg-[var(--tb-elevated)] p-6 pb-8 shadow-[0_1px_3px_var(--tb-card-shadow)]">
        <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-[var(--tb-handle)]" />
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--tb-muted)]">任务详情</p>
            <h2 className="mt-1 text-[28px] font-bold leading-9 text-[var(--tb-text)]">{task.title}</h2>
          </div>
          <button
            aria-label="关闭"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-xl)] bg-[var(--tb-card-soft)] text-[var(--tb-muted)]"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>

        <div className="rounded-[var(--radius-3xl)] border border-[var(--tb-border)] bg-[var(--tb-field)] p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-[var(--tb-text)]">任务进度</h3>
              <p className="mt-2 text-sm font-medium leading-6 text-[var(--tb-muted)]">
                {task.description || "没有额外描述。"}
              </p>
            </div>
            <div className="relative h-20 w-20 shrink-0 rounded-full p-2" style={{ "--progress": `${progress.total ? progress.percent : task.status === "done" ? 100 : 36}%`, background: `conic-gradient(var(--tb-success) ${progress.total ? progress.percent : task.status === "done" ? 100 : 36}%, var(--tb-line) 0)` } as React.CSSProperties}>
              <div className="flex h-full w-full items-center justify-center rounded-full bg-[var(--tb-elevated)] text-sm font-semibold text-[var(--tb-success)]">
                {progress.total ? `${progress.percent}%` : task.status === "done" ? "100%" : "进行"}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <InfoTile label="安排时间" value={formatTaskTime(task)} />
          <InfoTile label="当前状态" value={statusLabels[task.status]} />
          <InfoTile label="所属日期" value={task.date || "任务池"} />
          <InfoTile label="优先级" value={priorityLabels[task.priority]} />
        </div>

        <div className="mt-5">
          <p className="mb-2 text-sm font-semibold text-[var(--tb-muted)]">状态流转</p>
          <div className="grid grid-cols-3 gap-2 rounded-[var(--radius-md)] bg-[var(--tb-segment)] p-1.5">
            {statuses.map((status) => (
              <button
                className={`min-h-11 rounded-[var(--radius-xl)] text-sm font-semibold transition ${
                  task.status === status ? "bg-[var(--tb-elevated)] text-[var(--tb-text)] shadow-sm" : "text-[var(--tb-muted)]"
                }`}
                key={status}
                onClick={() => onStatusChange(task.id, status)}
                type="button"
              >
                {statusLabels[status]}
              </button>
            ))}
          </div>
        </div>

        {task.tags.length > 0 ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {task.tags.map((tag) => (
              <span
                className="rounded-full bg-[var(--tb-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--tb-primary)]"
                key={tag}
              >
                {tag}
              </span>
            ))}
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusClasses[task.status]}`}>
              {statusLabels[task.status]}
            </span>
          </div>
        ) : null}

        {task.subtasks.length > 0 ? (
          <div className="mt-5">
            <p className="mb-2 text-sm font-semibold text-[var(--tb-muted)]">子任务</p>
            <div className="space-y-2">
              {task.subtasks.map((subtask) => (
                <button
                  className="flex min-h-12 w-full items-center gap-3 rounded-[var(--radius-md)] bg-[var(--tb-field)] px-4 text-left text-sm font-medium text-[var(--tb-text)]"
                  key={subtask.id}
                  onClick={() => onToggleSubtask(task.id, subtask.id)}
                  type="button"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      subtask.done ? "border-[var(--tb-success)] bg-[var(--tb-success)] text-white" : "border-[var(--tb-border)]"
                    }`}
                  >
                    {subtask.done ? <CheckCircle2 aria-hidden="true" size={14} /> : null}
                  </span>
                  <span className={subtask.done ? "line-through opacity-60" : ""}>{subtask.title}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            className="flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-[var(--tb-primary-soft)] text-sm font-semibold text-[var(--tb-primary)]"
            onClick={() => onEdit(task.id)}
            type="button"
          >
            <Edit3 aria-hidden="true" size={17} />
            编辑
          </button>
          <button
            className="flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-[var(--tb-primary-softer)] text-sm font-semibold text-[var(--tb-primary)]"
            onClick={() => onFocus(task.id)}
            type="button"
          >
            <PlayCircle aria-hidden="true" size={17} />
            开始专注
          </button>
          <button
            className="flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-[var(--tb-purple-soft)] text-sm font-semibold text-[var(--tb-purple)]"
            onClick={() => onAiBreakdown(task.id)}
            type="button"
          >
            <Sparkles aria-hidden="true" size={17} />
            AI 拆分
          </button>
          <button
            className="flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-[var(--tb-purple-soft)] text-sm font-semibold text-[var(--tb-purple)]"
            onClick={() => onSaveAsTemplate(task.id)}
            type="button"
          >
            <CopyPlus aria-hidden="true" size={17} />
            保存为模板
          </button>
          <button
            className="flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-[var(--tb-success-soft)] text-sm font-semibold text-[var(--tb-success)]"
            onClick={() => onComplete(task.id)}
            type="button"
          >
            <Clock aria-hidden="true" size={17} />
            标记完成
          </button>
          <button
            className="flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-[var(--tb-danger-soft)] text-sm font-semibold text-[var(--tb-danger)]"
            onClick={() => {
              if (window.confirm("确认删除这个任务吗？此操作无法撤销。")) {
                onDelete(task.id);
              }
            }}
            type="button"
          >
            <Trash2 aria-hidden="true" size={17} />
            删除
          </button>
        </div>
      </section>
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-[var(--tb-border)] bg-[var(--tb-field)] p-4">
      <p className="text-xs font-semibold text-[var(--tb-muted)]">{label}</p>
      <p className="mt-2 text-sm font-medium text-[var(--tb-text)]">{value}</p>
    </div>
  );
}
