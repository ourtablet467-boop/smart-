import { ArrowRight, Compass, Flag, Layers } from 'lucide-react';
import { SKILLS } from '../data/curriculum';
import { FIRST_SHOP_MISSION } from '../data/shopMission';
import { translations } from '../data/translations';
import { xpProgressInLevel } from '../game/progressionEngine';
import type { AiServiceStatus } from '../services/aiService';
import type { AppSection, Language, SkillScoreEvidenceStatus, SkillScoreKey, UserProfile } from '../types/domain';

interface HomeViewProps {
  profile: UserProfile;
  language: Language;
  aiStatus: AiServiceStatus;
  onNavigate: (section: AppSection) => void;
  onEnterWorld: () => void;
  onOpenSmartRoom: () => void;
}

const SCORE_META: Array<{
  key: SkillScoreKey;
  label: { bn: string; en: string };
  sourceHint: { bn: string; en: string };
}> = [
  {
    key: 'practicalIq',
    label: { bn: 'ব্যবহারিক সূচক (Practical IQ)', en: 'Practical IQ' },
    sourceHint: {
      bn: 'সিদ্ধান্ত ও পরিস্থিতিগত সচেতনতা',
      en: 'Decision & situational performance',
    },
  },
  {
    key: 'socialIq',
    label: { bn: 'সামাজিক সূচক (Social IQ)', en: 'Social IQ' },
    sourceHint: {
      bn: 'যোগাযোগ ও প্রশ্ন করার দক্ষতা',
      en: 'Communication & questioning',
    },
  },
  {
    key: 'situationalIq',
    label: { bn: 'পরিস্থিতিগত সূচক (Situational IQ)', en: 'Situational IQ' },
    sourceHint: {
      bn: 'পরিবেশ পর্যবেক্ষণ ও পদক্ষেপ',
      en: 'Observation & scene awareness',
    },
  },
  {
    key: 'presentationIq',
    label: { bn: 'উপস্থাপনা সূচক (Presentation IQ)', en: 'Presentation IQ' },
    sourceHint: {
      bn: 'U3-S06 ভয়েস কোর্স ও সেমিনার মূল্যায়ন থেকে',
      en: 'Assessed via U3-S06 Voice Lab & seminar',
    },
  },
  {
    key: 'adaptability',
    label: { bn: 'অভিযোজন সূচক (Adaptability)', en: 'Adaptability' },
    sourceHint: {
      bn: 'নতুন অজানা সিনারিও সম্পন্ন হলে',
      en: 'Requires unfamiliar adaptive scenarios',
    },
  },
];

