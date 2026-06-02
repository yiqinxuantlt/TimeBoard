import { Layers3, Plus, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Subtask, Task, TaskDraft, TaskPriority, TaskStatus, TaskTemplate } from "../types/task";
import { templateToDraft } from "../utils/templates";
import { TemplatePickerSheet } from "./TemplatePickerSheet";

interface TaskBottomSheetProps {
  defaultDate: string;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (draft: TaskDraft) => void;
  task?: Task | null;
  templates?: TaskTemplate[];
}

const emptySubtask = (): Subtask => ({
  done: false,
  id: createId(),
  title: "",
});

const statusOptions: Array<{ label: string; value: TaskStatus }> = [
  { label: "待处理", value: "todo" },
  { label: "进行中", value: "doing" },
  { label: "已完成", value: "done" },
];

const priorityOptions: Array<{ label: string; value: TaskPriority }> = [
  { label: "低", value: "low" },
  { label: "中", value: "medium" },
  { label: "高", value: "high" },
];

export function TaskBottomSheet({
  defaultDate,
  isOpen,
  onClose,
  onSubmit,
  task,
  templates = [],
}: TaskBottomSheetProps) {
  const initialDraft = useMemo<TaskDraft>(
    () => ({
      date: task?.date || defaultDate,
      description: task?.description || "",
      endTime: task?.endTime || "",
      priority: task?.priority || "medium",
      startTime: task?.startTime || "",
      status: task?.status || "todo",
      subtasks: task?.subtasks.length ? task.subtasks : [],
      tags: task?.tags || [],
      title: task?.title || "",
    }),
    [defaultDate, task],
  );

  const [draft, setDraft] = useState<TaskDraft>(initialDraft);
  const [isTemplatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [tagText, setTagText] = useState(initialDraft.tags.join("，"));
  const [titleTouched, setTitleTouched] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(initialDraft);
    setTagText(initialDraft.tags.join("，"));
    setTitleTouched(false);
  }, [initialDraft, isOpen]);

  if (!isOpen) return null;

  const titleInvalid = titleTouched && draft.title.trim().length === 0;

  function updateDraft<K extends keyof TaskDraft>(key: K, value: TaskDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function submitForm() {
    setTitleTouched(true);
    if (!draft.title.trim()) return;

    onSubmit({
      ...draft,
      tags: splitTags(tagText),
      title: draft.title.trim(),
      subtasks: draft.subtasks
        .map((subtask) => ({ ...subtask, title: subtask.title.trim() }))
        .filter((subtask) => subtask.title),
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#08111F]/45 px-3 backdrop-blur-sm">
      <button
        aria-label="关闭添加任务弹窗"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        type="button"
      />
      <section className="relative max-h-[92vh] w-full max-w-[430px] overflow-y-auto rounded-t-[34px] bg-white p-6 pb-8 shadow-[0_-22px_60px_rgba(6,13,30,0.28)]">
        <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-[#D6DEEA]" />
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-sm font-extrabold text-[#7B879C]">{task ? "编辑任务" : "快速添加"}</p>
            <h2 className="mt-1 text-2xl font-black text-[#111827]">
              {task ? "调整任务计划" : "快速添加任务"}
            </h2>
          </div>
          <button
            aria-label="关闭"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4F7FB] text-[#7B879C]"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={20} />
          </button>
        </div>

        {templates.length > 0 ? (
          <button
            className="mb-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-[20px] bg-[#EEF4FF] text-sm font-black text-[#4F7CFF]"
            onClick={() => setTemplatePickerOpen(true)}
            type="button"
          >
            <Layers3 aria-hidden="true" size={18} />
            从模板创建
          </button>
        ) : null}

        <div className="space-y-4">
          <Field label="任务标题">
            <input
              className={`min-h-14 w-full rounded-[20px] border bg-[#F8FAFD] px-4 text-base font-bold text-[#111827] ${
                titleInvalid ? "border-[#FF6B7A]" : "border-[#E7ECF4]"
              }`}
              onBlur={() => setTitleTouched(true)}
              onChange={(event) => updateDraft("title", event.target.value)}
              placeholder="例如：整理量子力学公式清单"
              value={draft.title}
            />
            {titleInvalid ? (
              <p className="mt-2 text-sm font-bold text-[#FF6B7A]">请输入任务标题</p>
            ) : null}
          </Field>

          <Field label="描述">
            <textarea
              className="min-h-24 w-full resize-none rounded-[20px] border border-[#E7ECF4] bg-[#F8FAFD] px-4 py-3 text-base font-semibold leading-6 text-[#111827]"
              onChange={(event) => updateDraft("description", event.target.value)}
              placeholder="补充任务背景、验收标准或备注"
              value={draft.description}
            />
          </Field>

          <Field label="日期">
            <input
              className="min-h-14 w-full rounded-[20px] border border-[#E7ECF4] bg-[#F8FAFD] px-4 text-base font-black text-[#111827]"
              onChange={(event) => updateDraft("date", event.target.value)}
              type="date"
              value={draft.date}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="开始时间">
              <input
                className="min-h-14 w-full rounded-[20px] border border-[#E7ECF4] bg-[#F8FAFD] px-4 text-base font-black text-[#111827]"
                onChange={(event) => updateDraft("startTime", event.target.value)}
                type="time"
                value={draft.startTime}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label="结束时间">
              <input
                className="min-h-14 w-full rounded-[20px] border border-[#E7ECF4] bg-[#F8FAFD] px-4 text-base font-black text-[#111827]"
                onChange={(event) => updateDraft("endTime", event.target.value)}
                type="time"
                value={draft.endTime}
              />
            </Field>
            <Field label="标签">
              <input
                className="min-h-14 w-full rounded-[20px] border border-[#E7ECF4] bg-[#F8FAFD] px-4 text-base font-black text-[#111827]"
                onChange={(event) => setTagText(event.target.value)}
                placeholder="复习，考试"
                value={tagText}
              />
            </Field>
          </div>

          <SegmentedControl
            label="状态"
            onChange={(value) => updateDraft("status", value)}
            options={statusOptions}
            value={draft.status}
          />
          <SegmentedControl
            label="优先级"
            onChange={(value) => updateDraft("priority", value)}
            options={priorityOptions}
            value={draft.priority}
          />

          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-black text-[#7B879C]">子任务</span>
              <button
                className="flex min-h-10 items-center gap-1 rounded-2xl bg-[#EEF4FF] px-3 text-sm font-black text-[#4F7CFF]"
                onClick={() => updateDraft("subtasks", [...draft.subtasks, emptySubtask()])}
                type="button"
              >
                <Plus aria-hidden="true" size={16} />
                添加子任务
              </button>
            </div>
            <div className="space-y-2">
              {draft.subtasks.map((subtask) => (
                <div className="flex gap-2" key={subtask.id}>
                  <input
                    className="min-h-12 flex-1 rounded-[18px] border border-[#E7ECF4] bg-[#F8FAFD] px-4 text-sm font-bold text-[#111827]"
                    onChange={(event) =>
                      updateDraft(
                        "subtasks",
                        draft.subtasks.map((item) =>
                          item.id === subtask.id ? { ...item, title: event.target.value } : item,
                        ),
                      )
                    }
                    placeholder="子任务内容"
                    value={subtask.title}
                  />
                  <button
                    aria-label="删除子任务"
                    className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-[#FFF0F2] text-[#FF6B7A]"
                    onClick={() =>
                      updateDraft(
                        "subtasks",
                        draft.subtasks.filter((item) => item.id !== subtask.id),
                      )
                    }
                    type="button"
                  >
                    <Trash2 aria-hidden="true" size={17} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          className="mt-6 min-h-14 w-full rounded-[22px] bg-[linear-gradient(135deg,#4F7CFF,#8B5CF6)] text-base font-black text-white shadow-[0_14px_28px_rgba(79,124,255,0.34)]"
          onClick={submitForm}
          type="button"
        >
          {task ? "保存修改" : "添加到今日计划"}
        </button>
        <TemplatePickerSheet
          isOpen={isTemplatePickerOpen}
          onClose={() => setTemplatePickerOpen(false)}
          onSelectTemplate={(template) => {
            const templateDraft = templateToDraft(template, draft.date);
            setDraft((current) => ({
              ...current,
              description: templateDraft.description,
              priority: templateDraft.priority,
              subtasks: templateDraft.subtasks,
              tags: templateDraft.tags,
              title: templateDraft.title,
            }));
            setTagText(templateDraft.tags.join("，"));
            setTemplatePickerOpen(false);
          }}
          templates={templates}
        />
      </section>
    </div>
  );
}

function Field({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-[#7B879C]">{label}</span>
      {children}
    </label>
  );
}

function SegmentedControl<T extends string>({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: T) => void;
  options: Array<{ label: string; value: T }>;
  value: T;
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-black text-[#7B879C]">{label}</p>
      <div className="grid grid-cols-3 gap-2 rounded-[20px] bg-[#EEF4FB] p-1.5">
        {options.map((option) => (
          <button
            className={`min-h-11 rounded-2xl text-sm font-black transition ${
              value === option.value ? "bg-white text-[#111827] shadow-sm" : "text-[#7B879C]"
            }`}
            key={option.value}
            onClick={() => onChange(option.value)}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function splitTags(value: string) {
  return value
    .split(/[,，]/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function createId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `subtask-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
