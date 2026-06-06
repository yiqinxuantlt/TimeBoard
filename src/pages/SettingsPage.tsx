import { Bot, Download, Info, KeyRound, Link, Palette, Power, Sparkles, Trash2, Upload } from "lucide-react";
import type { ReactNode } from "react";
import { Header } from "../components/Header";
import type { AiSettings, ThemeSetting, TimeBoardSettings } from "../types/task";

interface SettingsPageProps {
  aiSettings: AiSettings;
  aiTestMessage: string;
  aiTesting: boolean;
  importMessage: string;
  onAiSettingsChange: (settings: AiSettings) => void;
  onClearData: () => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  onSettingsChange: (settings: TimeBoardSettings) => void;
  onTestAiConnection: () => void;
  settings: TimeBoardSettings;
}

export function SettingsPage({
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
}: SettingsPageProps) {
  return (
    <div className="page-content page-fade-enter bg-[var(--tb-page-bg)]">
      <Header eyebrow="本地设置 · TimeBoard" title="我的" />

      <section className="mt-5 min-w-0 rounded-[var(--radius-2xl)] border border-[var(--tb-border)] bg-[var(--tb-card)] p-5 shadow-[0_1px_3px_var(--tb-card-shadow)]">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-[var(--tb-text)]">
          <Palette aria-hidden="true" size={21} />
          主题设置
        </h2>
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-[var(--tb-muted)]">显示主题</span>
          <select
            className="min-h-14 w-full rounded-[20px] border border-[var(--tb-border)] bg-[var(--tb-field)] px-4 text-base font-semibold text-[var(--tb-text)]"
            onChange={(event) =>
              onSettingsChange({ ...settings, theme: event.target.value as ThemeSetting })
            }
            value={settings.theme}
          >
            <option value="light">浅色</option>
            <option value="dark">深色</option>
            <option value="system">跟随系统</option>
          </select>
        </label>
      </section>

      <section className="mt-5 min-w-0 rounded-[var(--radius-2xl)] border border-[var(--tb-border)] bg-[var(--tb-card)] p-5 shadow-[0_1px_3px_var(--tb-card-shadow)]">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="flex items-center gap-2 text-xl font-semibold text-[var(--tb-text)]">
              <Bot aria-hidden="true" size={21} />
              AI 智能规划
            </h2>
            <p className="mt-1 text-xs font-bold leading-5 text-[var(--tb-muted)]">
              浏览器直连 OpenAI-compatible API，建议预览后再应用。
            </p>
          </div>
          <button
            aria-pressed={aiSettings.enabled}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[18px] transition ${
              aiSettings.enabled ? "bg-[var(--tb-primary-soft)] text-[var(--tb-primary)]" : "bg-[var(--tb-card-soft)] text-[var(--tb-muted)]"
            }`}
            onClick={() => onAiSettingsChange({ ...aiSettings, enabled: !aiSettings.enabled })}
            type="button"
          >
            <Power aria-hidden="true" size={19} />
          </button>
        </div>

        <div className="space-y-3">
          <AiField icon={<Link aria-hidden="true" size={17} />} label="API 地址">
            <input
              className="min-h-12 w-full rounded-[18px] border border-[var(--tb-border)] bg-[var(--tb-field)] px-3 text-sm font-bold text-[var(--tb-text)]"
              onChange={(event) => onAiSettingsChange({ ...aiSettings, baseUrl: event.target.value })}
              placeholder="https://api.openai.com/v1"
              value={aiSettings.baseUrl}
            />
          </AiField>

          <AiField icon={<Sparkles aria-hidden="true" size={17} />} label="模型名">
            <input
              className="min-h-12 w-full rounded-[18px] border border-[var(--tb-border)] bg-[var(--tb-field)] px-3 text-sm font-bold text-[var(--tb-text)]"
              onChange={(event) => onAiSettingsChange({ ...aiSettings, model: event.target.value })}
              placeholder="gpt-4.1-mini"
              value={aiSettings.model}
            />
          </AiField>

          <AiField icon={<KeyRound aria-hidden="true" size={17} />} label="API Key">
            <input
              className="min-h-12 w-full rounded-[18px] border border-[var(--tb-border)] bg-[var(--tb-field)] px-3 text-sm font-bold text-[var(--tb-text)]"
              onChange={(event) => onAiSettingsChange({ ...aiSettings, apiKey: event.target.value })}
              placeholder="只保存在本地浏览器"
              type="password"
              value={aiSettings.apiKey}
            />
          </AiField>

          <button
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-[var(--tb-primary)] text-sm font-semibold text-white shadow-[0_1px_3px_var(--tb-card-shadow)] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={aiTesting}
            onClick={onTestAiConnection}
            type="button"
          >
            <Sparkles aria-hidden="true" size={17} />
            {aiTesting ? "正在测试连接" : "测试 AI 连接"}
          </button>

          {aiTestMessage ? (
            <p className="rounded-2xl bg-[var(--tb-card-soft)] px-4 py-3 text-sm font-bold leading-6 text-[var(--tb-muted)]">
              {aiTestMessage}
            </p>
          ) : null}
        </div>
      </section>

      <section className="mt-5 min-w-0 rounded-[var(--radius-2xl)] border border-[var(--tb-border)] bg-[var(--tb-card)] p-5 shadow-[0_1px_3px_var(--tb-card-shadow)]">
        <h2 className="mb-4 text-xl font-semibold text-[var(--tb-text)]">本地数据</h2>
        <div className="space-y-3">
          <button
            className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-[var(--tb-primary-soft)] px-4 text-left text-base font-semibold text-[var(--tb-primary)]"
            onClick={onExportData}
            type="button"
          >
            数据导出
            <Download aria-hidden="true" size={20} />
          </button>

          <label className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-[var(--tb-card-soft)] px-4 text-left text-base font-semibold text-[var(--tb-text)]">
            数据导入
            <Upload aria-hidden="true" size={20} />
            <input
              accept="application/json"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onImportData(file);
                event.target.value = "";
              }}
              type="file"
            />
          </label>

          {importMessage ? (
            <p className="rounded-2xl bg-[var(--tb-card-soft)] px-4 py-3 text-sm font-bold text-[var(--tb-muted)]">
              {importMessage}
            </p>
          ) : null}

          <button
            className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-[#FFF0F2] px-4 text-left text-base font-semibold text-[#FF6B7A]"
            onClick={onClearData}
            type="button"
          >
            清空全部数据
            <Trash2 aria-hidden="true" size={20} />
          </button>
        </div>
      </section>

      <section className="mt-5 min-w-0 rounded-[var(--radius-2xl)] border border-[var(--tb-border)] bg-[var(--tb-card)] p-5 shadow-[0_1px_3px_var(--tb-card-shadow)]">
        <h2 className="mb-3 flex items-center gap-2 text-xl font-semibold text-[var(--tb-text)]">
          <Info aria-hidden="true" size={21} />
          关于应用
        </h2>
        <p className="text-sm font-semibold leading-6 text-[var(--tb-muted)]">
          TimeBoard 是一个个人本地任务规划工具。任务、项目、模板、复盘和设置都保存在当前浏览器中。
        </p>
      </section>
    </div>
  );
}

function AiField({
  children,
  icon,
  label,
}: {
  children: ReactNode;
  icon: ReactNode;
  label: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-[var(--tb-muted)]">
        {icon}
        {label}
      </span>
      {children}
    </label>
  );
}
