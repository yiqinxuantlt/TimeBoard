import { Target } from "lucide-react";
import { FocusTimer } from "../components/FocusTimer";
import { Header } from "../components/Header";
import type { Task } from "../types/task";

interface FocusPageProps {
  focusMinutes: number;
  focusTaskId: string | null;
  onCompleteTask: (taskId: string) => void;
  onSelectFocusTask: (taskId: string) => void;
  tasks: Task[];
}

export function FocusPage({
  focusMinutes,
  focusTaskId,
  onCompleteTask,
  onSelectFocusTask,
  tasks,
}: FocusPageProps) {
  const activeTasks = tasks.filter((task) => task.status !== "done");
  const focusTask = tasks.find((task) => task.id === focusTaskId) || activeTasks[0] || null;

  return (
    <div className="min-h-[100dvh] bg-[radial-gradient(circle_at_top,#E7EDFF_0,#EEF4FB_45%,#F8FAFD_100%)] px-5 pb-[calc(104px+env(safe-area-inset-bottom))] pt-7">
      <Header eyebrow="番茄钟 · 深度推进" title="专注时间" />

      <div className="mt-7">
        <FocusTimer
          disabled={!focusTask}
          minutes={focusMinutes}
          onCompleteTask={() => {
            if (focusTask) onCompleteTask(focusTask.id);
          }}
          taskTitle={focusTask?.title || ""}
        />
      </div>

      <section className="mt-6">
        <h2 className="mb-3 flex items-center gap-2 text-xl font-black text-[#111827]">
          <Target aria-hidden="true" size={21} />
          选择任务
        </h2>
        <div className="space-y-3">
          {activeTasks.length > 0 ? (
            activeTasks.map((task) => (
              <button
                className={`min-h-16 w-full rounded-[22px] border p-4 text-left shadow-sm transition ${
                  focusTask?.id === task.id
                    ? "border-[#4F7CFF] bg-[#EAF0FF]"
                    : "border-white bg-white/88"
                }`}
                key={task.id}
                onClick={() => onSelectFocusTask(task.id)}
                type="button"
              >
                <p className="text-base font-black text-[#111827]">{task.title}</p>
                <p className="mt-1 text-sm font-semibold text-[#7B879C]">
                  {task.startTime || "未安排"} · {task.status === "doing" ? "进行中" : "待处理"}
                </p>
              </button>
            ))
          ) : (
            <div className="rounded-[24px] border border-dashed border-[#CFD9E8] bg-white/70 p-6 text-center text-sm font-bold leading-6 text-[#7B879C]">
              所有任务都完成了，今天可以收工复盘。
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
