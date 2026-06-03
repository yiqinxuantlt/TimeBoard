import { Clock, Home, ListTodo, TrendingUp, UserCircle } from "lucide-react";
import type { AppTab } from "../types/task";

interface BottomNavProps {
  activeTab: AppTab;
  onChange: (tab: AppTab) => void;
}

const navItems = [
  { icon: Home, label: "今日", tab: "today" },
  { icon: ListTodo, label: "看板", tab: "board" },
  { icon: Clock, label: "专注", tab: "focus" },
  { icon: TrendingUp, label: "统计", tab: "stats" },
  { icon: UserCircle, label: "我的", tab: "settings" },
] satisfies Array<{ icon: typeof Home; label: string; tab: AppTab }>;

export function BottomNav({ activeTab, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="底部导航"
      className="bottom-nav"
    >
      <div className="grid h-full grid-cols-5 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.tab;

          return (
            <button
              aria-current={isActive ? "page" : undefined}
              className={`bottom-nav-item flex min-h-0 flex-col items-center justify-center gap-0.5 rounded-[20px] font-bold transition active:scale-[0.98] ${
                isActive ? "text-[#4F7CFF]" : "text-[var(--tb-muted)]"
              }`}
              key={item.tab}
              onClick={() => onChange(item.tab)}
              type="button"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-[16px] transition ${
                  isActive ? "bg-[rgba(79,124,255,0.13)] shadow-sm" : "bg-transparent"
                }`}
              >
                <Icon aria-hidden="true" size={18} strokeWidth={2.2} />
              </span>
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
