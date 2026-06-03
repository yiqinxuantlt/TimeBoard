import { Archive, CalendarPlus, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import type { Task, TaskPriority } from "../types/task";
import { getAvailableTags } from "../utils/reschedule";

interface InboxSectionProps {
  dark?: boolean;
  onOpenTask: (taskId: string) => void;
  onScheduleTask: (taskId: string, date: string) => void;
  tasks: Task[];
  todayKey: string;
  tomorrowKey: string;
}

const priorityOptions: Array<{ label: string; value: TaskPriority | "all" }> = [
  { label: "全部", value: "all" },
  { label: "高", value: "high" },
  { label: "中", value: "medium" },
  { label: "低", value: "low" },
];

const priorityLabels = {
  high: "高优先级",
  low: "低优先级",
  medium: "中优先级",
};

export function InboxSection({
  dark = false,
  onOpenTask,
  onScheduleTask,
  tasks,
  todayKey,
  tomorrowKey,
}: InboxSectionProps) {
  const [priority, setPriority] = useState<TaskPriority | "all">("all");
  const [tag, setTag] = useState("all");
  const tags = useMemo(() => getAvailableTags(tasks), [tasks]);
  const filteredTasks = tasks.filter((task) => {
    const priorityMatch = priority === "all" || task.priority === priority;
    const tagMatch = tag === "all" || task.tags.includes(tag);
    return priorityMatch && tagMatch;
  });

  if (tasks.length === 0) return null;

  return (
    <section
      className={`rounded-[24px] p-3 ${
        dark
          ? "border border-white/10 bg-white/10 text-white"
          : "border border-white bg-white/76 text-[#111827] shadow-[0_16px_34px_rgba(112,128,158,0.12)]"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[16px] ${
              dark ? "bg-white/12 text-white" : "bg-[#EEF4FF] text-[#4F7CFF]"
            }`}
          >
            <Archive aria-hidden="true" size={20} />
          </div>
          <div>
            <h2 className="text-base font-black">任务池 Inbox</h2>
            <p className={`mt-0.5 line-clamp-1 text-xs font-semibold ${dark ? "text-white/55" : "text-[#7B879C]"}`}>
              没有排进时间轴的任务先收在这里。
            </p>
          </div>
        </div>
        <SlidersHorizontal aria-hidden="true" className={dark ? "text-white/45" : "text-[#9AA5B7]"} size={20} />
      </div>

      <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {priorityOptions.map((option) => (
          <button
            className={`min-h-8 shrink-0 rounded-[14px] px-2.5 text-[11px] font-black ${
              priority === option.value
                ? "bg-[#4F7CFF] text-white"
                : dark
                  ? "bg-white/10 text-white/62"
                  : "bg-[#F2F5F9] text-[#7B879C]"
            }`}
            key={option.value}
            onClick={() => setPriority(option.value)}
            type="button"
          >
            {option.label}
          </button>
        ))}
        <select
          className={`min-h-8 shrink-0 rounded-[14px] border-0 px-2.5 text-[11px] font-black ${
            dark ? "bg-white/10 text-white" : "bg-[#F2F5F9] text-[#7B879C]"
          }`}
          onChange={(event) => setTag(event.target.value)}
          value={tag}
        >
          <option value="all">全部标签</option>
          {tags.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 space-y-2">
        {filteredTasks.length > 0 ? (
          filteredTasks.slice(0, 6).map((task) => (
            <article
              className={`rounded-[18px] p-2.5 ${
                dark ? "bg-white text-[#111827]" : "bg-white/94"
              }`}
              key={task.id}
            >
              <button className="w-full text-left" onClick={() => onOpenTask(task.id)} type="button">
                <p className="line-clamp-1 text-sm font-black">{task.title}</p>
                <p className="mt-1 line-clamp-1 text-xs font-bold text-[#7B879C]">
                  {priorityLabels[task.priority]} · {task.tags.join(" / ") || "无标签"}
                </p>
              </button>
              <div className="mt-2 grid grid-cols-3 gap-1.5">
                <button
                  className="min-h-8 rounded-[14px] bg-[#EAF0FF] text-[11px] font-black text-[#4F7CFF]"
                  onClick={() => onScheduleTask(task.id, todayKey)}
                  type="button"
                >
                  今天
                </button>
                <button
                  className="min-h-8 rounded-[14px] bg-[#F3EEFF] text-[11px] font-black text-[#8B5CF6]"
                  onClick={() => onScheduleTask(task.id, tomorrowKey)}
                  type="button"
                >
                  明天
                </button>
                <label className="flex min-h-8 items-center justify-center rounded-[14px] bg-[#F4F7FB] text-[11px] font-black text-[#7B879C]">
                  <CalendarPlus aria-hidden="true" className="mr-1" size={14} />
                  日期
                  <input
                    className="sr-only"
                    onChange={(event) => {
                      if (event.target.value) onScheduleTask(task.id, event.target.value);
                      event.target.value = "";
                    }}
                    type="date"
                  />
                </label>
              </div>
            </article>
          ))
        ) : (
          <div className={`rounded-[20px] p-4 text-center text-sm font-bold ${dark ? "bg-white/8 text-white/55" : "bg-[#F8FAFD] text-[#7B879C]"}`}>
            当前筛选下没有任务。
          </div>
        )}
      </div>
    </section>
  );
}
