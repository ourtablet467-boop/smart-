import { useCallback, useEffect, useRef, useState } from 'react';
import { AITrainingView } from './components/AITrainingView';
import { AppShell } from './components/AppShell';
import { ExploreWorldView } from './components/ExploreWorldView';
import { HomeView } from './components/HomeView';
import { MissionsView } from './components/MissionsView';
import { ProfileView } from './components/ProfileView';
import { SkillLearningPlayer } from './components/SkillLearningPlayer';
import { SkillUniverseView } from './components/SkillUniverseView';
import { SmartRoomModal } from './components/SmartRoomModal';
import { getCourseDefinition } from './data/courseRegistry';
import { SMART_ROOM_SEMINAR_META } from './data/smartRoomScenario';
import {
  completeSkillLearningPath,
  completeSmartRoomAndAwardXp,
} from './game/progressionEngine';
import { fetchAiServiceStatus, type AiServiceStatus } from './services/aiService';
import {
  loadGuestProfileWithMeta,
  resetGuestProfile,
  saveGuestProfile,
} from './services/persistence';
import type {
  ActiveShopSession,
  AppSection,
  CompletionAwardResult,
  Language,
  MissionAttempt,
  SkillLearningProgress,
  SmartRoomAttempt,
  UserProfile,
} from './types/domain';

function getInitialSection(): AppSection {
  if (typeof window === 'undefined') return 'home';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 'world';
  return 'home';
}

