import { ArrowLeft, MessageSquare, RotateCcw, Sparkles, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  COUNTERPOINT_PROMPT,
  SEMINAR_ARGUMENT_CHECKS,
  SEMINAR_REFLECTION_QUESTIONS,
  SMART_ROOM_NPCS,
  SMART_ROOM_NPC_ORDER,
  SMART_ROOM_SEMINAR_META,
  SYNTHESIS_OPTIONS,
} from '../data/smartRoomScenario';
import {
  appendSmartRoomAiTurn,
  askSmartRoomDeterministicQuestion,
  canCompleteSmartRoom,
  createInitialSmartRoomAttempt,
  enterSmartRoom,
  evaluateSmartRoomAttempt,
  isValidArgumentDraft,
  selectAndObserveNpc,
  submitCounterpointResponse,
  submitPerspectiveSynthesis,
  submitSeminarArgumentChecks,
  submitSmartRoomArgument,
  submitSmartRoomReflections,
} from '../game/smartRoomEngine';
import { askSmartRoomNpcAi, requestArgumentFeedbackAi } from '../services/aiService';
import type {
  CompletionAwardResult,
  Language,
  SmartRoomAttempt,
  SmartRoomNpcId,
} from '../types/domain';
import { SmartRoomScene } from '../world/SmartRoomScene';

interface SmartRoomModalProps {
  language: Language;
  initialAttempt: SmartRoomAttempt | null;
  aiConfigured: boolean;
  onSaveAttempt: (attempt: SmartRoomAttempt | null) => void;
  onComplete: (finalizedAttempt: SmartRoomAttempt) => CompletionAwardResult;
  onClose: () => void;
}

const STAGE_STEPS = [
  { id: 'ENTER_ROOM', bn: '১. প্রবেশ', en: '1. Enter' },
  { id: 'OBSERVE_DISCUSSION', bn: '২. পর্যবেক্ষণ', en: '2. Observe' },
  { id: 'IDENTIFY_ARGUMENTS', bn: '৩. যুক্তি যাচাই', en: '3. Arguments' },
  { id: 'QUESTION_PARTICIPANT', bn: '৪. প্রশ্ন', en: '4. Question' },
  { id: 'PRESENT_ARGUMENT', bn: '৫. নিজের যুক্তি', en: '5. Argue' },
  { id: 'RESPOND_TO_COUNTERPOINT', bn: '৬. পাল্টা প্রশ্ন', en: '6. Counter' },
  { id: 'CONNECT_PERSPECTIVES', bn: '৭. সমন্বয়', en: '7. Connect' },
  { id: 'REFLECTION', bn: '৮. প্রতিফলন', en: '8. Reflect' },
  { id: 'COMPLETED', bn: '৯. ফলাফল', en: '9. Report' },
] as const;

