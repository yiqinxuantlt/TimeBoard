import type { Task, TaskStatus } from "../types/task";
import { statusLabels } from "../utils/taskStats";
import { KanbanCard } from "./KanbanCard";

interface KanbanColumnProps {
  onOpenTask: (taskId: string) => void;
  status: TaskStatus;
  tasks: Task[];
}

export function KanbanColumn({ onOpenTask, status, tasks }: KanbanColumnProps) {
  return (
    <section className="min-w-[292px] rounded-[30px] bg-white/94 p-4 shadow-[0_24px_50px_rgba(0,0,0,0.18)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-black text-[#111827]">{statusLabels[status]}</h2>
        <span className="rounded-full bg-[#EAF0FF] px-3 py-1 text-sm font-black text-[#4F7CFF]">
          {tasks.length}
        </span>
      </div>

      <div className="space-y-4">
        {tasks.length > 0 ? (
          tasks.map((task) => <KanbanCard key={task.id} onOpenTask={onOpenTask} task={task} />)
        ) : (
          <div className="rounded-[22px] border border-dashed border-[#D7E0EC] bg-[#F8FAFD] p-6 text-center text-sm font-bold leading-6 text-[#8A96AA]">
            这里暂时没有任务
          </div>
        )}
      </div>
    </section>
  );
}
