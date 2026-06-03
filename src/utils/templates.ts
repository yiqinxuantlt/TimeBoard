import type { Subtask, Task, TaskDraft, TaskTemplate } from "../types/task";

export function templateToDraft(template: TaskTemplate, date: string): TaskDraft {
  return {
    date,
    description: template.description,
    endTime: "",
    priority: template.priority,
    projectId: template.projectId,
    startTime: "",
    status: "todo",
    subtasks: cloneSubtasks(template.subtasks),
    tags: [...template.tags],
    title: template.title,
  };
}

export function taskToTemplate(task: Task): Omit<TaskTemplate, "createdAt" | "id" | "updatedAt"> {
  return {
    description: task.description,
    isDefault: false,
    priority: task.priority,
    projectId: task.projectId,
    subtasks: cloneSubtasks(task.subtasks),
    tags: [...task.tags],
    title: task.title,
  };
}

function cloneSubtasks(subtasks: Subtask[]) {
  return subtasks.map((subtask) => ({
    done: false,
    id: createId("template-subtask"),
    title: subtask.title,
  }));
}

function createId(prefix: string) {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
