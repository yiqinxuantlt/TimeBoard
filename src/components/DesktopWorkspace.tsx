import {
  BarChart3,
  Bot,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Download,
  FileUp,
  Flame,
  Gauge,
  Inbox,
  KeyRound,
  LayoutGrid,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Timer,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState, type ChangeEvent } from "react";
import type { AiSettings, AppTab, DailyReview, Task, TimeBoardSettings } from "../types/task";
import {
  formatChineseDate,
  formatMonthDay,
  formatTaskTime,
  getWeekDays,
} from "../utils/date";
import { getRecentReviews } from "../utils/reviewStats";
import {
  boardStatuses,
  getCompletionRate,
  getStatusCounts,
  getSubtaskProgress,
  getTasksForDate,
  getTimedTasks,
  getUntimedTasks,
  getWeeklyCompletedCount,
  groupTasksByStatus,
  statusLabels,
} from "../utils/taskStats";

interface DesktopWorkspaceProps {
  activeTab: AppTab;
  aiSettings: AiSettings;
  aiTestMessage: string;
  aiTesting: boolean;
  focusMinutes: number;
  focusTaskId: string | null;
  importMessage: string;
  inboxTasks: Task[];
  onAddTask: (date: string) => void;
  onAiSettingsChange: (settings: AiSettings) => void;
  onClearData: () => void;
  onCompleteTask: (taskId: string) => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  onOpenReview: (date: string) => void;
  onOpenTask: (taskId: string) => void;
  onScheduleTask: (taskId: string, date: string) => void;
  onSelectDate: (date: string) => void;
  onSelectFocusTask: (taskId: string) => void;
  onSettingsChange: (settings: TimeBoardSettings) => void;
  onTestAiConnection: () => void;
  overdueTasks: Task[];
  reviews: DailyReview[];
  selectedDate: string;
  settings: TimeBoardSettings;
  tasks: Task[];
  todayKey: string;
  tomorrowKey: string;
}

const desktopTabMeta: Record<AppTab, { eyebrow: string; icon: LucideIcon; title: string }> = {
  board: { eyebrow: "项目流转", icon: LayoutGrid, title: "任务看板" },
  focus: { eyebrow: "深度推进", icon: Timer, title: "专注工作台" },
  settings: { eyebrow: "本地数据", icon: Settings, title: "我的设置" },
  stats: { eyebrow: "复盘指标", icon: BarChart3, title: "数据仪表盘" },
  today: { eyebrow: "日程编排", icon: CalendarDays, title: "今日控制台" },
};

const priorityLabels = {
  high: "高",
  low: "低",
  medium: "中",
};

