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
        <p
          className={`text-xs font-medium mt-0.5 ${
            dark ? "text-white/58" : "text-[var(--tb-muted)]"
          }`}
        >
          {eyebrow}
        </p>
        <h1
          className={`text-[22px] font-bold leading-tight ${
            dark ? "text-white" : "text-[var(--tb-text)]"
          }`}
        >
          {title}
        </h1>
      </div>
      <div className="shrink-0 rounded-[var(--radius-lg)]">{action}</div>
    </header>
  );
}
