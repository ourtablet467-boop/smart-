import { FIRST_SHOP_MISSION } from '../data/shopMission';
import { SMART_ROOM_SEMINAR_ID } from '../data/smartRoomScenario';
import { U3_S06_SKILL_ID } from '../data/u3s06LearningContent';
import type {
  CompletionAwardStatus,
  MasteryStageId,
  MissionAttempt,
  RealWorldPractice,
  SkillLearningProgress,
  SkillScoreKey,
  SkillScoreEvidenceStatus,
  SmartRoomAttempt,
  UserProfile,
  VoicePracticeRecord,
} from '../types/domain';
import { canCompleteMission, evaluateMissionAttempt, hasEvent } from './missionEngine';
import { validateCourseCompletion } from './skillCourseEngine';
import { canCompleteSmartRoom, evaluateSmartRoomAttempt } from './smartRoomEngine';
import { sanitizeVoicePracticeRecord } from './voiceLabEngine';

export const CURRENT_SCHEMA_VERSION = 2;
export const XP_PER_LEVEL = 200;

export function calculateLevel(xp: number): number {
  return Math.max(1, Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1);
}

export function xpProgressInLevel(xp: number): {
  current: number;
  needed: number;
  percent: number;
} {
  const safeXp = Math.max(0, xp);
  const current = safeXp % XP_PER_LEVEL;
  return {
    current,
    needed: XP_PER_LEVEL,
    percent: Math.min(100, Math.round((current / XP_PER_LEVEL) * 100)),
  };
}

/**
 * Counts DISTINCT completed mission & scenario IDs (never counts replays as separate mastery).
 */
export function countDistinctCompletedScenarios(
  profile: Pick<UserProfile, 'missionHistory' | 'smartRoomHistory'>,
): number {
  const ids = new Set<string>();
  for (const m of profile.missionHistory) {
    if (m.state === 'COMPLETED') ids.add(`mission:${m.missionId}`);
  }
  for (const sr of profile.smartRoomHistory ?? []) {
    if (sr.state === 'COMPLETED') ids.add(`smart_room:${sr.scenarioId}`);
  }
  return ids.size;
}

/**
 * Mastery stage progression grounded in DISTINCT scenarios & self-reported real-world logs.
 * Replaying the same mission multiple times cannot unlock Adaptive Master.
 */
export function calculateMasteryStage(
  profile: Pick<
    UserProfile,
    'missionHistory' | 'smartRoomHistory' | 'simulationMastery' | 'realWorldPractice' | 'completedLabChallengeIds'
  >,
): MasteryStageId {
  const distinctCompleted = countDistinctCompletedScenarios(profile);
  const realWorldCount = profile.realWorldPractice.length;
  const simEntries = Object.keys(profile.simulationMastery).length;
  const labDone = profile.completedLabChallengeIds.length;

  const bestScores = Object.values(profile.simulationMastery)
    .map((m) => m.bestScore ?? 0)
    .filter((s) => s > 0);
  const avgBest =
    bestScores.length > 0 ? bestScores.reduce((a, b) => a + b, 0) / bestScores.length : 0;

  if (distinctCompleted >= 2 && realWorldCount >= 2 && labDone >= 1 && avgBest >= 80) {
    return 'adaptive_master';
  }
  if (distinctCompleted >= 1 && realWorldCount >= 1) {
    return 'practitioner';
  }
  if (distinctCompleted >= 1) {
    return 'simulator';
  }
  if (simEntries >= 1 || labDone >= 1) {
    return 'explorer';
  }
  return 'observer';
}

export function createDefaultGuestProfile(): UserProfile {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    displayName: 'Guest Learner',
    mode: 'guest',
    language: 'bn',
    xp: 0,
    level: 1,
    masteryStage: 'observer',
    xpTransactions: [],
    missionHistory: [],
    smartRoomHistory: [],
    voicePracticeHistory: [],
    simulationMastery: {},
    realWorldPractice: [],
    unlockedAchievementIds: [],
    skillScores: {
      practicalIq: null,
      socialIq: null,
      situationalIq: null,
      presentationIq: null,
      adaptability: null,
    },
    skillScoreEvidence: {
      practicalIq: 'not_assessed',
      socialIq: 'not_assessed',
      situationalIq: 'not_assessed',
      presentationIq: 'not_assessed',
      adaptability: 'not_assessed',
    },
    completedLabChallengeIds: [],
    recentlyPractisedSkillIds: [],
    activeShopSession: null,
    activeSmartRoomAttempt: null,
    skillLearningProgress: {},
    updatedAt: new Date().toISOString(),
  };
}