export function DesktopWorkspace({
  activeTab,
  aiSettings,
  aiTestMessage,
  aiTesting,
  focusMinutes,
  focusTaskId,
  importMessage,
  inboxTasks,
  onAddTask,
  onAiSettingsChange,
  onClearData,
  onCompleteTask,
  onExportData,
  onImportData,
  onOpenReview,
  onOpenTask,
  onScheduleTask,
  onSelectDate,
  onSelectFocusTask,
  onSettingsChange,
  onTestAiConnection,
  overdueTasks,
  reviews,
  selectedDate,
  settings,
  tasks,
  todayKey,
  tomorrowKey,
}: DesktopWorkspaceProps) {
  const meta = desktopTabMeta[activeTab];
  const MetaIcon = meta.icon;
  const [searchQuery, setSearchQuery] = useState("");
  const todayTasks = useMemo(() => getTasksForDate(tasks, todayKey), [tasks, todayKey]);

  return (
    <section className="desktop-workspace" aria-label="桌面工作区">
      <div className="desktop-command-bar">
        <div className="desktop-command-title">
          <span className="desktop-command-icon" aria-hidden="true">
            <MetaIcon size={18} />
          </span>
          <div>
            <p>{meta.eyebrow}</p>
            <h1>{meta.title}</h1>
          </div>
        </div>
        <div className="desktop-command-actions">
          <label className="desktop-search-button">
            <Search aria-hidden="true" size={18} />
            <input
              aria-label="搜索任务、标签或项目"
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="搜索任务、标签或项目"
              type="search"
              value={searchQuery}
            />
          </label>
          <button className="desktop-primary-button" onClick={() => onAddTask(selectedDate)} type="button">
            <Plus aria-hidden="true" size={18} />
            新建任务
          </button>
        </div>
      </div>

      {activeTab === "today" ? (
        <DesktopTodayView
          inboxTasks={inboxTasks}
          onAddTask={onAddTask}
          onCompleteTask={onCompleteTask}
          onOpenReview={onOpenReview}
          onOpenTask={onOpenTask}
          onScheduleTask={onScheduleTask}
          onSelectDate={onSelectDate}
          overdueTasks={overdueTasks}
          selectedDate={selectedDate}
          tasks={tasks}
          todayKey={todayKey}
          tomorrowKey={tomorrowKey}
          searchQuery={searchQuery}
        />
      ) : null}

      {activeTab === "board" ? (
        <DesktopBoardView
          onAddTask={onAddTask}
          onCompleteTask={onCompleteTask}
          onOpenTask={onOpenTask}
          searchQuery={searchQuery}
          tasks={tasks}
          todayKey={todayKey}
        />
      ) : null}

      {activeTab === "focus" ? (
        <DesktopFocusView
          focusMinutes={focusMinutes}
          focusTaskId={focusTaskId}
          onCompleteTask={onCompleteTask}
          onSelectFocusTask={onSelectFocusTask}
          searchQuery={searchQuery}
          tasks={tasks}
        />
      ) : null}

      {activeTab === "stats" ? <DesktopStatsView reviews={reviews} tasks={tasks} todayKey={todayKey} /> : null}

      {activeTab === "settings" ? (
        <DesktopSettingsView
          aiSettings={aiSettings}
          aiTestMessage={aiTestMessage}
          aiTesting={aiTesting}
          importMessage={importMessage}
          onAiSettingsChange={onAiSettingsChange}
          onClearData={onClearData}
          onExportData={onExportData}
          onImportData={onImportData}
          onSettingsChange={onSettingsChange}
          onTestAiConnection={onTestAiConnection}
          settings={settings}
        />
      ) : null}

      {activeTab !== "today" ? (
        <div className="desktop-context-strip">
          <MetricTile icon={CalendarDays} label="今天安排" value={String(todayTasks.length)} />
          <MetricTile icon={Inbox} label="收件箱" value={String(inboxTasks.length)} />
          <MetricTile icon={CheckCircle2} label="今日完成率" value={`${getCompletionRate(todayTasks)}%`} />
        </div>
      ) : null}
    </section>
  );
}

