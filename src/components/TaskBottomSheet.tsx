import {
  CalendarDays,
  Clock3,
  Flag,
  Inbox,
  Layers3,
  ListChecks,
  Plus,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { Subtask, Task, TaskDraft, TaskPriority, TaskStatus, TaskTemplate } from "../types/task";
import { getTomorrowKey } from "../utils/reschedule";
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

const priorityOptions: Array<{ label: string; tone: string; value: TaskPriority }> = [
  { label: "低", tone: "#7B879C", value: "low" },
  { label: "中", tone: "#F7B731", value: "medium" },
  { label: "高", tone: "#FF6B7A", value: "high" },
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
  const tomorrowKey = useMemo(() => getTomorrowKey(defaultDate), [defaultDate]);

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

  function moveToInbox() {
    setDraft((current) => ({ ...current, date: "", endTime: "", startTime: "" }));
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#08111F]/50 px-0 backdrop-blur-sm sm:px-3">
      <button
        aria-label="关闭添加任务弹窗"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        type="button"
      />
      <section className="relative flex max-h-[94dvh] w-full max-w-[430px] flex-col overflow-hidden rounded-t-[32px] bg-white shadow-[0_-22px_60px_rgba(6,13,30,0.28)]">
        <div className="sticky top-0 z-20 border-b border-[#EEF2F7] bg-white/95 px-5 pb-3 pt-3 backdrop-blur">
          <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[#D6DEEA]" />
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-black text-[#7B879C]">{task ? "编辑任务" : "快速添加"}</p>
              <h2 className="font-display-serif mt-1 text-[28px] font-black leading-none text-[#111827]">
                {task ? "调整任务计划" : "快速添加任务"}
              </h2>
            </div>
            <button
              aria-label="关闭"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[18px] bg-[#F4F7FB] text-[#7B879C] transition active:scale-95"
              onClick={onClose}
              type="button"
            >
              <X aria-hidden="true" size={20} />
            </button>
          </div>

          {templates.length > 0 ? (
            <button
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-[18px] bg-[#EEF4FF] text-sm font-black text-[#4F7CFF] transition active:scale-[0.99]"
              onClick={() => setTemplatePickerOpen(true)}
              type="button"
            >
              <Layers3 aria-hidden="true" size={17} />
              从模板创建
            </button>
          ) : null}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <div className="space-y-3.5">
            <Field label="任务标题">
              <input
                className={`min-h-13 w-full rounded-[20px] border bg-[#F8FAFD] px-4 text-base font-black text-[#111827] shadow-inner shadow-white/60 ${
                  titleInvalid ? "border-[#FF6B7A]" : "border-[#E7ECF4]"
                }`}
                onBlur={() => setTitleTouched(true)}
                onChange={(event) => updateDraft("title", event.target.value)}
                placeholder="例如：整理量子力学公式清单"
                value={draft.title}
              />
              {titleInvalid ? (
                <p className="mt-2 text-xs font-black text-[#FF6B7A]">请输入任务标题</p>
              ) : null}
            </Field>

            <Field label="描述">
              <textarea
                className="min-h-20 w-full resize-none rounded-[20px] border border-[#E7ECF4] bg-[#F8FAFD] px-4 py-3 text-sm font-semibold leading-6 text-[#111827]"
                onChange={(event) => updateDraft("description", event.target.value)}
                placeholder="补充任务背景、验收标准或备注"
                value={draft.description}
              />
            </Field>

            <Panel icon={<CalendarDays aria-hidden="true" size={17} />} title="安排">
              <div className="grid grid-cols-3 gap-2">
                <QuickButton active={draft.date === defaultDate} onClick={() => updateDraft("date", defaultDate)}>
                  今天
                </QuickButton>
                <QuickButton active={draft.date === tomorrowKey} onClick={() => updateDraft("date", tomorrowKey)}>
                  明天
                </QuickButton>
                <QuickButton active={!draft.date} onClick={moveToInbox}>
                  任务池
                </QuickButton>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <input
                  className="min-h-11 rounded-[17px] border border-[#E7ECF4] bg-white px-3 text-sm font-black text-[#111827]"
                  onChange={(event) => updateDraft("date", event.target.value)}
                  type="date"
                  value={draft.date}
                />
                <input
                  className="min-h-11 rounded-[17px] border border-[#E7ECF4] bg-white px-3 text-sm font-black text-[#111827]"
                  onChange={(event) => setTagText(event.target.value)}
                  placeholder="标签：复习，考试"
                  value={tagText}
                />
              </div>
            </Panel>

            <Panel icon={<Clock3 aria-hidden="true" size={17} />} title="时间">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  className="min-h-11 rounded-[17px] border border-[#E7ECF4] bg-white px-3 text-sm font-black text-[#111827]"
                  onChange={(event) => updateDraft("startTime", event.target.value)}
                  type="time"
                  value={draft.startTime}
                />
                <input
                  className="min-h-11 rounded-[17px] border border-[#E7ECF4] bg-white px-3 text-sm font-black text-[#111827]"
                  onChange={(event) => updateDraft("endTime", event.target.value)}
                  type="time"
                  value={draft.endTime}
                />
              </div>
            </Panel>

            <div className="grid grid-cols-1 gap-3.5">
              <SegmentedControl
                icon={<ListChecks aria-hidden="true" size={17} />}
                label="状态"
                onChange={(value) => updateDraft("status", value)}
                options={statusOptions}
                value={draft.status}
              />
              <PriorityControl
                icon={<Flag aria-hidden="true" size={17} />}
                onChange={(value) => updateDraft("priority", value)}
                value={draft.priority}
              />
            </div>

            <Panel
              action={
                <button
                  className="flex min-h-9 items-center gap-1 rounded-[15px] bg-[#EEF4FF] px-3 text-xs font-black text-[#4F7CFF]"
                  onClick={() => updateDraft("subtasks", [...draft.subtasks, emptySubtask()])}
                  type="button"
                >
                  <Plus aria-hidden="true" size={15} />
                  添加
                </button>
              }
              icon={<Tags aria-hidden="true" size={17} />}
              title="子任务"
            >
              <div className="space-y-2">
                {draft.subtasks.length === 0 ? (
                  <p className="rounded-[16px] bg-white px-3 py-2 text-xs font-bold text-[#8A96AA]">
                    可把任务拆成两三步，执行时更轻松。
                  </p>
                ) : null}
                {draft.subtasks.map((subtask) => (
                  <div className="flex gap-2" key={subtask.id}>
                    <input
                      className="min-h-10 flex-1 rounded-[16px] border border-[#E7ECF4] bg-white px-3 text-sm font-bold text-[#111827]"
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
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[16px] bg-[#FFF0F2] text-[#FF6B7A]"
                      onClick={() =>
                        updateDraft(
                          "subtasks",
                          draft.subtasks.filter((item) => item.id !== subtask.id),
                        )
                      }
                      type="button"
                    >
                      <Trash2 aria-hidden="true" size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </div>

        <div className="sticky bottom-0 z-20 border-t border-[#EEF2F7] bg-white/95 px-5 pb-[calc(14px+env(safe-area-inset-bottom))] pt-3 backdrop-blur">
          <button
            className="flex min-h-13 w-full items-center justify-center gap-2 rounded-[21px] bg-[linear-gradient(135deg,#4F7CFF,#8B5CF6)] text-base font-black text-white shadow-[0_14px_28px_rgba(79,124,255,0.34)] transition active:scale-[0.99]"
            onClick={submitForm}
            type="button"
          >
            <Inbox aria-hidden="true" size={18} />
            {task ? "保存修改" : draft.date ? "添加到计划" : "放入任务池"}
          </button>
        </div>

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

function Field({ children, label }: { children: ReactNode; label: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black text-[#7B879C]">{label}</span>
      {children}
    </label>
  );
}

function Panel({
  action,
  children,
  icon,
  title,
}: {
  action?: ReactNode;
  children: ReactNode;
  icon: ReactNode;
  title: string;
}) {
  return (
    <section className="rounded-[22px] border border-[#E7ECF4] bg-[#F6F9FD] p-3">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-black text-[#111827]">
          <span className="flex h-8 w-8 items-center justify-center rounded-[14px] bg-white text-[#4F7CFF] shadow-sm">
            {icon}
          </span>
          {title}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function QuickButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      className={`min-h-10 rounded-[16px] text-sm font-black transition active:scale-[0.98] ${
        active ? "bg-[#4F7CFF] text-white shadow-sm" : "bg-white text-[#7B879C]"
      }`}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

function SegmentedControl<T extends string>({
  icon,
  label,
  onChange,
  options,
  value,
}: {
  icon: ReactNode;
  label: string;
  onChange: (value: T) => void;
  options: Array<{ label: string; value: T }>;
  value: T;
}) {
  return (
    <Panel icon={icon} title={label}>
      <div className="grid grid-cols-3 gap-1 rounded-[18px] bg-[#EAF0F8] p-1">
        {options.map((option) => (
          <button
            className={`min-h-10 rounded-[15px] text-sm font-black transition ${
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
    </Panel>
  );
}

function PriorityControl({
  icon,
  onChange,
  value,
}: {
  icon: ReactNode;
  onChange: (value: TaskPriority) => void;
  value: TaskPriority;
}) {
  return (
    <Panel icon={icon} title="优先级">
      <div className="grid grid-cols-3 gap-1 rounded-[18px] bg-[#EAF0F8] p-1">
        {priorityOptions.map((option) => (
          <button
            className={`min-h-10 rounded-[15px] text-sm font-black transition ${
              value === option.value ? "bg-white shadow-sm" : "text-[#7B879C]"
            }`}
            key={option.value}
            onClick={() => onChange(option.value)}
            style={value === option.value ? { color: option.tone } : undefined}
            type="button"
          >
            {option.label}
          </button>
        ))}
      </div>
    </Panel>
  );
}

function splitTags(value: string) {
  return value
    .split(/[,，、\s]+/)
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function createId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `subtask-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
