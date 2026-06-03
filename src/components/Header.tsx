import type { ReactNode } from "react";

interface HeaderProps {
  action?: ReactNode;
  dark?: boolean;
  eyebrow: string;
  title: string;
}

export function Header({ action, dark = false, eyebrow, title }: HeaderProps) {
  return (
    <header className="flex min-w-0 items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-extrabold ${dark ? "text-white/58" : "text-[var(--tb-muted)]"}`}>
          {eyebrow}
        </p>
        <h1 className={`font-display-serif mt-1 text-[clamp(34px,9vw,54px)] font-black leading-[0.98] tracking-normal ${dark ? "text-white" : "text-[var(--tb-text)]"}`}>
          {title}
        </h1>
      </div>
      <div className="shrink-0">{action}</div>
    </header>
  );
}