export default function App() {
  const [bootMeta] = useState(() => loadGuestProfileWithMeta());
  const [profile, setProfile] = useState<UserProfile>(bootMeta.profile);
  const profileRef = useRef<UserProfile>(bootMeta.profile);
  profileRef.current = profile;
  const [storageWarning, setStorageWarning] = useState<string | null>(bootMeta.warning);
  const [activeSection, setActiveSection] = useState<AppSection>(() => getInitialSection());
  const [smartRoomOpen, setSmartRoomOpen] = useState(false);
  const [activeSkillPlayerId, setActiveSkillPlayerId] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState<AiServiceStatus>({
    configured: false,
    status: 'unavailable',
    provider: 'none',
    model: null,
  });

  // Sync document language attribute & dataset state for accessibility & verification
  useEffect(() => {
    document.documentElement.lang = profile.language;
  }, [profile.language]);

  useEffect(() => {
    document.body.dataset.state =
      activeSection === 'world' || smartRoomOpen || activeSkillPlayerId ? 'playing' : 'menu';
    document.body.dataset.section = activeSection;
  }, [activeSection, smartRoomOpen, activeSkillPlayerId]);

  // Persist Guest Mode profile locally on changes
  useEffect(() => {
    saveGuestProfile(profile);
  }, [profile]);

  // Probe optional server-side Gemini availability honestly
  useEffect(() => {
    let active = true;
    fetchAiServiceStatus().then((status) => {
      if (active) setAiStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleLanguage = useCallback((lang: Language) => {
    setProfile((prev) => ({ ...prev, language: lang }));
  }, []);

  const handleMissionComplete = useCallback(
    (
      updatedProfile: UserProfile,
      _finalizedAttempt: MissionAttempt,
      _xpNewlyAwarded: number,
    ) => {
      setProfile(updatedProfile);
    },
    [],
  );

  const handleSaveShopSession = useCallback((session: ActiveShopSession | null) => {
    setProfile((prev) => ({
      ...prev,
      activeShopSession: session,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const handleSaveSmartRoomAttempt = useCallback((attempt: SmartRoomAttempt | null) => {
    setProfile((prev) => ({
      ...prev,
      activeSmartRoomAttempt: attempt,
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const handleCompleteSmartRoom = useCallback(
    (finalizedAttempt: SmartRoomAttempt): CompletionAwardResult => {
      try {
        const res = completeSmartRoomAndAwardXp(
          profileRef.current,
          finalizedAttempt,
          SMART_ROOM_SEMINAR_META.xpReward,
          SMART_ROOM_SEMINAR_META.skillIds,
        );
        profileRef.current = res.profile;
        setProfile(res.profile);
        return {
          xpNewlyAwarded: res.xpNewlyAwarded,
          status: res.status,
        };
      } catch (err) {
        return {
          xpNewlyAwarded: 0,
          status: 'failed',
          error: err instanceof Error ? err.message : 'Smart Room validation failed.',
        };
      }
    },
    [],
  );

  const handleSaveSkillProgress = useCallback((progress: SkillLearningProgress) => {
    setProfile((prev) => {
      const next: UserProfile = {
        ...prev,
        skillLearningProgress: {
          ...prev.skillLearningProgress,
          [progress.skillId]: progress,
        },
        updatedAt: new Date().toISOString(),
      };
      profileRef.current = next;
      return next;
    });
  }, []);

  const handleCompleteSkill = useCallback(
    (progress: SkillLearningProgress): CompletionAwardResult => {
      try {
        const res = completeSkillLearningPath(profileRef.current, progress);
        profileRef.current = res.profile;
        setProfile(res.profile);
        return {
          xpNewlyAwarded: res.xpNewlyAwarded,
          status: res.status,
          recomputedMasteryScore: res.recomputedMasteryScore,
        };
      } catch (err) {
        return {
          xpNewlyAwarded: 0,
          status: 'failed',
          error: err instanceof Error ? err.message : 'Skill completion validation failed.',
        };
      }
    },
    [],
  );

  const handleResetProfile = useCallback(() => {
    const fresh = resetGuestProfile();
    profileRef.current = fresh;
    setProfile(fresh);
    setStorageWarning(null);
  }, []);

  return (
    <>
      <AppShell
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        language={profile.language}
        onToggleLanguage={handleToggleLanguage}
      >
        {storageWarning && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-amber-500/50 bg-amber-950/40 px-4 py-2.5 text-xs text-amber-200">
            <span>{storageWarning}</span>
            <button
              type="button"
              onClick={() => setStorageWarning(null)}
              className="shrink-0 font-semibold text-amber-300 hover:text-white"
            >
              OK
            </button>
          </div>
        )}

        {activeSection === 'home' && (
          <HomeView
            profile={profile}
            language={profile.language}
            aiStatus={aiStatus}
            onNavigate={setActiveSection}
            onEnterWorld={() => setActiveSection('world')}
            onOpenSmartRoom={() => setSmartRoomOpen(true)}
          />
        )}

        {activeSection === 'world' && (
          <ExploreWorldView
            language={profile.language}
            profile={profile}
            aiConfigured={aiStatus.configured}
            initialSession={profile.activeShopSession}
            onSaveSession={handleSaveShopSession}
            onExit={() => setActiveSection('home')}
            onMissionComplete={handleMissionComplete}
            onGoToProfile={() => setActiveSection('profile')}
          />
        )}

        {activeSection === 'skills' && (
          <SkillUniverseView
            language={profile.language}
            profile={profile}
            onEnterWorld={() => setActiveSection('world')}
            onOpenSkillPlayer={(id) => setActiveSkillPlayerId(id)}
          />
        )}

        {activeSection === 'ai_training' && (
          <AITrainingView
            language={profile.language}
            profile={profile}
            aiStatus={aiStatus}
            onEnterWorld={() => setActiveSection('world')}
            onOpenSmartRoom={() => setSmartRoomOpen(true)}
            onOpenSkillPlayer={(id) => setActiveSkillPlayerId(id)}
            onUpdateProfile={setProfile}
          />
        )}

        {activeSection === 'missions' && (
          <MissionsView
            language={profile.language}
            profile={profile}
            onEnterWorld={() => setActiveSection('world')}
            onOpenSmartRoom={() => setSmartRoomOpen(true)}
            onUpdateProfile={setProfile}
          />
        )}

        {activeSection === 'profile' && (
          <ProfileView
            language={profile.language}
            profile={profile}
            onToggleLanguage={handleToggleLanguage}
            onResetProfile={handleResetProfile}
          />
        )}
      </AppShell>

      {/* Full-screen Smart Room Alpha 3D Seminar Overlay */}
      {smartRoomOpen && (
        <SmartRoomModal
          language={profile.language}
          initialAttempt={profile.activeSmartRoomAttempt}
          aiConfigured={aiStatus.configured}
          onSaveAttempt={handleSaveSmartRoomAttempt}
          onComplete={handleCompleteSmartRoom}
          onClose={() => setSmartRoomOpen(false)}
        />
      )}

      {/* Full-screen Reusable 10-Stage Skill Learning Player Overlay */}
      {activeSkillPlayerId && getCourseDefinition(activeSkillPlayerId) && (
        <SkillLearningPlayer
          courseId={activeSkillPlayerId}
          language={profile.language}
          initialProgress={profile.skillLearningProgress?.[activeSkillPlayerId]}
          aiConfigured={aiStatus.configured}
          onSaveProgress={handleSaveSkillProgress}
          onCompleteSkill={handleCompleteSkill}
          onOpenSmartRoom={() => {
            setActiveSkillPlayerId(null);
            setSmartRoomOpen(true);
          }}
          onClose={() => setActiveSkillPlayerId(null)}
        />
      )}
    </>
  );
}
