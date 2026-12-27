import { useEffect, useState } from 'react';
import { AITrainingView } from './components/AITrainingView';
import { AppShell } from './components/AppShell';
import { ExploreWorldView } from './components/ExploreWorldView';
import { HomeView } from './components/HomeView';
import { MissionsView } from './components/MissionsView';
import { ProfileView } from './components/ProfileView';
import { SkillUniverseView } from './components/SkillUniverseView';
import { fetchAiServiceStatus } from './services/aiService';
import { loadGuestProfile, resetGuestProfile, saveGuestProfile } from './services/persistence';
import type { AppSection, Language, MissionAttempt, UserProfile } from './types/domain';

function getInitialSection(): AppSection {
  if (typeof window === 'undefined') return 'home';
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return 'world';
  return 'home';
}

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(() => loadGuestProfile());
  const [activeSection, setActiveSection] = useState<AppSection>(() => getInitialSection());
  const [aiConfigured, setAiConfigured] = useState(false);

  // Sync document language attribute & dataset state for accessibility & verification
  useEffect(() => {
    document.documentElement.lang = profile.language;
  }, [profile.language]);

  useEffect(() => {
    document.body.dataset.state = activeSection === 'world' ? 'playing' : 'menu';
    document.body.dataset.section = activeSection;
  }, [activeSection]);

  // Persist Guest Mode profile locally on changes
  useEffect(() => {
    saveGuestProfile(profile);
  }, [profile]);

  // Probe optional server-side Gemini availability honestly
  useEffect(() => {
    let active = true;
    fetchAiServiceStatus().then((status) => {
      if (active) setAiConfigured(status.configured);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleLanguage = (lang: Language) => {
    setProfile((prev) => ({ ...prev, language: lang }));
  };

  const handleMissionComplete = (
    updatedProfile: UserProfile,
    _finalizedAttempt: MissionAttempt,
    _xpNewlyAwarded: number,
  ) => {
    setProfile(updatedProfile);
  };

  const handleResetProfile = () => {
    const fresh = resetGuestProfile();
    setProfile(fresh);
  };

  return (
    <AppShell
      activeSection={activeSection}
      onSelectSection={setActiveSection}
      language={profile.language}
      onToggleLanguage={handleToggleLanguage}
    >
      {activeSection === 'home' && (
        <HomeView
          profile={profile}
          language={profile.language}
          aiConfigured={aiConfigured}
          onNavigate={setActiveSection}
          onEnterWorld={() => setActiveSection('world')}
        />
      )}

      {activeSection === 'world' && (
        <ExploreWorldView
          language={profile.language}
          profile={profile}
          aiConfigured={aiConfigured}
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
        />
      )}

      {activeSection === 'ai_training' && (
        <AITrainingView
          language={profile.language}
          profile={profile}
          aiConfigured={aiConfigured}
          onEnterWorld={() => setActiveSection('world')}
          onUpdateProfile={setProfile}
        />
      )}

      {activeSection === 'missions' && (
        <MissionsView
          language={profile.language}
          profile={profile}
          onEnterWorld={() => setActiveSection('world')}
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
  );
}
