import type {
  AiNewTaskSuggestion,
  AiPlanSuggestion,
  AiSettings,
  AiSubtaskSuggestion,
  AiTaskUpdateSuggestion,
  Task,
  TaskPriority,
  TaskStatus,
} from "../types/task";

interface ChatMessage {
  content: string;
  role: "system" | "user";
}

interface AiPlanInput {
  inboxTasks: Task[];
  overdueTasks: Task[];
  selectedDate: string;
  tasks: Task[];
  todayKey: string;
  tomorrowKey: string;
}

const priorities: TaskPriority[] = ["low", "medium", "high"];
const statuses: TaskStatus[] = ["inbox", "todo", "doing", "done"];
const timePattern = /^\d{2}:\d{2}$/;

export function isAiConfigured(settings: AiSettings) {
  return Boolean(settings.enabled && settings.baseUrl.trim() && settings.model.trim() && settings.apiKey.trim());
}

export async function testAiConnection(settings: AiSettings) {
  const result = await callJsonApi<{ message?: string; ok?: boolean }>(
    settings,
    [
      {
        content: "You are a connection tester. Return JSON only.",
        role: "system",
      },
      {
        content: 'Return exactly this JSON shape: {"ok":true,"message":"connected"}',
        role: "user",
      },
    ],
    0.1,
  );

  if (result.ok === false) {
    throw new Error(result.message || "AI connection failed.");
  }

  return result.message || "connected";
}

export async function generateAiPlan(settings: AiSettings, input: AiPlanInput): Promise<AiPlanSuggestion> {
  const payload = {
    inboxTasks: input.inboxTasks.map(toAiTask),
    overdueTasks: input.overdueTasks.map(toAiTask),
    selectedDate: input.selectedDate,
    selectedDateTasks: input.tasks.map(toAiTask),
    todayKey: input.todayKey,
    tomorrowKey: input.tomorrowKey,
  };

  const result = await callJsonApi<Partial<AiPlanSuggestion>>(
    settings,
    [
      {
        content:
          "You are TimeBoard's personal planning assistant. You create practical daily plans from task data. Return strict JSON only. Never include Markdown.",
        role: "system",
      },
      {
        content: [
          "Create a focused plan for the selected date.",
          "Only suggest updates for taskId values that exist in the provided task lists.",
          "Do not mark tasks done unless they are already done.",
          "Use 24-hour HH:MM times and avoid overlapping time blocks.",
          "Prefer small, realistic subtasks.",
          "Return JSON with this exact shape:",
          '{"summary":"string","principles":["string"],"updates":[{"taskId":"string","reason":"string","date":"YYYY-MM-DD","startTime":"HH:MM","endTime":"HH:MM","status":"todo|doing|done|inbox","priority":"low|medium|high","subtaskTitles":["string"]}],"newTasks":[{"title":"string","description":"string","date":"YYYY-MM-DD","startTime":"HH:MM","endTime":"HH:MM","status":"todo|inbox","priority":"low|medium|high","tags":["string"],"subtaskTitles":["string"]}]}',
          "",
          `Task data: ${JSON.stringify(payload)}`,
        ].join("\n"),
        role: "user",
      },
    ],
    0.35,
  );

  return normalizePlanSuggestion(result);
}

export async function generateAiSubtasks(settings: AiSettings, task: Task): Promise<AiSubtaskSuggestion> {
  const result = await callJsonApi<Partial<AiSubtaskSuggestion>>(
    settings,
    [
      {
        content:
          "You are TimeBoard's task breakdown assistant. Return strict JSON only. Never include Markdown.",
        role: "system",
      },
      {
        content: [
          "Break this task into 3 to 6 concrete subtasks.",
          "Keep each subtask short, action-oriented, and easy to finish.",
          'Return JSON with this exact shape: {"reason":"string","subtaskTitles":["string"]}',
          "",
          `Task: ${JSON.stringify(toAiTask(task))}`,
        ].join("\n"),
        role: "user",
      },
    ],
    0.25,
  );

  return {
    generatedAt: new Date().toISOString(),
    reason: typeof result.reason === "string" && result.reason.trim() ? result.reason.trim() : "已按任务目标拆分为可执行步骤。",
    subtaskTitles: normalizeStringList(result.subtaskTitles, 6),
  };
}

async function callJsonApi<T>(settings: AiSettings, messages: ChatMessage[], temperature: number): Promise<T> {
  if (!isAiConfigured(settings)) {
    throw new Error("请先在“我的”页面开启 AI，并填写 API 地址、模型名和 API Key。");
  }

  const endpoint = buildChatEndpoint(settings.baseUrl);
  const body = {
    messages,
    model: settings.model.trim(),
    response_format: { type: "json_object" },
    temperature,
  };

  let response = await fetchCompletion(endpoint, settings.apiKey, body);

  if (response.status === 400) {
    const fallbackBody = { messages, model: settings.model.trim(), temperature };
    response = await fetchCompletion(endpoint, settings.apiKey, fallbackBody);
  }

  if (!response.ok) {
    throw new Error(await formatApiError(response));
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("AI 没有返回可解析的内容。");
  }

  return parseJsonContent<T>(content);
}

