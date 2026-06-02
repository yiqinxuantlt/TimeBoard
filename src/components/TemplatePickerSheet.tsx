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
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#08111F]/45 px-3 backdrop-blur-sm">
      <button aria-label="关闭模板选择" className="absolute inset-0 cursor-default" onClick={onClose} type="button" />
      <section className="relative max-h-[84vh] w-full max-w-[430px] overflow-y-auto rounded-t-[34px] bg-white p-6 pb-8 shadow-[0_-22px_60px_rgba(6,13,30,0.28)]">
        <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-[#D6DEEA]" />
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-extrabold text-[#7B879C]">快速开始</p>
            <h2 className="mt-1 text-2xl font-black text-[#111827]">选择任务模板</h2>
          </div>
          <button aria-label="关闭" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4F7FB] text-[#7B879C]" onClick={onClose} type="button">
            <X aria-hidden="true" size={20} />
          </button>
        </div>

        <div className="space-y-3">
          {templates.map((template) => (
            <button
              className="w-full rounded-[24px] border border-[#E7ECF4] bg-[#F8FAFD] p-4 text-left transition hover:border-[#4F7CFF]"
              key={template.id}
              onClick={() => onSelectTemplate(template)}
              type="button"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF0FF] text-[#4F7CFF]">
                  <Layers3 aria-hidden="true" size={20} />
                </div>
                <div className="min-w-0">
                  <p className="text-base font-black text-[#111827]">{template.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm font-semibold leading-5 text-[#7B879C]">
                    {template.description}
                  </p>
                  <p className="mt-2 text-xs font-black text-[#8B5CF6]">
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
