import { CheckCircle2, Clock, CopyPlus, Edit3, PlayCircle, Trash2, X } from "lucide-react";
import type { BoardTaskStatus, Task, TaskStatus } from "../types/task";
import { formatTaskTime } from "../utils/date";
import { getSubtaskProgress, statusLabels } from "../utils/taskStats";

interface TaskDetailSheetProps {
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
  doing: "bg-[#EAF0FF] text-[#4F7CFF]",
  done: "bg-[#EAFBF4] text-[#16865B]",
  inbox: "bg-[#F3EEFF] text-[#8B5CF6]",
  todo: "bg-[#F2F5F9] text-[#69758A]",
};

const priorityLabels = {
  high: "高",
  low: "低",
  medium: "中",
};

export function TaskDetailSheet({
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#08111F]/45 px-3 backdrop-blur-sm">
      <button
        aria-label="关闭任务详情"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        type="button"
      />
      <section className="relative max-h-[92vh] w-full max-w-[430px] overflow-y-auto rounded-t-[34px] bg-white p-6 pb-8 shadow-[0_-22px_60px_rgba(6,13,30,0.28)]">
        <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-[#D6DEEA]" />
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-[#7B879C]">任务详情</p>
            <h2 className="mt-1 text-[28px] font-black leading-9 text-[#111827]">{task.title}</h2>
          </div>
          <button
            aria-label="关闭"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F4F7FB] text-[#7B879C]"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>

        <div className="rounded-[28px] border border-[#E7ECF4] bg-[#F8FAFD] p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-black text-[#111827]">任务进度</h3>
              <p className="mt-2 text-sm font-semibold leading-6 text-[#7B879C]">
                {task.description || "没有额外描述。"}
              </p>
            </div>
            <div className="relative h-20 w-20 shrink-0 rounded-full bg-[conic-gradient(#26C485_var(--progress),#E7ECF4_0)] p-2" style={{ "--progress": `${progress.total ? progress.percent : task.status === "done" ? 100 : 36}%` } as React.CSSProperties}>
              <div className="flex h-full w-full items-center justify-center rounded-full bg-white text-sm font-black text-[#26C485]">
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
          <p className="mb-2 text-sm font-black text-[#7B879C]">状态流转</p>
          <div className="grid grid-cols-3 gap-2 rounded-[20px] bg-[#EEF4FB] p-1.5">
            {statuses.map((status) => (
              <button
                className={`min-h-11 rounded-2xl text-sm font-black transition ${
                  task.status === status ? "bg-white text-[#111827] shadow-sm" : "text-[#7B879C]"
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
                className="rounded-full bg-[#EAF0FF] px-3 py-1 text-xs font-black text-[#4F7CFF]"
                key={tag}
              >
                {tag}
              </span>
            ))}
            <span className={`rounded-full px-3 py-1 text-xs font-black ${statusClasses[task.status]}`}>
              {statusLabels[task.status]}
            </span>
          </div>
        ) : null}

        {task.subtasks.length > 0 ? (
          <div className="mt-5">
            <p className="mb-2 text-sm font-black text-[#7B879C]">子任务</p>
            <div className="space-y-2">
              {task.subtasks.map((subtask) => (
                <button
                  className="flex min-h-12 w-full items-center gap-3 rounded-[18px] bg-[#F8FAFD] px-4 text-left text-sm font-bold text-[#111827]"
                  key={subtask.id}
                  onClick={() => onToggleSubtask(task.id, subtask.id)}
                  type="button"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                      subtask.done ? "border-[#26C485] bg-[#26C485] text-white" : "border-[#C9D3E2]"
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
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#EEF4FF] text-sm font-black text-[#4F7CFF]"
            onClick={() => onEdit(task.id)}
            type="button"
          >
            <Edit3 aria-hidden="true" size={17} />
            编辑
          </button>
          <button
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#F2F8FF] text-sm font-black text-[#4F7CFF]"
            onClick={() => onFocus(task.id)}
            type="button"
          >
            <PlayCircle aria-hidden="true" size={17} />
            开始专注
          </button>
          <button
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#F7F1FF] text-sm font-black text-[#8B5CF6]"
            onClick={() => onSaveAsTemplate(task.id)}
            type="button"
          >
            <CopyPlus aria-hidden="true" size={17} />
            保存为模板
          </button>
          <button
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#EAFBF4] text-sm font-black text-[#16865B]"
            onClick={() => onComplete(task.id)}
            type="button"
          >
            <Clock aria-hidden="true" size={17} />
            标记完成
          </button>
          <button
            className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#FFF0F2] text-sm font-black text-[#FF6B7A]"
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
    <div className="rounded-[22px] border border-[#E7ECF4] bg-[#F8FAFD] p-4">
      <p className="text-xs font-black text-[#9AA5B7]">{label}</p>
      <p className="mt-2 text-sm font-black text-[#111827]">{value}</p>
    </div>
  );
}
