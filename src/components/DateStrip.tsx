import { getWeekDays } from "../utils/date";

interface DateStripProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  taskDates?: string[];
}

export function DateStrip({ onSelectDate, selectedDate, taskDates = [] }: DateStripProps) {
  const weekDays = getWeekDays(selectedDate);
  const datesWithTasks = new Set(taskDates);

  return (
    <div className="grid min-w-0 grid-cols-7 gap-1.5 max-[380px]:gap-1">
      {weekDays.map((day) => {
        const selected = selectedDate === day.key;
        const hasTasks = datesWithTasks.has(day.key);

        return (
          <button
            aria-label={`${day.key}${day.isToday ? " 今天" : ""}`}
            className={`min-h-[52px] min-w-0 rounded-[18px] border text-center shadow-sm transition active:scale-[0.98] max-[380px]:min-h-12 ${
              selected
                ? "border-[#4F7CFF] bg-[#4F7CFF] text-white shadow-[0_14px_26px_rgba(79,124,255,0.32)]"
                : "border-[var(--tb-border)] bg-[var(--tb-card)] text-[var(--tb-muted)]"
            }`}
            key={day.key}
            onClick={() => onSelectDate(day.key)}
            type="button"
          >
            <span className="block truncate text-[11px] font-black">{day.weekday}</span>
            <span className="font-metric-serif mt-0.5 block text-lg font-black">{day.day}</span>
            <span
              className={`mx-auto mt-1 block h-1.5 w-1.5 rounded-full ${
                hasTasks ? (selected ? "bg-white" : "bg-[#4F7CFF]") : "bg-transparent"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
