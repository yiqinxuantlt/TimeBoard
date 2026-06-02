import type { ReactNode } from "react";

interface HeaderProps {
  action?: ReactNode;
  dark?: boolean;
  eyebrow: string;
  title: string;
}

export function Header({ action, dark = false, eyebrow, title }: HeaderProps) {
  return (
    <header className="flex items-start justify-between gap-4">
      <div>
        <p className={`text-sm font-extrabold ${dark ? "text-white/58" : "text-[#7B879C]"}`}>
          {eyebrow}
        </p>
        <h1 className={`font-display-serif mt-1 text-[34px] font-black leading-none tracking-normal ${dark ? "text-white" : "text-[#111827]"}`}>
          {title}
        </h1>
      </div>
      {action}
    </header>
  );
}
