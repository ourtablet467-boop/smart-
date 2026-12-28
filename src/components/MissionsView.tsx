import { ArrowRight, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { SKILLS } from '../data/curriculum';
import { UPCOMING_MISSION_CATEGORIES } from '../data/futureSystems';
import { FIRST_SHOP_MISSION } from '../data/shopMission';
import { SMART_ROOM_SEMINAR_META } from '../data/smartRoomScenario';
import { translations } from '../data/translations';
import { addRealWorldPracticeLog } from '../game/progressionEngine';
import type { Language, UserProfile } from '../types/domain';

interface MissionsViewProps {
  language: Language;
  profile: UserProfile;
  onEnterWorld: () => void;
  onOpenSmartRoom: () => void;
  onUpdateProfile: (profile: UserProfile) => void;
}

export function MissionsView({
  language,
  profile,
  onEnterWorld,
  onOpenSmartRoom,
  onUpdateProfile,
}: MissionsViewProps) {
  const t = translations[language];
  const [title, setTitle] = useState('');
  const [skillId, setSkillId] = useState('U1-S01');
  const [notes, setNotes] = useState('');
  const [reflection, setReflection] = useState('');
  const [confirmedSafe, setConfirmedSafe] = useState(false);

  const shopDone = profile.missionHistory.some(
    (m) => m.missionId === FIRST_SHOP_MISSION.id && m.state === 'COMPLETED',
  );
  const hasActiveShop = Boolean(
    profile.activeShopSession && profile.activeShopSession.attempt.state !== 'COMPLETED',
  );
  const seminarDone = profile.smartRoomHistory.some(
    (r) => r.scenarioId === SMART_ROOM_SEMINAR_META.id && r.state === 'COMPLETED',
  );
  const hasActiveSeminar = Boolean(
    profile.activeSmartRoomAttempt && profile.activeSmartRoomAttempt.state !== 'COMPLETED',
  );

  const handleSavePractice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !confirmedSafe) return;
    const updated = addRealWorldPracticeLog(profile, {
      skillId,
      title: { bn: title.trim(), en: title.trim() },
      notes: notes.trim(),
      selfReflection: reflection.trim(),
      supervisionConfirmed: confirmedSafe,
    });
    onUpdateProfile(updated);
    setTitle('');
    setNotes('');
    setReflection('');
    setConfirmedSafe(false);
  };

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{t.missions.title}</h1>
        <p className="mt-1.5 text-sm text-slate-300">{t.missions.subtitle}</p>
      </section>

      {/* Available Playable Missions */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="flex flex-col justify-between rounded-xl border border-violet-500/50 bg-[#0F1629] p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-emerald-400">
                {hasActiveShop
                  ? language === 'bn'
                    ? 'চলমান · রিজিউম করুন'
                    : 'In Progress'
                  : shopDone
                    ? t.status.completed
                    : t.status.available}
              </span>
              <span className="text-slate-400 tabular-nums">
                +{FIRST_SHOP_MISSION.xpReward} XP · {FIRST_SHOP_MISSION.estimatedMinutes}{' '}
                {language === 'bn' ? 'মিনিট' : 'min'}
              </span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-white">
              {FIRST_SHOP_MISSION.title[language]}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {FIRST_SHOP_MISSION.description[language]}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="font-mono text-xs text-violet-300">
              {FIRST_SHOP_MISSION.skillIds.join(' · ')}
            </div>
            <button
              type="button"
              onClick={onEnterWorld}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              <span>
                {hasActiveShop
                  ? language === 'bn'
                    ? 'মিশন চালিয়ে যান'
                    : 'Resume Mission'
                  : shopDone
                    ? t.missions.replayMission
                    : t.missions.startMission}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        <section className="flex flex-col justify-between rounded-xl border border-violet-500/40 bg-[#0F1629] p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-emerald-400">
                {hasActiveSeminar
                  ? language === 'bn'
                    ? 'চলমান · রিজিউম করুন'
                    : 'In Progress'
                  : seminarDone
                    ? t.status.completed
                    : `${t.status.available} · Alpha`}
              </span>
              <span className="text-slate-400 tabular-nums">
                +{SMART_ROOM_SEMINAR_META.xpReward} XP · 3 NPCs
              </span>
            </div>
            <h2 className="mt-2 text-xl font-bold text-white">
              {SMART_ROOM_SEMINAR_META.title[language]}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {SMART_ROOM_SEMINAR_META.subtitle[language]}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="font-mono text-xs text-violet-300">
              {SMART_ROOM_SEMINAR_META.skillIds.join(' · ')}
            </div>
            <button
              type="button"
              onClick={onOpenSmartRoom}
              className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              <span>
                {hasActiveSeminar
                  ? language === 'bn'
                    ? 'সেমিনার চালিয়ে যান'
                    : 'Resume Seminar'
                  : seminarDone
                    ? t.missions.replayMission
                    : language === 'bn'
                      ? '৩ডি সেমিনার শুরু'
                      : 'Enter Seminar'}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </section>
      </div>

      {/* Upcoming Mission Categories */}
      <section>
        <h2 className="text-lg font-bold text-white">{t.missions.upcomingHeading}</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {UPCOMING_MISSION_CATEGORIES.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-[#243058] bg-[#0F1629] p-5"
            >
              <div className="text-xs font-medium text-slate-400">{t.status[m.status]}</div>
              <h3 className="mt-1.5 text-base font-bold text-white">{m.title[language]}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {m.description[language]}
              </p>
              <div className="mt-3 font-mono text-[11px] text-violet-300">
                {m.skillIds.join(' · ')}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Separate Optional Real-World Practice Log */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
        <div className="flex items-start gap-2 text-xs font-medium text-emerald-400">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t.missions.realWorldSafetyNote}</span>
        </div>
        <h2 className="mt-2 text-xl font-bold text-white">{t.missions.realWorldHeading}</h2>

        <form onSubmit={handleSavePractice} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="rw-title"
              className="block text-xs font-medium text-slate-300"
            >
              {t.missions.practiceTitleLabel}
            </label>
            <input
              id="rw-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                language === 'bn'
                  ? 'যেমন: পরিবারের সদস্যের সাথে ভদ্রভাবে প্রশ্ন অনুশীলন'
                  : 'e.g., Practised polite greeting & follow-up with family'
              }
              className="mt-1.5 w-full rounded-lg border border-[#263156] bg-[#0B1124] px-3 py-2 text-sm text-white placeholder-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="rw-skill"
              className="block text-xs font-medium text-slate-300"
            >
              {t.missions.practiceSkillLabel}
            </label>
            <select
              id="rw-skill"
              value={skillId}
              onChange={(e) => setSkillId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#263156] bg-[#0B1124] px-3 py-2 text-sm text-white"
            >
              {SKILLS.slice(0, 100).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.id} — {s.name[language]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="rw-notes"
              className="block text-xs font-medium text-slate-300"
            >
              {t.missions.practiceNotesLabel}
            </label>
            <input
              id="rw-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#263156] bg-[#0B1124] px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label
              htmlFor="rw-reflection"
              className="block text-xs font-medium text-slate-300"
            >
              {t.missions.practiceReflectionLabel}
            </label>
            <input
              id="rw-reflection"
              type="text"
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#263156] bg-[#0B1124] px-3 py-2 text-sm text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="flex items-start gap-2.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={confirmedSafe}
                onChange={(e) => setConfirmedSafe(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-violet-600"
              />
              <span>{t.missions.practiceSupervisionLabel}</span>
            </label>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={!title.trim() || !confirmedSafe}
              className="rounded-lg bg-[#1C2647] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-600 disabled:opacity-40"
            >
              {t.missions.savePracticeBtn}
            </button>
          </div>
        </form>

        <div className="mt-6 border-t border-[#1E2747] pt-4">
          <h3 className="text-sm font-bold text-white">{t.missions.savedRealWorldHeading}</h3>
          {profile.realWorldPractice.length === 0 ? (
            <p className="mt-2 text-xs text-slate-400">{t.missions.noRealWorldYet}</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {profile.realWorldPractice.map((log) => (
                <li
                  key={log.id}
                  className="rounded-lg border border-[#1E2747] bg-[#0B1124] p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-white">{log.title[language]}</span>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-amber-950/70 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                        {language === 'bn' ? 'স্ব-ঘোষিত' : 'Self-Reported'}
                      </span>
                      <span className="font-mono text-violet-300">{log.skillId}</span>
                    </div>
                  </div>
                  {log.selfReflection && (
                    <p className="mt-1 text-slate-300">{log.selfReflection}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
