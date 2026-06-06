import {
  CalendarDays,
  ChevronDown,
  CircleHelp,
  ListTodo,
  SquareKanban,
  TrendingUp,
  X,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import type { AppTab } from "../types/task";
import { formatChineseDate } from "../utils/date";

interface DesktopInspectorProps {
  activeTab: AppTab;
  completedCount: number;
  inboxCount: number;
  onChangeTab: (tab: AppTab) => void;
  onClose: () => void;
  selectedDate: string;
  todayCount: number;
  totalCount: number;
}

const layoutItems = [
  { icon: ListTodo, label: "列表", tab: "today" },
  { icon: SquareKanban, label: "看板", tab: "board" },
  { icon: CalendarDays, label: "日历", tab: "stats" },
] satisfies Array<{ icon: LucideIcon; label: string; tab: AppTab }>;

export function DesktopInspector({
  activeTab,
  completedCount,
  inboxCount,
  onChangeTab,
  onClose,
  selectedDate,
  todayCount,
  totalCount,
}: DesktopInspectorProps) {
  return (
    <aside className="desktop-inspector" aria-label="布局、排序和过滤器">
      <div className="desktop-inspector-toolbar">
        <button aria-label="关闭面板" className="desktop-icon-button" onClick={onClose} type="button">
          <X aria-hidden="true" size={18} />
        </button>
        <div className="desktop-layout-pill" aria-label="当前布局">
          <SquareKanban aria-hidden="true" size={18} />
          布局: 1
        </div>
      </div>

      <div className="desktop-inspector-card">
        <div className="desktop-panel-title">
          <span>
            布局 <i />
          </span>
          <CircleHelp aria-hidden="true" size={16} />
        </div>

        <div className="desktop-layout-switch">
          {layoutItems.map((item) => {
            const Icon = item.icon;
            const isSelected = activeTab === item.tab;

            return (
              <button
                aria-pressed={isSelected}
                className={isSelected ? "is-selected" : ""}
                key={item.tab}
                onClick={() => onChangeTab(item.tab)}
                type="button"
              >
                <Icon aria-hidden="true" size={20} />
                {item.label}
              </button>
            );
          })}
        </div>

        <PanelSection title="排序">
          <DesktopSelect label="分组" value="无" />
          <DesktopSelect label="排序" value="智能" />
        </PanelSection>

        <PanelSection title="过滤器">
          <DesktopSelect label="任务接收人" value="我和未分配" />
          <DesktopSelect label="优先级" value="全部" />
        </PanelSection>

        <section className="desktop-date-panel" aria-label="日期信息">
          <div className="desktop-inspector-meta">
            <TrendingUp aria-hidden="true" size={16} />
            {selectedDate}
          </div>
          <div className="desktop-date-summary">
            <strong>{formatChineseDate(selectedDate)}</strong>
            <span>今天 {todayCount}</span>
            <span>已完成 {completedCount}</span>
            <span>收件箱 {inboxCount}</span>
            <span>全部 {totalCount}</span>
          </div>
        </section>
      </div>
    </aside>
  );
}

function PanelSection({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="desktop-panel-section">
      <button className="desktop-panel-heading" type="button">
        {title}
        <ChevronDown aria-hidden="true" size={16} />
      </button>
      {children}
    </section>
  );
}

function DesktopSelect({ label, value }: { label: string; value: string }) {
  return (
    <div className="desktop-select-row">
      <span>{label}</span>
      <span className="desktop-select-value">
        {value}
        <ChevronDown aria-hidden="true" size={15} />
      </span>
    </div>
  );
}
