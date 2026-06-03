import { Moon, Plus, Search } from "lucide-react";
import { useState } from "react";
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

  return (
    <div className="min-h-[100dvh] bg-[radial-gradient(circle_at_top_left,#DCE8FF_0,#EAF1FA_36%,#F6F9FD_100%)] px-5 pb-[calc(104px+env(safe-area-inset-bottom))] pt-7">
      <Header
        action={
          <button
            aria-label="搜索任务"
            className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-white text-[#111827] shadow-[0_12px_28px_rgba(112,128,158,0.16)]"
            type="button"
          >
            <Search aria-hidden="true" size={20} />
          </button>
        }
        eyebrow={`${formatChineseDate(selectedDate)}${selectedDate === todayKey ? " · 今天" : ""}`}
        title="今天的节奏"
      />

      <div className="mt-6">
        <RescheduleCard
          onMoveToInbox={onMoveTaskToInbox}
          onSchedule={(taskId, target) =>
            onScheduleTask(taskId, target === "today" ? todayKey : tomorrowKey)
          }
          tasks={overdueTasks}
        />
      </div>

      <div className={overdueTasks.length > 0 ? "mt-5" : "mt-7"}>
        <ProgressCard
          completed={counts.done}
          doing={counts.doing}
          percent={completion}
          total={todayTasks.length}
        />
      </div>

      <div className="mt-5">
        <DateStrip onSelectDate={onSelectDate} selectedDate={selectedDate} />
      </div>

      <div className="mt-5 rounded-[24px] bg-[#E8EEF8] p-1.5">
        <div className="grid grid-cols-2 gap-1">
          {[
            { label: "时间轴", value: "timeline" },
            { label: "状态", value: "status" },
          ].map((item) => (
            <button
              className={`min-h-12 rounded-[20px] text-base font-black transition ${
                view === item.value ? "bg-white text-[#111827] shadow-sm" : "text-[#7B879C]"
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

      <div className="mt-6">
        {view === "timeline" ? (
          <Timeline
            onCompleteTask={onCompleteTask}
            onOpenTask={onOpenTask}
            timedTasks={timedTasks}
            untimedTasks={untimedTasks}
          />
        ) : (
          <section>
            <h2 className="mb-3 text-xl font-black text-[#111827]">任务状态概览</h2>
            <div className="grid grid-cols-3 gap-3">
              {(["todo", "doing", "done"] as const).map((status) => (
                <article
                  className="rounded-[22px] border border-white bg-white/88 p-4 shadow-[0_14px_34px_rgba(112,128,158,0.12)]"
                  key={status}
                >
                  <p className="text-xs font-black text-[#7B879C]">{statusLabels[status]}</p>
                  <p className="font-metric-serif mt-2 text-3xl font-black text-[#111827]">{counts[status]}</p>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="mt-6">
        <InboxSection
          onOpenTask={onOpenTask}
          onScheduleTask={onScheduleTask}
          tasks={inboxTasks}
          todayKey={todayKey}
          tomorrowKey={tomorrowKey}
        />
      </div>

      <button
        className="mt-6 flex min-h-16 w-full items-center gap-3 rounded-[26px] border border-white bg-white/82 p-4 text-left shadow-[0_16px_34px_rgba(112,128,158,0.12)]"
        onClick={() => onOpenReview(selectedDate)}
        type="button"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3EEFF] text-[#8B5CF6]">
          <Moon aria-hidden="true" size={21} />
        </span>
        <span>
          <span className="block text-base font-black text-[#111827]">每日复盘</span>
          <span className="mt-1 block text-sm font-semibold text-[#7B879C]">
            快速记录总结、卡点和明日重点
          </span>
        </span>
      </button>

      <button
        aria-label="添加任务"
        className="fixed bottom-[100px] left-1/2 z-30 ml-[132px] flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-[24px] bg-[linear-gradient(135deg,#4F7CFF,#8B5CF6)] text-white shadow-[0_18px_34px_rgba(79,124,255,0.42)] max-[430px]:left-auto max-[430px]:right-5 max-[430px]:ml-0 max-[430px]:translate-x-0"
        onClick={() => onAddTask(selectedDate)}
        type="button"
      >
        <Plus aria-hidden="true" size={30} strokeWidth={2.5} />
      </button>
    </div>
  );
}
