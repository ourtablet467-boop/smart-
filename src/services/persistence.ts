import {
  FIRST_SHOP_MISSION_ID,
  KNOWLEDGE_CHALLENGE_QUESTIONS,
  REFLECTION_QUESTIONS,
  SHOP_DIALOGUE_TREE,
  SHOP_PRODUCTS,
} from '../data/shopMission';
import {
  COUNTERPOINT_PROMPT,
  SEMINAR_ARGUMENT_CHECKS,
  SEMINAR_REFLECTION_QUESTIONS,
  SMART_ROOM_NPCS,
  SMART_ROOM_SEMINAR_ID,
  SYNTHESIS_OPTIONS,
} from '../data/smartRoomScenario';
import {
  CURRENT_SCHEMA_VERSION,
  calculateLevel,
  calculateMasteryStage,
  createDefaultGuestProfile,
  recomputeSkillScores,
} from '../game/progressionEngine';
import { sanitizeSkillLearningProgress } from '../game/skillCourseEngine';
import {
  canCompleteSmartRoom,
  deriveNextSmartRoomState,
  evaluateSmartRoomAttempt,
  getUniqueObservedNpcs,
} from '../game/smartRoomEngine';
import { sanitizeVoicePracticeRecord } from '../game/voiceLabEngine';
import type {
  ActiveShopSession,
  RealWorldPractice,
  SkillLearningProgress,
  SmartRoomAttempt,
  UserProfile,
  VoicePracticeRecord,
} from '../types/domain';

export const STORAGE_KEY_V2 = 'reality_quest_profile_v2';
export const LEGACY_STORAGE_KEY_V1 = 'reality_quest_profile_v1';

export interface FirebaseStatus {
  implemented: boolean;
  configured: boolean;
  missingVars: string[];
  message: string;
}

export interface MigrationResult {
  profile: UserProfile;
  migratedFromV1: boolean;
  warning: string | null;
}

/**
 * Honest modular Firebase status.
 * Even if env vars exist, Firebase Auth & Firestore adapters are NOT yet implemented in this milestone.
 */
export function getFirebaseStatus(): FirebaseStatus {
  const requiredKeys = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_APP_ID',
  ];

  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const missingVars = requiredKeys.filter((key) => !env[key] || env[key]?.trim() === '');

  if (missingVars.length === 0) {
    return {
      implemented: false,
      configured: false,
      missingVars: [],
      message:
        'Firebase env vars detected, but Firebase Auth & Firestore sync adapters are not yet implemented in this build. Guest Mode (localStorage) remains active.',
    };
  }

  return {
    implemented: false,
    configured: false,
    missingVars,
    message:
      'Firebase Auth & Firestore are not yet implemented or configured. Guest Mode progress is stored locally in this browser.',
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function safeString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function safeFiniteNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : fallback;
}

function safeStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string') : [];
}

function validateRealWorldEntries(raw: unknown): RealWorldPractice[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((entry): entry is Record<string, unknown> => isPlainObject(entry))
    .map((entry) => {
      const titleObj = isPlainObject(entry.title) ? entry.title : {};
      return {
        id: safeString(entry.id, `rw_${Math.random().toString(36).slice(2, 8)}`),
        skillId: safeString(entry.skillId, 'U1-S01'),
        title: {
          bn: safeString(titleObj.bn, 'বাস্তব অনুশীলন'),
          en: safeString(titleObj.en, 'Real-world practice'),
        },
        notes: safeString(entry.notes),
        completedAt: safeString(entry.completedAt, new Date().toISOString()),
        supervisionConfirmed: Boolean(entry.supervisionConfirmed),
        selfReflection: safeString(entry.selfReflection),
        verificationStatus: 'self_reported' as const,
      };
    });
}

