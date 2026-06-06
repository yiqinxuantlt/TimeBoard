import { Plus, Search, Sparkles, Check } from "lucide-react";
import type { Task } from "../types/task";
import { formatChineseDate, getTodayKey } from "../utils/date";
import {
  getCompletionRate,
  getStatusCounts,
  getTasksForDate,
  getTimedTasks,
  getUntimedTasks,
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
  onOpenAiPlan: () => void;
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
  onOpenAiPlan,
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
  const todayTasks = getTasksForDate(tasks, selectedDate);
  const counts = getStatusCounts(todayTasks);
  const completion = getCompletionRate(todayTasks);
  const todayKey = getTodayKey();
  const timedTasks = getTimedTasks(todayTasks);
  const untimedTasks = getUntimedTasks(todayTasks);
  const taskDates = tasks.filter((task) => task.date).map((task) => task.date);

  return (
    <div className="page-content page-fade-enter transition-colors duration-300">
      {/* Header */}
      <Header
        action={
          <button
            aria-label="搜索任务"
            className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-lg)] text-[var(--tb-muted)]"
            type="button"
          >
            <Search aria-hidden="true" size={18} />
          </button>
        }
        eyebrow={`${formatChineseDate(selectedDate)}${selectedDate === todayKey ? " · 今天" : ""}`}
        title="今天"
      />

      {/* Compact progress bar */}
      {todayTasks.length > 0 && (
        <div className="mt-2">
          <ProgressCard
            completed={counts.done}
            doing={counts.doing}
            percent={completion}
            total={todayTasks.length}
          />
        </div>
      )}

      {/* Overdue tasks */}
      {overdueTasks.length > 0 && (
        <div className="mt-2">
          <RescheduleCard
            onMoveToInbox={onMoveTaskToInbox}
            onSchedule={(taskId, target) =>
              onScheduleTask(taskId, target === "today" ? todayKey : tomorrowKey)
            }
            tasks={overdueTasks}
          />
        </div>
      )}

      {/* Date strip - compact week nav */}
      <div className="mt-3">
        <DateStrip onSelectDate={onSelectDate} selectedDate={selectedDate} taskDates={taskDates} />
      </div>

      {/* Main task list - the hero of the page */}
      <div className="mt-2">
        <Timeline
          onCompleteTask={onCompleteTask}
          onOpenTask={onOpenTask}
          timedTasks={timedTasks}
          untimedTasks={untimedTasks}
        />
      </div>

      {/* AI Planning - subtle inline link */}
      <button
        className="mt-4 flex w-full items-center gap-2 py-2 text-left"
        onClick={onOpenAiPlan}
        type="button"
      >
        <Sparkles aria-hidden="true" size={16} className="text-[var(--tb-primary)]" />
        <span className="text-sm font-medium text-[var(--tb-primary)]">AI 智能规划</span>
      </button>

      {/* Inbox section */}
      {inboxTasks.length > 0 && (
        <div className="mt-4">
          <InboxSection
            onOpenTask={onOpenTask}
            onScheduleTask={onScheduleTask}
            tasks={inboxTasks}
            todayKey={todayKey}
            tomorrowKey={tomorrowKey}
          />
        </div>
      )}

      {/* Daily review link */}
      <button
        className="mt-4 flex w-full items-center gap-2 border-t border-[var(--tb-line)] py-3 text-left"
        onClick={() => onOpenReview(selectedDate)}
        type="button"
      >
        <span className="text-[var(--tb-purple)]">
          <Check aria-hidden="true" size={16} />
        </span>
        <span className="text-sm font-medium text-[var(--tb-text)]">每日复盘</span>
        <span className="text-xs text-[var(--tb-muted)]">记录今天的总结</span>
      </button>

      {/* FAB - compact, solid color */}
      <button
        aria-label="添加任务"
        className="today-fab flex h-12 w-12 items-center justify-center rounded-full bg-[var(--tb-primary)] text-white shadow-[0_4px_12px_rgba(79,124,255,0.3)] transition active:scale-95"
        onClick={() => onAddTask(selectedDate)}
        type="button"
      >
        <Plus aria-hidden="true" size={24} strokeWidth={2} />
      </button>
    </div>
  );
}
