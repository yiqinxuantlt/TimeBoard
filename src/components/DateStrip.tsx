import { getWeekDays } from "../utils/date";

interface DateStripProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  taskDates?: string[];
}

export function DateStrip({ onSelectDate, selectedDate }: DateStripProps) {
  const weekDays = getWeekDays(selectedDate);

  return (
    <div className="grid min-w-0 grid-cols-7 gap-1">
      {weekDays.map((day) => {
        const selected = selectedDate === day.key;

        return (
          <button
            aria-label={`${day.key}${day.isToday ? " 今天" : ""}`}
            className="flex min-h-[40px] min-w-0 flex-col items-center justify-center gap-0.5 bg-transparent transition active:scale-[0.98]"
            key={day.key}
            onClick={() => onSelectDate(day.key)}
            type="button"
          >
            <span className="text-xs text-[var(--tb-muted)]">{day.weekday}</span>
            {selected ? (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--tb-primary)] text-sm font-medium text-white">
                {day.day}
              </span>
            ) : (
              <span className="text-sm font-medium text-[var(--tb-muted)]">{day.day}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
