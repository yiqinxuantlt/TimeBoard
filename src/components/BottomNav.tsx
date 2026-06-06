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
    <nav aria-label="底部导航" className="bottom-nav">
      <div className="grid h-full grid-cols-5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.tab;

          return (
            <button
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-0 flex-col items-center justify-center gap-0 font-medium transition active:scale-[0.98] border-t-2 ${
                isActive
                  ? "text-[var(--tb-primary)] border-t-[var(--tb-primary)]"
                  : "text-[var(--tb-muted)] border-t-transparent"
              }`}
              key={item.tab}
              onClick={() => onChange(item.tab)}
              type="button"
            >
              <Icon aria-hidden="true" size={20} strokeWidth={1.8} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
