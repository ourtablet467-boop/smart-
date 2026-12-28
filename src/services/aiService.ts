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

export async function requestVoiceFeedbackAi(params: {
  personaId: 'presenter' | 'educator' | 'speaker';
  promptId: string;
  transcript: string;
  durationSec: number;
  language: Language;
  userConfirmed: boolean;
}): Promise<AiDialogueResponse> {
  if (params.userConfirmed !== true) {
    return {
      ok: false,
      source: 'unavailable',
      error: 'Explicit user confirmation is required before sending transcript text for AI feedback.',
    };
  }

  try {
    // Strictly construct a text-only object — never forward blobs, MediaStreams, or samples
    const payload = {
      personaId: params.personaId,
      promptId: params.promptId,
      transcript: params.transcript.trim().slice(0, 3000),
      durationSec: Number.isFinite(params.durationSec) ? Math.max(0, Math.round(params.durationSec * 10) / 10) : 0,
      language: params.language,
      userConfirmed: true as const,
    };

    const res = await fetch('/api/ai/voice-feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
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
        error: data.error ?? 'AI transcript coaching unavailable right now. Local coaching remains active.',
      };
    }

    return { ok: true, reply: data.reply, source: 'gemini_live' };
  } catch {
    return {
      ok: false,
      source: 'unavailable',
      error: 'Could not reach voice feedback route. Local deterministic coaching remains active.',
    };
  }
}