const VALID_PRODUCT_IDS = new Set(SHOP_PRODUCTS.map((p) => p.id));
const VALID_NODE_IDS = new Set(Object.keys(SHOP_DIALOGUE_TREE));
const VALID_MISSION_EVENTS = new Set([
  'MISSION_STARTED',
  'ENTERED_SHOP',
  'EXPLORED_SHELF',
  'INSPECTED_PRODUCT',
  'SELECTED_PRODUCT',
  'GREETED_SHOPKEEPER',
  'ASKED_AVAILABILITY',
  'ASKED_PRICE',
  'ASKED_FOLLOW_UP',
  'ASKED_CLARIFICATION',
  'USED_POLITE_CLOSING',
  'DECISION_BUY',
  'DECISION_COMPARE',
  'DECISION_LEAVE',
  'SUBMITTED_REFLECTION',
  'ANSWERED_CHALLENGE',
  'INTERACTED_BENCH',
  'AI_DIALOGUE_TURN',
]);
const VALID_MISSION_STATES = new Set([
  'NOT_STARTED',
  'ENTER_SHOP',
  'EXPLORE_SHOP',
  'FIND_PRODUCT',
  'SPEAK_TO_SHOPKEEPER',
  'ASK_PRICE',
  'MAKE_DECISION',
  'REFLECTION',
  'KNOWLEDGE_CHALLENGE',
  'COMPLETED',
]);
const VALID_SR_EVENTS = new Set([
  'SCENARIO_STARTED',
  'ENTERED_ROOM',
  'OBSERVED_MODERATOR',
  'OBSERVED_PARTICIPANT_A',
  'OBSERVED_PARTICIPANT_B',
  'IDENTIFIED_ARGUMENTS',
  'ASKED_PARTICIPANT_QUESTION',
  'SWITCHED_SPEAKER',
  'PRESENTED_ARGUMENT',
  'RESPONDED_COUNTERPOINT',
  'CONNECTED_PERSPECTIVES',
  'SUBMITTED_REFLECTION',
  'AI_ROLEPLAY_TURN',
]);
const VALID_SR_STATES = new Set([
  'NOT_STARTED',
  'ENTER_ROOM',
  'OBSERVE_DISCUSSION',
  'IDENTIFY_ARGUMENTS',
  'QUESTION_PARTICIPANT',
  'PRESENT_ARGUMENT',
  'RESPOND_TO_COUNTERPOINT',
  'CONNECT_PERSPECTIVES',
  'REFLECTION',
  'COMPLETED',
]);
const VALID_SR_QUESTION_IDS = new Set(
  Object.values(SMART_ROOM_NPCS).flatMap((npc) => npc.followUpResponses.map((r) => r.id)),
);

function sanitizeQuizMap(
  raw: unknown,
  questions: Array<{ id: string; options: Array<{ id: string }> }>,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!isPlainObject(raw)) return out;
  for (const q of questions) {
    const val = raw[q.id];
    if (typeof val === 'string' && q.options.some((o) => o.id === val)) {
      out[q.id] = val;
    }
  }
  return out;
}

