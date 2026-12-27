import { createDefaultGuestProfile } from '../game/progressionEngine';
import type { UserProfile } from '../types/domain';

const STORAGE_KEY = 'reality_quest_profile_v1';

export interface FirebaseStatus {
  configured: boolean;
  missingVars: string[];
  message: string;
}

/**
 * Honest modular Firebase readiness check.
 * Never hardcodes credentials and never pretends Firebase is connected when env vars are missing.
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
      configured: true,
      missingVars: [],
      message: 'Firebase environment variables detected (cloud adapter ready to wire).',
    };
  }

  return {
    configured: false,
    missingVars,
    message: 'Guest Mode active (localStorage). Cloud sync requires Firebase configuration.',
  };
}

export function loadGuestProfile(): UserProfile {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultGuestProfile();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultGuestProfile();
    }
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    const base = createDefaultGuestProfile();
    return {
      ...base,
      ...parsed,
      skillScores: {
        ...base.skillScores,
        ...(parsed.skillScores ?? {}),
      },
      simulationMastery: parsed.simulationMastery ?? {},
      realWorldPractice: Array.isArray(parsed.realWorldPractice) ? parsed.realWorldPractice : [],
      missionHistory: Array.isArray(parsed.missionHistory) ? parsed.missionHistory : [],
      xpTransactions: Array.isArray(parsed.xpTransactions) ? parsed.xpTransactions : [],
      unlockedAchievementIds: Array.isArray(parsed.unlockedAchievementIds)
        ? parsed.unlockedAchievementIds
        : [],
      completedLabChallengeIds: Array.isArray(parsed.completedLabChallengeIds)
        ? parsed.completedLabChallengeIds
        : [],
      recentlyPractisedSkillIds: Array.isArray(parsed.recentlyPractisedSkillIds)
        ? parsed.recentlyPractisedSkillIds
        : [],
    };
  } catch {
    return createDefaultGuestProfile();
  }
}

export function saveGuestProfile(profile: UserProfile): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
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