function hasXpTransaction(profile: UserProfile, txId: string): boolean {
  return profile.xpTransactions.some((t) => t.id === txId);
}

/**
 * Recomputes honest educational Skill Scores AND evidence status tiers:
 * - 'not_assessed' when zero relevant scenarios exist
 * - 'provisional' when based on a single narrow scenario
 * - 'assessed' when supported by multiple distinct scenarios
 */
export function recomputeSkillScores(profile: UserProfile): {
  scores: Record<SkillScoreKey, number | null>;
  evidence: Record<SkillScoreKey, SkillScoreEvidenceStatus>;
} {
  const shopCompleted = profile.missionHistory.filter(
    (m) => m.state === 'COMPLETED' && m.assessment,
  );
  const smartRoomCompleted = (profile.smartRoomHistory ?? []).filter(
    (sr) => sr.state === 'COMPLETED' && sr.assessment,
  );

  // Use best/latest score per distinct mission ID so replaying doesn't overweight one scenario
  const latestByMission = new Map<string, MissionAttempt>();
  for (const m of shopCompleted) {
    if (!latestByMission.has(m.missionId)) latestByMission.set(m.missionId, m);
  }
  const latestByRoom = new Map<string, SmartRoomAttempt>();
  for (const sr of smartRoomCompleted) {
    if (!latestByRoom.has(sr.scenarioId)) latestByRoom.set(sr.scenarioId, sr);
  }

  const uniqueMissions = Array.from(latestByMission.values());
  const uniqueRooms = Array.from(latestByRoom.values());
  const distinctMissionCount = uniqueMissions.length;
  const distinctRoomCount = uniqueRooms.length;

  const avgShopDim = (
    key: 'communication' | 'questioning' | 'situational_awareness' | 'decision_making',
  ): number | null => {
    const vals = uniqueMissions
      .map((a) => a.assessment?.dimensions.find((d) => d.key === key)?.score)
      .filter((n): n is number => typeof n === 'number');
    return vals.length > 0 ? Math.round(vals.reduce((s, n) => s + n, 0) / vals.length) : null;
  };

  const avgRoomDim = (
    key:
      | 'active_listening'
      | 'question_quality'
      | 'idea_connection'
      | 'reasoning_clarity'
      | 'respectful_disagreement'
      | 'adaptability',
  ): number | null => {
    const vals = uniqueRooms
      .map((r) => r.assessment?.dimensions.find((d) => d.key === key)?.score)
      .filter((n): n is number => typeof n === 'number');
    return vals.length > 0 ? Math.round(vals.reduce((s, n) => s + n, 0) / vals.length) : null;
  };

  const avgNonNull = (vals: Array<number | null>): number | null => {
    const valid = vals.filter((v): v is number => typeof v === 'number');
    return valid.length > 0 ? Math.round(valid.reduce((s, n) => s + n, 0) / valid.length) : null;
  };

  // Practical IQ: shop decision + situational awareness + validated practical courses (U4-S01, U5-S01)
  const u4Progress = profile.skillLearningProgress?.['U4-S01'];
  const u4Check = u4Progress ? validateCourseCompletion(u4Progress) : null;
  const hasValidU4Course = Boolean(u4Check?.valid && u4Check.computedMasteryScore !== null);

  const u5Progress = profile.skillLearningProgress?.['U5-S01'];
  const u5Check = u5Progress ? validateCourseCompletion(u5Progress) : null;
  const hasValidU5Course = Boolean(u5Check?.valid && u5Check.computedMasteryScore !== null);

  const practicalIq = avgNonNull([
    avgShopDim('decision_making'),
    avgShopDim('situational_awareness'),
    hasValidU4Course ? u4Check!.computedMasteryScore : null,
    hasValidU5Course ? u5Check!.computedMasteryScore : null,
  ]);
  const practicalSources =
    distinctMissionCount + (hasValidU4Course ? 1 : 0) + (hasValidU5Course ? 1 : 0);
  const practicalEvidence: SkillScoreEvidenceStatus =
    practicalSources >= 2 ? 'assessed' : practicalSources === 1 ? 'provisional' : 'not_assessed';

  // Social IQ: shop comm/questioning + Smart Room listening/questioning/respectful disagreement
  const socialIq = avgNonNull([
    avgShopDim('communication'),
    avgShopDim('questioning'),
    avgRoomDim('active_listening'),
    avgRoomDim('question_quality'),
    avgRoomDim('respectful_disagreement'),
  ]);
  const socialSources = distinctMissionCount + distinctRoomCount;
  const socialEvidence: SkillScoreEvidenceStatus =
    socialSources >= 2 ? 'assessed' : socialSources === 1 ? 'provisional' : 'not_assessed';

  // Situational IQ: shop situational awareness + Smart Room idea connection
  const situationalIq = avgNonNull([
    avgShopDim('situational_awareness'),
    avgRoomDim('idea_connection'),
  ]);
  const situationalEvidence: SkillScoreEvidenceStatus =
    socialSources >= 2 ? 'assessed' : socialSources === 1 ? 'provisional' : 'not_assessed';

  // Presentation IQ: computed strictly from validated learning evidence (NEVER mic permission or duration alone)
  const u3Progress = profile.skillLearningProgress?.[U3_S06_SKILL_ID];
  const u3Check = u3Progress ? validateCourseCompletion(u3Progress) : null;
  const hasValidU3Course = Boolean(u3Check?.valid && u3Check.computedMasteryScore !== null);
  const presentationIq = hasValidU3Course ? u3Check!.computedMasteryScore : null;
  const presentationEvidence: SkillScoreEvidenceStatus = !hasValidU3Course
    ? 'not_assessed'
    : distinctRoomCount >= 1
      ? 'assessed'
      : 'provisional';

  // Adaptability: derived only from Smart Room adaptability / multiple distinct scenarios
  const roomAdapt = avgRoomDim('adaptability');
  const adaptability = roomAdapt;
  const adaptabilityEvidence: SkillScoreEvidenceStatus =
    roomAdapt === null
      ? 'not_assessed'
      : distinctRoomCount + distinctMissionCount >= 2
        ? 'assessed'
        : 'provisional';

  return {
    scores: {
      practicalIq,
      socialIq,
      situationalIq,
      presentationIq,
      adaptability,
    },
    evidence: {
      practicalIq: practicalEvidence,
      socialIq: socialEvidence,
      situationalIq: situationalEvidence,
      presentationIq: presentationEvidence,
      adaptability: adaptabilityEvidence,
    },
  };
}

