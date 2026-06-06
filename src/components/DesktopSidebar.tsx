import {
  Bell,
  CalendarDays,
  ChevronDown,
  Inbox,
  LayoutDashboard,
  PanelRight,
  Plus,
  Settings,
  Timer,
  type LucideIcon,
} from "lucide-react";
import type { AppTab, Project } from "../types/task";

interface DesktopSidebarProps {
  activeTab: AppTab;
  displayName: string;
  inboxCount: number;
  isInspectorOpen: boolean;
  onAddTask: () => void;
  onChangeTab: (tab: AppTab) => void;
  onToggleInspector: () => void;
  projects: Project[];
  todayCount: number;
}

const desktopNavItems = [
  { icon: Inbox, label: "收件箱", tab: "board" },
  { icon: CalendarDays, label: "今天", tab: "today" },
  { icon: LayoutDashboard, label: "预览", tab: "stats" },
  { icon: Timer, label: "专注", tab: "focus" },
  { icon: Settings, label: "我的", tab: "settings" },
] satisfies Array<{ icon: LucideIcon; label: string; tab?: AppTab }>;

export function DesktopSidebar({
  activeTab,
  displayName,
  inboxCount,
  isInspectorOpen,
  onAddTask,
  onChangeTab,
  onToggleInspector,
  projects,
  todayCount,
}: DesktopSidebarProps) {
  const visibleProjects = projects.filter((project) => !project.archived).slice(0, 6);
  const avatar = displayName.trim().slice(0, 1) || "田";

  return (
    <aside className="desktop-sidebar" aria-label="桌面导航">
      <div className="desktop-sidebar-top">
        <button className="desktop-user" type="button">
          <span className="desktop-avatar" aria-hidden="true">
            {avatar}
          </span>
          <span className="desktop-user-name">{displayName}</span>
          <ChevronDown aria-hidden="true" size={15} />
        </button>
        <div className="desktop-top-actions">
          <button aria-label="通知" className="desktop-icon-button" type="button">
            <Bell aria-hidden="true" size={18} />
          </button>
          <button
            aria-label={isInspectorOpen ? "隐藏右侧面板" : "显示右侧面板"}
            aria-pressed={isInspectorOpen}
            className="desktop-icon-button"
            onClick={onToggleInspector}
            type="button"
          >
            <PanelRight aria-hidden="true" size={18} />
          </button>
        </div>
      </div>

      <button className="desktop-add-task" onClick={onAddTask} type="button">
        <Plus aria-hidden="true" size={19} />
        添加任务
      </button>

      <nav className="desktop-nav-list" aria-label="TimeBoard 桌面导航">
        {desktopNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.tab === activeTab;
          const count =
            item.label === "今天" ? todayCount : item.label === "收件箱" && inboxCount > 0 ? inboxCount : null;

          return (
            <button
              aria-current={isActive ? "page" : undefined}
              className={`desktop-nav-item ${isActive ? "is-active" : ""}`}
              key={item.label}
              onClick={item.tab ? () => onChangeTab(item.tab) : undefined}
              type="button"
            >
              <Icon aria-hidden="true" size={18} />
              <span>{item.label}</span>
              {count !== null ? <span className="desktop-nav-count">{count}</span> : null}
            </button>
          );
        })}
      </nav>

      <section className="desktop-projects" aria-label="我的项目">
        <button className="desktop-section-title" type="button">
          我的项目
          <ChevronDown aria-hidden="true" size={17} />
        </button>
        <div className="desktop-project-list">
          {visibleProjects.map((project) => (
            <div className="desktop-project-item" key={project.id}>
              <span aria-hidden="true" style={{ backgroundColor: project.color }} />
              {project.name}
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
