import type { TalkReply } from '../data/interactions';

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export interface BokjjyuChatContext {
  gaLabel: string;
  stageName: string;
  sizeFruit: string;
  photoTitle: string;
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
}): Promise<TalkReply | null> {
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
        history: params.history.slice(-6),
      }),
      signal: controller.signal,
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      speech?: unknown;
      mood?: unknown;
      annotation?: unknown;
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

    return { speech, mood, annotation };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timeoutId);
  }
}
