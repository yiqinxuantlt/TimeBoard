import { Clock3, Inbox as InboxIcon, Moon, Plus, Search, TimerReset } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Task } from "../types/task";
import { formatChineseDate, getTodayKey } from "../utils/date";
import {
  getCompletionRate,
  getStatusCounts,
  getTasksForDate,
  getTimedTasks,
  getUntimedTasks,
  statusLabels,
} from "../utils/taskStats";
import { DateStrip } from "../components/DateStrip";
import { Header } from "../components/Header";
import { InboxSection } from "../components/InboxSection";
import { ProgressCard } from "../components/ProgressCard";
import { RescheduleCard } from "../components/RescheduleCard";
import { Timeline } from "../components/Timeline";

interface TodayPageProps {
  onAddTask: (date: string) => void;
  onCompleteTask: (taskId: string) => void;
  onMoveTaskToInbox: (taskId: string) => void;
  onOpenTask: (taskId: string) => void;
  onOpenReview: (date: string) => void;
  onSelectDate: (date: string) => void;
  onScheduleTask: (taskId: string, date: string) => void;
  overdueTasks: Task[];
  inboxTasks: Task[];
  selectedDate: string;
  tasks: Task[];
  tomorrowKey: string;
}

export function TodayPage({
  onAddTask,
  onCompleteTask,
  onMoveTaskToInbox,
  onOpenTask,
  onOpenReview,
  onSelectDate,
  onScheduleTask,
  overdueTasks,
  inboxTasks,
  selectedDate,
  tasks,
  tomorrowKey,
}: TodayPageProps) {
  const [view, setView] = useState<"status" | "timeline">("timeline");
  const todayTasks = getTasksForDate(tasks, selectedDate);
  const counts = getStatusCounts(todayTasks);
  const completion = getCompletionRate(todayTasks);
  const todayKey = getTodayKey();
  const timedTasks = getTimedTasks(todayTasks);
  const untimedTasks = getUntimedTasks(todayTasks);
  const activeTask =
    timedTasks.find((task) => task.status === "doing") ||
    timedTasks.find((task) => task.status !== "done") ||
    untimedTasks.find((task) => task.status !== "done") ||
    null;
  const taskDates = tasks.filter((task) => task.date).map((task) => task.date);

  return (
    <div className="page-content bg-[var(--tb-page-bg)] transition-colors duration-300">
      <Header
        action={
          <button
            aria-label="搜索任务"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] bg-[var(--tb-card)] text-[var(--tb-text)] shadow-[0_12px_28px_var(--tb-card-shadow)]"
            type="button"
          >
            <Search aria-hidden="true" size={20} />
          </button>
        }
        eyebrow={`${formatChineseDate(selectedDate)}${selectedDate === todayKey ? " · 今天" : ""}`}
        title="今天的节奏"
      />

      <div className="mt-5">
        <RescheduleCard
          onMoveToInbox={onMoveTaskToInbox}
          onSchedule={(taskId, target) =>
            onScheduleTask(taskId, target === "today" ? todayKey : tomorrowKey)
          }
          tasks={overdueTasks}
        />
      </div>

      <div className={overdueTasks.length > 0 ? "mt-4" : "mt-5"}>
        <ProgressCard
          completed={counts.done}
          doing={counts.doing}
          percent={completion}
          total={todayTasks.length}
        />
      </div>

      <TodayPulse
        activeTask={activeTask}
        inboxCount={inboxTasks.length}
        plannedCount={todayTasks.length}
        timedCount={timedTasks.length}
      />

      <div className="mt-4">
        <DateStrip onSelectDate={onSelectDate} selectedDate={selectedDate} taskDates={taskDates} />
      </div>

      <div className="mt-4 min-w-0 rounded-[22px] bg-[var(--tb-segment)] p-1">
        <div className="grid grid-cols-2 gap-1">
          {[
            { label: "时间轴", value: "timeline" },
            { label: "状态", value: "status" },
          ].map((item) => (
            <button
              className={`min-h-12 min-w-0 rounded-[20px] text-sm font-black transition ${
                view === item.value ? "bg-[var(--tb-card-solid)] text-[var(--tb-text)] shadow-sm" : "text-[var(--tb-muted)]"
              }`}
              key={item.value}
              onClick={() => setView(item.value as "status" | "timeline")}
              type="button"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        {view === "timeline" ? (
          <Timeline
            onCompleteTask={onCompleteTask}
            onOpenTask={onOpenTask}
            timedTasks={timedTasks}
            untimedTasks={untimedTasks}
          />
        ) : (
          <section>
            <h2 className="mb-3 text-lg font-black text-[var(--tb-text)]">任务状态概览</h2>
            <div className="grid min-w-0 grid-cols-3 gap-2">
              {(["todo", "doing", "done"] as const).map((status) => (
                <article
                  className="min-w-0 rounded-[20px] border border-[var(--tb-border)] bg-[var(--tb-card)] p-3 shadow-[0_14px_34px_var(--tb-card-shadow)]"
                  key={status}
                >
                  <p className="text-xs font-black text-[var(--tb-muted)]">{statusLabels[status]}</p>
                  <p className="font-metric-serif mt-1.5 text-3xl font-black text-[var(--tb-text)]">{counts[status]}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="mt-5">
        <InboxSection
          onOpenTask={onOpenTask}
          onScheduleTask={onScheduleTask}
          tasks={inboxTasks}
          todayKey={todayKey}
          tomorrowKey={tomorrowKey}
        />
      </div>

      <button
        className="mt-5 flex min-h-14 w-full items-center gap-3 rounded-[24px] border border-[var(--tb-border)] bg-[var(--tb-card)] p-3.5 text-left shadow-[0_16px_34px_var(--tb-card-shadow)]"
        onClick={() => onOpenReview(selectedDate)}
        type="button"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3EEFF] text-[#8B5CF6]">
          <Moon aria-hidden="true" size={21} />
        </span>
        <span className="min-w-0">
          <span className="block text-base font-black text-[var(--tb-text)]">每日复盘</span>
          <span className="mt-0.5 block text-sm font-semibold text-[var(--tb-muted)]">
            快速记录总结、卡点和明日重点
          </span>
        </span>
      </button>

      <button
        aria-label="添加任务"
        className="today-fab flex h-16 w-16 items-center justify-center rounded-[24px] bg-[linear-gradient(135deg,#4F7CFF,#8B5CF6)] text-white shadow-[0_18px_34px_rgba(79,124,255,0.42)] max-[380px]:h-14 max-[380px]:w-14 max-[380px]:rounded-[22px]"
        onClick={() => onAddTask(selectedDate)}
        type="button"
      >
        <Plus aria-hidden="true" size={30} strokeWidth={2.5} />
      </button>
    </div>
  );
}

function TodayPulse({
  activeTask,
  inboxCount,
  plannedCount,
  timedCount,
}: {
  activeTask: Task | null;
  inboxCount: number;
  plannedCount: number;
  timedCount: number;
}) {
  return (
    <section className="mt-3 min-w-0 rounded-[24px] border border-[var(--tb-border)] bg-[var(--tb-card)] p-3 shadow-[0_14px_30px_var(--tb-card-shadow)]">
      <div className="grid min-w-0 grid-cols-[minmax(0,1.25fr)_minmax(0,0.8fr)_minmax(0,0.8fr)] gap-2">
        <PulseTile
          icon={<TimerReset aria-hidden="true" size={16} />}
          label="当前"
          value={activeTask?.title || "空档"}
        />
        <PulseTile
          icon={<Clock3 aria-hidden="true" size={16} />}
          label="时间块"
          value={`${timedCount}/${plannedCount || 0}`}
        />
        <PulseTile
          icon={<InboxIcon aria-hidden="true" size={16} />}
          label="任务池"
          value={`${inboxCount}`}
        />
      </div>
    </section>
  );
}

function PulseTile({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-[18px] bg-[var(--tb-card-soft)] px-3 py-2.5">
      <div className="mb-1.5 flex min-w-0 items-center gap-1.5 text-[11px] font-black text-[var(--tb-muted)]">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <p className="line-clamp-1 text-sm font-black text-[var(--tb-text)]">{value}</p>
    </div>
  );
}
