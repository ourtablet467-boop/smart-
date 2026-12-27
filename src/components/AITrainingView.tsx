import { ArrowRight, Mic, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import {
  PATRICK_JANE_LAB_ITEMS,
  SMART_ROOM_SCENARIOS,
  VOICE_PERSONAS,
} from '../data/futureSystems';
import { translations } from '../data/translations';
import { completeLabPrototype } from '../game/progressionEngine';
import type { Language, ObservationChallengeItem, UserProfile } from '../types/domain';

interface AITrainingViewProps {
  language: Language;
  profile: UserProfile;
  aiConfigured: boolean;
  onEnterWorld: () => void;
  onUpdateProfile: (profile: UserProfile) => void;
}

const CATEGORIES: Array<ObservationChallengeItem['correctCategory']> = [
  'FACT',
  'OBSERVATION',
  'INFERENCE',
  'HYPOTHESIS',
];

export function AITrainingView({
  language,
  profile,
  aiConfigured,
  onEnterWorld,
  onUpdateProfile,
}: AITrainingViewProps) {
  const t = translations[language];
  const [answers, setAnswers] = useState<Record<string, ObservationChallengeItem['correctCategory']>>({});
  const [submitted, setSubmitted] = useState(false);
  const [xpFeedback, setXpFeedback] = useState<number | null>(null);

  const allAnswered = PATRICK_JANE_LAB_ITEMS.every((item) => Boolean(answers[item.id]));
  const correctCount = PATRICK_JANE_LAB_ITEMS.filter(
    (item) => answers[item.id] === item.correctCategory,
  ).length;

  const handleSubmitLab = () => {
    setSubmitted(true);
    const { profile: updated, xpNewlyAwarded } = completeLabPrototype(
      profile,
      'patrick_jane_shop_proto_1',
      40,
    );
    setXpFeedback(xpNewlyAwarded);
    onUpdateProfile(updated);
  };

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{t.aiTraining.title}</h1>
        <p className="mt-1.5 text-sm text-slate-300">{t.aiTraining.subtitle}</p>
      </section>

      {/* Honest AI Service Connection Banner */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <h2 className="text-sm font-bold text-white">{t.aiTraining.aiConnectionTitle}</h2>
          <span
            className={`text-xs font-semibold ${
              aiConfigured ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {aiConfigured ? t.status.aiLive : t.status.aiNotConnected}
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-300">
          {aiConfigured ? t.aiTraining.aiConnectedBody : t.aiTraining.aiDisconnectedBody}
        </p>
      </section>

      {/* Roleplay Entry Card (Available) */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-semibold text-emerald-400">{t.status.available}</div>
            <h2 className="mt-1 text-xl font-bold text-white">{t.aiTraining.roleplayTitle}</h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">{t.aiTraining.roleplayDesc}</p>
          </div>
          <button
            type="button"
            onClick={onEnterWorld}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
          >
            <span>{t.aiTraining.roleplayCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* The Patrick Jane Lab — Interactive Prototype */}
      <section className="rounded-xl border border-[#2A3764] bg-[#0F1629] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-xs font-semibold text-amber-400">
              {t.aiTraining.patrickJaneNotice}
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">{t.aiTraining.patrickJaneTitle}</h2>
          </div>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {t.aiTraining.patrickJaneDesc}
        </p>

        <div className="mt-5 space-y-4">
          {PATRICK_JANE_LAB_ITEMS.map((item) => {
            const chosen = answers[item.id];
            const isCorrect = submitted && chosen === item.correctCategory;
            return (
              <div
                key={item.id}
                className="rounded-lg border border-[#1E2747] bg-[#0B1124] p-4"
              >
                <p className="text-sm font-medium text-white">{item.statement[language]}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
                    const active = chosen === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, [item.id]: cat }));
                          if (submitted) setSubmitted(false);
                        }}
                        className={`rounded-md border px-3 py-1.5 font-mono text-xs font-semibold transition-colors ${
                          active
                            ? 'border-violet-400 bg-violet-600 text-white'
                            : 'border-[#2C3966] bg-[#151D38] text-slate-300 hover:border-violet-400'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
                {submitted && (
                  <div className="mt-3 border-t border-[#1E2747] pt-2.5 text-xs">
                    <span
                      className={`font-bold ${isCorrect ? 'text-emerald-400' : 'text-amber-400'}`}
                    >
                      {isCorrect
                        ? language === 'bn'
                          ? 'সঠিক'
                          : 'Correct'
                        : `${language === 'bn' ? 'সঠিক শ্রেণি' : 'Correct category'}: ${
                            item.correctCategory
                          }`}
                    </span>
                    <p className="mt-1 text-slate-300">{item.explanation[language]}</p>
                    <p className="mt-1 text-slate-400">
                      {t.aiTraining.patrickJaneUncertaintyTitle}: {item.uncertaintyNote[language]}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-300">
            {submitted && (
              <span className="tabular-nums">
                {t.aiTraining.patrickJaneComplete} ({correctCount}/{PATRICK_JANE_LAB_ITEMS.length})
                {xpFeedback !== null && xpFeedback > 0 ? ` · +${xpFeedback} XP` : ''}
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmitLab}
            className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-40"
          >
            {t.aiTraining.patrickJanePlayCta}
          </button>
        </div>
      </section>

      {/* The Smart Room — Blueprint Showcase (Honest Status) */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
        <div className="text-xs font-semibold text-amber-400">
          {t.status.in_development} · {t.aiTraining.smartRoomNotice}
        </div>
        <h2 className="mt-1 text-xl font-bold text-white">{t.aiTraining.smartRoomTitle}</h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-300">{t.aiTraining.smartRoomDesc}</p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SMART_ROOM_SCENARIOS.map((sr) => (
            <div
              key={sr.id}
              className="rounded-lg border border-[#1E2747] bg-[#0B1124] p-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-400">{t.status[sr.status]}</span>
                <span className="font-mono text-[11px] text-violet-300">
                  {sr.targetSkills.join(', ')}
                </span>
              </div>
              <h3 className="mt-1.5 text-sm font-bold text-white">{sr.title[language]}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {sr.description[language]}
              </p>
              <div className="mt-2.5 text-[11px] text-slate-500">
                {sr.npcRoles.map((r) => r[language]).join(' · ')}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Voice & Performance Lab — Personas & Consent Note */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <Mic className="h-3.5 w-3.5 text-violet-400" aria-hidden="true" />
          <span>{t.status.planned}</span>
        </div>
        <h2 className="mt-1 text-xl font-bold text-white">{t.aiTraining.voiceLabTitle}</h2>
        <p className="mt-2 text-sm text-slate-300">{t.aiTraining.voiceLabDesc}</p>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {VOICE_PERSONAS.map((persona) => (
            <div
              key={persona.id}
              className="rounded-lg border border-[#1E2747] bg-[#0B1124] p-4"
            >
              <h3 className="text-sm font-bold text-white">{persona.title[language]}</h3>
              <p className="mt-1 text-xs text-slate-300">{persona.subtitle[language]}</p>
              <ul className="mt-3 space-y-1 text-xs text-slate-400">
                {persona.focusAreas.map((f, idx) => (
                  <li key={idx}>• {f[language]}</li>
                ))}
              </ul>
              <p className="mt-3 border-t border-[#1E2747] pt-2 text-[11px] text-slate-400">
                {persona.samplePrompt[language]}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-1.5 rounded-lg border border-[#1E2747] bg-[#0B1124] p-3.5 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-medium text-emerald-400">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.aiTraining.voiceLabPrivacy}</span>
          </div>
          <p className="pl-6 text-slate-400">{t.aiTraining.voiceLabNoGenderBias}</p>
        </div>
      </section>
    </div>
  );
}
