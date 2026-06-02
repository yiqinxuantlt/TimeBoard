import { getWeekDays } from "../utils/date";

interface DateStripProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export function DateStrip({ onSelectDate, selectedDate }: DateStripProps) {
  const weekDays = getWeekDays(selectedDate);

  return (
    <div className="grid grid-cols-7 gap-2">
      {weekDays.map((day) => {
        const selected = selectedDate === day.key;

        return (
          <button
            aria-label={`${day.key}${day.isToday ? " 今天" : ""}`}
            className={`min-h-[62px] rounded-[20px] border text-center shadow-sm transition ${
              selected
                ? "border-[#4F7CFF] bg-[#4F7CFF] text-white shadow-[0_14px_26px_rgba(79,124,255,0.32)]"
                : "border-[#E7ECF4] bg-white/82 text-[#7B879C]"
            }`}
            key={day.key}
            onClick={() => onSelectDate(day.key)}
            type="button"
          >
            <span className="block text-xs font-black">{day.weekday}</span>
            <span className="font-metric-serif mt-1 block text-xl font-black">{day.day}</span>
          </button>
        );
      })}
    </div>
  );
}