export function HomeView({
  profile,
  language,
  aiStatus,
  onNavigate,
  onEnterWorld,
  onOpenSmartRoom,
}: HomeViewProps) {
  const t = translations[language];
  const progress = xpProgressInLevel(profile.xp);
  const completedMissionsCount =
    profile.missionHistory.filter((m) => m.state === 'COMPLETED').length +
    profile.smartRoomHistory.filter((r) => r.state === 'COMPLETED').length;
  const shopCompleted = profile.missionHistory.some(
    (m) => m.missionId === FIRST_SHOP_MISSION.id && m.state === 'COMPLETED',
  );
  const hasActiveShopSession = Boolean(
    profile.activeShopSession && profile.activeShopSession.attempt.state !== 'COMPLETED',
  );
  const availableSkillsCount = SKILLS.filter((s) => s.status === 'available').length;
  const recentSkills = profile.recentlyPractisedSkillIds
    .map((id) => SKILLS.find((s) => s.id === id))
    .filter((s): s is (typeof SKILLS)[number] => Boolean(s));

  const masteryMeta = t.masteryStages[profile.masteryStage];

  const evidenceLabel = (status: SkillScoreEvidenceStatus) => {
    if (status === 'assessed') return language === 'bn' ? 'একাধিক সিনারিও প্রমাণিত' : 'Assessed';
    if (status === 'provisional') return language === 'bn' ? 'প্রাথমিক প্রমাণ' : 'Provisional Evidence';
    return t.status.notAssessed;
  };

  const aiLabel =
    aiStatus.status === 'live_verified'
      ? t.status.aiLive
      : aiStatus.status === 'key_configured'
        ? language === 'bn'
          ? 'এআই কী কনফিগারকৃত (যাচাই বাকি)'
          : 'AI Key Configured (unverified)'
        : t.status.aiNotConnected;

  return (
    <div className="space-y-8">
      {/* Hero Banner — Game-inspired Academy Entry */}
      <section className="relative overflow-hidden rounded-2xl border border-[#243058] bg-gradient-to-br from-[#111936] via-[#0E152E] to-[#1A133B] p-6 sm:p-8 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-violet-600/15 blur-3xl"
        />
        <div className="relative grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-violet-300">
              {t.academySubtitle}
              <span className="mx-2 text-slate-500">·</span>
              {t.status.guestLocal}
            </p>
            <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {t.appName}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {t.tagline}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-start="true"
                onClick={onEnterWorld}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-violet-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>
                  {hasActiveShopSession
                    ? language === 'bn'
                      ? 'মিশন চালিয়ে যান'
                      : 'Resume Mission'
                    : t.home.enterWorldCta}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('skills')}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-[#304070] bg-[#131C3A] px-5 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-violet-400"
              >
                <Layers className="h-4 w-4 text-violet-300" aria-hidden="true" />
                <span>{t.home.exploreSkillsCta}</span>
              </button>
            </div>
            <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-400">
              <span className="whitespace-nowrap">{aiLabel}</span>
              <span aria-hidden="true" className="hidden text-slate-600 sm:inline">
                ·
              </span>
              <span className="whitespace-nowrap">{t.status.cloudNotConnected}</span>
            </p>
          </div>

          {/* Player Progress Card inside Hero */}
          <div className="rounded-xl border border-[#263156] bg-[#0B1124]/90 p-5 lg:col-span-5">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-slate-400">
                  {t.home.masteryStageLabel}
                </div>
                <div className="mt-1 text-xl font-bold text-white">{masteryMeta.name}</div>
                <p className="mt-0.5 text-xs text-slate-400">{masteryMeta.desc}</p>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-xs font-medium text-slate-400">{t.home.levelLabel}</div>
                <div className="text-3xl font-extrabold text-violet-300">{profile.level}</div>
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-1.5 flex items-center justify-between text-xs tabular-nums">
                <span className="text-slate-300">
                  {t.home.xpLabel}: <strong className="text-white">{profile.xp}</strong>
                </span>
                <span className="text-slate-400">
                  {progress.current}/{progress.needed} {t.home.nextLevelLabel}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#1C2647]">
                <div
                  className="h-full rounded-full bg-violet-500 transition-[width] duration-300"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#1E2747] pt-4 text-center tabular-nums">
              <div>
                <div className="text-lg font-bold text-white">{completedMissionsCount}</div>
                <div className="text-[11px] text-slate-400">{t.home.statsMissions}</div>
              </div>
              <div>
                <div className="text-lg font-bold text-white">
                  {profile.realWorldPractice.length}
                </div>
                <div className="text-[11px] text-slate-400">{t.home.statsRealWorld}</div>
              </div>
              <div>
                <div className="text-lg font-bold text-white">{availableSkillsCount}</div>
                <div className="text-[11px] text-slate-400">{t.home.statsSkillsAvailable}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Current Mission + Recommended Next Activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#243058] bg-[#0F1629] p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
            <span>{t.home.currentMissionHeading}</span>
            <span>
              {shopCompleted ? t.status.completed : t.status.available}
              <span className="mx-1.5 text-slate-600">·</span>
              <span className="tabular-nums">+{FIRST_SHOP_MISSION.xpReward} XP</span>
            </span>
          </div>
          <h2 className="mt-2 text-xl font-bold text-white">
            {FIRST_SHOP_MISSION.title[language]}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {FIRST_SHOP_MISSION.description[language]}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onEnterWorld}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#1C2647] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-600"
            >
              <Flag className="h-4 w-4 text-violet-300" aria-hidden="true" />
              <span>
                {hasActiveShopSession
                  ? language === 'bn'
                    ? 'মিশন চালিয়ে যান'
                    : 'Resume Mission'
                  : shopCompleted
                    ? t.missions.replayMission
                    : t.home.continueMissionCta}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('missions')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-300 hover:text-violet-200"
            >
              <span>{t.nav.missions}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-xl border border-[#243058] bg-[#0F1629] p-6 lg:col-span-5">
          <div>
            <div className="text-xs text-slate-400">{t.home.recommendedHeading}</div>
            <h2 className="mt-2 text-lg font-bold text-white">
              {shopCompleted
                ? language === 'bn'
                  ? 'স্মার্ট রুম আলফা: বিশ্ববিদ্যালয় সেমিনার'
                  : 'Smart Room Alpha: University Seminar'
                : language === 'bn'
                  ? 'U1-S04, U5-S01, U3-S06 ও U4-S01 (৩ডি গাড়ি ল্যাব)'
                  : 'U1-S04, U5-S01, U3-S06 & U4-S01 (3D Car Lab)'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {shopCompleted
                ? language === 'bn'
                  ? '৩ জন ভিন্ন অংশগ্রহণকারীর সাথে ৩ডি সেমিনারে অংশ নিন ও ৬-মাত্রার মূল্যায়ন পান।'
                  : 'Join 3 distinct seated NPCs in an interactive 3D seminar with 6-dimension assessment.'
                : language === 'bn'
                  ? 'প্রশ্ন কৌশল, ৩ডি ট্যাপ ল্যাব, ভয়েস ল্যাব এবং নতুন ৩ডি গাড়ির অংশ ও যাত্রী-পরিচিতি ল্যাব (U4-S01) চালু হয়েছে।'
                  : 'Explore Questioning, the 3D Tap Lab, Voice Delivery, and the new 3D Car Anatomy & Passenger Lab (U4-S01).'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => (shopCompleted ? onOpenSmartRoom() : onNavigate('skills'))}
            className="mt-5 inline-flex items-center gap-2 self-start text-sm font-semibold text-violet-300 hover:text-white"
          >
            <span>
              {shopCompleted
                ? language === 'bn'
                  ? '৩ডি সেমিনার শুরু করুন'
                  : 'Enter 3D Seminar'
                : t.nav.skills}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Five Honest Educational Skill Scores */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
          <h2 className="text-lg font-bold text-white">{t.home.skillScoresHeading}</h2>
          <p className="text-xs text-slate-400">{t.home.skillScoresNote}</p>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SCORE_META.map((item) => {
            const val = profile.skillScores[item.key];
            const evStatus = profile.skillScoreEvidence?.[item.key] ?? 'not_assessed';
            return (
              <div
                key={item.key}
                className="flex flex-col justify-between rounded-lg border border-[#1E2747] bg-[#0B1124] p-4"
              >
                <div className="text-xs font-medium text-slate-300">{item.label[language]}</div>
                <div className="mt-3">
                  {val === null ? (
                    <div className="text-sm font-semibold text-slate-500">
                      {t.status.notAssessed}
                    </div>
                  ) : (
                    <>
                      <div className="text-2xl font-extrabold text-violet-300 tabular-nums">
                        {val}
                        <span className="ml-1 text-xs font-normal text-slate-400">/100</span>
                      </div>
                      <div
                        className={`mt-1 text-[11px] font-semibold ${
                          evStatus === 'assessed' ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {evidenceLabel(evStatus)}
                      </div>
                    </>
                  )}
                  <div className="mt-1 text-[11px] text-slate-500">
                    {item.sourceHint[language]}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-xs text-slate-400">{t.home.progressBoundaryNote}</p>
      </section>

      {/* Recently Practised Skills & Three Intelligence Pillars */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-[#243058] bg-[#0F1629] p-6 lg:col-span-5">
          <h2 className="text-lg font-bold text-white">{t.home.recentSkillsHeading}</h2>
          {recentSkills.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">{t.home.noRecentSkills}</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#1E2747]">
              {recentSkills.slice(0, 5).map((skill) => (
                <li key={skill.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div>
                    <div className="text-sm font-medium text-white">{skill.name[language]}</div>
                    <div className="font-mono text-xs text-slate-400">{skill.id}</div>
                  </div>
                  <span className="text-xs text-violet-300">
                    {t.status[skill.status]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-[#243058] bg-[#0F1629] p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-white">{t.home.academyPillarsHeading}</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-[#1E2747] bg-[#0B1124] p-4">
              <div className="text-sm font-bold text-white">{t.domains.practical}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {language === 'bn'
                  ? 'যানবাহন, ঘর, রাস্তা, ভ্রমণ, দোকান ও দৈনন্দিন লেনদেন।'
                  : 'Vehicles, household utilities, transit, shops, and everyday transactions.'}
              </p>
            </div>
            <div className="rounded-lg border border-[#1E2747] bg-[#0B1124] p-4">
              <div className="text-sm font-bold text-white">
                {t.domains.social_psychological}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {language === 'bn'
                  ? 'সংলাপ, সক্রিয় শ্রবণ, পর্যবেক্ষণ, সহমর্মিতা ও যৌক্তিক অনুমান।'
                  : 'Conversation, active listening, observation, empathy, and reasoning.'}
              </p>
            </div>
            <div className="rounded-lg border border-[#1E2747] bg-[#0B1124] p-4">
              <div className="text-sm font-bold text-white">{t.domains.intellectual}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {language === 'bn'
                  ? 'স্পষ্ট উচ্চারণ, গল্প বলা, জটিল বিষয় ব্যাখ্যা ও উপস্থিত বুদ্ধি।'
                  : 'Clear articulation, storytelling, explaining ideas, and calm presence.'}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
