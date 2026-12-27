import type { Language } from '../types/domain';

export interface AiServiceStatus {
  configured: boolean;
  provider: 'gemini' | 'none';
  model: string | null;
}

export interface AiDialogueResponse {
  ok: boolean;
  reply?: string;
  source: 'gemini_live' | 'unavailable';
  error?: string;
}

export async function fetchAiServiceStatus(): Promise<AiServiceStatus> {
  try {
    const res = await fetch('/api/ai/status');
    if (!res.ok) {
      return { configured: false, provider: 'none', model: null };
    }
    const data = (await res.json()) as AiServiceStatus;
    return {
      configured: Boolean(data.configured),
      provider: data.configured ? 'gemini' : 'none',
      model: data.model ?? null,
    };
  } catch {
    return { configured: false, provider: 'none', model: null };
  }
}

/**
 * Calls server-side Gemini endpoint only when configured.
 * Never fabricates AI responses if the backend returns unavailable/error.
 */
export async function askShopkeeperAi(params: {
  question: string;
  language: Language;
  selectedProductName?: string;
  history?: Array<{ role: 'user' | 'npc'; text: string }>;
}): Promise<AiDialogueResponse> {
  try {
    const res = await fetch('/api/ai/dialogue', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = (await res.json()) as {
      ok?: boolean;
      reply?: string;
      source?: 'gemini_live' | 'unavailable';
      error?: string;
    };

    if (!res.ok || !data.ok || !data.reply) {
      return {
        ok: false,
        source: 'unavailable',
        error: data.error ?? 'AI service is not available right now.',
      };
    }

    return {
      ok: true,
      reply: data.reply,
      source: 'gemini_live',
    };
  } catch {
    return {
      ok: false,
      source: 'unavailable',
      error: 'Could not reach the server AI route. Continue using deterministic demo dialogue.',
    };
  }
}
