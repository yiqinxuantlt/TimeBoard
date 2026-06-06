import { Layers3, X } from "lucide-react";
import type { TaskTemplate } from "../types/task";

interface TemplatePickerSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: TaskTemplate) => void;
  templates: TaskTemplate[];
}

export function TemplatePickerSheet({
  isOpen,
  onClose,
  onSelectTemplate,
  templates,
}: TemplatePickerSheetProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[var(--tb-sheet-scrim)] px-3 backdrop-blur-sm sheet-scrim-enter">
      <button aria-label="关闭模板选择" className="absolute inset-0 cursor-default" onClick={onClose} type="button" />
      <section className="sheet-panel-enter relative max-h-[84vh] w-full max-w-[430px] overflow-y-auto rounded-t-[var(--radius-3xl)] bg-[var(--tb-elevated)] p-6 pb-8 shadow-[0_1px_3px_var(--tb-card-shadow)]">
        <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-[var(--tb-handle)]" />
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[var(--tb-muted)]">快速开始</p>
            <h2 className="mt-1 text-2xl font-bold text-[var(--tb-text)]">选择任务模板</h2>
          </div>
          <button aria-label="关闭" className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-xl)] bg-[var(--tb-card-soft)] text-[var(--tb-muted)]" onClick={onClose} type="button">
            <X aria-hidden="true" size={20} />
          </button>
        </div>

        <div className="space-y-3">
          {templates.map((template) => (
            <button
              className="w-full rounded-[var(--radius-xl)] border border-[var(--tb-border)] bg-[var(--tb-card-soft)] p-4 text-left transition hover:border-[var(--tb-primary)]"
              key={template.id}
              onClick={() => onSelectTemplate(template)}
              type="button"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-xl)] bg-[var(--tb-primary-soft)] text-[var(--tb-primary)]">
                  <Layers3 aria-hidden="true" size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-semibold text-[var(--tb-text)]">{template.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm font-medium leading-5 text-[var(--tb-muted)]">
                    {template.description}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-[var(--tb-purple)]">
                    {template.tags.join(" / ") || "无标签"} · 子任务 {template.subtasks.length}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
