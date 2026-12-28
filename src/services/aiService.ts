import type { Language, SmartRoomArgumentDraft, SmartRoomNpcId } from '../types/domain';

export interface AiServiceStatus {
  configured: boolean;
  status: 'unavailable' | 'key_configured' | 'live_verified';
  provider: 'gemini' | 'none';
  model: string | null;
  lastLiveSuccessAt?: string | null;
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
      return { configured: false, status: 'unavailable', provider: 'none', model: null };
    }
    const data = (await res.json()) as Partial<AiServiceStatus>;
    const configured = Boolean(data.configured);
    return {
      configured,
      status:
        data.status === 'live_verified'
          ? 'live_verified'
          : configured
            ? 'key_configured'
            : 'unavailable',
      provider: configured ? 'gemini' : 'none',
      model: data.model ?? null,
      lastLiveSuccessAt: data.lastLiveSuccessAt ?? null,
    };
  } catch {
    return { configured: false, status: 'unavailable', provider: 'none', model: null };
  }
}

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

    return { ok: true, reply: data.reply, source: 'gemini_live' };
  } catch {
    return {
      ok: false,
      source: 'unavailable',
      error: 'Could not reach the server AI route. Continue using deterministic demo dialogue.',
    };
  }
}

export async function askSmartRoomNpcAi(params: {
  npcId: SmartRoomNpcId;
  question: string;
  language: Language;
  currentStage: string;
  history?: Array<{ role: 'user' | 'npc'; text: string }>;
}): Promise<AiDialogueResponse> {
  try {
    const res = await fetch('/api/ai/smart-room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });

    const data = (await res.json()) as {
      ok?: boolean;
      reply?: string;
      error?: string;
    };

    if (!res.ok || !data.ok || !data.reply) {
      return {
        ok: false,
        source: 'unavailable',
        error: data.error ?? 'Smart Room live AI is unavailable. Deterministic replies remain active.',
      };
    }

    return { ok: true, reply: data.reply, source: 'gemini_live' };
  } catch {
    return {
      ok: false,
      source: 'unavailable',
      error: 'Could not reach Smart Room AI route. Deterministic seminar dialogue remains active.',
    };
  }
}

export async function requestArgumentFeedbackAi(params: {
  draft: SmartRoomArgumentDraft;
  language: Language;
}): Promise<AiDialogueResponse> {
  try {
    const res = await fetch('/api/ai/argument-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...params.draft, language: params.language }),
    });

    const data = (await res.json()) as {
      ok?: boolean;
      reply?: string;
      error?: string;
    };

    if (!res.ok || !data.ok || !data.reply) {
      return {
        ok: false,
        source: 'unavailable',
        error: data.error ?? 'Qualitative AI feedback unavailable right now.',
      };
    }

    return { ok: true, reply: data.reply, source: 'gemini_live' };
  } catch {
    return {
      ok: false,
      source: 'unavailable',
      error: 'Could not reach argument feedback route.',
    };
  }
}
