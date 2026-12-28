import { VOICE_PERSONA_CONFIGS, VOICE_PERSONA_ORDER, getVoicePromptById } from '../data/voiceLabData';
import type {
  Language,
  VoiceAudioMetrics,
  VoicePersonaId,
  VoicePracticeEvidence,
  VoicePracticeRecord,
  VoiceSpeakingRateEstimate,
} from '../types/domain';

export const MIN_VALID_RECORDING_SECONDS = 3;
export const MAX_TRANSCRIPT_CHARS = 3000;

export const PREFERRED_AUDIO_MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus',
  'audio/ogg',
];

export const FORBIDDEN_AUDIO_PAYLOAD_KEYS = [
  'audio',
  'audioBlob',
  'audioBase64',
  'audioData',
  'dataUrl',
  'recording',
  'blob',
  'samples',
  'waveform',
] as const;

export function isValidPersonaId(value: unknown): value is VoicePersonaId {
  return typeof value === 'string' && VOICE_PERSONA_ORDER.includes(value as VoicePersonaId);
}

/**
 * Picks the first MediaRecorder MIME type reported as supported by the browser.
 * Returns null if MediaRecorder is unavailable or reports none supported.
 */
export function getSupportedAudioMimeType(
  mediaRecorderCtor?: { isTypeSupported?: (mimeType: string) => boolean } | null,
): string | null {
  const ctor =
    mediaRecorderCtor ??
    (typeof globalThis !== 'undefined' && 'MediaRecorder' in globalThis
      ? (globalThis as { MediaRecorder?: { isTypeSupported?: (mimeType: string) => boolean } }).MediaRecorder
      : null);

  if (!ctor) return null;
  if (typeof ctor.isTypeSupported !== 'function') {
    return '';
  }

  for (const candidate of PREFERRED_AUDIO_MIME_TYPES) {
    try {
      if (ctor.isTypeSupported(candidate)) {
        return candidate;
      }
    } catch {
      // Ignore browser-specific errors for unknown MIME strings
    }
  }
  return null;
}

/**
 * Stops every track on a MediaStream safely and ignores any browser cleanup errors.
 */
export function stopMediaStreamTracks(
  stream: { getTracks?: () => Array<{ stop?: () => void; readyState?: string }> } | null | undefined,
): number {
  if (!stream || typeof stream.getTracks !== 'function') return 0;
  let stopped = 0;
  try {
    const tracks = stream.getTracks();
    for (const track of tracks) {
      if (track && typeof track.stop === 'function') {
        track.stop();
        stopped += 1;
      }
    }
  } catch {
    return stopped;
  }
  return stopped;
}

const DEFAULT_LIMITATION_NOTE = {
  bn: 'এটি কেবল ব্রাউজারের সাধারণ ভলিউম/অ্যাম্প্লিটিউড নমুনা থেকে হিসাব করা আনুমানিক তথ্য — এতে কোনো বৈজ্ঞানিক উচ্চারণ, পিচ বা কণ্ঠস্বর মূল্যায়ন করা হয় না।',
  en: 'Approximate browser amplitude indicators only — this does not measure articulation, pitch, accent, gender, or vocal quality scientifically.',
};

/**
 * Computes honest, defensible local audio indicators from normalized RMS amplitude samples [0..1].
 * Never fabricates pitch, accent, clarity, or personality scores.
 */
