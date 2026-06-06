import {
  Bell,
  CalendarDays,
  ChevronDown,
  CircleHelp,
  Inbox,
  LayoutDashboard,
  ListTodo,
  PanelRight,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  SquareKanban,
  Timer,
  TrendingUp,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import type { AppTab, Project } from "../types/task";

interface DesktopShellProps {
  activeTab: AppTab;
  children: ReactNode;
  inboxCount: number;
  onAddTask: () => void;
  onChangeTab: (tab: AppTab) => void;
  projects: Project[];
  selectedDateLabel: string;
  todayCount: number;
}

const primaryItems = [
  { icon: Inbox, label: "收件箱", tab: "board" },
  { icon: CalendarDays, label: "今天", tab: "today" },
  { icon: LayoutDashboard, label: "预览", tab: "focus" },
  { icon: SlidersHorizontal, label: "过滤器&标签", tab: "stats" },
  { icon: Timer, label: "专注", tab: "focus" },
] satisfies Array<{ icon: typeof Inbox; label: string; tab: AppTab }>;

export function DesktopShell({
  activeTab,
  children,
  inboxCount,
  onAddTask,
  onChangeTab,
  projects,
  selectedDateLabel,
  todayCount,
}: DesktopShellProps) {
  return (
    <div className="desktop-app">
      <aside className="desktop-sidebar" aria-label="桌面导航">
        <div className="desktop-sidebar-top">
          <button className="desktop-user" type="button">
            <span className="desktop-avatar" aria-hidden="true">
              田
            </span>
            <span className="desktop-user-name">田露涛</span>
            <ChevronDown aria-hidden="true" size={15} />
          </button>
          <div className="desktop-top-actions">
            <button aria-label="通知" className="desktop-icon-button" type="button">
              <Bell aria-hidden="true" size={18} />
            </button>
            <button aria-label="面板" className="desktop-icon-button" type="button">
              <PanelRight aria-hidden="true" size={18} />
            </button>
          </div>
        </div>

        <button className="desktop-add-task" onClick={onAddTask} type="button">
          <Plus aria-hidden="true" size={19} />
          添加任务
        </button>

        <nav className="desktop-nav-list" aria-label="TimeBoard 桌面导航">
          <button className="desktop-nav-item" type="button">
            <Search aria-hidden="true" size={18} />
            搜索
          </button>
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              (item.label === "今天" && activeTab === "today") ||
              (item.label === "收件箱" && activeTab === "board") ||
              (item.label === "专注" && activeTab === "focus") ||
              (item.label === "过滤器&标签" && activeTab === "stats");

            return (
              <button
                className={`desktop-nav-item ${isActive ? "is-active" : ""}`}
                key={item.label}
                onClick={() => onChangeTab(item.tab)}
                type="button"
              >
                <Icon aria-hidden="true" size={18} />
                <span>{item.label}</span>
                {item.label === "今天" ? <span className="desktop-nav-count">{todayCount}</span> : null}
                {item.label === "收件箱" && inboxCount > 0 ? (
                  <span className="desktop-nav-count">{inboxCount}</span>
                ) : null}
              </button>
            );
          })}
          <button
            className={`desktop-nav-item ${activeTab === "settings" ? "is-active" : ""}`}
            onClick={() => onChangeTab("settings")}
            type="button"
          >
            <Settings aria-hidden="true" size={18} />
            我的
          </button>
        </nav>

        <section className="desktop-projects" aria-label="我的项目">
          <button className="desktop-section-title" type="button">
            我的项目
            <ChevronDown aria-hidden="true" size={17} />
          </button>
          <div className="desktop-project-list">
            {projects.slice(0, 4).map((project) => (
              <button className="desktop-project-item" key={project.id} type="button">
                <span style={{ backgroundColor: project.color }} />
                {project.name}
              </button>
            ))}
          </div>
        </section>

        <div className="desktop-sidebar-footer">
          <button className="desktop-nav-item" type="button">
            <Plus aria-hidden="true" size={18} />
            添加一个团队
          </button>
          <button className="desktop-nav-item" type="button">
            <CircleHelp aria-hidden="true" size={18} />
            帮助&资源
          </button>
        </div>
      </aside>

      <main className="desktop-main">{children}</main>

      <aside className="desktop-inspector" aria-label="布局和过滤器">
        <div className="desktop-inspector-toolbar">
          <button className="desktop-calendar-link" type="button">
            <CalendarDays aria-hidden="true" size={18} />
            关联日历
          </button>
          <button aria-label="关闭面板" className="desktop-icon-button" type="button">
            <X aria-hidden="true" size={18} />
          </button>
          <button className="desktop-layout-pill" type="button">
            <SquareKanban aria-hidden="true" size={18} />
            布局: 1
          </button>
        </div>

        <div className="desktop-inspector-card">
          <div className="desktop-panel-title">
            <span>
              布局 <i />
            </span>
            <CircleHelp aria-hidden="true" size={16} />
          </div>

          <div className="desktop-layout-switch">
            <button
              className={activeTab === "today" ? "is-selected" : ""}
              onClick={() => onChangeTab("today")}
              type="button"
            >
              <ListTodo aria-hidden="true" size={20} />
              列表
            </button>
            <button
              className={activeTab === "board" ? "is-selected" : ""}
              onClick={() => onChangeTab("board")}
              type="button"
            >
              <SquareKanban aria-hidden="true" size={20} />
              看板
            </button>
            <button
              className={activeTab === "stats" ? "is-selected" : ""}
              onClick={() => onChangeTab("stats")}
              type="button"
            >
              <CalendarDays aria-hidden="true" size={20} />
              日历
            </button>
          </div>

          <PanelSection title="排序">
            <DesktopSelect label="分组" value="无" />
            <DesktopSelect label="排序" value="智能" />
          </PanelSection>

          <PanelSection title="过滤器">
            <DesktopSelect label="任务接收人" value="我和未分配" />
            <DesktopSelect label="优先级" value="全部" />
          </PanelSection>

          <div className="desktop-inspector-meta">
            <TrendingUp aria-hidden="true" size={16} />
            {selectedDateLabel}
          </div>

          <button className="desktop-reset-filters" type="button">
            全部重置
          </button>
        </div>
      </aside>
    </div>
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
    <label className="desktop-select-row">
      <span>{label}</span>
      <button type="button">
        {value}
        <ChevronDown aria-hidden="true" size={15} />
      </button>
    </label>
  );
}