function validateActiveShopSession(raw: unknown): ActiveShopSession | null {
  if (!isPlainObject(raw) || !isPlainObject(raw.attempt)) return null;
  const att = raw.attempt;
  if (att.missionId !== FIRST_SHOP_MISSION_ID || typeof att.attemptId !== 'string') return null;

  const selectedProductId =
    typeof att.selectedProductId === 'string' && VALID_PRODUCT_IDS.has(att.selectedProductId)
      ? att.selectedProductId
      : undefined;

  const rawNodeId = safeString(raw.currentNodeId, 'root');
  const currentNodeId = VALID_NODE_IDS.has(rawNodeId) ? rawNodeId : 'root';

  return {
    attempt: {
      attemptId: att.attemptId,
      missionId: att.missionId,
      state:
        typeof att.state === 'string' && VALID_MISSION_STATES.has(att.state)
          ? (att.state as ActiveShopSession['attempt']['state'])
          : 'ENTER_SHOP',
      startedAt: safeString(att.startedAt, new Date().toISOString()),
      completedAt: typeof att.completedAt === 'string' ? att.completedAt : undefined,
      selectedProductId,
      events: Array.isArray(att.events)
        ? att.events.filter(
            (e): e is ActiveShopSession['attempt']['events'][number] =>
              isPlainObject(e) &&
              typeof e.type === 'string' &&
              VALID_MISSION_EVENTS.has(e.type) &&
              typeof e.timestamp === 'string',
          )
        : [],
      reflectionAnswers: sanitizeQuizMap(att.reflectionAnswers, REFLECTION_QUESTIONS),
      challengeAnswers: sanitizeQuizMap(att.challengeAnswers, KNOWLEDGE_CHALLENGE_QUESTIONS),
      xpAwarded: safeFiniteNumber(att.xpAwarded, 0),
      dialogueModeUsed: att.dialogueModeUsed === 'hybrid_gemini' ? 'hybrid_gemini' : 'deterministic',
    },
    currentNodeId,
    chatLog: Array.isArray(raw.chatLog)
      ? raw.chatLog
          .filter(
            (m): m is ActiveShopSession['chatLog'][number] =>
              isPlainObject(m) && (m.role === 'npc' || m.role === 'user') && typeof m.text === 'string',
          )
          .slice(-60)
      : [],
    reflectionDraft: sanitizeQuizMap(raw.reflectionDraft, REFLECTION_QUESTIONS),
    challengeDraft: sanitizeQuizMap(raw.challengeDraft, KNOWLEDGE_CHALLENGE_QUESTIONS),
    updatedAt: safeString(raw.updatedAt, new Date().toISOString()),
  };
}

