import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  accent?: string;
  icon: LucideIcon;
  label: string;
  value: string;
}

export function StatsCard({ accent = "#4F7CFF", icon: Icon, label, value }: StatsCardProps) {
  return (
    <article className="stat-card rounded-[var(--radius-xl)] border border-[var(--tb-border)] bg-[var(--tb-card)] p-[clamp(14px,4.5vw,22px)] shadow-[0_1px_3px_var(--tb-card-shadow)]">
      <div
        className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-xl)]"
        style={{ backgroundColor: `${accent}18`, color: accent }}
      >
        <Icon aria-hidden="true" size={20} strokeWidth={2.3} />
      </div>
      <p className="mt-3 line-clamp-1 text-sm font-semibold text-[var(--tb-muted)]">{label}</p>
      <p className="mt-1 text-[clamp(28px,8.5vw,42px)] font-bold leading-none text-[var(--tb-text)]">{value}</p>
    </article>
  );
}
