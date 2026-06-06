import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Flag,
  Inbox,
  Link,
  MoreHorizontal,
  SendHorizontal,
  TimerReset,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { Task, TaskDraft } from "../types/task";
import { formatChineseDate, getTodayKey } from "../utils/date";
import { getTasksForDate, getTimedTasks, getUntimedTasks, statusLabels } from "../utils/taskStats";

interface DesktopTodayPageProps {
  onCompleteTask: (taskId: string) => void;
  onCreateTask: (draft: TaskDraft) => void;
  onOpenTask: (taskId: string) => void;
  onOpenTaskSheet: (date: string) => void;
  selectedDate: string;
  tasks: Task[];
}

export function DesktopTodayPage({
  onCompleteTask,
  onCreateTask,
  onOpenTask,
  onOpenTaskSheet,
  selectedDate,
  tasks,
}: DesktopTodayPageProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const todayKey = getTodayKey();
  const dayTasks = useMemo(() => getTasksForDate(tasks, selectedDate), [selectedDate, tasks]);
  const timedTasks = useMemo(() => getTimedTasks(dayTasks), [dayTasks]);
  const untimedTasks = useMemo(() => getUntimedTasks(dayTasks), [dayTasks]);
  const visibleTasks = [...timedTasks, ...untimedTasks];
  const doneCount = dayTasks.filter((task) => task.status === "done").length;

  function createQuickTask() {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      onOpenTaskSheet(selectedDate);
      return;
    }

    onCreateTask({
      date: selectedDate,
      description: description.trim(),
      endTime: "",
      priority: "medium",
      startTime: "",
      status: "todo",
      subtasks: [],
      tags: [],
      title: trimmedTitle,
    });
    setTitle("");
    setDescription("");
  }

  return (
    <div className="desktop-today-page">
      <header className="desktop-page-header">
        <h1>今天</h1>
        <p>
          {formatChineseDate(selectedDate)}
          {selectedDate === todayKey ? " · 今天" : ""} <span>{dayTasks.length}</span>
        </p>
      </header>

      <section className="desktop-composer" aria-label="快速添加任务">
        <div className="desktop-composer-head">
          <div className="desktop-composer-fields">
            <input
              aria-label="任务标题"
              onChange={(event) => setTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") createQuickTask();
              }}
              placeholder="添加一项今天要做的事"
              value={title}
            />
            <textarea
              aria-label="任务描述"
              onChange={(event) => setDescription(event.target.value)}
              placeholder="描述"
              value={description}
            />
          </div>
          <button aria-label="任务菜单" className="desktop-composer-icon" type="button">
            <MoreHorizontal aria-hidden="true" size={19} />
          </button>
        </div>

        <div className="desktop-composer-actions">
          <button className="desktop-date-chip" type="button">
            <CalendarDays aria-hidden="true" size={16} />
            今天
            <X aria-hidden="true" size={14} />
          </button>
          <button aria-label="添加链接" className="desktop-composer-tool" type="button">
            <Link aria-hidden="true" size={17} />
          </button>
          <button aria-label="优先级" className="desktop-composer-tool" type="button">
            <Flag aria-hidden="true" size={17} />
          </button>
          <button aria-label="提醒" className="desktop-composer-tool" type="button">
            <Clock3 aria-hidden="true" size={17} />
          </button>
          <button aria-label="更多" className="desktop-composer-tool" type="button">
            <MoreHorizontal aria-hidden="true" size={18} />
          </button>
        </div>

        <div className="desktop-composer-footer">
          <button className="desktop-inbox-select" type="button">
            <Inbox aria-hidden="true" size={16} />
            收件箱
          </button>
          <div className="desktop-composer-submit">
            <button
              aria-label="清空"
              className="desktop-composer-cancel"
              onClick={() => {
                setTitle("");
                setDescription("");
              }}
              type="button"
            >
              <X aria-hidden="true" size={20} />
            </button>
            <button aria-label="提交任务" className="desktop-composer-send" onClick={createQuickTask} type="button">
              <SendHorizontal aria-hidden="true" size={20} />
            </button>
          </div>
        </div>
      </section>

      <section className="desktop-task-overview">
        <div className="desktop-overview-card">
          <TimerReset aria-hidden="true" size={18} />
          <span>计划</span>
          <strong>{dayTasks.length}</strong>
        </div>
        <div className="desktop-overview-card">
          <CheckCircle2 aria-hidden="true" size={18} />
          <span>完成</span>
          <strong>{doneCount}</strong>
        </div>
      </section>

      {visibleTasks.length > 0 ? (
        <section className="desktop-task-list" aria-label="今天任务">
          {visibleTasks.map((task) => (
            <article className="desktop-task-row" key={task.id}>
              <button
                aria-label={`完成 ${task.title}`}
                className={`desktop-check ${task.status === "done" ? "is-done" : ""}`}
                onClick={() => onCompleteTask(task.id)}
                type="button"
              >
                {task.status === "done" ? <CheckCircle2 aria-hidden="true" size={16} /> : null}
              </button>
              <button className="desktop-task-main" onClick={() => onOpenTask(task.id)} type="button">
                <span>{task.title}</span>
                <small>{task.description || statusLabels[task.status]}</small>
              </button>
              <span className={`desktop-priority-dot is-${task.priority}`} />
              <span className="desktop-task-time">{task.startTime || "未安排"}</span>
            </article>
          ))}
        </section>
      ) : (
        <section className="desktop-empty-state">
          <p>今天还没有安排任务。</p>
          <button onClick={() => onOpenTaskSheet(selectedDate)} type="button">
            添加任务
          </button>
        </section>
      )}
    </div>
  );
}