export function completeMissionAndAwardXp(
  profile: UserProfile,
  attempt: MissionAttempt,
  xpReward: number = FIRST_SHOP_MISSION.xpReward,
  skillIds: string[] = FIRST_SHOP_MISSION.skillIds,
): { profile: UserProfile; finalizedAttempt: MissionAttempt; xpNewlyAwarded: number } {
  if (!canCompleteMission(attempt)) {
    throw new Error(
      'Cannot complete mission: required objectives (enter shop, explore shelf, valid product, shopkeeper interaction, price check, decision, reflection, challenge) are incomplete.',
    );
  }

  const now = new Date().toISOString();
  const assessment = evaluateMissionAttempt(attempt);

  // Strictly idempotent XP award per mission ID
  const txId = `mission:${attempt.missionId}`;
  const alreadyAwarded = hasXpTransaction(profile, txId);
  const xpNewlyAwarded = alreadyAwarded ? 0 : xpReward;

  const finalizedAttempt: MissionAttempt = {
    ...attempt,
    state: 'COMPLETED',
    completedAt: now,
    assessment,
    xpAwarded: xpNewlyAwarded,
  };

  const nextTransactions = alreadyAwarded
    ? profile.xpTransactions
    : [
        ...profile.xpTransactions,
        {
          id: txId,
          sourceType: 'mission' as const,
          sourceId: attempt.missionId,
          amount: xpNewlyAwarded,
          timestamp: now,
          note: `Completed mission ${attempt.missionId}`,
        },
      ];

  const nextXp = profile.xp + xpNewlyAwarded;
  const nextSimulationMastery = { ...profile.simulationMastery };

  for (const skillId of skillIds) {
    const existing = nextSimulationMastery[skillId] ?? {
      skillId,
      attemptsCount: 0,
      bestScore: null,
      completedMissions: [],
      stageReached: 'none' as const,
    };
    const nextCompletedMissions = existing.completedMissions.includes(attempt.missionId)
      ? existing.completedMissions
      : [...existing.completedMissions, attempt.missionId];
    nextSimulationMastery[skillId] = {
      ...existing,
      attemptsCount: existing.attemptsCount + 1,
      bestScore:
        existing.bestScore === null
          ? assessment.overallScore
          : Math.max(existing.bestScore, assessment.overallScore),
      completedMissions: nextCompletedMissions,
      lastPractisedAt: now,
      stageReached: 'simulator',
    };
  }

  const unlocked = new Set(profile.unlockedAchievementIds);
  if (attempt.missionId === FIRST_SHOP_MISSION.id) {
    unlocked.add('first_shop_complete');
  }
  if (hasEvent(attempt, 'ASKED_FOLLOW_UP') || hasEvent(attempt, 'ASKED_CLARIFICATION')) {
    unlocked.add('curious_questioner');
  }

  const updatedProfile: UserProfile = {
    ...profile,
    xp: nextXp,
    level: calculateLevel(nextXp),
    xpTransactions: nextTransactions,
    missionHistory: [finalizedAttempt, ...profile.missionHistory],
    simulationMastery: nextSimulationMastery,
    unlockedAchievementIds: Array.from(unlocked),
    recentlyPractisedSkillIds: Array.from(
      new Set([...skillIds, ...profile.recentlyPractisedSkillIds]),
    ).slice(0, 8),
    activeShopSession: null,
    updatedAt: now,
  };

  const recomputed = recomputeSkillScores(updatedProfile);
  updatedProfile.skillScores = recomputed.scores;
  updatedProfile.skillScoreEvidence = recomputed.evidence;
  updatedProfile.masteryStage = calculateMasteryStage(updatedProfile);

  return { profile: updatedProfile, finalizedAttempt, xpNewlyAwarded };
}