function DesktopTodayView({
  inboxTasks,
  onAddTask,
  onCompleteTask,
  onOpenReview,
  onOpenTask,
  onScheduleTask,
  onSelectDate,
  overdueTasks,
  searchQuery,
  selectedDate,
  tasks,
  todayKey,
  tomorrowKey,
}: Pick<
  DesktopWorkspaceProps,
  | "inboxTasks"
  | "onAddTask"
  | "onCompleteTask"
  | "onOpenReview"
  | "onOpenTask"
  | "onScheduleTask"
  | "onSelectDate"
  | "overdueTasks"
  | "selectedDate"
  | "tasks"
  | "todayKey"
  | "tomorrowKey"
> & { searchQuery: string }) {
  const dayTasks = useMemo(() => getTasksForDate(tasks, selectedDate), [selectedDate, tasks]);
  const timedTasks = useMemo(() => getTimedTasks(dayTasks), [dayTasks]);
  const untimedTasks = useMemo(() => getUntimedTasks(dayTasks), [dayTasks]);
  const visibleTasks = filterTasks([...timedTasks, ...untimedTasks], searchQuery);
  const visibleInboxTasks = filterTasks(inboxTasks, searchQuery);
  const visibleOverdueTasks = filterTasks(overdueTasks, searchQuery);
  const counts = useMemo(() => getStatusCounts(dayTasks), [dayTasks]);
  const weekDays = useMemo(() => getWeekDays(selectedDate), [selectedDate]);
  const activeTask = visibleTasks.find((task) => task.status === "doing") || visibleTasks.find((task) => task.status !== "done");

  return (
    <div className="desktop-desk-grid">
      <section className="desktop-briefing-panel">
        <div>
          <p className="desktop-kicker">{formatChineseDate(selectedDate)}</p>
          <h2>把今天排成一张可执行的桌面。</h2>
          <p>计划 {dayTasks.length} 项，完成 {counts.done} 项，当前推进 {activeTask?.title || "还没有进行中的任务"}。</p>
        </div>
        <div className="desktop-briefing-score">
          <span>{getCompletionRate(dayTasks)}%</span>
          <small>完成率</small>
        </div>
      </section>

      <section className="desktop-week-rail" aria-label="本周日期">
        {weekDays.map((day) => (
          <button
            className={`desktop-week-day ${day.key === selectedDate ? "is-selected" : ""}`}
            key={day.key}
            onClick={() => onSelectDate(day.key)}
            type="button"
          >
            <span>{day.weekday}</span>
            <strong>{day.day}</strong>
          </button>
        ))}
      </section>

      <section className="desktop-panel desktop-agenda-panel">
        <div className="desktop-panel-header">
          <div>
            <p>Agenda</p>
            <h2>今日任务线</h2>
          </div>
          <button onClick={() => onAddTask(selectedDate)} type="button">
            <Plus aria-hidden="true" size={16} />
            添加
          </button>
        </div>

        <div className="desktop-task-table">
          {visibleTasks.length > 0 ? (
            visibleTasks.map((task) => (
              <DesktopTaskLine
                key={task.id}
                onCompleteTask={onCompleteTask}
                onOpenTask={onOpenTask}
                task={task}
              />
            ))
          ) : (
            <DesktopEmptyState
              action="添加任务"
              onAction={() => onAddTask(selectedDate)}
              text={searchQuery ? "没有匹配的今日任务。" : "今天还没有安排，可以先放一件最小可推进的事。"}
            />
          )}
        </div>
      </section>

      <aside className="desktop-side-stack">
        <section className="desktop-panel">
          <div className="desktop-panel-header">
            <div>
              <p>Inbox</p>
              <h2>待整理</h2>
            </div>
            <span className="desktop-count-pill">{inboxTasks.length}</span>
          </div>
          <div className="desktop-mini-list">
            {visibleInboxTasks.slice(0, 4).map((task) => (
              <button className="desktop-mini-task" key={task.id} onClick={() => onOpenTask(task.id)} type="button">
                <span>{task.title}</span>
                <small>{task.description || "拖进今天或明天处理"}</small>
              </button>
            ))}
            {visibleInboxTasks.length === 0 ? (
              <DesktopEmptyState text={searchQuery ? "收件箱没有匹配项。" : "收件箱是空的，注意力很干净。"} />
            ) : null}
          </div>
        </section>

        <section className="desktop-panel">
          <div className="desktop-panel-header">
            <div>
              <p>Reschedule</p>
              <h2>过期任务</h2>
            </div>
            <span className="desktop-count-pill">{overdueTasks.length}</span>
          </div>
          <div className="desktop-mini-list">
            {visibleOverdueTasks.slice(0, 3).map((task) => (
              <div className="desktop-overdue-row" key={task.id}>
                <button onClick={() => onOpenTask(task.id)} type="button">{task.title}</button>
                <div>
                  <button onClick={() => onScheduleTask(task.id, todayKey)} type="button">今天</button>
                  <button onClick={() => onScheduleTask(task.id, tomorrowKey)} type="button">明天</button>
                </div>
              </div>
            ))}
            {visibleOverdueTasks.length === 0 ? (
              <DesktopEmptyState text={searchQuery ? "过期任务没有匹配项。" : "没有过期任务，节奏是顺的。"} />
            ) : null}
          </div>
        </section>

        <button className="desktop-review-button" onClick={() => onOpenReview(selectedDate)} type="button">
          <Moon aria-hidden="true" size={18} />
          每日复盘
          <ChevronRight aria-hidden="true" size={18} />
        </button>
      </aside>
    </div>
  );
}

