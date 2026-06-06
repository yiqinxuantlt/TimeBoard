import {
  CalendarDays,
  ChevronDown,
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
import type { BoardTaskStatus, Subtask, Task, TaskDraft, TaskPriority, TaskTemplate } from "../types/task";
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

const statusOptions: Array<{ label: string; value: BoardTaskStatus }> = [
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
      projectId: task?.projectId,
      startTime: task?.startTime || "",
      status: task?.status === "inbox" ? "todo" : task?.status || "todo",
      subtasks: task?.subtasks.length ? task.subtasks : [],
      tags: task?.tags || [],
      title: task?.title || "",
    }),
    [defaultDate, task],
  );
  const tomorrowKey = useMemo(() => getTomorrowKey(defaultDate), [defaultDate]);

  const [draft, setDraft] = useState<TaskDraft>(initialDraft);
  const [isTemplatePickerOpen, setTemplatePickerOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(Boolean(task));
  const [tagText, setTagText] = useState(initialDraft.tags.join("，"));
  const [titleTouched, setTitleTouched] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(initialDraft);
    setAdvancedOpen(Boolean(task));
    setTagText(initialDraft.tags.join("，"));
    setTitleTouched(false);
  }, [initialDraft, isOpen]);

  if (!isOpen) return null;

  const titleInvalid = titleTouched && draft.title.trim().length === 0;

  function updateDraft<K extends keyof TaskDraft>(key: K, value: TaskDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function setScheduleDate(date: string) {
    setDraft((current) => ({
      ...current,
      date,
      status: date && current.status === "inbox" ? "todo" : current.status,
    }));
  }

  function moveToInbox() {
    setDraft((current) => ({ ...current, date: "", endTime: "", startTime: "", status: "inbox" }));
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
    <div className="sheet-scrim-enter fixed inset-0 z-50 flex items-end justify-center bg-[var(--tb-sheet-scrim)] px-0 backdrop-blur-sm sm:px-3">
      <button
        aria-label="关闭添加任务弹窗"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
        type="button"
      />
      <section className="sheet-panel-enter task-sheet relative flex flex-col rounded-t-[var(--radius-3xl)] bg-[var(--tb-elevated)] shadow-[0_1px_3px_var(--tb-card-shadow)]">
        <div className="shrink-0 border-b border-[var(--tb-border)] bg-[var(--tb-elevated)] px-5 pb-3 pt-3 backdrop-blur max-[380px]:px-4">
          <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-[var(--tb-handle)]" />
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--tb-muted)]">{task ? "编辑任务" : "快速添加"}</p>
              <h2 className="mt-1 text-[clamp(26px,8vw,44px)] font-bold leading-none text-[var(--tb-text)]">
                {task ? "调整任务计划" : "快速添加任务"}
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

          {templates.length > 0 ? (
            <button
              className="mt-3 flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--tb-primary-soft)] text-sm font-semibold text-[var(--tb-primary)] transition active:scale-[0.99]"
              onClick={() => setTemplatePickerOpen(true)}
              type="button"
            >
              <Layers3 aria-hidden="true" size={17} />
              从模板创建
            </button>
          ) : null}
        </div>

        <div className="sheet-scroll-content px-5 py-4 max-[380px]:px-4">
          <div className="form-grid space-y-3">
            <Field label="任务标题">
              <input
                className={`min-h-13 w-full min-w-0 rounded-[var(--radius-md)] border bg-[var(--tb-field)] px-4 text-base font-medium text-[var(--tb-text)] shadow-inner shadow-white/30 ${
                  titleInvalid ? "border-[var(--tb-danger)]" : "border-[var(--tb-border)]"
                }`}
                onBlur={() => setTitleTouched(true)}
                onChange={(event) => updateDraft("title", event.target.value)}
                placeholder="例如：整理量子力学公式清单"
                value={draft.title}
              />
              {titleInvalid ? (
                <p className="mt-2 text-xs font-medium text-[var(--tb-danger)]">请输入任务标题</p>
              ) : null}
            </Field>

            <Panel icon={<CalendarDays aria-hidden="true" size={17} />} title="安排">
              <div className="grid min-w-0 grid-cols-3 gap-2">
                <QuickButton active={draft.date === defaultDate} onClick={() => setScheduleDate(defaultDate)}>
                  今天
                </QuickButton>
                <QuickButton active={draft.date === tomorrowKey} onClick={() => setScheduleDate(tomorrowKey)}>
                  明天
                </QuickButton>
                <QuickButton active={!draft.date} onClick={moveToInbox}>
                  任务池
                </QuickButton>
              </div>

              <div className="form-row mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2.5">
                <input
                  className="min-h-11 w-full min-w-0 rounded-[17px] border border-[var(--tb-border)] bg-[var(--tb-card-solid)] px-3 text-sm font-medium text-[var(--tb-text)]"
                  onChange={(event) => setScheduleDate(event.target.value)}
                  type="date"
                  value={draft.date}
                />
                <button
                  className="min-h-11 shrink-0 rounded-[17px] bg-[var(--tb-card-solid)] px-3 text-xs font-semibold text-[var(--tb-muted)]"
                  onClick={moveToInbox}
                  type="button"
                >
                  清空
                </button>
              </div>
            </Panel>

            <Panel icon={<Clock3 aria-hidden="true" size={17} />} title="时间">
              <div className="form-row grid grid-cols-2 gap-2.5">
                <input
                  className="min-h-11 w-full min-w-0 rounded-[17px] border border-[var(--tb-border)] bg-[var(--tb-card-solid)] px-3 text-sm font-medium text-[var(--tb-text)]"
                  onChange={(event) => updateDraft("startTime", event.target.value)}
                  type="time"
                  value={draft.startTime}
                />
                <input
                  className="min-h-11 w-full min-w-0 rounded-[17px] border border-[var(--tb-border)] bg-[var(--tb-card-solid)] px-3 text-sm font-medium text-[var(--tb-text)]"
                  onChange={(event) => updateDraft("endTime", event.target.value)}
                  type="time"
                  value={draft.endTime}
                />
              </div>
            </Panel>

            <div className="grid min-w-0 grid-cols-1 gap-3">
              <SegmentedControl
                icon={<ListChecks aria-hidden="true" size={17} />}
                label="状态"
                onChange={(value) => updateDraft("status", value)}
                options={statusOptions}
                value={draft.status === "inbox" ? "todo" : draft.status}
              />
              <PriorityControl
                icon={<Flag aria-hidden="true" size={17} />}
                onChange={(value) => updateDraft("priority", value)}
                value={draft.priority}
              />
            </div>

            <button
              className="flex min-h-12 w-full items-center justify-between rounded-[var(--radius-md)] border border-[var(--tb-border)] bg-[var(--tb-card-soft)] px-4 text-sm font-semibold text-[var(--tb-text)] transition active:scale-[0.99]"
              onClick={() => setAdvancedOpen((current) => !current)}
              type="button"
            >
              <span className="flex items-center gap-2">
                <Tags aria-hidden="true" size={17} className="text-[var(--tb-primary)]" />
                高级信息
              </span>
              <ChevronDown
                aria-hidden="true"
                className={`text-[var(--tb-muted)] transition ${advancedOpen ? "rotate-180" : ""}`}
                size={18}
              />
            </button>

            {advancedOpen ? (
              <div className="advanced-expand">
              <div className="space-y-3">
                <Field label="描述">
                  <textarea
                    className="min-h-20 w-full min-w-0 resize-none rounded-[var(--radius-md)] border border-[var(--tb-border)] bg-[var(--tb-field)] px-4 py-3 text-sm font-semibold leading-6 text-[var(--tb-text)]"
                    onChange={(event) => updateDraft("description", event.target.value)}
                    placeholder="补充任务背景、验收标准或备注"
                    value={draft.description}
                  />
                </Field>

                <Field label="标签">
                  <input
                    className="min-h-11 w-full min-w-0 rounded-[17px] border border-[var(--tb-border)] bg-[var(--tb-field)] px-3 text-sm font-medium text-[var(--tb-text)]"
                    onChange={(event) => setTagText(event.target.value)}
                    placeholder="复习，考试"
                    value={tagText}
                  />
                </Field>

                <Panel
                  action={
                    <button
                      className="flex min-h-9 items-center gap-1 rounded-[15px] bg-[var(--tb-primary-soft)] px-3 text-xs font-semibold text-[var(--tb-primary)]"
                      onClick={() => updateDraft("subtasks", [...draft.subtasks, emptySubtask()])}
                      type="button"
                    >
                      <Plus aria-hidden="true" size={15} />
                      添加
                    </button>
                  }
                  icon={<ListChecks aria-hidden="true" size={17} />}
                  title="子任务"
                >
                  <div className="space-y-2">
                    {draft.subtasks.length === 0 ? (
                      <p className="rounded-[16px] bg-[var(--tb-card-solid)] px-3 py-2 text-xs font-bold text-[var(--tb-muted)]">
                        可把任务拆成两三步，执行时更轻松。
                      </p>
                    ) : null}
                    {draft.subtasks.map((subtask) => (
                      <div className="flex min-w-0 gap-2" key={subtask.id}>
                        <input
                          className="min-h-10 min-w-0 flex-1 rounded-[16px] border border-[var(--tb-border)] bg-[var(--tb-card-solid)] px-3 text-sm font-medium text-[var(--tb-text)]"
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
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[16px] bg-[var(--tb-danger-soft)] text-[var(--tb-danger)]"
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
            ) : null}
          </div>
        </div>

        <div className="sheet-footer border-t border-[var(--tb-border)] bg-[var(--tb-elevated)] px-5 pb-[calc(16px+env(safe-area-inset-bottom))] pt-3 backdrop-blur max-[380px]:px-4">
          <button
            className="flex min-h-13 w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--tb-primary)] text-base font-bold text-white shadow-[0_1px_3px_var(--tb-card-shadow)] transition active:scale-[0.99]"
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
    <label className="form-field block">
      <span className="mb-2 block text-sm font-semibold text-[var(--tb-muted)]">{label}</span>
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
    <section className="form-field rounded-[var(--radius-lg)] border border-[var(--tb-border)] bg-[var(--tb-card-soft)] p-3">
      <div className="mb-2.5 flex min-w-0 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-[var(--tb-text)]">
          <span className="flex h-8 w-8 items-center justify-center rounded-[14px] bg-[var(--tb-card-solid)] text-[var(--tb-primary)] shadow-sm">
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
      className={`min-h-10 min-w-0 rounded-[16px] px-1 text-sm font-semibold transition active:scale-[0.98] ${
        active ? "bg-[var(--tb-primary)] text-white shadow-sm" : "bg-[var(--tb-card-solid)] text-[var(--tb-muted)]"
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
      <div className="grid min-w-0 grid-cols-3 gap-1 rounded-[var(--radius-md)] bg-[var(--tb-segment)] p-1">
        {options.map((option) => (
          <button
            className={`min-h-10 min-w-0 rounded-[15px] px-1 text-sm font-semibold transition ${
              value === option.value ? "bg-[var(--tb-card-solid)] text-[var(--tb-text)] shadow-sm" : "text-[var(--tb-muted)]"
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
      <div className="grid min-w-0 grid-cols-3 gap-1 rounded-[var(--radius-md)] bg-[var(--tb-segment)] p-1">
        {priorityOptions.map((option) => (
          <button
            className={`min-h-10 min-w-0 rounded-[15px] px-1 text-sm font-semibold transition ${
              value === option.value ? "bg-[var(--tb-card-solid)] shadow-sm" : "text-[var(--tb-muted)]"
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
