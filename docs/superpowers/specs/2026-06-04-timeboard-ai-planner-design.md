# TimeBoard AI Planner Design

## Goal

Add a personal AI planning assistant to TimeBoard through a browser-direct external AI API connection. The app remains local-first: tasks, settings, reviews, templates, and AI connection settings are stored in the browser, with no TimeBoard backend.

## Scope

The first version adds four practical features:

- AI settings in the Settings page: enable switch, API base URL, model name, API key, and connection test.
- AI planning on the Today page: generate a preview plan from today's tasks, inbox tasks, and overdue tasks.
- Apply approved AI suggestions to existing tasks, including date, time, status, priority, and suggested subtasks.
- AI task breakdown from the task detail sheet, with preview before applying subtasks.

The first version does not add accounts, backend proxying, cloud sync, streaming responses, or automatic background scheduling.

## API Model

TimeBoard uses an OpenAI-compatible chat completions endpoint:

- Endpoint: `POST {baseUrl}/chat/completions`
- Headers: `Authorization: Bearer {apiKey}` and `Content-Type: application/json`
- Body: `model`, `messages`, `temperature`, and `response_format`

The AI is instructed to return strict JSON. TimeBoard parses the JSON and ignores unsupported fields. If the provider does not support `response_format`, the fallback parser can still extract JSON from text.

## Privacy

The browser sends selected task data to the configured AI provider only when the user clicks an AI action. API keys are stored in localStorage under a separate key and are not included in TimeBoard JSON exports. AI suggestions are previewed before any local task data is changed.

## UX

The AI assistant uses mobile-first bottom sheets:

- Today page: a compact "AI planning" card opens a planning sheet.
- Planning sheet: shows configuration warnings, loading state, summary, principles, task update cards, and an apply button.
- Task detail sheet: an "AI breakdown" action opens a subtask suggestion sheet.
- Settings page: AI settings live below theme settings and above data management.

Error states should be plain-language and useful, especially for browser CORS failures.

## Data Boundaries

AI settings are not part of the existing export payload. Task updates reuse existing `Task` fields and do not add a new persisted task schema in v1.