function DesktopBoardView({
  onAddTask,
  onCompleteTask,
  onOpenTask,
  searchQuery,
  tasks,
  todayKey,
}: Pick<DesktopWorkspaceProps, "onAddTask" | "onCompleteTask" | "onOpenTask" | "tasks" | "todayKey"> & {
  searchQuery: string;
}) {
  const boardTasks = useMemo(
    () => filterTasks(tasks.filter((task) => task.status !== "inbox"), searchQuery),
    [searchQuery, tasks],
  );
  const grouped = useMemo(() => groupTasksByStatus(boardTasks), [boardTasks]);

  return (
    <div className="desktop-board-view">
      {boardStatuses.map((status) => (
        <section className="desktop-board-column" key={status}>
          <div className="desktop-board-heading">
            <span className={`desktop-status-dot is-${status}`} />
            <h2>{statusLabels[status]}</h2>
            <strong>{grouped[status].length}</strong>
          </div>
          <div className="desktop-board-list">
            {grouped[status].map((task) => (
              <article className="desktop-board-card" key={task.id}>
                <button onClick={() => onOpenTask(task.id)} type="button">
                  <span>{task.title}</span>
                  <small>{task.description || formatTaskTime(task)}</small>
                </button>
                <div>
                  <span className={`desktop-priority-chip is-${task.priority}`}>{priorityLabels[task.priority]}</span>
                  {task.status !== "done" ? (
                    <button onClick={() => onCompleteTask(task.id)} type="button">完成</button>
                  ) : null}
                </div>
              </article>
            ))}
            {grouped[status].length === 0 ? (
              <DesktopEmptyState
                action="新建任务"
                onAction={() => onAddTask(todayKey)}
                text={searchQuery ? "这一列没有匹配项。" : "这一列暂时是空的。"}
              />
            ) : null}
          </div>
        </section>
      ))}
    </div>
  );
}

function DesktopFocusView({
  focusMinutes,
  focusTaskId,
  onCompleteTask,
  onSelectFocusTask,
  searchQuery,
  tasks,
}: Pick<DesktopWorkspaceProps, "focusMinutes" | "focusTaskId" | "onCompleteTask" | "onSelectFocusTask" | "tasks"> & {
  searchQuery: string;
}) {
  const activeTasks = useMemo(
    () => filterTasks(tasks.filter((task) => task.status !== "done"), searchQuery),
    [searchQuery, tasks],
  );
  const focusTask = tasks.find((task) => task.id === focusTaskId) || activeTasks[0] || null;

  return (
    <div className="desktop-focus-grid">
      <section className="desktop-focus-stage">
        <p>Current Sprint</p>
        <h2>{focusTask?.title || "选择一个任务开始专注"}</h2>
        <div className="desktop-focus-meter">
          <span>{focusMinutes}</span>
          <small>min</small>
        </div>
        <button disabled={!focusTask} onClick={() => focusTask && onCompleteTask(focusTask.id)} type="button">
          <CheckCircle2 aria-hidden="true" size={18} />
          标记完成
        </button>
      </section>

      <section className="desktop-panel desktop-focus-queue">
        <div className="desktop-panel-header">
          <div>
            <p>Queue</p>
            <h2>专注队列</h2>
          </div>
          <span className="desktop-count-pill">{activeTasks.length}</span>
        </div>
        <div className="desktop-task-table">
          {activeTasks.map((task) => (
            <button
              className={`desktop-focus-task ${focusTask?.id === task.id ? "is-selected" : ""}`}
              key={task.id}
              onClick={() => onSelectFocusTask(task.id)}
              type="button"
            >
              <span>{task.title}</span>
              <small>{formatTaskTime(task)} · {statusLabels[task.status]}</small>
            </button>
          ))}
          {activeTasks.length === 0 ? (
            <DesktopEmptyState text={searchQuery ? "专注队列没有匹配项。" : "所有任务都完成了，可以复盘收尾。"} />
          ) : null}
        </div>
      </section>
    </div>
  );
}

