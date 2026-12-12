import type { TalkReply } from '../data/interactions';

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
  at?: string;
}

export interface BokjjyuChatContext {
  gaLabel: string;
  stageName: string;
  sizeFruit: string;
  photoTitle: string;
  nowLabel: string;
}

export interface BokjjyuAiReply extends TalkReply {
  memory?: string;
}

const VALID_MOODS = new Set<TalkReply['mood']>(['happy', 'normal', 'pout', 'calm', 'working']);

function resolveChatEndpoint(): string {
  const custom = import.meta.env.VITE_AI_API_URL as string | undefined;
  if (custom && custom.trim()) {
    return custom.trim();
  }
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('github.io')) {
    return 'https://bokjjyu-scan-7ytk.vercel.app/api/chat';
  }
  return '/api/chat';
}

export async function requestBokjjyuAiReply(params: {
  message: string;
  context: BokjjyuChatContext;
  history: ChatTurn[];
  memories: string[];
}): Promise<BokjjyuAiReply | null> {
  // The optional offline build uses the existing on-device reply library.
  if (window.location.protocol === 'file:') return null;
  const endpoint = resolveChatEndpoint();
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 8500);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: params.message,
        context: params.context,
        history: params.history.slice(-16),
        memories: params.memories.slice(-15),
      }),
      signal: controller.signal,
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      speech?: unknown;
      mood?: unknown;
      annotation?: unknown;
      memory?: unknown;
    };

    const speech = typeof data.speech === 'string' ? data.speech.trim() : '';
    if (!speech) return null;

    const mood: TalkReply['mood'] =
      typeof data.mood === 'string' && VALID_MOODS.has(data.mood as TalkReply['mood'])
        ? (data.mood as TalkReply['mood'])
        : 'happy';

    const annotation =
      typeof data.annotation === 'string' && data.annotation.trim()
        ? data.annotation.trim()
        : '💬 복쮸 답장 ♥';

    const memory =
      typeof data.memory === 'string' && data.memory.trim().length >= 3
        ? data.memory.trim().slice(0, 60)
        : undefined;

    return { speech, mood, annotation, memory };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
