import { FIRST_SHOP_MISSION } from '../data/shopMission';
import type {
  MasteryStageId,
  MissionAttempt,
  RealWorldPractice,
  SkillScoreKey,
  UserProfile,
} from '../types/domain';
import { canCompleteMission, evaluateMissionAttempt, hasEvent } from './missionEngine';

export const XP_PER_LEVEL = 200;

export function calculateLevel(xp: number): number {
  return Math.max(1, Math.floor(xp / XP_PER_LEVEL) + 1);
}

export function xpProgressInLevel(xp: number): { current: number; needed: number; percent: number } {
  const current = xp % XP_PER_LEVEL;
  return {
    current,
    needed: XP_PER_LEVEL,
    percent: Math.min(100, Math.round((current / XP_PER_LEVEL) * 100)),
  };
}

/**
 * Mastery stage does NOT jump automatically to Practitioner or Adaptive Master from XP alone.
 * Practitioner requires at least 1 separate real-world practice log + virtual simulation experience.
 */
export function calculateMasteryStage(profile: Pick<UserProfile, 'missionHistory' | 'simulationMastery' | 'realWorldPractice' | 'completedLabChallengeIds'>): MasteryStageId {
  const completedMissions = profile.missionHistory.filter((m) => m.state === 'COMPLETED').length;
  const realWorldCount = profile.realWorldPractice.length;
  const simEntries = Object.keys(profile.simulationMastery).length;
  const labDone = profile.completedLabChallengeIds.length;

  // Adaptive Master requires multiple completed real-world logs, simulations, and high-score adaptation
  const bestScores = Object.values(profile.simulationMastery)
    .map((m) => m.bestScore ?? 0)
    .filter((s) => s > 0);
  const avgBest = bestScores.length > 0 ? bestScores.reduce((a, b) => a + b, 0) / bestScores.length : 0;

  if (completedMissions >= 3 && realWorldCount >= 3 && labDone >= 2 && avgBest >= 85) {
    return 'adaptive_master';
  }
  if (completedMissions >= 1 && realWorldCount >= 1) {
    return 'practitioner';
  }
  if (completedMissions >= 1) {
    return 'simulator';
  }
  if (simEntries >= 1 || labDone >= 1) {
    return 'explorer';
  }
  return 'observer';
}

export function createDefaultGuestProfile(): UserProfile {
  return {
    displayName: 'Guest Learner',
    mode: 'guest',
    language: 'bn',
    xp: 0,
    level: 1,
    masteryStage: 'observer',
    xpTransactions: [],
    missionHistory: [],
    simulationMastery: {},
    realWorldPractice: [],
    unlockedAchievementIds: [],
    // Honestly unassessed at start — never invent scores
    skillScores: {
      practicalIq: null,
      socialIq: null,
      situationalIq: null,
      presentationIq: null, // Voice & Presentation Lab not yet implemented
      adaptability: null, // Requires unfamiliar adaptive scenarios
    },
    completedLabChallengeIds: [],
    recentlyPractisedSkillIds: [],
    updatedAt: new Date().toISOString(),
  };
}

function hasXpTransaction(profile: UserProfile, txId: string): boolean {
  return profile.xpTransactions.some((t) => t.id === txId);
}

/**
 * Recomputes honest educational Skill Scores strictly from assessed activities.
 * Leaves Presentation IQ & Adaptability as null ("Not Assessed") until relevant assessments exist.
 */
export function recomputeSkillScores(
  profile: UserProfile,
): Record<SkillScoreKey, number | null> {
  const completedAttempts = profile.missionHistory.filter(
    (m) => m.state === 'COMPLETED' && m.assessment,
  );

  if (completedAttempts.length === 0) {
    return {
      practicalIq: null,
      socialIq: null,
      situationalIq: null,
      presentationIq: null,
      adaptability: null,
    };
  }

  const avgDim = (key: 'communication' | 'questioning' | 'situational_awareness' | 'decision_making') => {
    const scores = completedAttempts
      .map((a) => a.assessment?.dimensions.find((d) => d.key === key)?.score)
      .filter((n): n is number => typeof n === 'number');
    if (scores.length === 0) return null;
    return Math.round(scores.reduce((s, n) => s + n, 0) / scores.length);
  };

  const decision = avgDim('decision_making');
  const comm = avgDim('communication');
  const questioning = avgDim('questioning');
  const situational = avgDim('situational_awareness');

  const practicalIq =
    decision !== null && situational !== null ? Math.round((decision + situational) / 2) : decision;
  const socialIq =
    comm !== null && questioning !== null ? Math.round((comm + questioning) / 2) : comm;

  return {
    practicalIq,
    socialIq,
    situationalIq: situational,
    // Keep strictly unassessed until Voice & Performance Lab and Adaptive Tests exist
    presentationIq: null,
    adaptability: null,
  };
}

export function completeMissionAndAwardXp(
  profile: UserProfile,
  attempt: MissionAttempt,
  xpReward: number = FIRST_SHOP_MISSION.xpReward,
  skillIds: string[] = FIRST_SHOP_MISSION.skillIds,
): { profile: UserProfile; finalizedAttempt: MissionAttempt; xpNewlyAwarded: number } {
  if (!canCompleteMission(attempt)) {
    throw new Error('Cannot complete mission: required steps (decision, reflection, challenge) are incomplete.');
  }

  const now = new Date().toISOString();
  const assessment = evaluateMissionAttempt(attempt);

  // Prevent duplicate XP awards for the same mission ID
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

  const recentSet = new Set([...skillIds, ...profile.recentlyPractisedSkillIds]);

  const updatedProfile: UserProfile = {
    ...profile,
    xp: nextXp,
    level: calculateLevel(nextXp),
    xpTransactions: nextTransactions,
    missionHistory: [finalizedAttempt, ...profile.missionHistory],
    simulationMastery: nextSimulationMastery,
    unlockedAchievementIds: Array.from(unlocked),
    recentlyPractisedSkillIds: Array.from(recentSet).slice(0, 8),
    updatedAt: now,
  };

  updatedProfile.skillScores = recomputeSkillScores(updatedProfile);
  updatedProfile.masteryStage = calculateMasteryStage(updatedProfile);

  return { profile: updatedProfile, finalizedAttempt, xpNewlyAwarded };
}

export function completeLabPrototype(
  profile: UserProfile,
  challengeId: string,
  xpReward: number = 40,
): { profile: UserProfile; xpNewlyAwarded: number } {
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
  return { profile: updated, xpNewlyAwarded };
}

/**
 * Records voluntary real-world practice SEPARATELY from virtual simulation mastery & XP.
 */
export function addRealWorldPracticeLog(
  profile: UserProfile,
  entry: Omit<RealWorldPractice, 'id' | 'completedAt'>,
): UserProfile {
  const now = new Date().toISOString();
  const newLog: RealWorldPractice = {
    ...entry,
    id: `rw_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    completedAt: now,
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
