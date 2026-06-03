import { Download, Info, Palette, Trash2, Upload } from "lucide-react";
import { Header } from "../components/Header";
import type { ThemeSetting, TimeBoardSettings } from "../types/task";

interface SettingsPageProps {
  importMessage: string;
  onClearData: () => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  onSettingsChange: (settings: TimeBoardSettings) => void;
  settings: TimeBoardSettings;
}

export function SettingsPage({
  importMessage,
  onClearData,
  onExportData,
  onImportData,
  onSettingsChange,
  settings,
}: SettingsPageProps) {
  return (
    <div className="page-content bg-[var(--tb-page-bg)]">
      <Header eyebrow="本地设置 · TimeBoard" title="我的" />

      <section className="mt-5 min-w-0 rounded-[28px] border border-[var(--tb-border)] bg-[var(--tb-card)] p-5 shadow-[0_18px_40px_var(--tb-card-shadow)]">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-black text-[var(--tb-text)]">
          <Palette aria-hidden="true" size={21} />
          主题设置
        </h2>
        <label className="block">
          <span className="mb-2 block text-sm font-black text-[var(--tb-muted)]">显示主题</span>
          <select
            className="min-h-14 w-full rounded-[20px] border border-[var(--tb-border)] bg-[var(--tb-field)] px-4 text-base font-black text-[var(--tb-text)]"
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

      <section className="mt-5 min-w-0 rounded-[28px] border border-[var(--tb-border)] bg-[var(--tb-card)] p-5 shadow-[0_18px_40px_var(--tb-card-shadow)]">
        <h2 className="mb-4 text-xl font-black text-[var(--tb-text)]">本地数据</h2>
        <div className="space-y-3">
          <button
            className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-[#EEF4FF] px-4 text-left text-base font-black text-[#4F7CFF]"
            onClick={onExportData}
            type="button"
          >
            数据导出
            <Download aria-hidden="true" size={20} />
          </button>

          <label className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-[var(--tb-card-soft)] px-4 text-left text-base font-black text-[var(--tb-text)]">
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
            className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-[#FFF0F2] px-4 text-left text-base font-black text-[#FF6B7A]"
            onClick={onClearData}
            type="button"
          >
            清空全部数据
            <Trash2 aria-hidden="true" size={20} />
          </button>
        </div>
      </section>

      <section className="mt-5 min-w-0 rounded-[28px] border border-[var(--tb-border)] bg-[var(--tb-card)] p-5 shadow-[0_18px_40px_var(--tb-card-shadow)]">
        <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-[var(--tb-text)]">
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