function filterTasks(tasks: Task[], query: string) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return tasks;

  return tasks.filter((task) =>
    [task.title, task.description, task.startTime, task.endTime, ...task.tags]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(normalizedQuery)),
  );
}

function DesktopStatsView({ reviews, tasks, todayKey }: Pick<DesktopWorkspaceProps, "reviews" | "tasks" | "todayKey">) {
  const todayTasks = useMemo(() => getTasksForDate(tasks, todayKey), [tasks, todayKey]);
  const counts = useMemo(() => getStatusCounts(tasks), [tasks]);
  const statusTotal = counts.todo + counts.doing + counts.done || 1;
  const recentReviews = getRecentReviews(reviews, 7);

  return (
    <div className="desktop-stats-view">
      <div className="desktop-metric-grid">
        <MetricTile icon={Gauge} label="今日完成率" value={`${getCompletionRate(todayTasks)}%`} />
        <MetricTile icon={CheckCircle2} label="今日完成" value={`${todayTasks.filter((task) => task.status === "done").length}`} />
        <MetricTile icon={Flame} label="本周完成" value={`${getWeeklyCompletedCount(tasks, todayKey)}`} />
        <MetricTile icon={ClipboardList} label="任务总数" value={`${tasks.length}`} />
      </div>

      <section className="desktop-panel">
        <div className="desktop-panel-header">
          <div>
            <p>Status</p>
            <h2>状态分布</h2>
          </div>
        </div>
        <div className="desktop-status-bars">
          {(["todo", "doing", "done"] as const).map((status) => (
            <div className="desktop-status-bar" key={status}>
              <span>{statusLabels[status]}</span>
              <div><i className={`is-${status}`} style={{ width: `${(counts[status] / statusTotal) * 100}%` }} /></div>
              <strong>{counts[status]}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="desktop-panel">
        <div className="desktop-panel-header">
          <div>
            <p>Review</p>
            <h2>最近复盘</h2>
          </div>
          <span className="desktop-count-pill">{recentReviews.length}</span>
        </div>
        <div className="desktop-review-list">
          {recentReviews.map((review) => (
            <article key={review.id}>
              <strong>{formatMonthDay(review.date)}</strong>
              <p>{review.summary || review.tomorrowFocus || "这天留下了一条复盘记录。"}</p>
            </article>
          ))}
          {recentReviews.length === 0 ? <DesktopEmptyState text="还没有复盘记录。" /> : null}
        </div>
      </section>
    </div>
  );
}

function DesktopSettingsView({
  aiSettings,
  aiTestMessage,
  aiTesting,
  importMessage,
  onAiSettingsChange,
  onClearData,
  onExportData,
  onImportData,
  onSettingsChange,
  onTestAiConnection,
  settings,
}: Pick<
  DesktopWorkspaceProps,
  | "aiSettings"
  | "aiTestMessage"
  | "aiTesting"
  | "importMessage"
  | "onAiSettingsChange"
  | "onClearData"
  | "onExportData"
  | "onImportData"
  | "onSettingsChange"
  | "onTestAiConnection"
  | "settings"
>) {
  function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onImportData(file);
    event.target.value = "";
  }

  return (
    <div className="desktop-settings-view">
      <section className="desktop-panel">
        <div className="desktop-panel-header">
          <div>
            <p>Appearance</p>
            <h2>显示偏好</h2>
          </div>
        </div>
        <div className="desktop-setting-row">
          <span>主题</span>
          <div className="desktop-theme-switch">
            {(["light", "dark", "system"] as const).map((theme) => (
              <button
                className={settings.theme === theme ? "is-selected" : ""}
                key={theme}
                onClick={() => onSettingsChange({ ...settings, theme })}
                type="button"
              >
                {theme === "light" ? "浅色" : theme === "dark" ? "深色" : "跟随系统"}
              </button>
            ))}
          </div>
        </div>
        <div className="desktop-setting-row">
          <span>专注时长</span>
          <input
            min={1}
            onChange={(event) =>
              onSettingsChange({ ...settings, focusMinutes: Math.max(1, Number(event.target.value) || 1) })
            }
            type="number"
            value={settings.focusMinutes}
          />
        </div>
      </section>

      <section className="desktop-panel">
        <div className="desktop-panel-header">
          <div>
            <p>AI</p>
            <h2>智能规划</h2>
          </div>
          <button onClick={() => onAiSettingsChange({ ...aiSettings, enabled: !aiSettings.enabled })} type="button">
            <Bot aria-hidden="true" size={18} />
            {aiSettings.enabled ? "已开启" : "未开启"}
          </button>
        </div>
        <div className="desktop-setting-row">
          <span>API 地址</span>
          <input
            onChange={(event) => onAiSettingsChange({ ...aiSettings, baseUrl: event.target.value })}
            type="text"
            value={aiSettings.baseUrl}
          />
        </div>
        <div className="desktop-setting-row">
          <span>模型</span>
          <input
            onChange={(event) => onAiSettingsChange({ ...aiSettings, model: event.target.value })}
            type="text"
            value={aiSettings.model}
          />
        </div>
        <div className="desktop-setting-row">
          <span>API Key</span>
          <input
            onChange={(event) => onAiSettingsChange({ ...aiSettings, apiKey: event.target.value })}
            type="password"
            value={aiSettings.apiKey}
          />
        </div>
        <div className="desktop-data-actions">
          <button disabled={aiTesting} onClick={onTestAiConnection} type="button">
            <Sparkles aria-hidden="true" size={18} />
            {aiTesting ? "测试中" : "测试连接"}
          </button>
          <button type="button">
            <KeyRound aria-hidden="true" size={18} />
            本地保存
          </button>
        </div>
        {aiTestMessage ? <p className="desktop-import-message">{aiTestMessage}</p> : null}
      </section>

      <section className="desktop-panel">
        <div className="desktop-panel-header">
          <div>
            <p>Data</p>
            <h2>数据管理</h2>
          </div>
        </div>
        <div className="desktop-data-actions">
          <button onClick={onExportData} type="button">
            <Download aria-hidden="true" size={18} />
            导出 JSON
          </button>
          <label>
            <FileUp aria-hidden="true" size={18} />
            导入 JSON
            <input accept="application/json" onChange={handleImport} type="file" />
          </label>
          <button className="is-danger" onClick={onClearData} type="button">
            清空数据
          </button>
        </div>
        {importMessage ? <p className="desktop-import-message">{importMessage}</p> : null}
      </section>
    </div>
  );
}

function DesktopTaskLine({
  onCompleteTask,
  onOpenTask,
  task,
}: {
  onCompleteTask: (taskId: string) => void;
  onOpenTask: (taskId: string) => void;
  task: Task;
}) {
  const progress = getSubtaskProgress(task);

  return (
    <article className={`desktop-task-line is-${task.status}`}>
      <button
        aria-label={`完成 ${task.title}`}
        className="desktop-task-check"
        onClick={() => onCompleteTask(task.id)}
        type="button"
      >
        {task.status === "done" ? <CheckCircle2 aria-hidden="true" size={15} /> : null}
      </button>
      <time>{task.startTime || "待排"}</time>
      <button className="desktop-task-title-button" onClick={() => onOpenTask(task.id)} type="button">
        <span>{task.title}</span>
        <small>{task.description || formatTaskTime(task)}</small>
      </button>
      <span className={`desktop-status-chip is-${task.status}`}>{statusLabels[task.status]}</span>
      <span className={`desktop-priority-chip is-${task.priority}`}>{priorityLabels[task.priority]}</span>
      <span className="desktop-subtask-chip">{progress.completed}/{progress.total || 0}</span>
    </article>
  );
}

function MetricTile({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <article className="desktop-metric-tile">
      <Icon aria-hidden="true" size={18} />
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function DesktopEmptyState({
  action,
  onAction,
  text,
}: {
  action?: string;
  onAction?: () => void;
  text: string;
}) {
  return (
    <div className="desktop-empty-state">
      <p>{text}</p>
      {action && onAction ? (
        <button onClick={onAction} type="button">
          {action}
        </button>
      ) : null}
    </div>
  );
}
