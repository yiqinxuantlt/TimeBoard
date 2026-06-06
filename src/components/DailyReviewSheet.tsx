import { Save, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { DailyReview, DailyReviewDraft } from "../types/task";

interface DailyReviewSheetProps {
  completed: number;
  completionRate: number;
  date: string;
  isOpen: boolean;
  onClose: () => void;
  onSave: (review: DailyReviewDraft) => void;
  review: DailyReview | null;
  unfinished: number;
}

export function DailyReviewSheet({
  completed,
  completionRate,
  date,
  isOpen,
  onClose,
  onSave,
  review,
  unfinished,
}: DailyReviewSheetProps) {
  const [summary, setSummary] = useState("");
  const [blockers, setBlockers] = useState("");
  const [tomorrowFocus, setTomorrowFocus] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setSummary(review?.summary || "");
    setBlockers(review?.blockers || "");
    setTomorrowFocus(review?.tomorrowFocus || "");
  }, [isOpen, review]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-[var(--tb-sheet-scrim)] px-3 backdrop-blur-sm sheet-scrim-enter">
      <button aria-label="关闭每日复盘" className="absolute inset-0 cursor-default" onClick={onClose} type="button" />
      <section className="relative max-h-[92vh] w-full max-w-[430px] overflow-y-auto rounded-t-[var(--radius-3xl)] bg-[var(--tb-elevated)] p-6 pb-8 shadow-[0_1px_3px_var(--tb-card-shadow)] sheet-panel-enter">
        <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-[var(--tb-handle)]" />
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-[var(--tb-muted)]">{date}</p>
            <h2 className="mt-1 text-2xl font-bold text-[var(--tb-text)]">每日复盘</h2>
          </div>
          <button aria-label="关闭" className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-xl)] bg-[var(--tb-card-soft)] text-[var(--tb-muted)]" onClick={onClose} type="button">
            <X aria-hidden="true" size={20} />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <ReviewMetric label="完成" value={`${completed}`} />
          <ReviewMetric label="未完成" value={`${unfinished}`} />
          <ReviewMetric label="完成率" value={`${completionRate}%`} />
        </div>

        <div className="mt-5 space-y-4">
          <ReviewField label="今日总结" onChange={setSummary} placeholder="今天推进了什么？" value={summary} />
          <ReviewField label="卡住的问题" onChange={setBlockers} placeholder="哪里卡住了，下一步要怎么拆？" value={blockers} />
          <ReviewField label="明日重点" onChange={setTomorrowFocus} placeholder="明天最重要的一到三件事。" value={tomorrowFocus} />
        </div>

        <button
          className="mt-6 flex min-h-14 w-full items-center justify-center gap-2 rounded-[var(--radius-lg)] bg-[var(--tb-primary)] text-base font-bold text-white shadow-[0_1px_3px_var(--tb-card-shadow)]"
          onClick={() => onSave({ blockers, date, summary, tomorrowFocus })}
          type="button"
        >
          <Save aria-hidden="true" size={18} />
          保存复盘
        </button>
      </section>
    </div>
  );
}

function ReviewMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[var(--radius-md)] bg-[var(--tb-field)] p-3 text-center">
      <p className="text-xs font-semibold text-[var(--tb-muted)]">{label}</p>
      <p className="mt-1 text-2xl font-bold text-[var(--tb-text)]">{value}</p>
    </div>
  );
}

function ReviewField({
  label,
  onChange,
  placeholder,
  value,
}: {
  label: string;
  onChange: (value: string) => void;
  placeholder: string;
  value: string;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[var(--tb-muted)]">{label}</span>
      <textarea
        className="min-h-24 w-full resize-none rounded-[var(--radius-md)] border border-[var(--tb-border)] bg-[var(--tb-field)] px-4 py-3 text-base font-semibold leading-6 text-[var(--tb-text)]"
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        value={value}
      />
    </label>
  );
}
