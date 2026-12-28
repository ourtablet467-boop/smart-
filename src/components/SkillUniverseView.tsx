import { ArrowRight, BookOpen, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  INTELLIGENCE_UNIVERSES,
  LEARNING_MODES,
  LEARNING_STAGES,
  SKILLS,
} from '../data/curriculum';
import { translations } from '../data/translations';
import { U1_S04_SKILL_ID } from '../data/u1s04LearningContent';
import type { FeatureStatus, Language, Skill, UserProfile } from '../types/domain';

interface SkillUniverseViewProps {
  language: Language;
  profile: UserProfile;
  onEnterWorld: () => void;
  onOpenSkillPlayer: (skillId: string) => void;
}

export function SkillUniverseView({
  language,
  profile,
  onEnterWorld,
  onOpenSkillPlayer,
}: SkillUniverseViewProps) {
  const t = translations[language];
  const [selectedUniverse, setSelectedUniverse] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | FeatureStatus>('ALL');
  const [query, setQuery] = useState('');
  const [inspectedSkill, setInspectedSkill] = useState<Skill | null>(null);

  const filteredSkills = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKILLS.filter((skill) => {
      if (selectedUniverse !== 'ALL' && skill.universeId !== selectedUniverse) return false;
      if (statusFilter !== 'ALL' && skill.status !== statusFilter) return false;
      if (q) {
        return (
          skill.id.toLowerCase().includes(q) ||
          skill.name.en.toLowerCase().includes(q) ||
          skill.name.bn.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [selectedUniverse, statusFilter, query]);

  const statusTextColor = (s: FeatureStatus) => {
    if (s === 'available') return 'text-emerald-400';
    if (s === 'in_development') return 'text-amber-400';
    return 'text-slate-400';
  };

  return (
    <div className="space-y-8">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{t.skills.title}</h1>
          <p className="mt-1.5 text-sm text-slate-300">{t.skills.subtitle}</p>
        </div>
        <div className="text-sm font-semibold text-violet-300 tabular-nums">
          {t.skills.totalCount}: {SKILLS.length}
        </div>
      </section>

      {/* Featured Complete 10-Stage Skill Learning Player (U1-S04) */}
      {(() => {
        const u1s04Progress = profile.skillLearningProgress?.[U1_S04_SKILL_ID];
        const doneCount = u1s04Progress ? new Set(u1s04Progress.completedStages).size : 0;
        return (
          <section className="rounded-xl border border-violet-500/60 bg-gradient-to-br from-[#131C3A] to-[#0F1629] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="inline-flex items-center gap-1 text-emerald-400">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.status.available} · U1-S04</span>
                  </span>
                  <span className="font-mono text-violet-300 tabular-nums">{doneCount}/10</span>
                </div>
                <h2 className="mt-1 text-lg font-bold text-white">
                  {language === 'bn'
                    ? '১০-ধাপের পূর্ণ স্কিল লার্নিং প্লেয়ার: প্রশ্ন ও ফলো-আপ কৌশল'
                    : '10-Stage Skill Learning Player: Questioning & Follow-up Techniques'}
                </h2>
                <p className="mt-1 max-w-2xl text-xs text-slate-300 sm:text-sm">
                  {language === 'bn'
                    ? 'ইন্টারেক্টিভ কনভারসেশন ম্যাপ, ৭টি মূল ধারণা, অনুশীলন, সিমুলেশন, মাস্টারি টেস্ট এবং স্মার্ট রুম সংযোগসহ প্রথম সম্পূর্ণ কোর্স।'
                    : 'First complete 10-stage curriculum module with an interactive conversation map, guided practice, simulation, mastery check, reflection, and Smart Room bridge.'}
                </p>
              </div>
              <button
                type="button"
                data-testid="open-u1s04-player-btn"
                onClick={() => onOpenSkillPlayer(U1_S04_SKILL_ID)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
              >
                <span>
                  {doneCount > 0 && doneCount < 10
                    ? language === 'bn'
                      ? 'কোর্স চালিয়ে যান'
                      : 'Resume Learning'
                    : doneCount >= 10
                      ? language === 'bn'
                        ? 'কোর্স পর্যালোচনা'
                        : 'Review Course'
                      : language === 'bn'
                        ? '১০-ধাপের কোর্স খুলুন'
                        : 'Open 10-Stage Course'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        );
      })()}

      {/* Ten Intelligence Universes Grid */}
      <section>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {INTELLIGENCE_UNIVERSES.map((u) => {
            const count = SKILLS.filter((s) => s.universeId === u.id).length;
            const active = selectedUniverse === u.id;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelectedUniverse(active ? 'ALL' : u.id)}
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-violet-500 bg-[#182147]'
                    : 'border-[#243058] bg-[#0F1629] hover:border-[#3B4C85]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-violet-300">{u.code}</span>
                    <span className={statusTextColor(u.status)}>{t.status[u.status]}</span>
                  </div>
                  <h2 className="mt-2 text-sm font-bold text-white">{u.name[language]}</h2>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-400">
                    {u.description[language]}
                  </p>
                </div>
                <div className="mt-3 text-[11px] text-slate-400 tabular-nums">
                  {count} {language === 'bn' ? 'টি দক্ষতা' : 'skills'}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Search & Status Filters */}
      <section className="flex flex-col gap-3 rounded-xl border border-[#243058] bg-[#0F1629] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.skills.searchPlaceholder}
            aria-label={t.skills.searchPlaceholder}
            className="w-full rounded-lg border border-[#263156] bg-[#0B1124] py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'available', 'in_development', 'planned'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                statusFilter === status
                  ? 'bg-violet-600 text-white'
                  : 'bg-[#151D38] text-slate-300 hover:text-white'
              }`}
            >
              {status === 'ALL' ? t.skills.filterAll : t.status[status]}
            </button>
          ))}
          {selectedUniverse !== 'ALL' && (
            <button
              type="button"
              onClick={() => setSelectedUniverse('ALL')}
              className="rounded-md border border-[#304070] px-3 py-1.5 text-xs font-medium text-violet-300 hover:text-white"
            >
              {t.skills.allUniverses}
            </button>
          )}
        </div>
      </section>

      {/* Skills Registry Table / Grid */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-4 sm:p-6">
        <div className="mb-3 flex items-center justify-between text-xs text-slate-400 tabular-nums">
          <span>
            {selectedUniverse === 'ALL' ? t.skills.allUniverses : selectedUniverse} ·{' '}
            {filteredSkills.length} / {SKILLS.length}
          </span>
        </div>

        {filteredSkills.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-400">{t.skills.noResults}</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredSkills.map((skill) => {
              const mastery = profile.simulationMastery[skill.id];
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => setInspectedSkill(skill)}
                  className="flex flex-col justify-between rounded-lg border border-[#1E2747] bg-[#0B1124] p-4 text-left transition-colors hover:border-violet-500"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-medium text-violet-300">{skill.id}</span>
                      <span className={statusTextColor(skill.status)}>
                        {t.status[skill.status]}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-white">{skill.name[language]}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {skill.description[language]}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span>{t.domains[skill.domain]}</span>
                    <span className="flex items-center gap-2 tabular-nums">
                      {skill.id === U1_S04_SKILL_ID && (
                        <span className="font-mono font-semibold text-violet-300">
                          {new Set(profile.skillLearningProgress?.[U1_S04_SKILL_ID]?.completedStages ?? []).size}/10
                        </span>
                      )}
                      {mastery && mastery.bestScore !== null && (
                        <span className="font-semibold text-emerald-400">
                          {mastery.bestScore}/100
                        </span>
                      )}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Six Learning Modes & Ten-Stage Architecture Summary */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
          <h2 className="text-lg font-bold text-white">{t.skills.learningModesHeading}</h2>
          <div className="mt-4 space-y-3">
            {LEARNING_MODES.map((mode) => (
              <div
                key={mode.id}
                className="border-b border-[#1E2747] pb-3 last:border-b-0 last:pb-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-white">{mode.name[language]}</span>
                  <span className={`text-xs ${statusTextColor(mode.status)}`}>
                    {t.status[mode.status]}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">{mode.implementedDetail[language]}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
          <h2 className="text-lg font-bold text-white">{t.skills.tenStagesHeading}</h2>
          <ol className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {LEARNING_STAGES.map((st) => (
              <li
                key={st.id}
                className="rounded-lg border border-[#1E2747] bg-[#0B1124] px-3 py-2 text-xs"
              >
                <div className="font-semibold text-white">
                  {st.order}. {st.name[language]}
                </div>
                <div className="mt-0.5 text-slate-400">{st.description[language]}</div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Skill Detail Modal */}
      {inspectedSkill && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#070B18]/85 p-4"
        >
          <div className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#2A3764] bg-[#0F1629] p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-xs text-violet-300">
                  {inspectedSkill.id} · {t.status[inspectedSkill.status]}
                </div>
                <h2 className="mt-1 text-xl font-bold text-white">
                  {inspectedSkill.name[language]}
                </h2>
              </div>
              <button
                type="button"
                aria-label={t.skills.skillDetailsClose}
                onClick={() => setInspectedSkill(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-[#1C2647] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              {inspectedSkill.description[language]}
            </p>
            <div className="mt-4 space-y-2 border-t border-[#1E2747] pt-4 text-xs text-slate-300">
              <div>
                <strong className="text-slate-100">{t.skills.availableModes}:</strong>{' '}
                {inspectedSkill.learningModes
                  .map((m) => LEARNING_MODES.find((lm) => lm.id === m)?.name[language] ?? m)
                  .join(' · ')}
              </div>
              <div>
                <strong className="text-slate-100">{t.skills.languagesLabel}:</strong>{' '}
                {inspectedSkill.languages.map((l) => l.toUpperCase()).join(', ')}
              </div>
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setInspectedSkill(null)}
                className="rounded-lg border border-[#2C3966] px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-[#1C2647]"
              >
                {t.skills.skillDetailsClose}
              </button>
              {inspectedSkill.id === U1_S04_SKILL_ID && (
                <button
                  type="button"
                  onClick={() => {
                    setInspectedSkill(null);
                    onOpenSkillPlayer(U1_S04_SKILL_ID);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                >
                  <span>
                    {language === 'bn' ? '১০-ধাপের কোর্স খুলুন' : 'Open 10-Stage Course'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              {inspectedSkill.missionId && (
                <button
                  type="button"
                  onClick={() => {
                    setInspectedSkill(null);
                    onEnterWorld();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                >
                  <span>{t.skills.openMission}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
