import { Pause, Play, RotateCcw, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface FocusTimerProps {
  disabled: boolean;
  minutes: number;
  onCompleteTask: () => void;
  taskTitle: string;
}

export function FocusTimer({ disabled, minutes, onCompleteTask, taskTitle }: FocusTimerProps) {
  const totalSeconds = minutes * 60;
  const [remaining, setRemaining] = useState(totalSeconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    setRemaining(totalSeconds);
    setRunning(false);
  }, [totalSeconds, taskTitle]);

  useEffect(() => {
    if (!running || disabled) return undefined;

    const timer = window.setInterval(() => {
      setRemaining((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          setRunning(false);
          return 0;
        }

        return current - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [disabled, running]);

  const display = useMemo(() => {
    const displayMinutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    return `${String(displayMinutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, [remaining]);

  const percent = totalSeconds === 0 ? 0 : Math.round((1 - remaining / totalSeconds) * 100);

  return (
    <section className="rounded-[32px] border border-white bg-white/88 p-6 text-center shadow-[0_22px_46px_rgba(112,128,158,0.18)]">
      <p className="text-sm font-extrabold text-[#7B879C]">当前专注任务</p>
      <h2 className="mt-2 text-2xl font-black leading-8 text-[#111827]">
        {taskTitle || "选择一个任务开始"}
      </h2>

      <div className="relative mx-auto mt-7 h-56 w-56">
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(#4F7CFF_var(--progress),#E7ECF4_0)] p-3" style={{ "--progress": `${percent}%` } as React.CSSProperties}>
          <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white shadow-inner">
            <span className="font-metric-serif text-[46px] font-black leading-none text-[#111827]">{display}</span>
            <span className="mt-2 text-sm font-extrabold text-[#7B879C]">番茄钟</span>
          </div>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-3">
        <button
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#4F7CFF] text-sm font-black text-white shadow-[0_12px_24px_rgba(79,124,255,0.3)] disabled:cursor-not-allowed disabled:opacity-45"
          disabled={disabled}
          onClick={() => setRunning((current) => !current)}
          type="button"
        >
          {running ? <Pause aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}
          {running ? "暂停" : "开始"}
        </button>
        <button
          className="flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[#EEF4FB] text-sm font-black text-[#4F7CFF] disabled:cursor-not-allowed disabled:opacity-45"
          disabled={disabled}
          onClick={() => {
            setRemaining(totalSeconds);
            setRunning(false);
          }}
          type="button"
        >
          <RotateCcw aria-hidden="true" size={18} />
          重置
        </button>
      </div>

      <button
        className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#26C485,#4F7CFF)] text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-45"
        disabled={disabled}
        onClick={onCompleteTask}
        type="button"
      >
        <Trophy aria-hidden="true" size={18} />
        完成任务
      </button>
    </section>
  );
}