export function analyzeAmplitudeSamples(
  rawSamples: number[],
  durationSec: number,
  sampleIntervalMs: number = 100,
): VoiceAudioMetrics {
  const safeDuration =
    typeof durationSec === 'number' && Number.isFinite(durationSec) && durationSec > 0
      ? Math.round(durationSec * 10) / 10
      : 0;
  const safeIntervalSec =
    typeof sampleIntervalMs === 'number' && Number.isFinite(sampleIntervalMs) && sampleIntervalMs > 0
      ? sampleIntervalMs / 1000
      : 0.1;

  const samples = Array.isArray(rawSamples)
    ? rawSamples
        .filter((s) => typeof s === 'number' && Number.isFinite(s))
        .map((s) => Math.max(0, Math.min(1, s)))
    : [];

  if (samples.length === 0 || safeDuration <= 0) {
    return {
      durationSec: safeDuration,
      avgRelativeAmplitude: 0,
      peakRelativeAmplitude: 0,
      silenceThresholdUsed: 0.03,
      approximatePauseCount: 0,
      approximatePauseDurationSec: 0,
      approximatePausePercent: 0,
      samplesAnalyzed: 0,
      hasValidAudioData: false,
      limitationNote: DEFAULT_LIMITATION_NOTE,
    };
  }

  let sum = 0;
  let peak = 0;
  for (const s of samples) {
    sum += s;
    if (s > peak) peak = s;
  }
  const avg = sum / samples.length;

  // Adaptive quiet floor relative to observed peak, bounded cleanly for room noise
  const silenceThreshold = Math.max(0.02, Math.min(0.12, peak * 0.18));

  // Count contiguous quiet runs >= 400ms as approximate pauses (ignore trailing/leading silence bursts under 400ms)
  const minPauseSamples = Math.max(2, Math.ceil(0.4 / safeIntervalSec));
  let pauseCount = 0;
  let pauseSamplesTotal = 0;
  let currentSilentRun = 0;

  for (const s of samples) {
    if (s < silenceThreshold) {
      currentSilentRun += 1;
    } else {
      if (currentSilentRun >= minPauseSamples) {
        pauseCount += 1;
        pauseSamplesTotal += currentSilentRun;
      }
      currentSilentRun = 0;
    }
  }
  if (currentSilentRun >= minPauseSamples) {
    pauseCount += 1;
    pauseSamplesTotal += currentSilentRun;
  }

  const pauseRatio = pauseSamplesTotal / samples.length;
  const approxPauseDurationSec = Math.round(safeDuration * pauseRatio * 10) / 10;
  const approxPausePercent = Math.round(Math.max(0, Math.min(100, pauseRatio * 100)));

  return {
    durationSec: safeDuration,
    avgRelativeAmplitude: Math.round(avg * 1000) / 1000,
    peakRelativeAmplitude: Math.round(peak * 1000) / 1000,
    silenceThresholdUsed: Math.round(silenceThreshold * 1000) / 1000,
    approximatePauseCount: pauseCount,
    approximatePauseDurationSec: approxPauseDurationSec,
    approximatePausePercent: approxPausePercent,
    samplesAnalyzed: samples.length,
    hasValidAudioData: peak > 0.005,
    limitationNote: DEFAULT_LIMITATION_NOTE,
  };
}

/**
 * Computes an explicitly approximate speaking rate from a learner-typed transcript and duration.
 * Never claims exact Bengali or English word-boundary accuracy.
 */
