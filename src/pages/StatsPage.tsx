import { CheckCircle2, ClipboardList, Flame, Gauge, Timer } from "lucide-react";
import { Header } from "../components/Header";
import { StatsCard } from "../components/StatsCard";
import type { Task } from "../types/task";
import {
  getCompletionRate,
  getStatusCounts,
  getTasksForDate,
  getWeeklyCompletedCount,
  statusLabels,
} from "../utils/taskStats";

interface StatsPageProps {
  tasks: Task[];
  todayKey: string;
}

export function StatsPage({ tasks, todayKey }: StatsPageProps) {
  const todayTasks = getTasksForDate(tasks, todayKey);
  const counts = getStatusCounts(tasks);
  const todayDone = todayTasks.filter((task) => task.status === "done").length;

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#E4ECFF_0,#EEF4FB_44%,#F8FAFD_100%)] px-5 pb-32 pt-7">
      <Header eyebrow="本地统计 · 今日表现" title="统计" />

      <div className="mt-7 grid grid-cols-2 gap-3">
        <StatsCard
          accent="#4F7CFF"
          icon={Gauge}
          label="今日完成率"
          value={`${getCompletionRate(todayTasks)}%`}
        />
        <StatsCard accent="#26C485" icon={CheckCircle2} label="今日完成" value={`${todayDone} 项`} />
        <StatsCard
          accent="#8B5CF6"
          icon={Flame}
          label="本周完成"
          value={`${getWeeklyCompletedCount(tasks, todayKey)} 项`}
        />
        <StatsCard accent="#F7B731" icon={ClipboardList} label="任务总数" value={`${tasks.length} 项`} />
      </div>

      <section className="mt-6 rounded-[28px] border border-white bg-white/88 p-5 shadow-[0_18px_40px_rgba(112,128,158,0.14)]">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-black text-[#111827]">
          <Timer aria-hidden="true" size={21} />
          状态分布
        </h2>
        <div className="space-y-3">
          {(["todo", "doing", "done"] as const).map((status) => (
            <div className="flex items-center gap-3" key={status}>
              <span className="w-16 text-sm font-black text-[#7B879C]">{statusLabels[status]}</span>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#EEF4FB]">
                <div
                  className={`h-full rounded-full ${
                    status === "done"
                      ? "bg-[#26C485]"
                      : status === "doing"
                        ? "bg-[#4F7CFF]"
                        : "bg-[#F7B731]"
                  }`}
                  style={{ width: `${tasks.length ? (counts[status] / tasks.length) * 100 : 0}%` }}
                />
              </div>
              <span className="w-8 text-right text-sm font-black text-[#111827]">{counts[status]}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
