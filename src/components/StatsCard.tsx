import type { LucideIcon } from "lucide-react";

interface StatsCardProps {
  accent?: string;
  icon: LucideIcon;
  label: string;
  value: string;
}

export function StatsCard({ accent = "#4F7CFF", icon: Icon, label, value }: StatsCardProps) {
  return (
    <article className="rounded-[24px] border border-white bg-white/88 p-4 shadow-[0_14px_34px_rgba(112,128,158,0.14)]">
      <div
        className="flex h-11 w-11 items-center justify-center rounded-2xl"
        style={{ backgroundColor: `${accent}18`, color: accent }}
      >
        <Icon aria-hidden="true" size={20} strokeWidth={2.3} />
      </div>
      <p className="mt-4 text-sm font-extrabold text-[#7B879C]">{label}</p>
      <p className="font-metric-serif mt-1 text-3xl font-black text-[#111827]">{value}</p>
    </article>
  );
}
