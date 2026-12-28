// Talks to the calendar's own AI address on this site, with the reader's existing sign-in. No key or token is kept here.
const base = '/api/calendar-ai/';

export type Access =
  | { access: 'open'; voice: boolean; credit: boolean; csrf: string }
  | { access: 'signed-out' | 'refused' | 'unavailable' | 'offline' };
export const failures = ['SIGNED_OUT', 'NO_CREDIT', 'BUSY', 'VOICE_LIMIT', 'NOT_FOUND', 'OTHER'] as const;
export type Failure = (typeof failures)[number];
export class AiError extends Error {
  constructor(readonly code: Failure) {
    super(code);
  }
}
export type ToolCall = { id: string; type: 'function'; function: { name: string; arguments: string } };
export type Message =
  | { role: 'user'; content: string }
  | { role: 'assistant'; content: string | null; tool_calls?: ToolCall[] }
  | { role: 'tool'; tool_call_id: string; content: string };
export type Send = <T>(action: string, body: object, signal?: AbortSignal) => Promise<T>;

export async function readAccess(signal: AbortSignal): Promise<Access> {
  if (!navigator.onLine) return { access: 'offline' };
  try {
    const reply = await fetch(`${base}state`, { cache: 'no-store', signal });
    if (reply.status === 403) return { access: 'refused' };
    if (!reply.ok) return { access: 'unavailable' };
    const state = (await reply.json()) as Access;
    return typeof state?.access === 'string' ? state : { access: 'unavailable' };
  } catch {
    // Another site without this service answers with a page, not JSON.
    return { access: 'unavailable' };
  }
}
export const sender =
  (csrf: string): Send =>
  async (action, body, signal) => {
    let reply: Response;
    try {
      reply = await fetch(base + action, {
        method: 'POST',
        cache: 'no-store',
        // Hanging up must reach the server even while the page closes.
        keepalive: action === 'live-end',
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
        body: JSON.stringify(body),
        signal: signal ?? null,
      });
    } catch {
      throw new AiError('OTHER');
    }
    const data = (await reply.json().catch(() => null)) as { error?: string } | null;
    if (reply.ok && data) return data as never;
    // 403 here means that the page token no longer belongs to the sign-in.
    if (reply.status === 401 || reply.status === 403) throw new AiError('SIGNED_OUT');
    throw new AiError(failures.find((f) => f === data?.error) ?? 'OTHER');
  };

/** The last turns as plain text. Tool results of older questions are left out; the AI can read them again. */
export const recent = (turns: { role: 'user' | 'assistant'; text: string }[]): Message[] => {
  const kept = turns.slice(-20);
  const first = kept.findIndex((t) => t.role === 'user');
  return first < 0
    ? []
    : kept
        .slice(first)
        .map((t) => ({ role: t.role, content: t.text.slice(0, t.role === 'user' ? 2000 : 8000) }));
};

/** One question: the model answers, or asks for tools that run here, until it has an answer. */
export async function converse(
  history: Message[],
  language: string,
  send: Send,
  run: (name: string, args: string) => Promise<string>,
  signal: AbortSignal,
) {
  const messages = [...history];
  for (let step = 0; step < 8; step++) {
    const { content, tool_calls: calls } = await send<{ content: string | null; tool_calls: ToolCall[] }>(
      'chat',
      { language, messages },
      signal,
    );
    if (!calls.length) {
      if (content) return content;
      break;
    }
    messages.push({ role: 'assistant', content, tool_calls: calls });
    // One after another, so cards keep the order in which the AI made them.
    for (const call of calls) {
      const output = await run(call.function.name, call.function.arguments);
      signal.throwIfAborted();
      messages.push({ role: 'tool', tool_call_id: call.id, content: output });
    }
  }
  throw new AiError('OTHER');
}
