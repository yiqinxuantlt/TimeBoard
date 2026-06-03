import { Plus } from "lucide-react";
import { useState } from "react";
import { Header } from "../components/Header";
import { InboxSection } from "../components/InboxSection";
import { KanbanBoard } from "../components/KanbanBoard";
import type { Task } from "../types/task";
import { getTasksForDate, getWeeklyCompletionRate } from "../utils/taskStats";

interface BoardPageProps {
  onAddTask: () => void;
  onOpenTask: (taskId: string) => void;
  onScheduleTask: (taskId: string, date: string) => void;
  inboxTasks: Task[];
  tasks: Task[];
  todayKey: string;
  tomorrowKey: string;
}

export function BoardPage({
  inboxTasks,
  onAddTask,
  onOpenTask,
  onScheduleTask,
  tasks,
  todayKey,
  tomorrowKey,
}: BoardPageProps) {
  const [filter, setFilter] = useState<"all" | "today">("all");
  const boardTasks = tasks.filter((task) => task.status !== "inbox");
  const visibleTasks = filter === "today" ? getTasksForDate(boardTasks, todayKey) : boardTasks;
  const weeklyRate = getWeeklyCompletionRate(boardTasks, todayKey);

  return (
    <div className="page-content bg-[linear-gradient(160deg,#0F172A_0%,#161F36_50%,#342A62_130%)] text-white">
      <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-[#8B5CF6]/20 blur-3xl" />
      <div className="relative z-10">
        <Header
          action={
            <button
              aria-label="添加任务"
              className="flex h-12 w-12 items-center justify-center rounded-[18px] border border-white/10 bg-white/12 text-white shadow-[0_12px_26px_rgba(0,0,0,0.2)]"
              onClick={onAddTask}
              type="button"
            >
              <Plus aria-hidden="true" size={22} />
            </button>
          }
          dark
          eyebrow="任务流转 · 全部项目"
          title="任务看板"
        />

        <div className="mt-5 grid min-w-0 grid-cols-2 gap-2.5">
          <MetricCard label="看板任务" value={String(boardTasks.length)} />
          <MetricCard label="本周完成率" value={`${weeklyRate}%`} />
        </div>

        <div className="mt-4 min-w-0 rounded-[22px] bg-white/10 p-1">
          <div className="grid grid-cols-2 gap-1">
            {[
              { label: "今天", value: "today" },
              { label: "全部任务", value: "all" },
            ].map((item) => (
              <button
                className={`min-h-10 rounded-[18px] text-sm font-black transition ${
                  filter === item.value ? "bg-white text-[#111827] shadow-sm" : "text-white/58"
                }`}
                key={item.value}
                onClick={() => setFilter(item.value as "all" | "today")}
                type="button"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <h2 className="text-lg font-black">横向看板</h2>
          <span className="text-xs font-extrabold text-white/48">点击卡片修改状态</span>
        </div>

        <div className="mt-3">
          <InboxSection
            dark
            onOpenTask={onOpenTask}
            onScheduleTask={onScheduleTask}
            tasks={inboxTasks}
            todayKey={todayKey}
            tomorrowKey={tomorrowKey}
          />
        </div>

        <div className="mt-3">
          <KanbanBoard onOpenTask={onOpenTask} tasks={visibleTasks} />
        </div>
      </div>
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <article className="rounded-[22px] border border-white/10 bg-white/10 p-4 shadow-[0_14px_30px_rgba(0,0,0,0.14)] backdrop-blur">
      <p className="text-sm font-extrabold text-white/48">{label}</p>
      <p className="font-metric-serif mt-2 text-3xl font-black leading-none text-white">{value}</p>
    </article>
  );
}
