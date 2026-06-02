import type { Task } from "../types/task";
import { groupTasksByStatus } from "../utils/taskStats";
import { KanbanColumn } from "./KanbanColumn";

interface KanbanBoardProps {
  onOpenTask: (taskId: string) => void;
  tasks: Task[];
}

export function KanbanBoard({ onOpenTask, tasks }: KanbanBoardProps) {
  const grouped = groupTasksByStatus(tasks);

  return (
    <div className="-mx-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex min-w-max gap-4">
        <KanbanColumn onOpenTask={onOpenTask} status="todo" tasks={grouped.todo} />
        <KanbanColumn onOpenTask={onOpenTask} status="doing" tasks={grouped.doing} />
        <KanbanColumn onOpenTask={onOpenTask} status="done" tasks={grouped.done} />
      </div>
    </div>
  );
}
