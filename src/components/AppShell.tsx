import {
  Compass,
  Flag,
  Globe,
  Home,
  LayoutGrid,
  Sparkles,
  User,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { translations } from '../data/translations';
import type { AppSection, Language } from '../types/domain';

interface AppShellProps {
  activeSection: AppSection;
  onSelectSection: (section: AppSection) => void;
  language: Language;
  onToggleLanguage: (lang: Language) => void;
  children: ReactNode;
}

const NAV_ITEMS: Array<{ id: AppSection; icon: typeof Home }> = [
  { id: 'home', icon: Home },
  { id: 'world', icon: Compass },
  { id: 'skills', icon: LayoutGrid },
  { id: 'ai_training', icon: Sparkles },
  { id: 'missions', icon: Flag },
  { id: 'profile', icon: User },
];

export function AppShell({
  activeSection,
  onSelectSection,
  language,
  onToggleLanguage,
  children,
}: AppShellProps) {
  const t = translations[language];
  const isWorldView = activeSection === 'world';

  // Full-bleed immersive 3D shell when exploring the 3D neighbourhood
  if (isWorldView) {
    return (
      <div className="relative h-dvh w-screen overflow-hidden bg-[#070B18] text-slate-100">
        {children}
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#070B18] text-slate-100">
      {/* Desktop & Mobile Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[#1E2747] bg-[#070B18]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => onSelectSection('home')}
            className="shrink-0 whitespace-nowrap text-lg font-extrabold tracking-tight text-white transition-colors hover:text-violet-300"
          >
            REALITY QUEST
          </button>

          {/* Zone 2: Primary 6-section desktop navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-1 md:flex"
          >
            {NAV_ITEMS.map(({ id }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectSection(id)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#172042] text-white'
                      : 'text-slate-300 hover:bg-[#101730] hover:text-white'
                  }`}
                >
                  {t.nav[id]}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language toggle */}
          <button
            type="button"
            onClick={() => onToggleLanguage(language === 'bn' ? 'en' : 'bn')}
            aria-label={language === 'bn' ? 'Switch to English' : 'বাংলায় পরিবর্তন করুন'}
            className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[#263156] bg-[#0F1629] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-violet-500 hover:text-white"
          >
            <Globe className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
            <span>{language === 'bn' ? 'EN' : 'বাংলা'}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-24 pt-6 sm:px-6 md:pb-14 lg:px-8 lg:pt-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar (compact height well within 15% mobile cap) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#1E2747] bg-[#070B18] pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div className="grid grid-cols-6">
          {NAV_ITEMS.map(({ id, icon: Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSection(id)}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-violet-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="max-w-full truncate">{t.nav[id]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
