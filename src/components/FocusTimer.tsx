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
    <section className="rounded-[var(--radius-3xl)] border border-[var(--tb-border)] bg-[var(--tb-card)] p-5 text-center shadow-[0_1px_3px_var(--tb-card-shadow)] max-[380px]:p-4">
      <p className="text-sm font-semibold text-[var(--tb-muted)]">当前专注任务</p>
      <h2 className="mt-2 line-clamp-2 text-[clamp(18px,5vw,24px)] font-bold leading-7 text-[var(--tb-text)]">
        {taskTitle || "选择一个任务开始"}
      </h2>

      <div className="timer-ring relative mx-auto mt-5 max-[380px]:mt-4">
        <div
          className="absolute inset-0 rounded-full p-3"
          style={{
            background: `conic-gradient(var(--tb-primary) ${percent}%, var(--tb-line) 0)`,
            transition: 'background 950ms linear',
          } as React.CSSProperties}
        >
          <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[var(--tb-card-solid)] shadow-inner">
            <span className="timer-time font-bold leading-none text-[var(--tb-text)]">{display}</span>
            <span className="mt-2 text-sm font-medium text-[var(--tb-muted)]">番茄钟</span>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          className="flex min-h-14 min-w-0 items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-[var(--tb-primary)] text-sm font-bold text-white shadow-[0_1px_3px_var(--tb-card-shadow)] disabled:cursor-not-allowed disabled:opacity-45"
          disabled={disabled}
          onClick={() => setRunning((current) => !current)}
          type="button"
        >
          {running ? <Pause aria-hidden="true" size={18} /> : <Play aria-hidden="true" size={18} />}
          {running ? "暂停" : "开始"}
        </button>
        <button
          className="flex min-h-14 min-w-0 items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-[var(--tb-primary-softer)] text-sm font-bold text-[var(--tb-primary)] disabled:cursor-not-allowed disabled:opacity-45"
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
        className="mt-3 flex min-h-14 w-full min-w-0 items-center justify-center gap-2 rounded-[var(--radius-xl)] bg-[var(--tb-primary)] text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-45"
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
