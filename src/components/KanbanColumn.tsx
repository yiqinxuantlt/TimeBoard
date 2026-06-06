import type { BoardTaskStatus, Task } from "../types/task";
import { statusLabels } from "../utils/taskStats";
import { KanbanCard } from "./KanbanCard";

interface KanbanColumnProps {
  onOpenTask: (taskId: string) => void;
  status: BoardTaskStatus;
  tasks: Task[];
}

export function KanbanColumn({ onOpenTask, status, tasks }: KanbanColumnProps) {
  return (
    <section className="w-[256px] min-w-[256px] max-w-[256px] shrink-0 rounded-[var(--radius-xl)] bg-white/94 p-2.5 shadow-[0_1px_3px_var(--tb-card-shadow)]">
      <div className="mb-2.5 flex items-center justify-between px-1">
        <h2 className="text-lg font-bold text-[#111827]">{statusLabels[status]}</h2>
        <span className="rounded-full bg-[#EAF0FF] px-2.5 py-1 text-xs font-semibold text-[var(--tb-primary)]">
          {tasks.length}
        </span>
      </div>

      <div className="space-y-2.5">
        {tasks.length > 0 ? (
          tasks.map((task) => <KanbanCard key={task.id} onOpenTask={onOpenTask} task={task} />)
        ) : (
          <div className="rounded-[var(--radius-md)] border border-dashed border-[#D7E0EC] bg-[#F8FAFD] p-4 text-center text-sm font-bold leading-6 text-[#8A96AA]">
            这里暂时没有任务
          </div>
        )}
      </div>
    </section>
  );
}
