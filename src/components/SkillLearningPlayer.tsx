import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LEARNING_STAGES } from '../data/curriculum';
import {
  U1_S04_ADAPTIVE_SCENARIO,
  U1_S04_CHALLENGE,
  U1_S04_CONCEPTS,
  U1_S04_FLOW_NODES,
  U1_S04_GUIDED_EXERCISES,
  U1_S04_INTRO_POINTS,
  U1_S04_MASTERY_QUESTIONS,
  U1_S04_ORDERED_STAGES,
  U1_S04_SIMULATION_CHOICES,
  U1_S04_SKILL_ID,
  U1_S04_XP_REWARD,
} from '../data/u1s04LearningContent';
import { askShopkeeperAi } from '../services/aiService';
import type { Language, LearningStageId, SkillLearningProgress } from '../types/domain';

interface SkillLearningPlayerProps {
  language: Language;
  initialProgress?: SkillLearningProgress;
  aiConfigured: boolean;
  onSaveProgress: (progress: SkillLearningProgress) => void;
  onCompleteSkill: (progress: SkillLearningProgress) => { xpNewlyAwarded: number };
  onOpenSmartRoom: () => void;
  onClose: () => void;
}

function makeInitialProgress(): SkillLearningProgress {
  return {
    skillId: U1_S04_SKILL_ID,
    currentStage: 'introduction',
    completedStages: [],
    guidedPracticeAnswers: {},
    masteryAnswers: {},
    reflectionText: '',
    realMissionNote: '',
    realMissionConfirmed: false,
    masteryScore: null,
    xpAwarded: 0,
    updatedAt: new Date().toISOString(),
  };
}