export function estimateSpeakingRate(
  transcript: string,
  durationSec: number,
  lang: Language = 'bn',
): VoiceSpeakingRateEstimate {
  const cleaned = typeof transcript === 'string' ? transcript.trim() : '';
  const safeDuration =
    typeof durationSec === 'number' && Number.isFinite(durationSec) && durationSec > 0
      ? durationSec
      : 0;

  const tokens = cleaned
    ? cleaned
        .split(/\s+/)
        .map((t) => t.replace(/[.,!?;:"'()[\]{}।—–-]+/g, '').trim())
        .filter((t) => t.length > 0)
    : [];

  if (tokens.length === 0 || safeDuration < 1) {
    return {
      tokenCountEstimate: tokens.length,
      estimatedWpm: null,
      isApproximate: true,
      note: {
        bn: 'আনুমানিক গতি দেখতে রেকর্ড শেষে (কমপক্ষে ১ সেকেন্ড) আপনার বলা কথাগুলো সংক্ষেপে লিখুন। বাংলা যুক্তবর্ণ ও বিরামচিহ্নের কারণে শব্দগণনা আনুমানিক।',
        en: 'Enter an optional short transcript with at least 1s recorded to see an approximate pace estimate (whitespace-token based).',
      },
    };
  }

  const estimatedWpm = Math.round((tokens.length / safeDuration) * 60);
  const bengaliNote = {
    bn: `আনুমানিক ~${tokens.length}টি শব্দ/টোকেন (${safeDuration.toFixed(1)} সেকেন্ডে)। বাংলা বানান, হাইফেন ও বিরামচিহ্নের কারণে এটি কেবল আনুমানিক গতি নির্দেশক।`,
    en: `Approximate ~${tokens.length} whitespace tokens over ${safeDuration.toFixed(1)}s. Bengali word boundaries and punctuation make this an approximate pace indicator only.`,
  };
  return {
    tokenCountEstimate: tokens.length,
    estimatedWpm: Number.isFinite(estimatedWpm) ? estimatedWpm : null,
    isApproximate: true,
    note: lang === 'bn' ? bengaliNote : bengaliNote,
  };
}

export interface VoiceEvidenceValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates that voice practice evidence represents a real completed recording meeting minimum rules.
 * Used by U3-S06 Stage 5 course progression and persistence sanitization.
 */
export function validateVoiceRecordingEvidence(
  evidence: VoicePracticeEvidence | undefined | null,
  minDurationSec: number = MIN_VALID_RECORDING_SECONDS,
): VoiceEvidenceValidationResult {
  const errors: string[] = [];
  if (!evidence || typeof evidence !== 'object') {
    return { valid: false, errors: ['Voice practice recording evidence is missing.'] };
  }
  if (typeof evidence.sessionId !== 'string' || evidence.sessionId.trim().length < 4) {
    errors.push('Recording session ID is missing or invalid.');
  }
  if (!isValidPersonaId(evidence.personaId)) {
    errors.push('Selected voice persona ID is invalid.');
  }
  if (typeof evidence.promptId !== 'string' || !getVoicePromptById(evidence.promptId)) {
    errors.push('Selected voice prompt ID is invalid.');
  }
  if (
    typeof evidence.durationSec !== 'number' ||
    !Number.isFinite(evidence.durationSec) ||
    evidence.durationSec < minDurationSec
  ) {
    errors.push(`Recording must be at least ${minDurationSec} seconds long.`);
  }
  if (typeof evidence.completedAt !== 'string' || evidence.completedAt.trim().length < 8) {
    errors.push('Recording completion timestamp is missing.');
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Produces honest, deterministic local coaching feedback with zero external calls.
 */
export function buildDeterministicVoiceFeedback(
  evidence: Pick<VoicePracticeEvidence, 'personaId' | 'promptId' | 'durationSec' | 'metrics' | 'speakingRate' | 'selfReviewChecks'>,
  lang: Language,
): string {
  const persona = VOICE_PERSONA_CONFIGS[evidence.personaId];
  const prompt = getVoicePromptById(evidence.promptId);
  const tips: string[] = [];

  if (evidence.durationSec < 10) {
    tips.push(
      lang === 'bn'
        ? 'আপনার রেকর্ডটি বেশ সংক্ষিপ্ত ছিল। মূল তথ্যের সাথে ১টি সহায়ক বিবরণ ও এক বাক্যের স্পষ্ট সমাপ্তি যোগ করে আবার চেষ্টা করুন।'
        : 'Your clip was quite short. Try adding one supporting detail and a clear one-line conclusion.',
    );
  } else if (prompt && evidence.durationSec > prompt.suggestedSeconds * 1.8) {
    tips.push(
      lang === 'bn'
        ? `প্রস্তাবিত সময়ের (${prompt.suggestedSeconds} সে.) চেয়ে বেশি সময় লেগেছে। প্রতিটি মূল তথ্য এক সংক্ষিপ্ত বাক্যে রাখার অনুশীলন করুন।`
        : `This ran longer than the suggested ~${prompt.suggestedSeconds}s. Practise keeping each key point to one crisp sentence.`,
    );
  } else {
    tips.push(
      lang === 'bn'
        ? `${evidence.durationSec.toFixed(1)} সেকেন্ডের এই অনুশীলনের দৈর্ঘ্য ${persona.title.bn} শৈলীর জন্য বেশ উপযোগী।`
        : `A ${evidence.durationSec.toFixed(1)}s take fits ${persona.title.en} practice well.`,
    );
  }

  if (evidence.metrics.hasValidAudioData) {
    if (evidence.metrics.approximatePauseCount === 0 && evidence.durationSec >= 12) {
      tips.push(
        lang === 'bn'
          ? 'আনুমানিক ভলিউম বিশ্লেষণে বড় বিরতি ধরা পড়েনি — মূল তথ্য বা সংখ্যার আগে ১ সেকেন্ডের ছোট বিরতি নিয়ে দেখুন।'
          : 'No extended pauses appeared in the rough amplitude trace — try adding a brief beat before key facts or numbers.',
      );
    } else if (evidence.metrics.approximatePausePercent >= 45) {
      tips.push(
        lang === 'bn'
          ? 'নীরবতার আনুমানিক অংশ তুলনামূলক বেশি দেখা গেছে — এটি হতে পারে ভাবনার বিরতি বা মাইকের সংবেদনশীলতার কারণে। রেকর্ডটি শুনে দেখুন প্রবাহটি কেমন লাগছে।'
          : 'The rough silence share looks relatively high — this can reflect thoughtful pauses or mic sensitivity. Replay your take to judge flow.',
      );
    } else {
      tips.push(
        lang === 'bn'
          ? `আনুমানিক ${evidence.metrics.approximatePauseCount}টি বিরতি শনাক্ত হয়েছে। নিজে শুনে যাচাই করুন বিরতিগুলো স্বাভাবিক জায়গায় পড়েছে কি না।`
          : `Around ${evidence.metrics.approximatePauseCount} rough pause(s) were detected. Replay to check whether they landed naturally between ideas.`,
      );
    }
  } else {
    tips.push(
      lang === 'bn'
        ? 'ভলিউম নমুনা খুব কম বা অনুপস্থিত ছিল — মাইক্রোফোন দূরত্ব ও ইনপুট লেভেল পরীক্ষা করে নিতে পারেন।'
        : 'Very low or no amplitude samples were captured — consider checking mic distance or input level.',
    );
  }

  if (evidence.speakingRate.estimatedWpm !== null) {
    const wpm = evidence.speakingRate.estimatedWpm;
    if (wpm > 175) {
      tips.push(
        lang === 'bn'
          ? `ট্রান্সক্রিপ্টভিত্তিক আনুমানিক গতি প্রায় ${wpm} শব্দ/মিনিট। নতুন শ্রোতার জন্য আরেকটু ধীরে ও স্পষ্টভাবে বলে পরীক্ষা করুন।`
          : `Your approximate transcript-based pace is ~${wpm} tokens/min. Try slowing slightly for first-time listeners.`,
      );
    } else if (wpm < 85) {
      tips.push(
        lang === 'bn'
          ? `ট্রান্সক্রিপ্টভিত্তিক আনুমানিক গতি প্রায় ${wpm} শব্দ/মিনিট। ধীর গতি বোঝার জন্য ভালো, তবে চাইলে বাক্যগুলোর সংযোগ আরেকটু সাবলীল করতে পারেন।`
          : `Your approximate transcript-based pace is ~${wpm} tokens/min. Steady pacing aids clarity; connect phrases smoothly if it felt hesitant.`,
      );
    } else {
      tips.push(
        lang === 'bn'
          ? `ট্রান্সক্রিপ্টভিত্তিক আনুমানিক গতি প্রায় ${wpm} শব্দ/মিনিট, যা সাধারণ উপস্থাপনার জন্য ভারসাম্যপূর্ণ।`
          : `Your approximate transcript-based pace (~${wpm} tokens/min) looks well balanced for informative delivery.`,
      );
    }
  }

  if (evidence.selfReviewChecks.length < 4) {
    tips.push(
      lang === 'bn'
        ? 'পরবর্তী টেক-এর আগে একটি নির্দিষ্ট লক্ষ্য বেছে নিন: স্পষ্ট শুরু, মূল তথ্যের আগে বিরতি, অথবা সংক্ষিপ্ত সমাপ্তি।'
        : 'Before your next take, pick one specific goal from your self-review: crisp opening, pause before facts, or concise closing.',
    );
  }

  return tips.join(' ');
}

export interface GeminiVoiceTranscriptPayload {
  personaId: VoicePersonaId;
  promptId: string;
  transcript: string;
  durationSec: number;
  language: Language;
  userConfirmed: true;
}

/**
 * Builds a strictly text-only payload for optional consent-based Gemini feedback.
 * Throws if user confirmation is missing or transcript is empty.
 */
export function createGeminiTranscriptPayload(input: {
  personaId: VoicePersonaId;
  promptId: string;
  transcript: string;
  durationSec: number;
  language: Language;
  userConfirmed: boolean;
}): GeminiVoiceTranscriptPayload {
  if (input.userConfirmed !== true) {
    throw new Error('Explicit user confirmation is required before sending transcript text to Gemini.');
  }
  if (!isValidPersonaId(input.personaId)) {
    throw new Error('Invalid voice persona ID.');
  }
  const trimmed = typeof input.transcript === 'string' ? input.transcript.trim().slice(0, MAX_TRANSCRIPT_CHARS) : '';
  if (trimmed.length < 5) {
    throw new Error('Please type a short transcript (at least 5 characters) before requesting AI text feedback.');
  }
  const safeDuration =
    typeof input.durationSec === 'number' && Number.isFinite(input.durationSec) && input.durationSec >= 0
      ? Math.round(input.durationSec * 10) / 10
      : 0;

  return {
    personaId: input.personaId,
    promptId: input.promptId,
    transcript: trimmed,
    durationSec: safeDuration,
    language: input.language === 'en' ? 'en' : 'bn',
    userConfirmed: true,
  };
}

/**
 * Checks whether an incoming JSON payload contains any forbidden raw audio fields.
 */
export function findForbiddenAudioField(obj: unknown): string | null {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
  const record = obj as Record<string, unknown>;
  for (const key of FORBIDDEN_AUDIO_PAYLOAD_KEYS) {
    if (key in record && record[key] !== undefined && record[key] !== null) {
      return key;
    }
  }
  return null;
}

/**
 * Sanitizes persisted VoicePracticeEvidence, stripping any stray raw audio fields.
 */
export function sanitizeVoicePracticeEvidence(raw: unknown): VoicePracticeEvidence | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const rec = raw as Record<string, unknown>;
  if (!isValidPersonaId(rec.personaId)) return undefined;
  if (typeof rec.promptId !== 'string' || !getVoicePromptById(rec.promptId)) return undefined;
  const durationSec =
    typeof rec.durationSec === 'number' && Number.isFinite(rec.durationSec) && rec.durationSec >= 0
      ? Math.round(rec.durationSec * 10) / 10
      : 0;
  if (durationSec < MIN_VALID_RECORDING_SECONDS) return undefined;

  const rawMetrics = rec.metrics && typeof rec.metrics === 'object' ? (rec.metrics as Record<string, unknown>) : {};
  const metrics: VoiceAudioMetrics = {
    durationSec,
    avgRelativeAmplitude:
      typeof rawMetrics.avgRelativeAmplitude === 'number' && Number.isFinite(rawMetrics.avgRelativeAmplitude)
        ? Math.max(0, Math.min(1, rawMetrics.avgRelativeAmplitude))
        : 0,
    peakRelativeAmplitude:
      typeof rawMetrics.peakRelativeAmplitude === 'number' && Number.isFinite(rawMetrics.peakRelativeAmplitude)
        ? Math.max(0, Math.min(1, rawMetrics.peakRelativeAmplitude))
        : 0,
    silenceThresholdUsed:
      typeof rawMetrics.silenceThresholdUsed === 'number' && Number.isFinite(rawMetrics.silenceThresholdUsed)
        ? Math.max(0, Math.min(1, rawMetrics.silenceThresholdUsed))
        : 0.03,
    approximatePauseCount:
      typeof rawMetrics.approximatePauseCount === 'number' && Number.isFinite(rawMetrics.approximatePauseCount)
        ? Math.max(0, Math.round(rawMetrics.approximatePauseCount))
        : 0,
    approximatePauseDurationSec:
      typeof rawMetrics.approximatePauseDurationSec === 'number' && Number.isFinite(rawMetrics.approximatePauseDurationSec)
        ? Math.max(0, rawMetrics.approximatePauseDurationSec)
        : 0,
    approximatePausePercent:
      typeof rawMetrics.approximatePausePercent === 'number' && Number.isFinite(rawMetrics.approximatePausePercent)
        ? Math.max(0, Math.min(100, Math.round(rawMetrics.approximatePausePercent)))
        : 0,
    samplesAnalyzed:
      typeof rawMetrics.samplesAnalyzed === 'number' && Number.isFinite(rawMetrics.samplesAnalyzed)
        ? Math.max(0, Math.round(rawMetrics.samplesAnalyzed))
        : 0,
    hasValidAudioData: Boolean(rawMetrics.hasValidAudioData),
    limitationNote: DEFAULT_LIMITATION_NOTE,
  };

  const transcript = typeof rec.transcript === 'string' ? rec.transcript.slice(0, MAX_TRANSCRIPT_CHARS) : '';
  const speakingRate = estimateSpeakingRate(transcript, durationSec, 'bn');

  return {
    sessionId: typeof rec.sessionId === 'string' ? rec.sessionId.slice(0, 80) : `voice_${Date.now()}`,
    personaId: rec.personaId,
    promptId: rec.promptId,
    durationSec,
    mimeType: typeof rec.mimeType === 'string' ? rec.mimeType.slice(0, 80) : '',
    metrics,
    transcript,
    speakingRate,
    selfReviewChecks: Array.isArray(rec.selfReviewChecks)
      ? rec.selfReviewChecks.filter((c): c is string => typeof c === 'string').slice(0, 10)
      : [],
    selfReviewNote: typeof rec.selfReviewNote === 'string' ? rec.selfReviewNote.slice(0, 600) : '',
    completedAt: typeof rec.completedAt === 'string' ? rec.completedAt : new Date().toISOString(),
  };
}

/**
 * Sanitizes persisted VoicePracticeRecord entries, stripping any accidental raw audio blobs/base64.
 */
export function sanitizeVoicePracticeRecord(raw: unknown): VoicePracticeRecord | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const rec = raw as Record<string, unknown>;
  if (typeof rec.id !== 'string' || !isValidPersonaId(rec.personaId)) return null;
  if (typeof rec.promptId !== 'string') return null;
  const durationSec =
    typeof rec.durationSec === 'number' && Number.isFinite(rec.durationSec) && rec.durationSec >= 0
      ? Math.round(rec.durationSec * 10) / 10
      : 0;
  const promptTitleObj =
    rec.promptTitle && typeof rec.promptTitle === 'object' && !Array.isArray(rec.promptTitle)
      ? (rec.promptTitle as Record<string, unknown>)
      : {};
  const fallbackPrompt = getVoicePromptById(rec.promptId);

  return {
    id: rec.id.slice(0, 80),
    personaId: rec.personaId,
    promptId: rec.promptId.slice(0, 80),
    promptTitle: {
      bn:
        typeof promptTitleObj.bn === 'string'
          ? promptTitleObj.bn.slice(0, 180)
          : fallbackPrompt?.title.bn ?? 'ভয়েস অনুশীলন',
      en:
        typeof promptTitleObj.en === 'string'
          ? promptTitleObj.en.slice(0, 180)
          : fallbackPrompt?.title.en ?? 'Voice Practice',
    },
    durationSec,
    approximatePauseCount:
      typeof rec.approximatePauseCount === 'number' && Number.isFinite(rec.approximatePauseCount)
        ? Math.max(0, Math.round(rec.approximatePauseCount))
        : 0,
    approximatePausePercent:
      typeof rec.approximatePausePercent === 'number' && Number.isFinite(rec.approximatePausePercent)
        ? Math.max(0, Math.min(100, Math.round(rec.approximatePausePercent)))
        : 0,
    approximateWpm:
      typeof rec.approximateWpm === 'number' && Number.isFinite(rec.approximateWpm)
        ? Math.max(0, Math.round(rec.approximateWpm))
        : null,
    transcript: typeof rec.transcript === 'string' ? rec.transcript.slice(0, MAX_TRANSCRIPT_CHARS) : undefined,
    selfReviewNote: typeof rec.selfReviewNote === 'string' ? rec.selfReviewNote.slice(0, 600) : '',
    deterministicFeedback:
      typeof rec.deterministicFeedback === 'string' ? rec.deterministicFeedback.slice(0, 1200) : '',
    aiFeedback: typeof rec.aiFeedback === 'string' ? rec.aiFeedback.slice(0, 1800) : undefined,
    savedRecordingId: typeof rec.savedRecordingId === 'string' ? rec.savedRecordingId.slice(0, 80) : undefined,
    createdAt: typeof rec.createdAt === 'string' ? rec.createdAt : new Date().toISOString(),
  };
}
