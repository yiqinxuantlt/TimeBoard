import { CheckCircle2, ClipboardList, Flame, Gauge, Timer } from "lucide-react";
import { Header } from "../components/Header";
import { StatsCard } from "../components/StatsCard";
import type { DailyReview, Task } from "../types/task";
import { getRecentReviews } from "../utils/reviewStats";
import {
  getCompletionRate,
  getStatusCounts,
  getTasksForDate,
  getWeeklyCompletedCount,
  statusLabels,
} from "../utils/taskStats";

interface StatsPageProps {
  tasks: Task[];
  reviews: DailyReview[];
  todayKey: string;
}

export function StatsPage({ reviews, tasks, todayKey }: StatsPageProps) {
  const todayTasks = getTasksForDate(tasks, todayKey);
  const counts = getStatusCounts(tasks);
  const statusTotal = counts.todo + counts.doing + counts.done;
  const todayDone = todayTasks.filter((task) => task.status === "done").length;

  return (
    <div className="page-content page-fade-enter bg-[var(--tb-page-bg)]">
      <Header eyebrow="本地统计 · 今日表现" title="统计" />

      <div className="mt-5 grid min-w-0 grid-cols-2 gap-3 max-[360px]:gap-2.5">
        <StatsCard
          accent="var(--tb-primary)"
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

      <section className="mt-5 min-w-0 rounded-[var(--radius-2xl)] border border-[var(--tb-border)] bg-[var(--tb-card)] p-5 shadow-[0_1px_3px_var(--tb-card-shadow)] max-[380px]:p-4">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-[var(--tb-text)]">
          <Timer aria-hidden="true" size={21} />
          状态分布
        </h2>
        <div className="space-y-3">
          {(["todo", "doing", "done"] as const).map((status) => (
            <div className="flex min-w-0 items-center gap-3" key={status}>
              <span className="w-14 shrink-0 text-sm font-semibold text-[var(--tb-muted)]">{statusLabels[status]}</span>
              <div className="h-3 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--tb-line)]">
                <div
                  className={`h-full rounded-full ${
                    status === "done"
                      ? "bg-[#26C485]"
                      : status === "doing"
                        ? "bg-[var(--tb-primary)]"
                        : "bg-[#F7B731]"
                  }`}
                  style={{ width: `${statusTotal ? (counts[status] / statusTotal) * 100 : 0}%` }}
                />
              </div>
              <span className="w-7 shrink-0 text-right text-sm font-bold text-[var(--tb-text)]">{counts[status]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5 min-w-0 rounded-[var(--radius-2xl)] border border-[var(--tb-border)] bg-[var(--tb-card)] p-5 shadow-[0_1px_3px_var(--tb-card-shadow)] max-[380px]:p-4">
        <h2 className="mb-4 text-lg font-semibold text-[var(--tb-text)]">最近 7 天复盘</h2>
        <div className="space-y-3">
          {getRecentReviews(reviews, 7).length > 0 ? (
            getRecentReviews(reviews, 7).map((review) => {
              const reviewTasks = getTasksForDate(tasks, review.date);
              return (
                <article className="rounded-[20px] bg-[var(--tb-card-soft)] p-4" key={review.id}>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-[var(--tb-text)]">{review.date}</p>
                    <span className="rounded-full bg-[var(--tb-primary-soft)] px-3 py-1 text-xs font-semibold text-[var(--tb-primary)]">
                      {getCompletionRate(reviewTasks)}%
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-[var(--tb-muted)]">
                    {review.summary || review.tomorrowFocus || "这天留下了一条复盘记录。"}
                  </p>
                </article>
              );
            })
          ) : (
            <div className="rounded-[20px] bg-[var(--tb-card-soft)] p-5 text-center text-sm font-bold text-[var(--tb-muted)]">
              还没有复盘记录。
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