async function fetchCompletion(endpoint: string, apiKey: string, body: unknown) {
  try {
    return await fetch(endpoint, {
      body: JSON.stringify(body),
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        "Content-Type": "application/json",
      },
      method: "POST",
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error("连接失败：浏览器可能被 API 服务商的跨域策略拦截，或 API 地址暂时不可访问。");
    }

    throw error;
  }
}

function buildChatEndpoint(baseUrl: string) {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  if (trimmed.endsWith("/chat/completions")) return trimmed;
  return `${trimmed}/chat/completions`;
}

async function formatApiError(response: Response) {
  try {
    const data = await response.json();
    const message = data?.error?.message || data?.message;
    if (message) return `AI 请求失败：${message}`;
  } catch {
    // Fall through to generic message.
  }

  if (response.status === 401) return "AI 请求失败：API Key 无效或没有权限。";
  if (response.status === 404) return "AI 请求失败：请检查 API 地址是否指向 OpenAI-compatible 服务。";
  if (response.status === 429) return "AI 请求失败：请求过于频繁或额度不足。";
  return `AI 请求失败：HTTP ${response.status}`;
}

function parseJsonContent<T>(content: string): T {
  const text = content.trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidates = [fenced?.[1], text, sliceJsonObject(text)].filter(Boolean) as string[];

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate) as T;
    } catch {
      // Try the next candidate.
    }
  }

  throw new Error("AI 返回内容不是有效 JSON，请重试或换一个模型。");
}

function sliceJsonObject(text: string) {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return "";
  return text.slice(start, end + 1);
}

function normalizePlanSuggestion(value: Partial<AiPlanSuggestion>): AiPlanSuggestion {
  return {
    generatedAt: new Date().toISOString(),
    newTasks: normalizeNewTasks(value.newTasks),
    principles: normalizeStringList(value.principles, 5),
    summary:
      typeof value.summary === "string" && value.summary.trim()
        ? value.summary.trim()
        : "AI 已根据当前任务生成一版今日安排建议。",
    updates: normalizeUpdates(value.updates),
  };
}

function normalizeUpdates(value: unknown): AiTaskUpdateSuggestion[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (!isRecord(item) || typeof item.taskId !== "string" || !item.taskId.trim()) return null;

      const update: AiTaskUpdateSuggestion = {
        reason: typeof item.reason === "string" && item.reason.trim() ? item.reason.trim() : "AI 建议调整。",
        taskId: item.taskId.trim(),
      };

      if (typeof item.date === "string") update.date = item.date.trim();
      if (typeof item.startTime === "string" && isTime(item.startTime)) update.startTime = item.startTime;
      if (typeof item.endTime === "string" && isTime(item.endTime)) update.endTime = item.endTime;
      if (typeof item.status === "string" && statuses.includes(item.status as TaskStatus)) {
        update.status = item.status as TaskStatus;
      }
      if (typeof item.priority === "string" && priorities.includes(item.priority as TaskPriority)) {
        update.priority = item.priority as TaskPriority;
      }

      const subtasks = normalizeStringList(item.subtaskTitles, 6);
      if (subtasks.length) update.subtaskTitles = subtasks;

      return update;
    })
    .filter((item): item is AiTaskUpdateSuggestion => Boolean(item))
    .slice(0, 20);
}

function normalizeNewTasks(value: unknown): AiNewTaskSuggestion[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((item) => {
      if (!isRecord(item) || typeof item.title !== "string" || !item.title.trim()) return null;

      const task: AiNewTaskSuggestion = {
        title: item.title.trim(),
      };

      if (typeof item.description === "string") task.description = item.description.trim();
      if (typeof item.date === "string") task.date = item.date.trim();
      if (typeof item.startTime === "string" && isTime(item.startTime)) task.startTime = item.startTime;
      if (typeof item.endTime === "string" && isTime(item.endTime)) task.endTime = item.endTime;
      if (typeof item.status === "string" && statuses.includes(item.status as TaskStatus)) task.status = item.status as TaskStatus;
      if (typeof item.priority === "string" && priorities.includes(item.priority as TaskPriority)) {
        task.priority = item.priority as TaskPriority;
      }
      task.tags = normalizeStringList(item.tags, 5);
      task.subtaskTitles = normalizeStringList(item.subtaskTitles, 6);

      return task;
    })
    .filter((item): item is AiNewTaskSuggestion => Boolean(item))
    .slice(0, 8);
}

function normalizeStringList(value: unknown, limit: number) {
  if (!Array.isArray(value)) return [];

  return Array.from(
    new Set(
      value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean),
    ),
  ).slice(0, limit);
}

function toAiTask(task: Task) {
  return {
    date: task.date,
    description: task.description,
    endTime: task.endTime,
    id: task.id,
    priority: task.priority,
    startTime: task.startTime,
    status: task.status,
    subtasks: task.subtasks.map((subtask) => ({ done: subtask.done, title: subtask.title })),
    tags: task.tags,
    title: task.title,
  };
}

function isTime(value: string) {
  return timePattern.test(value.trim());
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object");
}