export function SkillLearningPlayer({
  language,
  initialProgress,
  aiConfigured,
  onSaveProgress,
  onCompleteSkill,
  onOpenSmartRoom,
  onClose,
}: SkillLearningPlayerProps) {
  const [progress, setProgress] = useState<SkillLearningProgress>(
    () => initialProgress ?? makeInitialProgress(),
  );
  const [selectedFlowId, setSelectedFlowId] = useState<string>('followup');
  const [customAiQ, setCustomAiQ] = useState('');
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [xpAwardedMsg, setXpAwardedMsg] = useState<number | null>(null);

  useEffect(() => {
    onSaveProgress({ ...progress, updatedAt: new Date().toISOString() });
  }, [progress, onSaveProgress]);

  const stageMeta = LEARNING_STAGES.find((s) => s.id === progress.currentStage) ?? LEARNING_STAGES[0];
  const stageIdx = U1_S04_ORDERED_STAGES.indexOf(progress.currentStage);

  const markStageDone = (stage: LearningStageId, extra?: Partial<SkillLearningProgress>) => {
    setProgress((prev) => {
      const nextCompleted = prev.completedStages.includes(stage)
        ? prev.completedStages
        : [...prev.completedStages, stage];
      return {
        ...prev,
        ...extra,
        completedStages: nextCompleted,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const canAdvanceFromCurrent = (): boolean => {
    switch (progress.currentStage) {
      case 'guided_practice':
        return U1_S04_GUIDED_EXERCISES.every((ex) => Boolean(progress.guidedPracticeAnswers[ex.id]));
      case 'ai_simulation':
        return Boolean(progress.simulationChoiceId);
      case 'challenge':
        return Boolean(progress.challengeQuestionId);
      case 'real_mission':
        return true; // Optional safe practice — never forces real-world risk or GPS
      case 'mastery_test':
        return U1_S04_MASTERY_QUESTIONS.every((q) => Boolean(progress.masteryAnswers[q.id]));
      case 'reflection':
        return progress.reflectionText.trim().length >= 8;
      case 'adaptive_test':
        return Boolean(progress.adaptiveAnswerId);
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!canAdvanceFromCurrent()) return;
    markStageDone(progress.currentStage);
    if (stageIdx < U1_S04_ORDERED_STAGES.length - 1) {
      setProgress((prev) => ({
        ...prev,
        currentStage: U1_S04_ORDERED_STAGES[stageIdx + 1],
      }));
    }
  };

  const handlePrev = () => {
    if (stageIdx > 0) {
      setProgress((prev) => ({
        ...prev,
        currentStage: U1_S04_ORDERED_STAGES[stageIdx - 1],
      }));
    }
  };

  const handleFinalizeSkill = () => {
    if (!canAdvanceFromCurrent()) return;
    const allTen = Array.from(new Set([...progress.completedStages, ...U1_S04_ORDERED_STAGES]));
    const masteryCorrect = U1_S04_MASTERY_QUESTIONS.filter((q) => {
      const picked = progress.masteryAnswers[q.id];
      return q.options.find((o) => o.id === picked)?.isCorrect === true;
    }).length;
    const adaptiveCorrect = U1_S04_ADAPTIVE_SCENARIO.options.find(
      (o) => o.id === progress.adaptiveAnswerId,
    )?.isCorrect
      ? 1
      : 0;
    const computedScore = Math.round(((masteryCorrect + adaptiveCorrect) / (U1_S04_MASTERY_QUESTIONS.length + 1)) * 100);

    const finalized: SkillLearningProgress = {
      ...progress,
      completedStages: allTen,
      masteryScore: computedScore,
      completedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const { xpNewlyAwarded } = onCompleteSkill(finalized);
    setXpAwardedMsg(xpNewlyAwarded);
    setProgress({ ...finalized, xpAwarded: xpNewlyAwarded });
  };

  const handleAskLiveSim = async () => {
    if (!customAiQ.trim() || aiBusy) return;
    setAiBusy(true);
    const res = await askShopkeeperAi({
      question: customAiQ.trim(),
      language,
      selectedProductName: 'Family Pack 3 Bars (300g)',
    });
    setAiBusy(false);
    setAiReply(res.ok && res.reply ? res.reply : res.error ?? 'Demo mode active.');
  };

  const selectedFlow = U1_S04_FLOW_NODES.find((n) => n.id === selectedFlowId) ?? U1_S04_FLOW_NODES[0];
  const isFinished = new Set(progress.completedStages).size >= 10 && Boolean(progress.completedAt);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col bg-[#070B18] text-slate-100"
      data-skill-player="U1-S04"
      data-skill-stage={progress.currentStage}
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
            <span>{language === 'bn' ? 'দক্ষতা বিশ্বে ফিরুন' : 'Back to Skills'}</span>
          </button>
          <div>
            <div className="font-mono text-[11px] text-violet-300">
              U1-S04 · {progress.completedStages.length}/10 {language === 'bn' ? 'ধাপ সম্পন্ন' : 'stages done'}
            </div>
            <h2 className="text-sm font-bold text-white sm:text-base">
              {language === 'bn'
                ? 'প্রশ্ন ও ফলো-আপ কৌশল (১০-ধাপের কোর্স)'
                : 'Questioning & Follow-up Techniques (10-Stage Path)'}
            </h2>
          </div>
        </div>
      </header>

      {/* 10-Stage Navigation Strip */}
      <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-[#1E2747] bg-[#090F20] px-4 py-2">
        {LEARNING_STAGES.map((st, idx) => {
          const isActive = st.id === progress.currentStage;
          const isDone = progress.completedStages.includes(st.id);
          const reachable = idx <= stageIdx || isDone || idx === 0;
          return (
            <button
              key={st.id}
              type="button"
              disabled={!reachable}
              onClick={() => setProgress((prev) => ({ ...prev, currentStage: st.id }))}
              className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'bg-violet-600 text-white'
                  : isDone
                    ? 'bg-emerald-950/60 text-emerald-300'
                    : reachable
                      ? 'bg-[#131C3A] text-slate-300 hover:text-white'
                      : 'text-slate-600 opacity-60'
              }`}
            >
              {isDone && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
              <span>
                {st.order}. {st.name[language]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-4xl flex-1 overflow-y-auto px-4 py-6 sm:px-6">
        <div className="rounded-2xl border border-[#243058] bg-[#0F1629] p-5 sm:p-7">
          <div className="text-xs font-semibold text-violet-300">
            {language === 'bn' ? `ধাপ ${stageMeta.order} / ১০` : `Stage ${stageMeta.order} of 10`}
          </div>
          <h3 className="mt-1 text-2xl font-extrabold text-white">{stageMeta.name[language]}</h3>
          <p className="mt-1 text-sm text-slate-400">{stageMeta.description[language]}</p>

          <div className="mt-6 space-y-5">
            {/* Stage 1: Introduction */}
            {progress.currentStage === 'introduction' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {U1_S04_INTRO_POINTS.map((p, i) => (
                  <div key={i} className="rounded-xl border border-[#1E2747] bg-[#0B1124] p-4">
                    <h4 className="text-sm font-bold text-white">{p.title[language]}</h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">{p.body[language]}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Stage 2: Interactive Visual Conversation Map (HTML + SVG arrows) */}
            {progress.currentStage === 'visual_learning' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {U1_S04_FLOW_NODES.map((node, idx) => {
                    const active = node.id === selectedFlowId;
                    return (
                      <div key={node.id} className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedFlowId(node.id)}
                          className={`flex h-full w-full flex-col rounded-lg border p-3 text-left text-xs transition-colors ${
                            active
                              ? 'border-violet-400 bg-[#1B234D] text-white'
                              : 'border-[#243058] bg-[#0B1124] text-slate-300 hover:border-violet-500'
                          }`}
                        >
                          <span className="font-mono text-[10px] text-violet-300">0{node.step}</span>
                          <span className="mt-1 font-bold">{node.label[language]}</span>
                        </button>
                        {idx < U1_S04_FLOW_NODES.length - 1 && (
                          <svg
                            className="hidden h-4 w-4 shrink-0 text-slate-500 lg:block"
                            viewBox="0 0 16 16"
                            fill="none"
                            aria-hidden="true"
                          >
                            <path
                              d="M3 8h9m0 0-3-3m3 3-3 3"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        )}
                      </div>
                    );
                  })}
                </div>
                <div className="rounded-xl border border-violet-500/40 bg-[#0B1124] p-4">
                  <div className="text-xs font-semibold text-violet-300">
                    {selectedFlow.step}. {selectedFlow.label[language]}
                  </div>
                  <p className="mt-1.5 text-sm text-white">{selectedFlow.example[language]}</p>
                </div>
              </div>
            )}

            {/* Stage 3: 7 Core Concepts */}
            {progress.currentStage === 'concepts' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {U1_S04_CONCEPTS.map((c) => (
                  <div key={c.id} className="rounded-xl border border-[#1E2747] bg-[#0B1124] p-4">
                    <h4 className="text-sm font-bold text-white">{c.name[language]}</h4>
                    <p className="mt-1 text-xs text-slate-300">{c.definition[language]}</p>
                    <p className="mt-2 border-t border-[#1E2747] pt-2 text-xs text-amber-300">
                      {c.example[language]}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Stage 4: Guided Practice */}
            {progress.currentStage === 'guided_practice' && (
              <div className="space-y-5">
                {U1_S04_GUIDED_EXERCISES.map((ex) => (
                  <div key={ex.id} className="space-y-2 rounded-xl border border-[#1E2747] bg-[#0B1124] p-4">
                    <p className="text-sm font-semibold text-white">{ex.scenario[language]}</p>
                    {ex.options.map((opt) => {
                      const picked = progress.guidedPracticeAnswers[ex.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setProgress((prev) => ({
                              ...prev,
                              guidedPracticeAnswers: {
                                ...prev.guidedPracticeAnswers,
                                [ex.id]: opt.id,
                              },
                            }))
                          }
                          className={`w-full rounded-lg border px-4 py-2.5 text-left text-xs ${
                            picked
                              ? opt.isBest
                                ? 'border-emerald-500 bg-emerald-950/40 text-white'
                                : 'border-amber-500 bg-amber-950/40 text-white'
                              : 'border-[#243058] bg-[#0F1629] text-slate-200 hover:border-violet-400'
                          }`}
                        >
                          <div>{opt.label[language]}</div>
                          {picked && <div className="mt-1 text-[11px] text-amber-200">{opt.feedback[language]}</div>}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {/* Stage 5: Simulation Practice (Deterministic + Optional Gemini) */}
            {progress.currentStage === 'ai_simulation' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-300">
                  {language === 'bn'
                    ? 'দোকানদারের একটি উত্তরের পর কোন ফলো-আপ প্রশ্নটি করবেন?'
                    : 'Choose the follow-up question after hearing Rahim Chacha’s update.'}
                </p>
                {U1_S04_SIMULATION_CHOICES.map((ch) => {
                  const picked = progress.simulationChoiceId === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() =>
                        setProgress((prev) => ({ ...prev, simulationChoiceId: ch.id }))
                      }
                      className={`w-full rounded-xl border p-4 text-left text-xs ${
                        picked
                          ? 'border-violet-500 bg-[#1B234D] text-white'
                          : 'border-[#243058] bg-[#0B1124] text-slate-200 hover:border-violet-400'
                      }`}
                    >
                      <div className="font-semibold">{ch.label[language]}</div>
                      {picked && (
                        <div className="mt-2 border-t border-[#2D3A69] pt-2 space-y-1">
                          <div className="text-emerald-300">{ch.npcReply[language]}</div>
                          <div className="text-amber-300">{ch.insight[language]}</div>
                        </div>
                      )}
                    </button>
                  );
                })}

                {aiConfigured && (
                  <div className="rounded-xl border border-[#243058] bg-[#0B1124] p-4">
                    <div className="text-xs text-slate-400">
                      {language === 'bn'
                        ? 'ঐচ্ছিক লাইভ জেমিনি ফলো-আপ অনুশীলন:'
                        : 'Optional live Gemini follow-up practice:'}
                    </div>
                    <div className="mt-2 flex gap-2">
                      <input
                        type="text"
                        value={customAiQ}
                        onChange={(e) => setCustomAiQ(e.target.value)}
                        placeholder={
                          language === 'bn'
                            ? 'যেমন: আগামী শুক্রবারে নতুন স্টক আসবে কি?'
                            : 'e.g., Will more Family Packs arrive on Friday?'
                        }
                        className="flex-1 rounded-lg border border-[#2C3966] bg-[#0F1629] px-3 py-2 text-xs text-white"
                      />
                      <button
                        type="button"
                        disabled={aiBusy || !customAiQ.trim()}
                        onClick={handleAskLiveSim}
                        className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-40"
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{aiBusy ? '…' : language === 'bn' ? 'জিজ্ঞাসা' : 'Ask'}</span>
                      </button>
                    </div>
                    {aiReply && <p className="mt-2 text-xs text-emerald-300">{aiReply}</p>}
                  </div>
                )}
              </div>
            )}

            {/* Stage 6: Missing Info Challenge */}
            {progress.currentStage === 'challenge' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-500/40 bg-[#0B1124] p-4 text-sm text-white">
                  {U1_S04_CHALLENGE.context[language]}
                </div>
                {U1_S04_CHALLENGE.options.map((opt) => {
                  const picked = progress.challengeQuestionId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setProgress((prev) => ({ ...prev, challengeQuestionId: opt.id }))
                      }
                      className={`w-full rounded-xl border p-4 text-left text-xs ${
                        picked
                          ? opt.isBest
                            ? 'border-emerald-500 bg-emerald-950/40 text-white'
                            : 'border-amber-500 bg-amber-950/40 text-white'
                          : 'border-[#243058] bg-[#0B1124] text-slate-200 hover:border-violet-400'
                      }`}
                    >
                      <div className="font-semibold">{opt.label[language]}</div>
                      {picked && <div className="mt-1.5 text-amber-200">{opt.result[language]}</div>}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Stage 7: Optional Safe Real Mission */}
            {progress.currentStage === 'real_mission' && (
              <div className="space-y-4 rounded-xl border border-emerald-500/30 bg-[#0B1124] p-5 text-xs text-slate-300">
                <div className="font-bold text-emerald-400">
                  {language === 'bn'
                    ? 'নিরাপদ ও ঐচ্ছিক বাস্তব অনুশীলন (স্ব-প্রতিবেদিত)'
                    : 'Optional, Safe Real-World Practice (Self-Reported)'}
                </div>
                <p className="leading-relaxed">
                  {language === 'bn'
                    ? 'পরিচিত কোনো বন্ধু বা পরিবারের সদস্যের সাথে কথা বলার সময় ১টি স্পষ্ট ফলো-আপ প্রশ্ন অনুশীলন করুন। অপরিচিত কারো সাথে কথা বলা, কেনাকাটা, GPS বা ছবি প্রমাণ বাধ্যতামূলক নয়।'
                    : 'Practise asking one thoughtful follow-up question during a safe conversation with a family member or friend. No strangers, purchases, GPS, or photo proof required.'}
                </p>
                <input
                  type="text"
                  value={progress.realMissionNote}
                  onChange={(e) =>
                    setProgress((prev) => ({ ...prev, realMissionNote: e.target.value }))
                  }
                  placeholder={
                    language === 'bn'
                      ? 'ঐচ্ছিক নোট: কী প্রশ্ন অনুশীলন করতে চান?'
                      : 'Optional note: what follow-up will you try?'
                  }
                  className="w-full rounded-lg border border-[#2C3966] bg-[#0F1629] px-3 py-2 text-xs text-white"
                />
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={progress.realMissionConfirmed}
                    onChange={(e) =>
                      setProgress((prev) => ({ ...prev, realMissionConfirmed: e.target.checked }))
                    }
                    className="h-4 w-4 accent-violet-600"
                  />
                  <span>
                    {language === 'bn'
                      ? 'এটি ঐচ্ছিক ও স্ব-প্রতিবেদিত হিসেবে সংরক্ষিত থাকবে।'
                      : 'I understand this is optional and self-reported.'}
                  </span>
                </label>
              </div>
            )}

            {/* Stage 8: Mastery Test */}
            {progress.currentStage === 'mastery_test' && (
              <div className="space-y-4">
                {U1_S04_MASTERY_QUESTIONS.map((q) => (
                  <div key={q.id} className="space-y-2 rounded-xl border border-[#1E2747] bg-[#0B1124] p-4">
                    <p className="text-sm font-semibold text-white">{q.prompt[language]}</p>
                    {q.options.map((opt) => {
                      const picked = progress.masteryAnswers[q.id] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setProgress((prev) => ({
                              ...prev,
                              masteryAnswers: { ...prev.masteryAnswers, [q.id]: opt.id },
                            }))
                          }
                          className={`w-full rounded-lg border px-3 py-2.5 text-left text-xs ${
                            picked
                              ? opt.isCorrect
                                ? 'border-emerald-500 bg-emerald-950/40 text-white'
                                : 'border-amber-500 bg-amber-950/40 text-white'
                              : 'border-[#243058] bg-[#0F1629] text-slate-200 hover:border-violet-400'
                          }`}
                        >
                          {opt.label[language]}
                        </button>
                      );
                    })}
                    {progress.masteryAnswers[q.id] && (
                      <p className="text-[11px] text-amber-300">{q.explanation[language]}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Stage 9: Reflection */}
            {progress.currentStage === 'reflection' && (
              <div className="space-y-3">
                <label className="text-sm font-medium text-white">
                  {language === 'bn'
                    ? 'কোন ধরনের প্রশ্ন আপনার কাছে সবচেয়ে কার্যকর মনে হয়েছে এবং পরবর্তীতে কী ভিন্নভাবে জিজ্ঞাসা করবেন?'
                    : 'Which question types worked best for you, and what opportunity will you handle differently next time?'}
                </label>
                <textarea
                  rows={4}
                  value={progress.reflectionText}
                  onChange={(e) =>
                    setProgress((prev) => ({ ...prev, reflectionText: e.target.value }))
                  }
                  placeholder={
                    language === 'bn'
                      ? 'কমপক্ষে এক বাক্যে আপনার প্রতিফলন লিখুন…'
                      : 'Write at least one concise sentence…'
                  }
                  className="w-full rounded-xl border border-[#2C3966] bg-[#0B1124] p-3 text-sm text-white"
                />
              </div>
            )}

            {/* Stage 10: Adaptive Test (Different Context + Smart Room Bridge) */}
            {progress.currentStage === 'adaptive_test' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-violet-500/40 bg-[#0B1124] p-4 text-sm text-white">
                  {U1_S04_ADAPTIVE_SCENARIO.context[language]}
                </div>
                {U1_S04_ADAPTIVE_SCENARIO.options.map((opt) => {
                  const picked = progress.adaptiveAnswerId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setProgress((prev) => ({ ...prev, adaptiveAnswerId: opt.id }))
                      }
                      className={`w-full rounded-xl border p-4 text-left text-xs ${
                        picked
                          ? opt.isCorrect
                            ? 'border-emerald-500 bg-emerald-950/40 text-white'
                            : 'border-amber-500 bg-amber-950/40 text-white'
                          : 'border-[#243058] bg-[#0B1124] text-slate-200 hover:border-violet-400'
                      }`}
                    >
                      <div className="font-semibold">{opt.label[language]}</div>
                      {picked && (
                        <div className="mt-1.5 text-amber-200">{opt.feedback[language]}</div>
                      )}
                    </button>
                  );
                })}

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#243058] bg-[#0B1124] p-4 text-xs text-slate-300">
                  <span>
                    {language === 'bn'
                      ? '৩ডি স্মার্ট রুম আলফা সেমিনারেও একই দক্ষতা অনুশীলন করতে পারেন:'
                      : 'Apply these questioning skills live inside the 3D Smart Room seminar:'}
                  </span>
                  <button
                    type="button"
                    onClick={onOpenSmartRoom}
                    className="rounded-md border border-violet-400 px-3 py-1.5 font-semibold text-violet-300 hover:bg-violet-600 hover:text-white"
                  >
                    {language === 'bn' ? 'স্মার্ট রুম খুলুন' : 'Open Smart Room'}
                  </button>
                </div>

                {isFinished && (
                  <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/30 p-4 text-sm">
                    <div className="font-bold text-emerald-400">
                      {language === 'bn'
                        ? 'U1-S04 সম্পূর্ণ ১০টি ধাপ সম্পন্ন!'
                        : 'U1-S04 All 10 Stages Completed!'}
                    </div>
                    <p className="mt-1 text-slate-200 tabular-nums">
                      {language === 'bn' ? 'মূল্যায়ন স্কোর' : 'Mastery Check Score'}:{' '}
                      <strong>{progress.masteryScore ?? 0}/100</strong>
                      {xpAwardedMsg !== null && xpAwardedMsg > 0
                        ? ` · +${xpAwardedMsg} XP`
                        : ` · ${language === 'bn' ? 'XP একবারই প্রদান করা হয়' : 'XP awarded once'}`}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Navigation Controls */}
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#1E2747] pt-5">
            <button
              type="button"
              disabled={stageIdx === 0}
              onClick={handlePrev}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2C3966] px-4 py-2 text-xs font-semibold text-slate-200 disabled:opacity-35"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'bn' ? 'পূর্ববর্তী ধাপ' : 'Previous'}</span>
            </button>

            {stageIdx < U1_S04_ORDERED_STAGES.length - 1 ? (
              <button
                type="button"
                disabled={!canAdvanceFromCurrent()}
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-40"
              >
                <span>{language === 'bn' ? 'সম্পন্ন ও পরবর্তী ধাপ' : 'Complete & Next Stage'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canAdvanceFromCurrent()}
                onClick={handleFinalizeSkill}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
              >
                <span>
                  {isFinished
                    ? language === 'bn'
                      ? 'সংরক্ষিত'
                      : 'Saved'
                    : language === 'bn'
                      ? `কোর্স সম্পন্ন করুন (+${U1_S04_XP_REWARD} XP)`
                      : `Complete Skill Path (+${U1_S04_XP_REWARD} XP)`}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