export function completeSmartRoomAndAwardXp(
  profile: UserProfile,
  attempt: SmartRoomAttempt,
  xpReward: number,
  skillIds: string[],
): { profile: UserProfile; xpNewlyAwarded: number; status: CompletionAwardStatus; assessment?: SmartRoomAttempt['assessment'] } {
  if (!attempt || attempt.scenarioId !== SMART_ROOM_SEMINAR_ID) {
    throw new Error(`Invalid Smart Room scenario ID: ${String(attempt?.scenarioId)}`);
  }
  if (!canCompleteSmartRoom(attempt)) {
    throw new Error(
      'Cannot complete Smart Room: required evidence (room entry, all 3 distinct NPCs observed, argument checks, valid question to observed NPC, structured argument, counterpoint, synthesis, reflection) is incomplete.',
    );
  }

  // Always recompute assessment from recorded evidence; never trust caller-supplied assessment
  const recomputedAssessment = evaluateSmartRoomAttempt(attempt);

  const txId = `smart_room:${attempt.scenarioId}`;
  const alreadyAwarded = hasXpTransaction(profile, txId);
  const xpNewlyAwarded = alreadyAwarded ? 0 : Math.max(0, xpReward);
  const status: CompletionAwardStatus = alreadyAwarded ? 'already_awarded' : 'first_completion';
  const now = new Date().toISOString();

  const recordedAttempt: SmartRoomAttempt = {
    ...attempt,
    state: 'COMPLETED',
    assessment: recomputedAssessment,
    xpAwarded: xpNewlyAwarded,
    completedAt: attempt.completedAt ?? now,
  };

  const nextTransactions = alreadyAwarded
    ? profile.xpTransactions
    : [
        ...profile.xpTransactions,
        {
          id: txId,
          sourceType: 'smart_room' as const,
          sourceId: attempt.scenarioId,
          amount: xpNewlyAwarded,
          timestamp: now,
          note: `Completed Smart Room scenario ${attempt.scenarioId}`,
        },
      ];

  const nextSimulationMastery = { ...profile.simulationMastery };
  for (const skillId of skillIds) {
    const existing = nextSimulationMastery[skillId] ?? {
      skillId,
      attemptsCount: 0,
      bestScore: null,
      completedMissions: [],
      stageReached: 'none' as const,
    };
    const marker = `sr:${attempt.scenarioId}`;
    const nextCompletedMissions = existing.completedMissions.includes(marker)
      ? existing.completedMissions
      : [...existing.completedMissions, marker];
    nextSimulationMastery[skillId] = {
      ...existing,
      attemptsCount: existing.attemptsCount + 1,
      bestScore:
        existing.bestScore === null
          ? recomputedAssessment.overallScore
          : Math.max(existing.bestScore, recomputedAssessment.overallScore),
      completedMissions: nextCompletedMissions,
      lastPractisedAt: now,
      stageReached: 'simulator',
    };
  }

  const unlocked = new Set(profile.unlockedAchievementIds);
  if (attempt.scenarioId === SMART_ROOM_SEMINAR_ID) {
    unlocked.add('smart_room_seminar_complete');
  }

  const nextXp = profile.xp + xpNewlyAwarded;
  const updated: UserProfile = {
    ...profile,
    xp: nextXp,
    level: calculateLevel(nextXp),
    xpTransactions: nextTransactions,
    smartRoomHistory: [recordedAttempt, ...(profile.smartRoomHistory ?? [])],
    simulationMastery: nextSimulationMastery,
    unlockedAchievementIds: Array.from(unlocked),
    recentlyPractisedSkillIds: Array.from(
      new Set([...skillIds, ...profile.recentlyPractisedSkillIds]),
    ).slice(0, 8),
    activeSmartRoomAttempt: null,
    updatedAt: now,
  };

  const recomputed = recomputeSkillScores(updated);
  updated.skillScores = recomputed.scores;
  updated.skillScoreEvidence = recomputed.evidence;
  updated.masteryStage = calculateMasteryStage(updated);

  return { profile: updated, xpNewlyAwarded, status, assessment: recomputedAssessment };
}

