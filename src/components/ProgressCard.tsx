interface ProgressCardProps {
  completed: number;
  doing: number;
  percent: number;
  total: number;
}

export function ProgressCard({ completed, percent, total }: ProgressCardProps) {
  if (total === 0) return null;
  return (
    <div className="flex items-center gap-3 py-2">
      <span className="text-xs text-[var(--tb-muted)] whitespace-nowrap">
        {completed}/{total} 完成
      </span>
      <div className="progress-bar flex-1">
        <div className="progress-bar-fill" style={{ width: `${percent}%` }} />
      </div>
      <span className="text-xs font-medium text-[var(--tb-text)]">{percent}%</span>
    </div>
  );
}
