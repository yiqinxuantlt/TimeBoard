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
    <div className="min-h-[100dvh] bg-[radial-gradient(circle_at_top,#E4ECFF_0,#EEF4FB_44%,#F8FAFD_100%)] px-5 pb-[calc(104px+env(safe-area-inset-bottom))] pt-7">
      <Header eyebrow="本地设置 · TimeBoard" title="我的" />

      <section className="mt-7 rounded-[28px] border border-white bg-white/88 p-5 shadow-[0_18px_40px_rgba(112,128,158,0.14)]">
        <h2 className="mb-4 flex items-center gap-2 text-xl font-black text-[#111827]">
          <Palette aria-hidden="true" size={21} />
          主题设置
        </h2>
        <label className="block">
          <span className="mb-2 block text-sm font-black text-[#7B879C]">显示主题</span>
          <select
            className="min-h-14 w-full rounded-[20px] border border-[#E7ECF4] bg-[#F8FAFD] px-4 text-base font-black text-[#111827]"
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

      <section className="mt-5 rounded-[28px] border border-white bg-white/88 p-5 shadow-[0_18px_40px_rgba(112,128,158,0.14)]">
        <h2 className="mb-4 text-xl font-black text-[#111827]">本地数据</h2>
        <div className="space-y-3">
          <button
            className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-[#EEF4FF] px-4 text-left text-base font-black text-[#4F7CFF]"
            onClick={onExportData}
            type="button"
          >
            数据导出
            <Download aria-hidden="true" size={20} />
          </button>

          <label className="flex min-h-14 w-full items-center justify-between rounded-[20px] bg-[#F4F7FB] px-4 text-left text-base font-black text-[#111827]">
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
            <p className="rounded-2xl bg-[#F8FAFD] px-4 py-3 text-sm font-bold text-[#7B879C]">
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

      <section className="mt-5 rounded-[28px] border border-white bg-white/88 p-5 shadow-[0_18px_40px_rgba(112,128,158,0.14)]">
        <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-[#111827]">
          <Info aria-hidden="true" size={21} />
          关于应用
        </h2>
        <p className="text-sm font-semibold leading-6 text-[#7B879C]">
          TimeBoard 是一个个人本地任务规划工具。任务、设置和导入导出数据都保存在当前浏览器中。
        </p>
      </section>
    </div>
  );
}
