import { ArrowRight, CheckCircle2, Mic, ShieldCheck, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import { PATRICK_JANE_SCENARIO, SMART_ROOM_SCENARIOS } from '../data/futureSystems';
import { translations } from '../data/translations';
import { U3_S06_SKILL_ID } from '../data/u3s06LearningContent';
import { VOICE_PERSONA_CONFIGS, VOICE_PERSONA_ORDER } from '../data/voiceLabData';
import {
  addVoicePracticeRecord,
  completeLabPrototype,
  deleteVoicePracticeRecord,
} from '../game/progressionEngine';
import type { AiServiceStatus } from '../services/aiService';
import type {
  Language,
  ObservationChallengeItem,
  UserProfile,
  VoicePersonaId,
  VoicePracticeEvidence,
  VoicePracticeRecord,
} from '../types/domain';
import { VoiceRecorderLab } from './VoiceRecorderLab';

interface AITrainingViewProps {
  language: Language;
  profile: UserProfile;
  aiStatus: AiServiceStatus;
  onEnterWorld: () => void;
  onOpenSmartRoom: () => void;
  onOpenSkillPlayer: (skillId: string) => void;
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
  aiStatus,
  onEnterWorld,
  onOpenSmartRoom,
  onOpenSkillPlayer,
  onUpdateProfile,
}: AITrainingViewProps) {
  const t = translations[language];
  const scenario = PATRICK_JANE_SCENARIO;

  const [selectedPersonaId, setSelectedPersonaId] = useState<VoicePersonaId>('presenter');
  const [selectedPromptId, setSelectedPromptId] = useState<string>(
    VOICE_PERSONA_CONFIGS.presenter.prompts[0].id,
  );
  const activePersona = VOICE_PERSONA_CONFIGS[selectedPersonaId];
  const activePrompt =
    activePersona.prompts.find((p) => p.id === selectedPromptId) ?? activePersona.prompts[0];

  const handleSelectPersona = (pid: VoicePersonaId) => {
    setSelectedPersonaId(pid);
    setSelectedPromptId(VOICE_PERSONA_CONFIGS[pid].prompts[0].id);
  };

  const handleSaveVoicePractice = (_evidence: VoicePracticeEvidence, record: VoicePracticeRecord) => {
    onUpdateProfile(addVoicePracticeRecord(profile, record));
  };

  const handleDeleteVoiceHistory = (recordId: string) => {
    onUpdateProfile(deleteVoicePracticeRecord(profile, recordId));
  };

  const [selectedDetails, setSelectedDetails] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, ObservationChallengeItem['correctCategory']>>({});
  const [selectedQuestionId, setSelectedQuestionId] = useState<string>('');
  const [submitted, setSubmitted] = useState(false);
  const [labResult, setLabResult] = useState<{
    accuracy: number;
    xpNewlyAwarded: number;
    qualified: boolean;
  } | null>(null);

  const toggleDetail = (id: string) => {
    setSelectedDetails((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
    if (submitted) setSubmitted(false);
  };

  const allItemsAnswered = scenario.items.every((item) => Boolean(answers[item.id]));
  const canSubmitLab = allItemsAnswered && selectedDetails.length > 0 && Boolean(selectedQuestionId);

  const correctClassifications = scenario.items.filter(
    (item) => answers[item.id] === item.correctCategory,
  ).length;

  const relevantIds = new Set(scenario.relevantDetails.filter((d) => d.isRelevant).map((d) => d.id));
  const detailScore =
    selectedDetails.filter((id) => relevantIds.has(id)).length === relevantIds.size &&
    selectedDetails.every((id) => relevantIds.has(id))
      ? 1
      : selectedDetails.some((id) => relevantIds.has(id))
        ? 0.5
        : 0;
  const effectiveQ =
    scenario.followUpQuestions.find((q) => q.id === selectedQuestionId)?.isEffective ? 1 : 0;

  const totalUnits = scenario.items.length + 2; // 4 statements + 1 detail selection + 1 follow-up question
  const accuracyRatio = (correctClassifications + detailScore + effectiveQ) / totalUnits;

  const handleSubmitLab = () => {
    setSubmitted(true);
    const { profile: updated, xpNewlyAwarded, qualified } = completeLabPrototype(
      profile,
      scenario.id,
      40,
      accuracyRatio,
    );
    setLabResult({
      accuracy: Math.round(accuracyRatio * 100),
      xpNewlyAwarded,
      qualified,
    });
    if (qualified) {
      onUpdateProfile(updated);
    }
  };

  const hasActiveSmartRoom = Boolean(
    profile.activeSmartRoomAttempt && profile.activeSmartRoomAttempt.state !== 'COMPLETED',
  );
  const completedSeminar = profile.smartRoomHistory.some(
    (r) => r.scenarioId === 'sr_university_seminar' && r.state === 'COMPLETED',
  );

  const aiStatusLabel =
    aiStatus.status === 'live_verified'
      ? language === 'bn'
        ? `লাইভ যাচাইকৃত (${aiStatus.model ?? 'Gemini'})`
        : `Live Verified (${aiStatus.model ?? 'Gemini'})`
      : aiStatus.status === 'key_configured'
        ? language === 'bn'
          ? `কী কনফিগার করা হয়েছে (এখনো লাইভ যাচাই হয়নি · ${aiStatus.model ?? 'Gemini'})`
          : `Key Configured (not yet live-tested · ${aiStatus.model ?? 'Gemini'})`
        : t.status.aiNotConnected;

  const aiStatusColor =
    aiStatus.status === 'live_verified'
      ? 'text-emerald-400'
      : aiStatus.status === 'key_configured'
        ? 'text-violet-300'
        : 'text-amber-400';

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">{t.aiTraining.title}</h1>
        <p className="mt-1.5 text-sm text-slate-300">{t.aiTraining.subtitle}</p>
      </section>

      {/* Honest 3-State AI Service Connection Banner */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <h2 className="text-sm font-bold text-white">{t.aiTraining.aiConnectionTitle}</h2>
          <span className={`text-xs font-semibold ${aiStatusColor}`}>{aiStatusLabel}</span>
        </div>
        <p className="mt-2 text-sm text-slate-300">
          {aiStatus.configured ? t.aiTraining.aiConnectedBody : t.aiTraining.aiDisconnectedBody}
        </p>
      </section>

      {/* Smart Room Alpha — Interactive 3D Multi-NPC University Seminar */}
      <section className="rounded-xl border border-violet-500/60 bg-gradient-to-br from-[#131C3A] to-[#0F1629] p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.status.available} · Alpha</span>
              </span>
              {completedSeminar && (
                <span className="inline-flex items-center gap-1 text-violet-300">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.status.completed}</span>
                </span>
              )}
              {hasActiveSmartRoom && (
                <span className="text-amber-300">
                  {language === 'bn' ? 'অসমাপ্ত সেশন সংরক্ষিত' : 'In Progress — Resume Available'}
                </span>
              )}
            </div>
            <h2 className="mt-1.5 text-xl font-bold text-white">
              {language === 'bn'
                ? 'স্মার্ট রুম আলফা: বিশ্ববিদ্যালয় সেমিনার (৩ডি)'
                : 'Smart Room Alpha: University Seminar (3D)'}
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              {language === 'bn'
                ? 'সীমিত বাজেটে পড়ার পরিবেশ উন্নয়ন নিয়ে অধ্যাপক করিম, নাদিয়া ও তানভীরের সাথে ইন্টারেক্টিভ ৩ডি সেমিনার। ৯টি ধাপ, কাঠামোবদ্ধ ৪-অংশের যুক্তি ও ৬-মাত্রার স্বচ্ছ মূল্যায়ন।'
                : 'Join Professor Karim, Nadia, and Tanvir in an interactive 3D seminar on improving a student learning space. 9 stages, 4-part argument builder, and 6-dimension transparent assessment.'}
            </p>
          </div>
          <button
            type="button"
            data-testid="launch-smart-room-btn"
            onClick={onOpenSmartRoom}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500"
          >
            <span>
              {hasActiveSmartRoom
                ? language === 'bn'
                  ? 'সেমিনার চালিয়ে যান'
                  : 'Resume Seminar'
                : completedSeminar
                  ? language === 'bn'
                    ? 'পুনরায় অনুশীলন করুন'
                    : 'Replay Seminar'
                  : language === 'bn'
                    ? '৩ডি সেমিনার শুরু করুন'
                    : 'Enter 3D Seminar'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Existing 3D Shop Roleplay Card */}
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
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-[#304070] bg-[#151D38] px-5 py-2.5 text-sm font-semibold text-white hover:border-violet-400"
          >
            <span>{t.aiTraining.roleplayCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Upgraded Reusable Patrick Jane Observation Lab */}
      <section className="rounded-xl border border-[#2A3764] bg-[#0F1629] p-6">
        <div className="text-xs font-semibold text-amber-400">{t.aiTraining.patrickJaneNotice}</div>
        <h2 className="mt-1 text-xl font-bold text-white">{scenario.title[language]}</h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{scenario.sceneContext[language]}</p>

        {/* Step 1: Relevant Details */}
        <div className="mt-5 rounded-lg border border-[#1E2747] bg-[#0B1124] p-4">
          <h3 className="text-sm font-bold text-white">
            {language === 'bn'
              ? '১. সিদ্ধান্তের জন্য প্রাসঙ্গিক সূত্রগুলো বেছে নিন'
              : '1. Select the relevant details from the scene'}
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {scenario.relevantDetails.map((detail) => {
              const active = selectedDetails.includes(detail.id);
              return (
                <button
                  key={detail.id}
                  type="button"
                  onClick={() => toggleDetail(detail.id)}
                  className={`rounded-lg border px-3 py-2.5 text-left text-xs transition-colors ${
                    active
                      ? 'border-violet-400 bg-[#1B234D] text-white'
                      : 'border-[#243058] bg-[#111831] text-slate-300 hover:border-violet-400'
                  }`}
                >
                  <div>{detail.label[language]}</div>
                  {submitted && (
                    <div
                      className={`mt-1 text-[11px] ${
                        detail.isRelevant ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {detail.reason[language]}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Classify FACT / OBSERVATION / INFERENCE / HYPOTHESIS */}
        <div className="mt-4 space-y-3">
          <h3 className="text-sm font-bold text-white">
            {language === 'bn'
              ? '২. প্রতিটি বক্তব্যকে শ্রেণিবদ্ধ করুন'
              : '2. Classify each statement'}
          </h3>
          {scenario.items.map((item) => {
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

        {/* Step 3: Best follow-up question */}
        <div className="mt-4 rounded-lg border border-[#1E2747] bg-[#0B1124] p-4">
          <h3 className="text-sm font-bold text-white">
            {language === 'bn'
              ? '৩. অনিশ্চয়তা কমাতে কোন ফলো-আপ প্রশ্নটি সবচেয়ে কার্যকর?'
              : '3. Which follow-up question best reduces uncertainty?'}
          </h3>
          <div className="mt-3 space-y-2">
            {scenario.followUpQuestions.map((fq) => {
              const active = selectedQuestionId === fq.id;
              return (
                <button
                  key={fq.id}
                  type="button"
                  onClick={() => {
                    setSelectedQuestionId(fq.id);
                    if (submitted) setSubmitted(false);
                  }}
                  className={`w-full rounded-lg border px-4 py-3 text-left text-xs transition-colors ${
                    active
                      ? 'border-violet-400 bg-[#1B234D] text-white'
                      : 'border-[#243058] bg-[#111831] text-slate-300 hover:border-violet-400'
                  }`}
                >
                  <div>{fq.label[language]}</div>
                  {submitted && (
                    <div
                      className={`mt-1.5 ${fq.isEffective ? 'text-emerald-400' : 'text-amber-300'}`}
                    >
                      {fq.explanation[language]}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Alternative explanations & ethics reminder */}
        {submitted && (
          <div className="mt-4 grid grid-cols-1 gap-4 rounded-lg border border-[#243058] bg-[#0B1124] p-4 md:grid-cols-2">
            <div>
              <h4 className="text-xs font-bold text-violet-300">
                {language === 'bn' ? 'বিকল্প সম্ভাব্য ব্যাখ্যা' : 'Alternative Explanations'}
              </h4>
              <ul className="mt-2 space-y-1 text-xs text-slate-300">
                {scenario.alternativeExplanations.map((alt, idx) => (
                  <li key={idx}>• {alt[language]}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-300">
                {language === 'bn' ? 'অনিশ্চয়তা ও নৈতিকতা' : 'Uncertainty & Ethics'}
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {scenario.uncertaintySummary[language]}
              </p>
              <p className="mt-2 text-[11px] text-emerald-400">
                {scenario.ethicsReminder[language]}
              </p>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm">
            {submitted && labResult && (
              <span
                className={`tabular-nums ${
                  labResult.qualified ? 'text-emerald-400' : 'text-amber-300'
                }`}
              >
                {language === 'bn' ? 'নির্ভুলতা' : 'Accuracy'}: {labResult.accuracy}%
                {labResult.qualified
                  ? labResult.xpNewlyAwarded > 0
                    ? ` · +${labResult.xpNewlyAwarded} XP`
                    : ` · ${t.aiTraining.patrickJaneComplete}`
                  : language === 'bn'
                    ? ' · XP পেতে কমপক্ষে ৫০% নির্ভুলতা প্রয়োজন — আবার চেষ্টা করুন।'
                    : ' · At least 50% accuracy is required to earn XP — review and retry.'}
              </span>
            )}
          </div>
          <button
            type="button"
            disabled={!canSubmitLab}
            onClick={handleSubmitLab}
            className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-40"
          >
            {t.aiTraining.patrickJanePlayCta}
          </button>
        </div>
      </section>

      {/* The Smart Room — Complete Scenario Catalog (Honest Statuses) */}
      <section className="rounded-xl border border-[#243058] bg-[#0F1629] p-6">
        <div className="text-xs font-semibold text-amber-400">
          {language === 'bn'
            ? '১টি চালু (Alpha) · ৬টি পরিকল্পিত/উন্নয়নশীল'
            : '1 Available (Alpha) · 6 In Development / Planned'}
        </div>
        <h2 className="mt-1 text-xl font-bold text-white">{t.aiTraining.smartRoomTitle}</h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-300">{t.aiTraining.smartRoomDesc}</p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SMART_ROOM_SCENARIOS.map((sr) => {
            const isAvailable = sr.status === 'available';
            return (
              <div
                key={sr.id}
                className={`flex flex-col justify-between rounded-lg border p-4 ${
                  isAvailable
                    ? 'border-violet-500/60 bg-[#151D38]'
                    : 'border-[#1E2747] bg-[#0B1124]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-semibold ${
                        isAvailable ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {t.status[sr.status]}
                    </span>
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
                {isAvailable && (
                  <button
                    type="button"
                    onClick={onOpenSmartRoom}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white hover:bg-violet-500"
                  >
                    <span>
                      {hasActiveSmartRoom
                        ? language === 'bn'
                          ? 'চালিয়ে যান'
                          : 'Resume'
                        : language === 'bn'
                          ? 'সেমিনার খুলুন'
                          : 'Launch Seminar'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Voice & Performance Lab — Interactive Personal Training Studio */}
      <section
        id="voice-performance-lab"
        className="scroll-mt-20 space-y-5 rounded-xl border border-indigo-500/50 bg-gradient-to-br from-[#121933] to-[#0F1629] p-5 sm:p-6"
      >
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.status.available} · Local-First Personal Studio</span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">{t.aiTraining.voiceLabTitle}</h2>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              {language === 'bn'
                ? 'তিনটি উপস্থাপনা শৈলীতে (দ্য প্রেজেন্টার, দ্য এডুকেটর, দ্য স্পিকার) ব্রাউজারেই ভয়েস রেকর্ড করুন, ওয়েভফর্ম ও আনুমানিক বিরতি দেখুন এবং নিজেকে যাচাই করুন।'
                : 'Practise delivery in three personas (Presenter, Educator, Speaker) using local browser recording, live amplitude waveforms, approximate pause indicators, and self-review.'}
            </p>
          </div>
          <button
            type="button"
            data-testid="launch-u3s06-from-voice-lab"
            onClick={() => onOpenSkillPlayer(U3_S06_SKILL_ID)}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            <span>
              {language === 'bn'
                ? 'U3-S06 ১০-ধাপের কোর্স খুলুন'
                : 'Open U3-S06 10-Stage Course'}
            </span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* 3 Selectable Personas */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {VOICE_PERSONA_ORDER.map((pid) => {
            const cfg = VOICE_PERSONA_CONFIGS[pid];
            const active = pid === selectedPersonaId;
            const personaHistoryCount = (profile.voicePracticeHistory ?? []).filter(
              (r) => r.personaId === pid,
            ).length;
            return (
              <button
                key={pid}
                type="button"
                data-testid={`voice-persona-${pid}`}
                onClick={() => handleSelectPersona(pid)}
                className={`flex flex-col rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-violet-400 bg-[#1A2247]'
                    : 'border-[#243058] bg-[#0B1124] hover:border-violet-500/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                  <span style={{ color: cfg.accentHex }}>{t.status.available}</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {personaHistoryCount}{' '}
                    {language === 'bn' ? 'টি অনুশীলন' : 'sessions'}
                  </span>
                </div>
                <h3 className="mt-1.5 text-sm font-bold text-white">{cfg.title[language]}</h3>
                <p className="mt-1 text-xs text-slate-300">{cfg.subtitle[language]}</p>
              </button>
            );
          })}
        </div>

        {/* Active Persona Learning Brief: Objectives, Structure & Rubric */}
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#243058] bg-[#0B1124] p-4 lg:grid-cols-3">
          <div>
            <h3 className="text-xs font-bold text-violet-300">
              {language === 'bn' ? 'অনুশীলনের লক্ষ্য' : 'Training Objectives'}
            </h3>
            <ul className="mt-2 space-y-1 text-xs text-slate-300">
              {activePersona.objectives.map((obj, idx) => (
                <li key={idx}>• {obj[language]}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xs font-bold text-sky-300">
              {language === 'bn' ? 'উদাহরণ কাঠামো' : 'Example Structure'}
            </h3>
            <ol className="mt-2 space-y-1 text-xs text-slate-300">
              {activePersona.exampleStructure.map((st) => (
                <li key={st.step}>
                  <strong className="text-white">{st.step}. {st.label[language]}:</strong>{' '}
                  {st.tip[language]}
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="text-xs font-bold text-emerald-300">
              {language === 'bn' ? 'নিজস্ব মূল্যায়ন রুব্রিক' : 'Self-Evaluation Rubric'}
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-300">
              {activePersona.rubric.map((rub) => (
                <li key={rub.id}>
                  <span className="font-semibold text-white">{rub.label[language]}:</span>{' '}
                  {rub.description[language]}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 5 Bilingual Practice Prompts */}
        <div className="space-y-2">
          <div className="text-xs font-bold text-slate-200">
            {language === 'bn'
              ? `অনুশীলন প্রম্পট বেছে নিন (${activePersona.prompts.length}টি):`
              : `Choose a practice prompt (${activePersona.prompts.length} available):`}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {activePersona.prompts.map((pr, idx) => {
              const selected = pr.id === activePrompt.id;
              return (
                <button
                  key={pr.id}
                  type="button"
                  onClick={() => setSelectedPromptId(pr.id)}
                  className={`rounded-lg border p-3 text-left text-xs transition-colors ${
                    selected
                      ? 'border-violet-400 bg-[#1B234D] text-white'
                      : 'border-[#243058] bg-[#0B1124] text-slate-300 hover:border-violet-400'
                  }`}
                >
                  <div className="font-mono text-[10px] text-violet-300">
                    0{idx + 1} · ~{pr.suggestedSeconds}s
                  </div>
                  <div className="mt-1 font-semibold leading-snug">{pr.title[language]}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Browser Voice Recorder & Visualizer */}
        <VoiceRecorderLab
          key={`${selectedPersonaId}:${activePrompt.id}`}
          language={language}
          personaId={selectedPersonaId}
          prompt={activePrompt}
          aiConfigured={aiStatus.configured}
          onPracticeSaved={handleSaveVoicePractice}
        />

        {/* Personal Voice Practice History (Metadata only — never audio blobs) */}
        <div className="space-y-3 rounded-xl border border-[#243058] bg-[#0B1124] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-white">
              {language === 'bn'
                ? `ব্যক্তিগত ভয়েস অনুশীলন ইতিহাস (${(profile.voicePracticeHistory ?? []).length})`
                : `Personal Voice Practice History (${(profile.voicePracticeHistory ?? []).length})`}
            </h3>
            <span className="text-[11px] text-slate-400">
              {language === 'bn'
                ? 'কেবল সারাংশ মেটাডেটা localStorage-এ থাকে · অডিও কেবল IndexedDB-তে'
                : 'Metadata summaries only in localStorage · raw audio only in IndexedDB'}
            </span>
          </div>

          {(profile.voicePracticeHistory ?? []).length === 0 ? (
            <p className="text-xs text-slate-400">
              {language === 'bn'
                ? 'এখনো কোনো রেকর্ডকৃত অনুশীলন নেই। একটি প্রম্পট বেছে নিয়ে প্রথম টেক রেকর্ড করুন — এটি XP বা Presentation IQ স্বয়ংক্রিয়ভাবে বাড়ায় না।'
                : 'No recorded sessions yet. Practice a prompt above to log personal feedback (recording duration alone never inflates XP or Presentation IQ).'}
            </p>
          ) : (
            <div className="space-y-2">
              {(profile.voicePracticeHistory ?? []).slice(0, 8).map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-lg border border-[#1E2747] bg-[#0F1629] p-3 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-white">
                        {rec.promptTitle[language]}{' '}
                        <span className="font-mono text-[10px] font-normal text-violet-300">
                          ({VOICE_PERSONA_CONFIGS[rec.personaId].title[language]})
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-slate-400 tabular-nums">
                        {rec.durationSec.toFixed(1)}s · {language === 'bn' ? 'বিরতি' : 'pauses'}: ~
                        {rec.approximatePauseCount} ({rec.approximatePausePercent}%)
                        {rec.approximateWpm !== null
                          ? ` · ~${rec.approximateWpm} ${language === 'bn' ? 'শব্দ/মি.' : 'tok/min'}`
                          : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteVoiceHistory(rec.id)}
                      aria-label={language === 'bn' ? 'ইতিহাস মুছুন' : 'Delete history entry'}
                      className="rounded border border-rose-500/40 px-2 py-1 text-[11px] text-rose-300 hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </div>
                  {rec.deterministicFeedback && (
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                      {rec.deterministicFeedback}
                    </p>
                  )}
                  {rec.aiFeedback && (
                    <p className="mt-1.5 border-t border-[#1E2747] pt-1.5 text-[11px] text-emerald-300">
                      {language === 'bn' ? 'জেমিনি টেক্সট কোচিং: ' : 'Gemini text note: '}
                      {rec.aiFeedback}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Expanded Privacy & Ethics Safeguard Notice */}
        <div className="flex flex-col gap-1.5 rounded-lg border border-[#1E2747] bg-[#0B1124] p-3.5 text-xs text-slate-300">
          <div className="flex items-center gap-2 font-medium text-emerald-400">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t.aiTraining.voiceLabPrivacy}</span>
          </div>
          <p className="pl-6 text-slate-400">
            {t.aiTraining.voiceLabNoGenderBias}{' '}
            {language === 'bn'
              ? 'কোনো বাস্তব ব্যক্তির কণ্ঠ নকল বা অনুকরণ করা হয় না এবং Presentation IQ কেবল U3-S06 কোর্সের যাচাইকৃত মূল্যায়ন থেকেই হিসাব হয়।'
              : 'No real person is imitated or cloned, and Presentation IQ updates strictly from assessed U3-S06 learning evidence — never from mic permission or recording length.'}
          </p>
        </div>
      </section>
    </div>
  );
}
