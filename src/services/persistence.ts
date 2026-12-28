import {
  CURRENT_SCHEMA_VERSION,
  calculateLevel,
  calculateMasteryStage,
  createDefaultGuestProfile,
  recomputeSkillScores,
} from '../game/progressionEngine';
import type {
  ActiveShopSession,
  RealWorldPractice,
  SkillLearningProgress,
  SmartRoomAttempt,
  UserProfile,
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

function validateActiveShopSession(raw: unknown): ActiveShopSession | null {
  if (!isPlainObject(raw) || !isPlainObject(raw.attempt)) return null;
  const att = raw.attempt;
  if (typeof att.missionId !== 'string' || typeof att.attemptId !== 'string') return null;
  return {
    attempt: {
      attemptId: att.attemptId,
      missionId: att.missionId,
      state: typeof att.state === 'string' ? (att.state as ActiveShopSession['attempt']['state']) : 'ENTER_SHOP',
      startedAt: safeString(att.startedAt, new Date().toISOString()),
      completedAt: typeof att.completedAt === 'string' ? att.completedAt : undefined,
      selectedProductId: typeof att.selectedProductId === 'string' ? att.selectedProductId : undefined,
      events: Array.isArray(att.events)
        ? att.events.filter((e): e is ActiveShopSession['attempt']['events'][number] => isPlainObject(e) && typeof e.type === 'string' && typeof e.timestamp === 'string')
        : [],
      reflectionAnswers: isPlainObject(att.reflectionAnswers)
        ? (att.reflectionAnswers as Record<string, string>)
        : {},
      challengeAnswers: isPlainObject(att.challengeAnswers)
        ? (att.challengeAnswers as Record<string, string>)
        : {},
      xpAwarded: safeFiniteNumber(att.xpAwarded, 0),
      dialogueModeUsed: att.dialogueModeUsed === 'hybrid_gemini' ? 'hybrid_gemini' : 'deterministic',
    },
    currentNodeId: safeString(raw.currentNodeId, 'root'),
    chatLog: Array.isArray(raw.chatLog)
      ? raw.chatLog.filter(
          (m): m is ActiveShopSession['chatLog'][number] =>
            isPlainObject(m) && (m.role === 'npc' || m.role === 'user') && typeof m.text === 'string',
        )
      : [],
    reflectionDraft: isPlainObject(raw.reflectionDraft)
      ? (raw.reflectionDraft as Record<string, string>)
      : {},
    challengeDraft: isPlainObject(raw.challengeDraft)
      ? (raw.challengeDraft as Record<string, string>)
      : {},
    updatedAt: safeString(raw.updatedAt, new Date().toISOString()),
  };
}

function validateSmartRoomAttempt(raw: unknown): SmartRoomAttempt | null {
  if (!isPlainObject(raw) || typeof raw.attemptId !== 'string' || typeof raw.scenarioId !== 'string') {
    return null;
  }
  const draft = isPlainObject(raw.argumentDraft) ? raw.argumentDraft : {};
  return {
    attemptId: raw.attemptId,
    scenarioId: raw.scenarioId,
    state: typeof raw.state === 'string' ? (raw.state as SmartRoomAttempt['state']) : 'ENTER_ROOM',
    startedAt: safeString(raw.startedAt, new Date().toISOString()),
    completedAt: typeof raw.completedAt === 'string' ? raw.completedAt : undefined,
    activeNpcId:
      raw.activeNpcId === 'participant_a' || raw.activeNpcId === 'participant_b'
        ? raw.activeNpcId
        : 'moderator',
    visitedNpcIds: Array.isArray(raw.visitedNpcIds)
      ? raw.visitedNpcIds.filter(
          (id): id is SmartRoomAttempt['visitedNpcIds'][number] =>
            id === 'moderator' || id === 'participant_a' || id === 'participant_b',
        )
      : [],
    events: Array.isArray(raw.events)
      ? raw.events.filter((e): e is SmartRoomAttempt['events'][number] => isPlainObject(e) && typeof e.type === 'string' && typeof e.timestamp === 'string')
      : [],
    chatHistory: Array.isArray(raw.chatHistory)
      ? raw.chatHistory.filter(
          (m): m is SmartRoomAttempt['chatHistory'][number] =>
            isPlainObject(m) && (m.role === 'npc' || m.role === 'user') && typeof m.text === 'string',
        )
      : [],
    argumentChecks: isPlainObject(raw.argumentChecks)
      ? (raw.argumentChecks as Record<string, string>)
      : {},
    askedQuestionIds: safeStringArray(raw.askedQuestionIds),
    argumentDraft: {
      mainPoint: safeString(draft.mainPoint),
      supportingReason: safeString(draft.supportingReason),
      exampleOrEvidence: safeString(draft.exampleOrEvidence),
      conclusion: safeString(draft.conclusion),
    },
    counterpointChoiceId:
      typeof raw.counterpointChoiceId === 'string' ? raw.counterpointChoiceId : undefined,
    synthesisChoiceId: typeof raw.synthesisChoiceId === 'string' ? raw.synthesisChoiceId : undefined,
    synthesisNote: safeString(raw.synthesisNote),
    reflectionAnswers: isPlainObject(raw.reflectionAnswers)
      ? (raw.reflectionAnswers as Record<string, string>)
      : {},
    aiFeedbackText: typeof raw.aiFeedbackText === 'string' ? raw.aiFeedbackText : undefined,
    assessment: isPlainObject(raw.assessment)
      ? (raw.assessment as unknown as SmartRoomAttempt['assessment'])
      : undefined,
    xpAwarded: safeFiniteNumber(raw.xpAwarded, 0),
    dialogueModeUsed: raw.dialogueModeUsed === 'hybrid_gemini' ? 'hybrid_gemini' : 'deterministic',
  };
}

function validateSkillLearningMap(raw: unknown): Record<string, SkillLearningProgress> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, SkillLearningProgress> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (!isPlainObject(val) || typeof val.skillId !== 'string') continue;
    result[key] = {
      skillId: val.skillId,
      currentStage:
        typeof val.currentStage === 'string'
          ? (val.currentStage as SkillLearningProgress['currentStage'])
          : 'introduction',
      completedStages: Array.isArray(val.completedStages)
        ? (val.completedStages.filter((s) => typeof s === 'string') as SkillLearningProgress['completedStages'])
        : [],
      guidedPracticeAnswers: isPlainObject(val.guidedPracticeAnswers)
        ? (val.guidedPracticeAnswers as Record<string, string>)
        : {},
      simulationChoiceId: typeof val.simulationChoiceId === 'string' ? val.simulationChoiceId : undefined,
      challengeQuestionId: typeof val.challengeQuestionId === 'string' ? val.challengeQuestionId : undefined,
      masteryAnswers: isPlainObject(val.masteryAnswers)
        ? (val.masteryAnswers as Record<string, string>)
        : {},
      reflectionText: safeString(val.reflectionText),
      adaptiveAnswerId: typeof val.adaptiveAnswerId === 'string' ? val.adaptiveAnswerId : undefined,
      realMissionNote: safeString(val.realMissionNote),
      realMissionConfirmed: Boolean(val.realMissionConfirmed),
      masteryScore:
        typeof val.masteryScore === 'number' && Number.isFinite(val.masteryScore)
          ? val.masteryScore
          : null,
      completedAt: typeof val.completedAt === 'string' ? val.completedAt : undefined,
      xpAwarded: safeFiniteNumber(val.xpAwarded, 0),
      updatedAt: safeString(val.updatedAt, new Date().toISOString()),
    };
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
