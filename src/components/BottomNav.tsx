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
      className="fixed bottom-[calc(10px+env(safe-area-inset-bottom))] left-1/2 z-40 w-[calc(100%-28px)] max-w-[386px] -translate-x-1/2 rounded-[26px] border border-white/75 bg-white/86 px-1.5 py-1.5 shadow-[0_14px_34px_rgba(17,24,39,0.13)] backdrop-blur-2xl"
    >
      <div className="grid grid-cols-5 gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.tab;

          return (
            <button
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[20px] text-[11px] font-bold transition active:scale-[0.98] ${
                isActive ? "text-[#4F7CFF]" : "text-[#96A0B2]"
              }`}
              key={item.tab}
              onClick={() => onChange(item.tab)}
              type="button"
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-[16px] transition ${
                  isActive ? "bg-[#EEF4FF] shadow-sm" : "bg-transparent"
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
