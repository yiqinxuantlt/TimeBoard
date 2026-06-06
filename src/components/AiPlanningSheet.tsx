import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Sparkles,
  WandSparkles,
  X,
} from "lucide-react";
import { useMemo } from "react";
import type { ReactNode } from "react";
import type { AiPlanSuggestion, Task } from "../types/task";

interface AiPlanningSheetProps {
  error: string;
  isConfigured: boolean;
  isLoading: boolean;
  isOpen: boolean;
  onApply: () => void;
  onClose: () => void;
  onGenerate: () => void;
  plan: AiPlanSuggestion | null;
  selectedDate: string;
  tasks: Task[];
}

const statusLabels = {
  doing: "进行中",
  done: "已完成",
  inbox: "任务池",
  todo: "待处理",
};

const priorityLabels = {
  high: "高优先级",
  low: "低优先级",
  medium: "中优先级",
};

export function AiPlanningSheet({
  error,
  isConfigured,
  isLoading,
  isOpen,
  onApply,
  onClose,
  onGenerate,
  plan,
  selectedDate,
  tasks,
}: AiPlanningSheetProps) {
  const taskTitleById = useMemo(() => new Map(tasks.map((task) => [task.id, task.title])), [tasks]);
  const hasSuggestions = Boolean(plan && (plan.updates.length > 0 || plan.newTasks.length > 0));

  if (!isOpen) return null;

  return (
    <div className="sheet-scrim-enter fixed inset-0 z-50 flex items-end justify-center bg-[var(--tb-sheet-scrim)] px-0 backdrop-blur-sm sm:px-3">
      <button aria-label="关闭 AI 规划" className="absolute inset-0 cursor-default" onClick={onClose} type="button" />
      <section className="sheet-panel-enter task-sheet relative flex flex-col rounded-t-[var(--radius-3xl)] bg-[var(--tb-elevated)] shadow-[0_1px_3px_var(--tb-card-shadow)]">
        <div className="shrink-0 border-b border-[var(--tb-border)] bg-[var(--tb-elevated)] px-5 pb-4 pt-3 backdrop-blur max-[380px]:px-4">
          <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[var(--tb-handle)]" />
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--tb-purple)]">
                <Sparkles aria-hidden="true" size={15} />
                AI 智能规划
              </p>
              <h2 className="mt-1 text-[clamp(26px,8vw,42px)] font-bold leading-none text-[var(--tb-text)]">
                今日安排建议
              </h2>
            </div>
            <button
              aria-label="关闭"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--tb-card-soft)] text-[var(--tb-muted)] transition active:scale-95"
              onClick={onClose}
              type="button"
            >
              <X aria-hidden="true" size={20} />
            </button>
          </div>
        </div>

        <div className="sheet-scroll-content px-5 py-4 max-[380px]:px-4">
          {!isConfigured ? (
            <div className="rounded-[var(--radius-xl)] border border-[var(--tb-warning)]/30 bg-[var(--tb-warning-soft)] p-4 text-sm font-bold leading-6 text-[var(--tb-warning)]">
              请先到“我的”页面开启 AI，并填写 API 地址、模型名和 API Key。
            </div>
          ) : null}

          <button
            className="mt-3 flex min-h-13 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--tb-primary)] text-base font-bold text-white shadow-[0_1px_3px_var(--tb-card-shadow)] transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55"
            disabled={!isConfigured || isLoading}
            onClick={onGenerate}
            type="button"
          >
            {isLoading ? <LoaderCircle aria-hidden="true" className="animate-spin" size={18} /> : <WandSparkles aria-hidden="true" size={18} />}
            {isLoading ? "正在生成规划" : plan ? "重新生成建议" : "生成今日规划"}
          </button>

          {error ? (
            <div className="mt-3 rounded-[var(--radius-lg)] border border-[var(--tb-danger)]/25 bg-[var(--tb-danger-soft)] p-4 text-sm font-bold leading-6 text-[var(--tb-danger)]">
              {error}
            </div>
          ) : null}

          {plan ? (
            <div className="mt-4 space-y-3">
              <section className="rounded-[var(--radius-lg)] border border-[var(--tb-border)] bg-[var(--tb-card)] p-4 shadow-[0_1px_3px_var(--tb-card-shadow)]">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--tb-muted)]">
                  <CalendarDays aria-hidden="true" size={17} />
                  {selectedDate}
                </div>
                <p className="mt-2 text-base font-semibold leading-6 text-[var(--tb-text)]">{plan.summary}</p>
                {plan.principles.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {plan.principles.map((item) => (
                      <span className="rounded-full bg-[var(--tb-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--tb-primary)]" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                ) : null}
              </section>

              {plan.updates.map((update) => (
                <article
                  className="rounded-[var(--radius-xl)] border border-[var(--tb-border)] bg-[var(--tb-card)] p-4 shadow-[0_1px_3px_var(--tb-card-shadow)]"
                  key={`${update.taskId}-${update.startTime || ""}-${update.date || ""}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-base font-semibold text-[var(--tb-text)]">
                        {taskTitleById.get(update.taskId) || "未知任务"}
                      </p>
                      <p className="mt-1 text-sm font-semibold leading-5 text-[var(--tb-muted)]">{update.reason}</p>
                    </div>
                    {update.priority ? (
                      <span className="shrink-0 rounded-full bg-[var(--tb-danger-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--tb-danger)]">
                        {priorityLabels[update.priority]}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs font-semibold text-[var(--tb-muted)]">
                    <PreviewChip icon={<CalendarDays aria-hidden="true" size={14} />} text={update.date || "日期不变"} />
                    <PreviewChip
                      icon={<Clock3 aria-hidden="true" size={14} />}
                      text={update.startTime || update.endTime ? `${update.startTime || "--:--"} - ${update.endTime || "--:--"}` : "时间不变"}
                    />
                    {update.status ? <PreviewChip icon={<CheckCircle2 aria-hidden="true" size={14} />} text={statusLabels[update.status]} /> : null}
                  </div>
                  {update.subtaskTitles?.length ? (
                    <div className="mt-3 space-y-1.5">
                      {update.subtaskTitles.map((subtask) => (
                        <p className="rounded-[16px] bg-[var(--tb-card-soft)] px-3 py-2 text-xs font-bold text-[var(--tb-muted)]" key={subtask}>
                          {subtask}
                        </p>
                      ))}
                    </div>
                  ) : null}
                </article>
              ))}

              {plan.newTasks.length > 0 ? (
                <section className="rounded-[var(--radius-xl)] border border-[var(--tb-border)] bg-[var(--tb-field)] p-4">
                  <h3 className="text-sm font-bold text-[var(--tb-purple)]">建议新增任务</h3>
                  <div className="mt-3 space-y-2">
                    {plan.newTasks.map((task) => (
                      <article className="rounded-[var(--radius-md)] bg-white/75 p-3" key={task.title}>
                        <p className="text-sm font-semibold text-[var(--tb-text)]">{task.title}</p>
                        <p className="mt-1 text-xs font-bold text-[var(--tb-muted)]">
                          {task.date || "任务池"} · {priorityLabels[task.priority || "medium"]}
                        </p>
                      </article>
                    ))}
                  </div>
                </section>
              ) : null}

              {!hasSuggestions ? (
                <div className="rounded-[var(--radius-lg)] bg-[var(--tb-card-soft)] p-4 text-sm font-bold text-[var(--tb-muted)]">
                  这次 AI 没有给出可应用的任务调整，可以重新生成一次。
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="sheet-footer border-t border-[var(--tb-border)] bg-[var(--tb-elevated)] px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 backdrop-blur max-[380px]:px-4">
          <button
            className="flex min-h-13 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--tb-text)] text-base font-bold text-[var(--tb-elevated)] shadow-[0_1px_3px_var(--tb-card-shadow)] transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!hasSuggestions || isLoading}
            onClick={onApply}
            type="button"
          >
            <CheckCircle2 aria-hidden="true" size={18} />
            应用这些建议
          </button>
        </div>
      </section>
    </div>
  );
}

function PreviewChip({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <span className="flex min-h-9 items-center gap-1.5 rounded-[15px] bg-[var(--tb-card-soft)] px-2.5">
      {icon}
      <span className="truncate">{text}</span>
    </span>
  );
}