function validateSmartRoomAttempt(raw: unknown): SmartRoomAttempt | null {
  if (
    !isPlainObject(raw) ||
    typeof raw.attemptId !== 'string' ||
    raw.scenarioId !== SMART_ROOM_SEMINAR_ID
  ) {
    return null;
  }
  const draft = isPlainObject(raw.argumentDraft) ? raw.argumentDraft : {};
  const uniqueVisited = getUniqueObservedNpcs(raw.visitedNpcIds);
  const uniqueObservedSet = new Set(uniqueVisited);

  const validAskedQuestionIds = Array.from(
    new Set(
      safeStringArray(raw.askedQuestionIds).filter((qid) => {
        if (!VALID_SR_QUESTION_IDS.has(qid)) return false;
        return Object.entries(SMART_ROOM_NPCS).some(
          ([npcId, npc]) =>
            uniqueObservedSet.has(npcId as SmartRoomAttempt['activeNpcId']) &&
            npc.followUpResponses.some((r) => r.id === qid),
        );
      }),
    ),
  );

  const counterpointChoiceId =
    typeof raw.counterpointChoiceId === 'string' &&
    COUNTERPOINT_PROMPT.choices.some((c) => c.id === raw.counterpointChoiceId)
      ? raw.counterpointChoiceId
      : undefined;

  const synthesisChoiceId =
    typeof raw.synthesisChoiceId === 'string' &&
    SYNTHESIS_OPTIONS.some((o) => o.id === raw.synthesisChoiceId)
      ? raw.synthesisChoiceId
      : undefined;

  const candidate: SmartRoomAttempt = {
    attemptId: raw.attemptId,
    scenarioId: SMART_ROOM_SEMINAR_ID,
    state:
      typeof raw.state === 'string' && VALID_SR_STATES.has(raw.state)
        ? (raw.state as SmartRoomAttempt['state'])
        : 'ENTER_ROOM',
    startedAt: safeString(raw.startedAt, new Date().toISOString()),
    completedAt: typeof raw.completedAt === 'string' ? raw.completedAt : undefined,
    activeNpcId:
      raw.activeNpcId === 'participant_a' || raw.activeNpcId === 'participant_b'
        ? raw.activeNpcId
        : 'moderator',
    visitedNpcIds: uniqueVisited,
    events: Array.isArray(raw.events)
      ? raw.events.filter(
          (e): e is SmartRoomAttempt['events'][number] =>
            isPlainObject(e) &&
            typeof e.type === 'string' &&
            VALID_SR_EVENTS.has(e.type) &&
            typeof e.timestamp === 'string',
        )
      : [],
    chatHistory: Array.isArray(raw.chatHistory)
      ? raw.chatHistory
          .filter(
            (m): m is SmartRoomAttempt['chatHistory'][number] =>
              isPlainObject(m) && (m.role === 'npc' || m.role === 'user') && typeof m.text === 'string',
          )
          .slice(-80)
      : [],
    argumentChecks: sanitizeQuizMap(raw.argumentChecks, SEMINAR_ARGUMENT_CHECKS),
    askedQuestionIds: validAskedQuestionIds,
    argumentDraft: {
      mainPoint: safeString(draft.mainPoint).slice(0, 350),
      supportingReason: safeString(draft.supportingReason).slice(0, 350),
      exampleOrEvidence: safeString(draft.exampleOrEvidence).slice(0, 350),
      conclusion: safeString(draft.conclusion).slice(0, 280),
    },
    counterpointChoiceId,
    synthesisChoiceId,
    synthesisNote: safeString(raw.synthesisNote).slice(0, 300),
    reflectionAnswers: sanitizeQuizMap(raw.reflectionAnswers, SEMINAR_REFLECTION_QUESTIONS),
    aiFeedbackText: typeof raw.aiFeedbackText === 'string' ? raw.aiFeedbackText.slice(0, 1200) : undefined,
    assessment: undefined,
    xpAwarded: safeFiniteNumber(raw.xpAwarded, 0),
    dialogueModeUsed: raw.dialogueModeUsed === 'hybrid_gemini' ? 'hybrid_gemini' : 'deterministic',
  };

  // Clamp state to what recorded valid evidence actually supports
  candidate.state = deriveNextSmartRoomState(candidate);
  if (candidate.state === 'COMPLETED' && canCompleteSmartRoom(candidate)) {
    candidate.assessment = evaluateSmartRoomAttempt(candidate);
  } else {
    candidate.completedAt = undefined;
  }
  return candidate;
}

function validateSkillLearningMap(raw: unknown): Record<string, SkillLearningProgress> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, SkillLearningProgress> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (!isPlainObject(val)) continue;
    const sanitized = sanitizeSkillLearningProgress(key, val);
    if (sanitized) {
      result[key] = sanitized;
    }
  }
  return result;
}

/**
 * Pure runtime validator & v1 -> v2 schema migrator (testable in Node without window).
 */
