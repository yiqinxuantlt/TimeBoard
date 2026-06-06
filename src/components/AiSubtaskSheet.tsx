import { CheckCircle2, LoaderCircle, ListChecks, Sparkles, WandSparkles, X } from "lucide-react";
import type { AiSubtaskSuggestion, Task } from "../types/task";

interface AiSubtaskSheetProps {
  error: string;
  isConfigured: boolean;
  isLoading: boolean;
  isOpen: boolean;
  onApply: () => void;
  onClose: () => void;
  onGenerate: () => void;
  suggestion: AiSubtaskSuggestion | null;
  task: Task | null;
}

export function AiSubtaskSheet({
  error,
  isConfigured,
  isLoading,
  isOpen,
  onApply,
  onClose,
  onGenerate,
  suggestion,
  task,
}: AiSubtaskSheetProps) {
  if (!isOpen || !task) return null;

  const hasSubtasks = Boolean(suggestion?.subtaskTitles.length);

  return (
    <div className="sheet-scrim-enter fixed inset-0 z-[60] flex items-end justify-center bg-[var(--tb-sheet-scrim)] px-0 backdrop-blur-sm sm:px-3">
      <button aria-label="关闭 AI 拆分" className="absolute inset-0 cursor-default" onClick={onClose} type="button" />
      <section className="sheet-panel-enter task-sheet relative flex flex-col rounded-t-[var(--radius-3xl)] bg-[var(--tb-elevated)] shadow-[0_1px_3px_var(--tb-card-shadow)]">
        <div className="shrink-0 border-b border-[var(--tb-border)] bg-[var(--tb-elevated)] px-5 pb-4 pt-3 backdrop-blur max-[380px]:px-4">
          <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[var(--tb-handle)]" />
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--tb-purple)]">
                <Sparkles aria-hidden="true" size={15} />
                AI 拆分任务
              </p>
              <h2 className="mt-1 text-[clamp(26px,8vw,42px)] font-bold leading-none text-[var(--tb-text)]">
                生成子任务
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
          <section className="rounded-[var(--radius-xl)] border border-[var(--tb-border)] bg-[var(--tb-card)] p-4 shadow-[0_1px_3px_var(--tb-card-shadow)]">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-[var(--tb-primary-soft)] text-[var(--tb-primary)]">
                <ListChecks aria-hidden="true" size={20} />
              </span>
              <div className="min-w-0">
                <p className="line-clamp-2 text-base font-semibold text-[var(--tb-text)]">{task.title}</p>
                <p className="mt-1 text-sm font-semibold leading-5 text-[var(--tb-muted)]">
                  {task.description || "AI 会根据标题、描述、标签和现有子任务拆成更容易执行的步骤。"}
                </p>
              </div>
            </div>
          </section>

          {!isConfigured ? (
            <div className="mt-3 rounded-[var(--radius-xl)] border border-[var(--tb-warning)]/30 bg-[var(--tb-warning-soft)] p-4 text-sm font-bold leading-6 text-[var(--tb-warning)]">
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
            {isLoading ? "正在拆分" : suggestion ? "重新拆分" : "生成子任务"}
          </button>

          {error ? (
            <div className="mt-3 rounded-[var(--radius-lg)] border border-[var(--tb-danger)]/25 bg-[var(--tb-danger-soft)] p-4 text-sm font-bold leading-6 text-[var(--tb-danger)]">
              {error}
            </div>
          ) : null}

          {suggestion ? (
            <div className="mt-4 space-y-3">
              <div className="rounded-[var(--radius-lg)] bg-[var(--tb-card-soft)] p-4 text-sm font-bold leading-6 text-[var(--tb-muted)]">
                {suggestion.reason}
              </div>
              {suggestion.subtaskTitles.map((title, index) => (
                <article
                  className="flex min-h-12 items-center gap-3 rounded-[var(--radius-md)] border border-[var(--tb-border)] bg-[var(--tb-card)] px-4 py-3 text-sm font-semibold text-[var(--tb-text)] shadow-[0_1px_3px_var(--tb-card-shadow)]"
                  key={title}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--tb-primary-soft)] text-xs font-semibold text-[var(--tb-primary)]">
                    {index + 1}
                  </span>
                  {title}
                </article>
              ))}
              {!hasSubtasks ? (
                <div className="rounded-[var(--radius-lg)] bg-[var(--tb-card-soft)] p-4 text-sm font-bold text-[var(--tb-muted)]">
                  这次 AI 没有返回可用子任务，可以重新生成一次。
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="sheet-footer border-t border-[var(--tb-border)] bg-[var(--tb-elevated)] px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 backdrop-blur max-[380px]:px-4">
          <button
            className="flex min-h-13 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--tb-text)] text-base font-bold text-[var(--tb-elevated)] shadow-[0_1px_3px_var(--tb-card-shadow)] transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
            disabled={!hasSubtasks || isLoading}
            onClick={onApply}
            type="button"
          >
            <CheckCircle2 aria-hidden="true" size={18} />
            添加到当前任务
          </button>
        </div>
      </section>
    </div>
  );
}