export function completeSkillLearningPath(
  profile: UserProfile,
  progress: SkillLearningProgress,
  xpReward?: number,
): {
  profile: UserProfile;
  xpNewlyAwarded: number;
  status: CompletionAwardStatus;
  recomputedMasteryScore: number;
  finalizedProgress: SkillLearningProgress;
} {
  const validation = validateCourseCompletion(progress);
  if (!validation.valid || !validation.course || validation.computedMasteryScore === null) {
    throw new Error(
      `Cannot complete skill learning path: ${validation.errors.join(' ')}`,
    );
  }

  const course = validation.course;
  const txId = `skill_path:${course.skillId}`;
  const alreadyAwarded = hasXpTransaction(profile, txId);
  const rewardAmount = typeof xpReward === 'number' && Number.isFinite(xpReward) ? Math.max(0, xpReward) : course.xpReward;
  const xpNewlyAwarded = alreadyAwarded ? 0 : rewardAmount;
  const status: CompletionAwardStatus = alreadyAwarded ? 'already_awarded' : 'first_completion';
  const now = new Date().toISOString();

  // Always trust ONLY the recalculated mastery score and verified stage list
  const recomputedMasteryScore = validation.computedMasteryScore;
  const finalizedProgress: SkillLearningProgress = {
    ...progress,
    skillId: course.skillId,
    completedStages: [...course.orderedStages],
    masteryScore: recomputedMasteryScore,
    completedAt: progress.completedAt ?? now,
    xpAwarded: alreadyAwarded ? (profile.skillLearningProgress[course.skillId]?.xpAwarded ?? 0) : xpNewlyAwarded,
    updatedAt: now,
  };

  const nextTransactions = alreadyAwarded
    ? profile.xpTransactions
    : [
        ...profile.xpTransactions,
        {
          id: txId,
          sourceType: 'skill_path' as const,
          sourceId: course.skillId,
          amount: xpNewlyAwarded,
          timestamp: now,
          note: `Completed 10-stage learning path ${course.skillId}`,
        },
      ];

  const nextSimulationMastery = { ...profile.simulationMastery };
  const existing = nextSimulationMastery[course.skillId] ?? {
    skillId: course.skillId,
    attemptsCount: 0,
    bestScore: null,
    completedMissions: [],
    stageReached: 'none' as const,
  };
  const marker = `skill_path:${course.skillId}`;
  nextSimulationMastery[course.skillId] = {
    ...existing,
    attemptsCount: existing.attemptsCount + 1,
    bestScore:
      existing.bestScore === null
        ? recomputedMasteryScore
        : Math.max(existing.bestScore, recomputedMasteryScore),
    completedMissions: existing.completedMissions.includes(marker)
      ? existing.completedMissions
      : [...existing.completedMissions, marker],
    lastPractisedAt: now,
    stageReached: 'simulator',
  };

  const unlocked = new Set(profile.unlockedAchievementIds);
  if (course.achievementId) {
    unlocked.add(course.achievementId);
  }

  const nextXp = profile.xp + xpNewlyAwarded;
  const updated: UserProfile = {
    ...profile,
    xp: nextXp,
    level: calculateLevel(nextXp),
    xpTransactions: nextTransactions,
    simulationMastery: nextSimulationMastery,
    skillLearningProgress: {
      ...profile.skillLearningProgress,
      [course.skillId]: finalizedProgress,
    },
    unlockedAchievementIds: Array.from(unlocked),
    recentlyPractisedSkillIds: Array.from(
      new Set([course.skillId, ...profile.recentlyPractisedSkillIds]),
    ).slice(0, 8),
    updatedAt: now,
  };

  const recomputed = recomputeSkillScores(updated);
  updated.skillScores = recomputed.scores;
  updated.skillScoreEvidence = recomputed.evidence;
  updated.masteryStage = calculateMasteryStage(updated);
  return {
    profile: updated,
    xpNewlyAwarded,
    status,
    recomputedMasteryScore,
    finalizedProgress,
  };
}

