interface ProgressCardProps {
  completed: number;
  doing: number;
  percent: number;
  total: number;
}

export function ProgressCard({ completed, doing, percent, total }: ProgressCardProps) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  const summary =
    total === 0
      ? "还没有安排任务，先添加一项今天要做的事。"
      : `已完成 ${completed} 项，进行中 ${doing} 项。建议 21:30 做一次复盘。`;

  return (
    <section className="relative max-h-[260px] min-w-0 overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#182238_0%,#27324C_48%,#4F7CFF_120%)] p-5 text-white shadow-[0_22px_42px_rgba(38,55,90,0.26)] max-[380px]:p-4">
      <div className="absolute -right-12 -top-16 h-40 w-40 rounded-full bg-[#4F7CFF]/30 blur-2xl" />
      <div className="relative z-10 flex min-w-0 items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-extrabold text-white/72">今日计划完成度</p>
          <div className="font-metric-serif mt-3 text-[clamp(42px,13vw,54px)] font-black leading-none tracking-normal">{percent}%</div>
          <p className="mt-2 line-clamp-3 max-w-[190px] text-sm font-semibold leading-6 text-white/70">{summary}</p>
        </div>
        <div className="relative h-[clamp(84px,25vw,104px)] w-[clamp(84px,25vw,104px)] shrink-0">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 104 104">
            <circle
              cx="52"
              cy="52"
              fill="none"
              r={radius}
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="14"
            />
            <circle
              cx="52"
              cy="52"
              fill="none"
              r={radius}
              stroke="#4F7CFF"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              strokeWidth="14"
            />
          </svg>
          <div className="font-metric-serif absolute inset-0 flex items-center justify-center text-xl font-black">
            {completed}/{Math.max(total, 1)}
          </div>
        </div>
      </div>
    </section>
  );
}