export function SmartRoomModal({
  language,
  initialAttempt,
  aiConfigured,
  onSaveAttempt,
  onComplete,
  onClose,
}: SmartRoomModalProps) {
  const [attempt, setAttempt] = useState<SmartRoomAttempt>(
    () => initialAttempt ?? createInitialSmartRoomAttempt(),
  );
  const [argChecksDraft, setArgChecksDraft] = useState<Record<string, string>>(
    () => initialAttempt?.argumentChecks ?? {},
  );
  const [argDraft, setArgDraft] = useState(() =>
    initialAttempt?.argumentDraft ?? {
      mainPoint: '',
      supportingReason: '',
      exampleOrEvidence: '',
      conclusion: '',
    },
  );
  const [synChoice, setSynChoice] = useState<string>(initialAttempt?.synthesisChoiceId ?? '');
  const [synNote, setSynNote] = useState<string>(initialAttempt?.synthesisNote ?? '');
  const [reflDraft, setReflDraft] = useState<Record<string, string>>(
    () => initialAttempt?.reflectionAnswers ?? {},
  );
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [feedbackBusy, setFeedbackBusy] = useState(false);
  const [completionResult, setCompletionResult] = useState<CompletionAwardResult | null>(null);

  // Persist every meaningful attempt change so closing or reloading allows resuming
  useEffect(() => {
    if (attempt.state !== 'COMPLETED') {
      onSaveAttempt({
        ...attempt,
        argumentChecks: argChecksDraft,
        argumentDraft: argDraft,
        synthesisChoiceId: synChoice || attempt.synthesisChoiceId,
        synthesisNote: synNote,
        reflectionAnswers: reflDraft,
      });
    }
  }, [attempt, argChecksDraft, argDraft, synChoice, synNote, reflDraft, onSaveAttempt]);

  const activeNpc = SMART_ROOM_NPCS[attempt.activeNpcId];
  const allArgChecksAnswered = SEMINAR_ARGUMENT_CHECKS.every((q) => Boolean(argChecksDraft[q.id]));
  const allReflectionsAnswered = SEMINAR_REFLECTION_QUESTIONS.every((q) => Boolean(reflDraft[q.id]));

  const handleEnterRoom = () => {
    let next = enterSmartRoom(attempt);
    next = selectAndObserveNpc(next, 'moderator', language);
    setAttempt(next);
  };

  const handleSelectNpc = (npcId: SmartRoomNpcId) => {
    if (attempt.state === 'ENTER_ROOM') {
      const entered = enterSmartRoom(attempt);
      setAttempt(selectAndObserveNpc(entered, npcId, language));
      return;
    }
    setAttempt((prev) => selectAndObserveNpc(prev, npcId, language));
  };

  const handleAskDeterministic = (questionId: string) => {
    setAttempt((prev) =>
      askSmartRoomDeterministicQuestion(prev, prev.activeNpcId, questionId, language),
    );
  };

  const handleAskLiveAi = async () => {
    const q = aiQuestion.trim();
    if (!q || aiBusy) return;
    setAiBusy(true);
    setAiError(null);
    const res = await askSmartRoomNpcAi({
      npcId: attempt.activeNpcId,
      question: q,
      language,
      currentStage: attempt.state,
      history: attempt.chatHistory.slice(-6).map((c) => ({ role: c.role, text: c.text })),
    });
    setAiBusy(false);
    if (!res.ok || !res.reply) {
      setAiError(res.error ?? 'Live AI unavailable.');
      return;
    }
    setAttempt((prev) => appendSmartRoomAiTurn(prev, prev.activeNpcId, q, res.reply!));
    setAiQuestion('');
  };

  const handleGetAiFeedbackAndSubmitArg = async () => {
    if (!isValidArgumentDraft(argDraft)) return;
    let feedback: string | undefined = attempt.aiFeedbackText;
    if (aiConfigured) {
      setFeedbackBusy(true);
      const res = await requestArgumentFeedbackAi({ draft: argDraft, language });
      setFeedbackBusy(false);
      if (res.ok && res.reply) feedback = res.reply;
    }
    setAttempt((prev) => submitSmartRoomArgument(prev, argDraft, feedback));
  };

  const handleFinalize = () => {
    const withRefl = submitSmartRoomReflections(attempt, reflDraft);
    if (!canCompleteSmartRoom(withRefl)) {
      setCompletionResult({
        xpNewlyAwarded: 0,
        status: 'failed',
        error:
          language === 'bn'
            ? 'সব বাধ্যতামূলক সেমিনার ধাপ সম্পূর্ণ না হওয়ায় সম্পন্ন করা যায়নি।'
            : 'Cannot complete seminar until all required sequential steps are recorded.',
      });
      return;
    }
    const candidate: SmartRoomAttempt = {
      ...withRefl,
      completedAt: new Date().toISOString(),
    };
    const result = onComplete(candidate);
    setCompletionResult(result);
    if (result.status === 'failed') {
      return;
    }
    // Always display engine-recomputed assessment (never trust caller-side estimate)
    const trustedAssessment = evaluateSmartRoomAttempt(withRefl);
    setAttempt({
      ...candidate,
      state: 'COMPLETED',
      assessment: trustedAssessment,
      xpAwarded: result.xpNewlyAwarded,
    });
  };

  const handleRestart = () => {
    const fresh = createInitialSmartRoomAttempt();
    setAttempt(fresh);
    setArgChecksDraft({});
    setArgDraft({ mainPoint: '', supportingReason: '', exampleOrEvidence: '', conclusion: '' });
    setSynChoice('');
    setSynNote('');
    setReflDraft({});
    setAiError(null);
    setCompletionResult(null);
    onSaveAttempt(fresh);
  };

  const stageIndex = Math.max(
    0,
    STAGE_STEPS.findIndex((s) => s.id === attempt.state),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col bg-[#070B18] text-slate-100"
      data-smartroom-state={attempt.state}
    >
      {/* Top Bar */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#1E2747] bg-[#0B1124] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#263156] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-violet-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{language === 'bn' ? 'ফিরুন' : 'Exit Room'}</span>
          </button>
          <div>
            <h2 className="text-sm font-bold text-white sm:text-base">
              {SMART_ROOM_SEMINAR_META.title[language]}
            </h2>
            <p className="hidden text-[11px] text-slate-400 sm:block">
              {SMART_ROOM_SEMINAR_META.subtitle[language]}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1 rounded-md border border-[#263156] px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">
            {language === 'bn' ? 'রিস্টার্ট' : 'Restart'}
          </span>
        </button>
      </header>

      {/* Stage Progress Strip */}
      <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-[#1E2747] bg-[#090F20] px-4 py-2 text-[11px]">
        {STAGE_STEPS.map((st, idx) => {
          const isCurrent = st.id === attempt.state;
          const isDone = idx < stageIndex || attempt.state === 'COMPLETED';
          return (
            <span
              key={st.id}
              className={`shrink-0 rounded px-2 py-1 font-medium ${
                isCurrent
                  ? 'bg-violet-600 text-white'
                  : isDone
                    ? 'bg-emerald-950/60 text-emerald-300'
                    : 'text-slate-500'
              }`}
            >
              {st[language]}
            </span>
          );
        })}
      </div>

      {/* Main Split Workspace: 3D Seminar Room + Stage Interaction Panel */}
      <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-12">
        {/* Left: Real Interactive 3D Seminar Room + NPC Switcher */}
        <div className="flex min-h-[240px] flex-col gap-3 border-b border-[#1E2747] p-3 lg:col-span-6 lg:border-b-0 lg:border-r lg:p-4">
          <div className="min-h-[210px] flex-1">
            <SmartRoomScene
              language={language}
              activeNpcId={attempt.activeNpcId}
              visitedNpcIds={attempt.visitedNpcIds}
              onSelectNpc={handleSelectNpc}
            />
          </div>

          {/* 3-Character Selector Cards */}
          <div className="grid shrink-0 grid-cols-3 gap-2">
            {SMART_ROOM_NPC_ORDER.map((id) => {
              const npc = SMART_ROOM_NPCS[id];
              const isSelected = attempt.activeNpcId === id;
              const visited = attempt.visitedNpcIds.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectNpc(id)}
                  className={`rounded-lg border p-2.5 text-left transition-colors ${
                    isSelected
                      ? 'border-violet-400 bg-[#1A2347]'
                      : 'border-[#243058] bg-[#0F1629] hover:border-[#3A4B82]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[11px]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: npc.accentHex }}
                    />
                    <span className={visited ? 'text-emerald-400' : 'text-slate-500'}>
                      {visited
                        ? language === 'bn'
                          ? 'শোনা হয়েছে'
                          : 'Heard'
                        : language === 'bn'
                          ? 'শুনুন'
                          : 'Listen'}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-xs font-bold text-white">
                    {npc.name[language]}
                  </div>
                  <div className="truncate text-[10px] text-slate-400">{npc.role[language]}</div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Active Seminar Stage Controls */}
        <div className="flex min-h-0 flex-col overflow-y-auto p-4 sm:p-5 lg:col-span-6">
          {/* STAGE 1: Enter Room */}
          {attempt.state === 'ENTER_ROOM' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-300">
                <Users className="h-4 w-4" aria-hidden="true" />
                <span>
                  {language === 'bn' ? 'স্মার্ট রুম আলফা · সক্রিয়' : 'Smart Room Alpha · Playable'}
                </span>
              </div>
              <h3 className="text-xl font-bold text-white">
                {SMART_ROOM_SEMINAR_META.title[language]}
              </h3>
              <p className="text-sm leading-relaxed text-slate-300">
                {SMART_ROOM_SEMINAR_META.context[language]}
              </p>
              <div className="rounded-xl border border-[#243058] bg-[#0F1629] p-4 text-xs text-slate-300">
                <strong className="text-white">
                  {language === 'bn' ? 'অংশগ্রহণকারীরা:' : 'Participants:'}
                </strong>
                <ul className="mt-2 space-y-1.5">
                  {SMART_ROOM_NPC_ORDER.map((id) => (
                    <li key={id}>
                      • <strong>{SMART_ROOM_NPCS[id].name[language]}</strong> ({SMART_ROOM_NPCS[id].role[language]}) — {SMART_ROOM_NPCS[id].communicationStyle[language]}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={handleEnterRoom}
                className="w-full rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-500"
              >
                {language === 'bn' ? 'সেমিনার শুরু করুন' : 'Enter & Start Seminar'}
              </button>
            </div>
          )}

          {/* STAGE 2: Observe Discussion */}
          {attempt.state === 'OBSERVE_DISCUSSION' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">
                {language === 'bn'
                  ? 'ধাপ ২: তিনজন বক্তার বক্তব্য শুনুন'
                  : 'Stage 2: Listen to All Three Speakers'}
              </h3>
              <p className="text-xs text-slate-300">
                {language === 'bn'
                  ? `বাম দিকের ৩ডি রুমে অথবা নিচের কার্ডে ক্লিক করে সবাইকে শুনুন (${attempt.visitedNpcIds.length}/3 সম্পন্ন)।`
                  : `Click each participant card or 3D character to hear their position (${attempt.visitedNpcIds.length}/3 observed).`}
              </p>
              <div className="rounded-xl border border-[#2A3764] bg-[#0F1629] p-4">
                <div className="text-xs font-semibold text-violet-300">
                  {activeNpc.name[language]} · {activeNpc.role[language]}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-white">
                  {activeNpc.openingStatement[language]}
                </p>
                <p className="mt-2 text-[11px] text-slate-400">
                  {language === 'bn' ? 'ধরণ' : 'Style'}: {activeNpc.communicationStyle[language]} ·{' '}
                  {language === 'bn' ? 'ডেমো সংলাপ' : 'Deterministic Demo Dialogue'}
                </p>
              </div>
              <div className="space-y-2">
                {attempt.chatHistory.slice(-3).map((entry, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-[#1E2747] bg-[#0B1124] px-3 py-2 text-xs text-slate-300"
                  >
                    <strong className="text-white">
                      {entry.npcId ? SMART_ROOM_NPCS[entry.npcId as SmartRoomNpcId]?.name[language] : ''}:
                    </strong>{' '}
                    {entry.text}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 3: Identify Arguments */}
          {attempt.state === 'IDENTIFY_ARGUMENTS' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">
                {language === 'bn'
                  ? 'ধাপ ৩: যুক্তি, তথ্য ও অজানা বিষয় চিহ্নিত করুন'
                  : 'Stage 3: Identify Arguments, Facts & Missing Info'}
              </h3>
              <div className="space-y-4">
                {SEMINAR_ARGUMENT_CHECKS.map((q) => (
                  <div key={q.id} className="space-y-2">
                    <p className="text-xs font-semibold text-white">{q.prompt[language]}</p>
                    {q.options.map((opt) => {
                      const picked = argChecksDraft[q.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setArgChecksDraft((prev) => ({ ...prev, [q.id]: opt.id }))
                          }
                          className={`w-full rounded-lg border px-3 py-2.5 text-left text-xs transition-colors ${
                            picked
                              ? 'border-violet-500 bg-[#1B234D] text-white'
                              : 'border-[#243058] bg-[#0B1124] text-slate-200 hover:border-violet-400'
                          }`}
                        >
                          {opt.label[language]}
                          {picked && (
                            <div className="mt-1 text-[11px] text-amber-300">
                              {opt.explanation[language]}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
              <button
                type="button"
                disabled={!allArgChecksAnswered}
                onClick={() =>
                  setAttempt((prev) => submitSeminarArgumentChecks(prev, argChecksDraft))
                }
                className="w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
              >
                {language === 'bn' ? 'প্রশ্ন পর্বে যান' : 'Continue to Questioning'}
              </button>
            </div>
          )}

          {/* STAGE 4: Question Participants (Multi-NPC Deterministic + Live Gemini) */}
          {attempt.state === 'QUESTION_PARTICIPANT' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">
                {language === 'bn'
                  ? 'ধাপ ৪: অংশগ্রহণকারীকে প্রশ্ন করুন'
                  : 'Stage 4: Question a Seminar Participant'}
              </h3>
              <p className="text-xs text-slate-300">
                {language === 'bn'
                  ? 'যেকোনো বক্তা নির্বাচন করে প্রমাণ, সীমাবদ্ধতা বা সমন্বয় সম্পর্কিত প্রশ্ন করুন।'
                  : 'Switch speakers on the left to ask evidence, limitation, or bridging questions.'}
              </p>

              <div className="rounded-xl border border-[#243058] bg-[#0F1629] p-3.5">
                <div className="text-xs font-semibold text-violet-300">
                  {activeNpc.name[language]} · {activeNpc.role[language]}
                </div>
                <div className="mt-2.5 space-y-2">
                  {activeNpc.followUpResponses.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => handleAskDeterministic(q.id)}
                      className="flex w-full items-start gap-2 rounded-lg border border-[#2C3966] bg-[#0B1124] px-3 py-2 text-left text-xs text-slate-100 hover:border-violet-400"
                    >
                      <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-violet-400" aria-hidden="true" />
                      <span>{q.questionLabel[language]}</span>
                    </button>
                  ))}
                </div>
              </div>

              {aiConfigured && (
                <div className="rounded-xl border border-[#243058] bg-[#0F1629] p-3">
                  <label className="text-[11px] font-medium text-slate-400">
                    {language === 'bn'
                      ? `${activeNpc.name.bn}-কে ঐচ্ছিক লাইভ এআই প্রশ্ন করুন:`
                      : `Optional live Gemini question to ${activeNpc.name.en}:`}
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      type="text"
                      value={aiQuestion}
                      onChange={(e) => setAiQuestion(e.target.value)}
                      placeholder={
                        language === 'bn'
                          ? 'আপনার নিজস্ব প্রশ্ন লিখুন…'
                          : 'Ask a focused follow-up question…'
                      }
                      className="flex-1 rounded-lg border border-[#2C3966] bg-[#0B1124] px-3 py-2 text-xs text-white"
                    />
                    <button
                      type="button"
                      disabled={aiBusy || !aiQuestion.trim()}
                      onClick={handleAskLiveAi}
                      className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{aiBusy ? '…' : language === 'bn' ? 'পাঠান' : 'Ask'}</span>
                    </button>
                  </div>
                  {aiError && <p className="mt-1 text-[11px] text-amber-400">{aiError}</p>}
                </div>
              )}

              <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
                {attempt.chatHistory.slice(-4).map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg px-3 py-2 text-xs ${
                      m.role === 'user'
                        ? 'ml-auto max-w-[88%] bg-violet-600/80 text-white'
                        : 'border border-[#1E2747] bg-[#0B1124] text-slate-200'
                    }`}
                  >
                    <div className="mb-0.5 text-[10px] text-slate-400">
                      {m.role === 'user'
                        ? language === 'bn'
                          ? 'আপনি'
                          : 'You'
                        : `${m.npcId ? SMART_ROOM_NPCS[m.npcId as SmartRoomNpcId]?.name[language] : ''} (${
                            m.source === 'gemini_live'
                              ? language === 'bn'
                                ? 'জেমিনি লাইভ'
                                : 'Gemini Live'
                              : language === 'bn'
                                ? 'ডেমো'
                                : 'Deterministic'
                          })`}
                    </div>
                    {m.text}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 5: Present Structured Argument */}
          {attempt.state === 'PRESENT_ARGUMENT' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-white">
                  {language === 'bn'
                    ? 'ধাপ ৫: আপনার কাঠামোবদ্ধ যুক্তি লিখুন'
                    : 'Stage 5: Present Your Structured Argument'}
                </h3>
                <span className="text-[11px] text-slate-400">
                  {language === 'bn' ? 'কমপক্ষে ২টি ঘর পূরণ করুন' : 'Complete main point & reason'}
                </span>
              </div>

              {attempt.chatHistory.slice(-2).map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#1E2747] bg-[#0B1124] px-3 py-2 text-xs text-slate-300"
                >
                  {m.role === 'user' ? 'You: ' : ''}
                  {m.text}
                </div>
              ))}

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-300">
                    {language === 'bn' ? '১. মূল পয়েন্ট (Main Point) *' : '1. Main Point *'}
                  </label>
                  <input
                    type="text"
                    value={argDraft.mainPoint}
                    onChange={(e) => setArgDraft((d) => ({ ...d, mainPoint: e.target.value }))}
                    placeholder={
                      language === 'bn'
                        ? 'যেমন: আমাদের ধাপে ধাপে পাইলট জোনিং করা উচিত।'
                        : 'e.g., We should pilot a zoned approach before committing the full budget.'
                    }
                    className="mt-1 w-full rounded-lg border border-[#2C3966] bg-[#0B1124] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300">
                    {language === 'bn' ? '২. সহায়ক কারণ (Supporting Reason) *' : '2. Supporting Reason *'}
                  </label>
                  <textarea
                    rows={2}
                    value={argDraft.supportingReason}
                    onChange={(e) =>
                      setArgDraft((d) => ({ ...d, supportingReason: e.target.value }))
                    }
                    placeholder={
                      language === 'bn'
                        ? 'কেন এই সমাধানটি উভয় গ্রুপের উপকার করবে…'
                        : 'Why this addresses both quiet-focus and access barriers…'
                    }
                    className="mt-1 w-full rounded-lg border border-[#2C3966] bg-[#0B1124] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300">
                    {language === 'bn' ? '৩. উদাহরণ বা প্রমাণ (Example / Evidence)' : '3. Example or Needed Evidence'}
                  </label>
                  <input
                    type="text"
                    value={argDraft.exampleOrEvidence}
                    onChange={(e) =>
                      setArgDraft((d) => ({ ...d, exampleOrEvidence: e.target.value }))
                    }
                    placeholder={
                      language === 'bn'
                        ? 'যেমন: ১ মাসের ব্যবহার জরিপ ও খরচের হিসাব।'
                        : 'e.g., Run a 1-month usage count and compare partition quotes.'
                    }
                    className="mt-1 w-full rounded-lg border border-[#2C3966] bg-[#0B1124] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-slate-300">
                    {language === 'bn' ? '৪. উপসংহার (Conclusion)' : '4. Conclusion'}
                  </label>
                  <input
                    type="text"
                    value={argDraft.conclusion}
                    onChange={(e) => setArgDraft((d) => ({ ...d, conclusion: e.target.value }))}
                    placeholder={
                      language === 'bn'
                        ? 'যেমন: প্রমাণের ভিত্তিতে পরের সেমিস্টারে বাড়ানো হবে।'
                        : 'e.g., Scale up only after reviewing the pilot metrics.'
                    }
                    className="mt-1 w-full rounded-lg border border-[#2C3966] bg-[#0B1124] px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={!isValidArgumentDraft(argDraft) || feedbackBusy}
                onClick={handleGetAiFeedbackAndSubmitArg}
                className="w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
              >
                {feedbackBusy
                  ? language === 'bn'
                    ? 'যুক্তি বিশ্লেষণ হচ্ছে…'
                    : 'Saving & reviewing…'
                  : language === 'bn'
                    ? 'যুক্তি উপস্থাপন করুন'
                    : 'Submit Argument'}
              </button>
            </div>
          )}

          {/* STAGE 6: Challenging Question / Counterpoint */}
          {attempt.state === 'RESPOND_TO_COUNTERPOINT' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">
                {language === 'bn'
                  ? 'ধাপ ৬: পাল্টা প্রশ্নের সম্মানজনক উত্তর'
                  : 'Stage 6: Respond to a Challenging Counterpoint'}
              </h3>
              {attempt.aiFeedbackText && (
                <div className="rounded-lg border border-violet-500/40 bg-[#151D38] p-3 text-xs text-slate-200">
                  <div className="font-semibold text-violet-300">
                    {language === 'bn'
                      ? 'জেমিনি এআই মতামত (স্কোর থেকে পৃথক):'
                      : 'Qualitative AI Feedback (Separate from Rule-Based Score):'}
                  </div>
                  <p className="mt-1">{attempt.aiFeedbackText}</p>
                </div>
              )}
              <div className="rounded-xl border border-emerald-500/40 bg-[#0F1629] p-4 text-sm text-white">
                {COUNTERPOINT_PROMPT.statement[language]}
              </div>
              <div className="space-y-2">
                {COUNTERPOINT_PROMPT.choices.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setAttempt((prev) => submitCounterpointResponse(prev, c.id))}
                    className="w-full rounded-lg border border-[#2C3966] bg-[#0B1124] px-4 py-3 text-left text-xs text-slate-100 hover:border-violet-400"
                  >
                    {c.label[language]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STAGE 7: Connect Perspectives */}
          {attempt.state === 'CONNECT_PERSPECTIVES' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">
                {language === 'bn'
                  ? 'ধাপ ৭: দুটি দৃষ্টিভঙ্গির সমন্বয় করুন'
                  : 'Stage 7: Connect Competing Perspectives'}
              </h3>
              <div className="space-y-2">
                {SYNTHESIS_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSynChoice(opt.id)}
                    className={`w-full rounded-lg border px-4 py-3 text-left text-xs ${
                      synChoice === opt.id
                        ? 'border-violet-500 bg-[#1B234D] text-white'
                        : 'border-[#243058] bg-[#0B1124] text-slate-200 hover:border-violet-400'
                    }`}
                  >
                    {opt.label[language]}
                  </button>
                ))}
              </div>
              <div>
                <label className="text-xs text-slate-400">
                  {language === 'bn'
                    ? 'সংক্ষিপ্ত সমন্বয় নোট (ঐচ্ছিক):'
                    : 'Optional brief synthesis note:'}
                </label>
                <input
                  type="text"
                  value={synNote}
                  onChange={(e) => setSynNote(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#2C3966] bg-[#0B1124] px-3 py-2 text-xs text-white"
                />
              </div>
              <button
                type="button"
                disabled={!synChoice}
                onClick={() =>
                  setAttempt((prev) => submitPerspectiveSynthesis(prev, synChoice, synNote))
                }
                className="w-full rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
              >
                {language === 'bn' ? 'প্রতিফলনে যান' : 'Continue to Reflection'}
              </button>
            </div>
          )}

          {/* STAGE 8: Reflection */}
          {attempt.state === 'REFLECTION' && (
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-white">
                {language === 'bn' ? 'ধাপ ৮: সেমিনার প্রতিফলন' : 'Stage 8: Seminar Reflection'}
              </h3>
              {SEMINAR_REFLECTION_QUESTIONS.map((q) => (
                <div key={q.id} className="space-y-2">
                  <p className="text-xs font-semibold text-white">{q.prompt[language]}</p>
                  {q.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setReflDraft((prev) => ({ ...prev, [q.id]: opt.id }))
                      }
                      className={`w-full rounded-lg border px-3 py-2.5 text-left text-xs ${
                        reflDraft[q.id] === opt.id
                          ? 'border-violet-500 bg-[#1B234D] text-white'
                          : 'border-[#243058] bg-[#0B1124] text-slate-200 hover:border-violet-400'
                      }`}
                    >
                      {opt.label[language]}
                    </button>
                  ))}
                </div>
              ))}
              {completionResult?.status === 'failed' && (
                <div className="rounded-lg border border-rose-500/50 bg-rose-950/40 px-3 py-2 text-xs text-rose-200">
                  {completionResult.error}
                </div>
              )}
              <button
                type="button"
                disabled={!allReflectionsAnswered}
                onClick={handleFinalize}
                className="w-full rounded-lg bg-violet-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-40"
              >
                {language === 'bn'
                  ? 'সেমিনার সম্পন্ন ও মূল্যায়ন দেখুন'
                  : 'Complete Seminar & View Report'}
              </button>
            </div>
          )}

          {/* STAGE 9: Final 6-Dimension Performance Report */}
          {attempt.state === 'COMPLETED' && attempt.assessment && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#1E2747] pb-3">
                <div>
                  <div className="text-xs font-semibold text-emerald-400">
                    {language === 'bn' ? 'সেমিনার সম্পন্ন' : 'Seminar Completed'}
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    {language === 'bn' ? '৬-মাত্রার স্বচ্ছ মূল্যায়ন' : '6-Dimension Transparent Report'}
                  </h3>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-2xl font-extrabold text-violet-300">
                    {attempt.assessment.overallScore}/100
                  </div>
                  <div className="text-xs font-semibold text-amber-400">
                    {completionResult?.status === 'first_completion'
                      ? language === 'bn'
                        ? `প্রথম সম্পন্ন পুরস্কার (+${completionResult.xpNewlyAwarded} XP)`
                        : `First-time reward (+${completionResult.xpNewlyAwarded} XP)`
                      : language === 'bn'
                        ? 'পূর্বেই অর্জিত (0 XP)'
                        : 'Previously earned (0 XP)'}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {attempt.assessment.dimensions.map((d) => (
                  <div
                    key={d.key}
                    className="rounded-lg border border-[#1E2747] bg-[#0B1124] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold text-white">
                      <span>{d.label[language]}</span>
                      <span className="text-violet-300 tabular-nums">
                        {d.score === null ? 'Not Assessed' : `${d.score}/100`}
                      </span>
                    </div>
                    <p className="mt-1 text-slate-300">{d.reason[language]}</p>
                    <p className="mt-1 text-[11px] text-amber-300">{d.improvement[language]}</p>
                  </div>
                ))}
              </div>

              {attempt.assessment.aiQualitativeFeedback && (
                <div className="rounded-lg border border-violet-500/40 bg-[#151D38] p-3 text-xs text-slate-200">
                  <strong className="text-violet-300">
                    {language === 'bn'
                      ? 'এআই গুণগত মতামত (স্কোর নয়): '
                      : 'AI Qualitative Note (Separate from Score): '}
                  </strong>
                  {attempt.assessment.aiQualitativeFeedback}
                </div>
              )}

              <p className="text-[11px] text-slate-400">
                {attempt.assessment.methodNote[language]}
              </p>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="rounded-lg border border-[#2C3966] px-4 py-2 text-xs font-semibold text-slate-200"
                >
                  {language === 'bn' ? 'পুনরায় অনুশীলন' : 'Replay (No Duplicate XP)'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg bg-violet-600 px-5 py-2 text-xs font-semibold text-white"
                >
                  {language === 'bn' ? 'সম্পন্ন' : 'Done'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