export function migrateAndValidateProfile(rawJson: string | null): MigrationResult {
  const base = createDefaultGuestProfile();
  if (!rawJson) {
    return { profile: base, migratedFromV1: false, warning: null };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      profile: base,
      migratedFromV1: false,
      warning: 'Stored data was malformed JSON and could not be parsed. Starting with a clean Guest profile.',
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      profile: base,
      migratedFromV1: false,
      warning: 'Stored data format was incompatible. Starting with a clean Guest profile.',
    };
  }

  const incomingVersion = typeof parsed.schemaVersion === 'number' ? parsed.schemaVersion : 1;
  const migratedFromV1 = incomingVersion < CURRENT_SCHEMA_VERSION;
  const xp = safeFiniteNumber(parsed.xp, 0);

  const profile: UserProfile = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    displayName: safeString(parsed.displayName, 'Guest Learner'),
    mode: 'guest',
    language: parsed.language === 'en' ? 'en' : 'bn',
    xp,
    level: calculateLevel(xp),
    masteryStage: base.masteryStage,
    xpTransactions: Array.isArray(parsed.xpTransactions)
      ? parsed.xpTransactions.filter(
          (tx): tx is UserProfile['xpTransactions'][number] =>
            isPlainObject(tx) && typeof tx.id === 'string' && typeof tx.amount === 'number',
        )
      : [],
    missionHistory: Array.isArray(parsed.missionHistory)
      ? parsed.missionHistory.filter(
          (m): m is UserProfile['missionHistory'][number] =>
            isPlainObject(m) && typeof m.attemptId === 'string' && typeof m.missionId === 'string',
        )
      : [],
    smartRoomHistory: Array.isArray(parsed.smartRoomHistory)
      ? parsed.smartRoomHistory
          .map((sr) => validateSmartRoomAttempt(sr))
          .filter((sr): sr is SmartRoomAttempt => sr !== null)
      : [],
    voicePracticeHistory: Array.isArray(parsed.voicePracticeHistory)
      ? parsed.voicePracticeHistory
          .map((rec) => sanitizeVoicePracticeRecord(rec))
          .filter((rec): rec is VoicePracticeRecord => rec !== null)
          .slice(0, 60)
      : [],
    simulationMastery: isPlainObject(parsed.simulationMastery)
      ? (parsed.simulationMastery as UserProfile['simulationMastery'])
      : {},
    realWorldPractice: validateRealWorldEntries(parsed.realWorldPractice),
    unlockedAchievementIds: safeStringArray(parsed.unlockedAchievementIds),
    skillScores: { ...base.skillScores },
    skillScoreEvidence: { ...base.skillScoreEvidence },
    completedLabChallengeIds: safeStringArray(parsed.completedLabChallengeIds),
    recentlyPractisedSkillIds: safeStringArray(parsed.recentlyPractisedSkillIds),
    activeShopSession: validateActiveShopSession(parsed.activeShopSession),
    activeSmartRoomAttempt: validateSmartRoomAttempt(parsed.activeSmartRoomAttempt),
    skillLearningProgress: validateSkillLearningMap(parsed.skillLearningProgress),
    updatedAt: safeString(parsed.updatedAt, new Date().toISOString()),
  };

  const recomputed = recomputeSkillScores(profile);
  profile.skillScores = recomputed.scores;
  profile.skillScoreEvidence = recomputed.evidence;
  profile.masteryStage = calculateMasteryStage(profile);

  return {
    profile,
    migratedFromV1,
    warning: null,
  };
}

export function loadGuestProfileWithMeta(): MigrationResult {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { profile: createDefaultGuestProfile(), migratedFromV1: false, warning: null };
    }
    const rawV2 = window.localStorage.getItem(STORAGE_KEY_V2);
    if (rawV2) {
      return migrateAndValidateProfile(rawV2);
    }
    const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY_V1);
    if (rawV1) {
      const migrated = migrateAndValidateProfile(rawV1);
      if (migrated.warning === null) {
        saveGuestProfile(migrated.profile);
      } else {
        // Preserve raw backup instead of silently overwriting unrecoverable data
        window.localStorage.setItem(`${LEGACY_STORAGE_KEY_V1}_backup`, rawV1);
      }
      return { ...migrated, migratedFromV1: true };
    }
    return { profile: createDefaultGuestProfile(), migratedFromV1: false, warning: null };
  } catch {
    return {
      profile: createDefaultGuestProfile(),
      migratedFromV1: false,
      warning: 'Could not read browser storage. Running in temporary Guest Mode.',
    };
  }
}

export function loadGuestProfile(): UserProfile {
  return loadGuestProfileWithMeta().profile;
}

export function saveGuestProfile(profile: UserProfile): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(
      STORAGE_KEY_V2,
      JSON.stringify({ ...profile, schemaVersion: CURRENT_SCHEMA_VERSION }),
    );
    return true;
  } catch {
    return false;
  }
}

export function resetGuestProfile(): UserProfile {
  const fresh = createDefaultGuestProfile();
  saveGuestProfile(fresh);
  return fresh;
}
