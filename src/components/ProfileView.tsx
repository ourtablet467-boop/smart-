import { Award, Database, Globe, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { getRegisteredCourses } from '../data/courseRegistry';
import { INITIAL_ACHIEVEMENTS, SKILLS } from '../data/curriculum';
import { FIRST_SHOP_MISSION } from '../data/shopMission';
import { translations } from '../data/translations';
import { xpProgressInLevel } from '../game/progressionEngine';
import { countValidCompletedStages } from '../game/skillCourseEngine';
import { getFirebaseStatus } from '../services/persistence';
import type { Language, UserProfile } from '../types/domain';

interface ProfileViewProps {
  language: Language;
  profile: UserProfile;
  onToggleLanguage: (lang: Language) => void;
  onResetProfile: () => void;
}

export function ProfileView({
  language,
  profile,
  onToggleLanguage,
  onResetProfile,
}: ProfileViewProps) {
  const t = translations[language];
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const firebase = getFirebaseStatus();
  const progress = xpProgressInLevel(profile.xp);
  const masteryMeta = t.masteryStages[profile.masteryStage];
  const simEntries = Object.values(profile.simulationMastery);

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{t.profile.title}</h1>
          <p className="mt-1.5 text-sm text-slate-300">{t.profile.subtitle}</p>
        </div>
        <div className="text-right tabular-nums">
          <div className="text-xs text-slate-400">
            {t.home.levelLabel} {profile.level} · {masteryMeta.name}
          </div>
          <div className="text-2xl font-extrabold text-violet-300">{profile.xp} XP</div>
          <div className="text-[11px] text-slate-400">
            {progress.current}/{progress.needed} {t.home.nextLevelLabel}
          </div>
        </div>
      </section>

      {/* Language Switch & Storage Status */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Globe className="h-4 w-4 text-violet-400" aria-hidden="true" />
            <span>{t.profile.languageHeading}</span>
          </div>
          <div className="mt-4 flex gap-3">
            <button
              type="button"
              onClick={() => onToggleLanguage('bn')}
              className={`min-h-[42px] flex-1 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                language === 'bn'
                  ? 'border-violet-500 bg-violet-600 text-white'
                  : 'border-[#263156] bg-[#0B1124] text-slate-300 hover:border-violet-400'
              }`}
            >
              {t.profile.bengaliOption}
            </button>
            <button
              type="button"
              onClick={() => onToggleLanguage('en')}
              className={`min-h-[42px] flex-1 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                language === 'en'
                  ? 'border-violet-500 bg-violet-600 text-white'
                  : 'border-[#263156] bg-[#0B1124] text-slate-300 hover:border-violet-400'
              }`}
            >
              {t.profile.englishOption}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Database className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>{t.profile.persistenceHeading}</span>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-300">
            {t.profile.guestModeNote}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-amber-300">
            {firebase.message}
          </p>
          {firebase.missingVars.length > 0 && (
            <div className="mt-2 font-mono text-[11px] text-slate-500">
              {firebase.missingVars.join(', ')}
            </div>
          )}
        </div>
      </section>

      {/* Strictly Separated Virtual Mastery vs Real-World Practice */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
        <h2 className="text-lg font-bold text-white">{t.profile.simVsRealHeading}</h2>
        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-lg border border-[#1E2747] bg-[#0B1124] p-4">
            <h3 className="text-sm font-bold text-violet-300">{t.profile.simMasteryTitle}</h3>
            {simEntries.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">{t.profile.noSimMasteryYet}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {simEntries.map((m) => {
                  const sk = SKILLS.find((s) => s.id === m.skillId);
                  return (
                    <li
                      key={m.skillId}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-slate-200">
                        <span className="font-mono text-violet-300">{m.skillId}</span>{' '}
                        {sk ? sk.name[language] : ''}
                      </span>
                      <span className="font-bold text-emerald-400 tabular-nums">
                        {m.bestScore ?? 0}/100
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-lg border border-[#1E2747] bg-[#0B1124] p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-emerald-400">{t.profile.realWorldTitle}</h3>
              <span className="text-lg font-extrabold text-white tabular-nums">
                {profile.realWorldPractice.length}
              </span>
            </div>
            {profile.realWorldPractice.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">{t.missions.noRealWorldYet}</p>
            ) : (
              <ul className="mt-3 space-y-2 text-xs">
                {profile.realWorldPractice.map((rw) => (
                  <li key={rw.id} className="flex flex-wrap items-center justify-between gap-2 text-slate-200">
                    <span>
                      • {rw.title[language]}{' '}
                      <span className="font-mono text-slate-400">({rw.skillId})</span>
                    </span>
                    <span className="rounded bg-amber-950/70 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                      {language === 'bn' ? 'স্ব-ঘোষিত' : 'Self-Reported'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 border-t border-[#1E2747] pt-2 text-[11px] text-slate-400">
              {language === 'bn'
                ? 'দ্রষ্টব্য: বাস্তব অনুশীলনের তথ্যগুলো ব্যবহারকারীর স্ব-ঘোষিত নোট — বাহ্যিকভাবে যাচাইকৃত নয়।'
                : 'Note: Real-world practice logs are self-reported by the learner and not externally verified.'}
            </p>
          </div>
        </div>
      </section>

      {/* Registered 10-Stage Skill Learning Courses Progress (U1-S04, U5-S01, U3-S06 & U4-S01) */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-6 space-y-4">
        <h2 className="text-lg font-bold text-white">
          {language === 'bn'
            ? 'স্কিল লার্নিং প্লেয়ার অগ্রগতি'
            : 'Skill Learning Player Progress'}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {getRegisteredCourses().map((course) => {
            const prog = profile.skillLearningProgress?.[course.skillId];
            const completedStages = countValidCompletedStages(prog);
            return (
              <div
                key={course.skillId}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#1E2747] bg-[#0B1124] p-4"
              >
                <div>
                  <div className="font-mono text-xs text-violet-300">{course.skillId}</div>
                  <div className="text-sm font-bold text-white">{course.title[language]}</div>
                  <p className="mt-0.5 text-[11px] text-slate-400">{t.domains[course.domain]}</p>
                </div>
                <div className="text-right tabular-nums shrink-0">
                  <div className="text-xl font-extrabold text-violet-300">
                    {completedStages}/{course.orderedStages.length}
                  </div>
                  {prog?.masteryScore !== null && prog?.masteryScore !== undefined && (
                    <div className="text-[11px] text-emerald-400">
                      {language === 'bn' ? 'মাস্টারি' : 'Mastery'}: {prog.masteryScore}%
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Achievements */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-amber-400" aria-hidden="true" />
          <h2 className="text-lg font-bold text-white">{t.profile.achievementsHeading}</h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {INITIAL_ACHIEVEMENTS.map((ach) => {
            const unlocked = profile.unlockedAchievementIds.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-lg border p-4 ${
                  unlocked
                    ? 'border-amber-500/60 bg-[#1B1F38]'
                    : 'border-[#1E2747] bg-[#0B1124] opacity-70'
                }`}
              >
                <div
                  className={`text-[11px] font-semibold ${
                    unlocked ? 'text-amber-400' : 'text-slate-500'
                  }`}
                >
                  {unlocked ? t.status.completed : t.status.planned}
                </div>
                <h3 className="mt-1 text-sm font-bold text-white">{ach.title[language]}</h3>
                <p className="mt-1 text-xs text-slate-400">{ach.description[language]}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Mission & Smart Room History */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
        <h2 className="text-lg font-bold text-white">{t.profile.historyHeading}</h2>
        {profile.missionHistory.length === 0 && profile.smartRoomHistory.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">{t.profile.noHistoryYet}</p>
        ) : (
          <div className="mt-4 divide-y divide-[#1E2747]">
            {profile.smartRoomHistory.map((sr) => (
              <div
                key={sr.attemptId}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <div className="font-semibold text-white">
                    {language === 'bn'
                      ? 'স্মার্ট রুম: বিশ্ববিদ্যালয় সেমিনার'
                      : 'Smart Room: University Seminar'}
                  </div>
                  <div className="text-xs text-slate-400">
                    {sr.completedAt
                      ? new Date(sr.completedAt).toLocaleString(
                          language === 'bn' ? 'bn-BD' : 'en-GB',
                        )
                      : ''}
                    {' · '}
                    {sr.dialogueModeUsed === 'hybrid_gemini'
                      ? t.status.aiLive
                      : t.status.deterministicEngine}
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="font-bold text-violet-300">
                    {sr.assessment?.overallScore ?? 0}/100
                  </div>
                  <div className="text-xs text-amber-400">+{sr.xpAwarded} XP</div>
                </div>
              </div>
            ))}
            {profile.missionHistory.map((attempt) => (
              <div
                key={attempt.attemptId}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <div className="font-semibold text-white">
                    {FIRST_SHOP_MISSION.title[language]}
                  </div>
                  <div className="text-xs text-slate-400">
                    {attempt.completedAt
                      ? new Date(attempt.completedAt).toLocaleString(
                          language === 'bn' ? 'bn-BD' : 'en-GB',
                        )
                      : ''}
                    {' · '}
                    {attempt.dialogueModeUsed === 'hybrid_gemini'
                      ? t.status.aiLive
                      : t.status.deterministicEngine}
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="font-bold text-violet-300">
                    {attempt.assessment?.overallScore ?? 0}/100
                  </div>
                  <div className="text-xs text-amber-400">+{attempt.xpAwarded} XP</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reset Demo Progress (safe inline confirmation, never window.confirm) */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#243058] bg-[#0F1629] p-5">
        {!confirmResetOpen ? (
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-[#304070] px-4 py-2 text-xs font-semibold text-slate-300 hover:border-red-400 hover:text-red-300"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.profile.resetDataBtn}</span>
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-amber-300">{t.profile.resetConfirmText}</span>
            <button
              type="button"
              onClick={() => {
                onResetProfile();
                setConfirmResetOpen(false);
              }}
              className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500"
            >
              {t.profile.confirmReset}
            </button>
            <button
              type="button"
              onClick={() => setConfirmResetOpen(false)}
              className="rounded-lg border border-[#2C3966] px-3 py-1.5 text-xs text-slate-300 hover:text-white"
            >
              {t.profile.cancel}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