export function completeLabPrototype(
  profile: UserProfile,
  challengeId: string,
  xpReward: number = 40,
  accuracyRatio: number = 1,
): { profile: UserProfile; xpNewlyAwarded: number; qualified: boolean } {
  // Require meaningful accuracy (>= 50%) before awarding XP or marking complete
  if (accuracyRatio < 0.5) {
    return { profile, xpNewlyAwarded: 0, qualified: false };
  }

  const txId = `lab:${challengeId}`;
  const alreadyAwarded = hasXpTransaction(profile, txId);
  const xpNewlyAwarded = alreadyAwarded ? 0 : xpReward;
  const now = new Date().toISOString();

  const nextCompleted = profile.completedLabChallengeIds.includes(challengeId)
    ? profile.completedLabChallengeIds
    : [...profile.completedLabChallengeIds, challengeId];

  const unlocked = new Set(profile.unlockedAchievementIds);
  unlocked.add('evidence_thinker');

  const nextXp = profile.xp + xpNewlyAwarded;
  const updated: UserProfile = {
    ...profile,
    xp: nextXp,
    level: calculateLevel(nextXp),
    xpTransactions: alreadyAwarded
      ? profile.xpTransactions
      : [
          ...profile.xpTransactions,
          {
            id: txId,
            sourceType: 'lab_prototype',
            sourceId: challengeId,
            amount: xpNewlyAwarded,
            timestamp: now,
            note: `Completed lab prototype ${challengeId}`,
          },
        ],
    completedLabChallengeIds: nextCompleted,
    unlockedAchievementIds: Array.from(unlocked),
    recentlyPractisedSkillIds: Array.from(
      new Set(['U2-S01', 'U2-S07', ...profile.recentlyPractisedSkillIds]),
    ).slice(0, 8),
    updatedAt: now,
  };

  updated.masteryStage = calculateMasteryStage(updated);
  return { profile: updated, xpNewlyAwarded, qualified: true };
}

/**
 * Records voluntary real-world practice SEPARATELY as explicitly self-reported.
 */
export function addRealWorldPracticeLog(
  profile: UserProfile,
  entry: Omit<RealWorldPractice, 'id' | 'completedAt' | 'verificationStatus'>,
): UserProfile {
  const now = new Date().toISOString();
  const newLog: RealWorldPractice = {
    ...entry,
    id: `rw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    completedAt: now,
    verificationStatus: 'self_reported',
  };

  const unlocked = new Set(profile.unlockedAchievementIds);
  unlocked.add('real_world_starter');

  const updated: UserProfile = {
    ...profile,
    realWorldPractice: [newLog, ...profile.realWorldPractice],
    unlockedAchievementIds: Array.from(unlocked),
    recentlyPractisedSkillIds: Array.from(
      new Set([entry.skillId, ...profile.recentlyPractisedSkillIds]),
    ).slice(0, 8),
    updatedAt: now,
  };

  updated.masteryStage = calculateMasteryStage(updated);
  return updated;
}

/**
 * Adds a sanitized personal voice practice metadata record (never raw audio blobs).
 * Intentionally does NOT alter XP or Presentation IQ on its own.
 */
export function addVoicePracticeRecord(
  profile: UserProfile,
  record: VoicePracticeRecord,
): UserProfile {
  const sanitized = sanitizeVoicePracticeRecord(record);
  if (!sanitized) return profile;
  const nextHistory = [
    sanitized,
    ...(profile.voicePracticeHistory ?? []).filter((r) => r.id !== sanitized.id),
  ].slice(0, 60);
  return {
    ...profile,
    voicePracticeHistory: nextHistory,
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Deletes one personal voice practice metadata record by ID.
 */
export function deleteVoicePracticeRecord(
  profile: UserProfile,
  recordId: string,
): UserProfile {
  const nextHistory = (profile.voicePracticeHistory ?? []).filter((r) => r.id !== recordId);
  return {
    ...profile,
    voicePracticeHistory: nextHistory,
    updatedAt: new Date().toISOString(),
  };
}
