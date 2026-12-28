import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getCourseDefinition } from '../data/courseRegistry';
import { LEARNING_STAGES } from '../data/curriculum';
import {
  countValidCompletedStages,
  createInitialCourseProgress,
  getMaxReachableStageIndex,
  getUniqueValidCompletedStages,
  isCourseStageRequirementMet,
} from '../game/skillCourseEngine';
import { VOICE_PERSONA_CONFIGS } from '../data/voiceLabData';
import { U3_S06_MIN_RECORDING_SEC } from '../data/u3s06LearningContent';
import { validateVoiceRecordingEvidence } from '../game/voiceLabEngine';
import { askShopkeeperAi } from '../services/aiService';
import {
  type CarCameraAction,
  recordCarCameraAction,
  recordCarComponentInspection,
  recordCarViewMode,
  validateCarExplorationEvidence,
} from '../game/carLabEngine';
import type {
  CompletionAwardResult,
  Language,
  LearningStageId,
  SkillLearningProgress,
  TapComponentId,
  TapTypeId,
  VehicleComponentId,
  VehicleViewMode,
  VoicePracticeEvidence,
} from '../types/domain';
import CarLabScene from '../world/CarLabScene';
import TapLabScene from '../world/TapLabScene';
import { VoiceRecorderLab } from './VoiceRecorderLab';

interface SkillLearningPlayerProps {
  courseId: string;
  language: Language;
  initialProgress?: SkillLearningProgress;
  aiConfigured: boolean;
  onSaveProgress: (progress: SkillLearningProgress) => void;
  onCompleteSkill: (progress: SkillLearningProgress) => CompletionAwardResult;
  onOpenSmartRoom: () => void;
  onClose: () => void;
}

export function SkillLearningPlayer({
  courseId,
  language,
  initialProgress,
  aiConfigured,
  onSaveProgress,
  onCompleteSkill,
  onOpenSmartRoom,
  onClose,
}: SkillLearningPlayerProps) {
  const course = getCourseDefinition(courseId);

  const [progress, setProgress] = useState<SkillLearningProgress>(() => {
    if (initialProgress && initialProgress.skillId === courseId) {
      return initialProgress;
    }
    return createInitialCourseProgress(courseId);
  });

  const [selectedVisualId, setSelectedVisualId] = useState<string>(() =>
    course?.visualNodes[0]?.id ?? '',
  );
  const [customAiQ, setCustomAiQ] = useState('');
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  // Tap 3D lab interactive state (used only when visualType === 'tap_3d_lab' or simulationType === 'tap_3d_sim')
  const [selectedTapId, setSelectedTapId] = useState<TapTypeId>('twist_tap');
  const [selectedComponentId, setSelectedComponentId] = useState<TapComponentId | null>(null);
  const [waterFlow, setWaterFlow] = useState<Record<TapTypeId, boolean>>({
    twist_tap: false,
    lever_mixer: false,
    sensor_tap: false,
  });
  const [mixerSide, setMixerSide] = useState<'cold' | 'neutral'>('cold');

  // Car 3D lab interactive state (used when visualType === 'car_anatomy_map' or simulationType === 'car_3d_sim')
  const [carViewMode, setCarViewMode] = useState<VehicleViewMode>('exterior');
  const [selectedCarComponentId, setSelectedCarComponentId] =
    useState<VehicleComponentId | null>(null);

  // Honest completion feedback state
  const [completionResult, setCompletionResult] = useState<CompletionAwardResult | null>(null);

  useEffect(() => {
    if (!course) return;
    onSaveProgress({ ...progress, updatedAt: new Date().toISOString() });
  }, [progress, course, onSaveProgress]);

  if (!course) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#070B18] p-6 text-slate-100"
      >
        <div className="max-w-md rounded-2xl border border-rose-500/40 bg-[#0F1629] p-6 text-center space-y-4">
          <AlertTriangle className="mx-auto h-8 w-8 text-rose-400" />
          <h2 className="text-lg font-bold text-white">
            {language === 'bn' ? 'কোর্সটি খুঁজে পাওয়া যায়নি' : 'Course not registered'}
          </h2>
          <p className="text-xs text-slate-300">
            {language === 'bn'
              ? `কোর্স আইডি "${courseId}" এই বিল্ডে এখনও নিবন্ধিত নয়।`
              : `Course ID "${courseId}" is not registered in this build.`}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white"
          >
            {language === 'bn' ? 'ফিরুন' : 'Close'}
          </button>
        </div>
      </div>
    );
  }

  const stageMeta =
    LEARNING_STAGES.find((s) => s.id === progress.currentStage) ?? LEARNING_STAGES[0];
  const stageIdx = Math.max(0, course.orderedStages.indexOf(progress.currentStage));
  const uniqueCompleted = getUniqueValidCompletedStages(progress.completedStages, course);
  const completedCount = countValidCompletedStages(progress);
  const maxReachableIdx = getMaxReachableStageIndex(course, uniqueCompleted);

  const canAdvanceCurrent = isCourseStageRequirementMet(course, progress, progress.currentStage);

  const recordLabInteraction = (tag: string) => {
    setProgress((prev) => {
      const existing = prev.labInteractions ?? [];
      if (existing.includes(tag)) return prev;
      return {
        ...prev,
        labInteractions: [...existing, tag].slice(0, 60),
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleSelectTap = (tapId: TapTypeId) => {
    setSelectedTapId(tapId);
    setSelectedComponentId(null);
    recordLabInteraction(`tap:${tapId}`);
  };

  const handleSelectComponent = (tapId: TapTypeId, componentId: TapComponentId) => {
    setSelectedTapId(tapId);
    setSelectedComponentId(componentId);
    recordLabInteraction(`comp:${tapId}:${componentId}`);
  };

  const handleToggleWater = (tapId: TapTypeId) => {
    setWaterFlow((prev) => {
      const next = !prev[tapId];
      if (next) recordLabInteraction(`flow:${tapId}`);
      return { ...prev, [tapId]: next };
    });
  };

  const handleToggleMixerSide = (side: 'cold' | 'neutral') => {
    setMixerSide(side);
    recordLabInteraction(`mixer_side:${side}`);
  };

  const handleChangeCarViewMode = (nextMode: VehicleViewMode) => {
    setCarViewMode(nextMode);
    setProgress((prev) => {
      const tag = `car_view:${nextMode}`;
      const existing = prev.labInteractions ?? [];
      const nextTags = existing.includes(tag) ? existing : [...existing, tag].slice(0, 60);
      return {
        ...prev,
        carExplorationEvidence: recordCarViewMode(prev.carExplorationEvidence, nextMode),
        labInteractions: nextTags,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleSelectCarComponent = (componentId: VehicleComponentId) => {
    setSelectedCarComponentId(componentId);
    setProgress((prev) => {
      const tag = `car_comp:${componentId}`;
      const existing = prev.labInteractions ?? [];
      const nextTags = existing.includes(tag) ? existing : [...existing, tag].slice(0, 60);
      return {
        ...prev,
        carExplorationEvidence: recordCarComponentInspection(
          prev.carExplorationEvidence,
          componentId,
        ),
        labInteractions: nextTags,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleCarCameraAction = (action: CarCameraAction) => {
    setProgress((prev) => {
      const tag = `car_cam:${action}`;
      const existing = prev.labInteractions ?? [];
      const nextTags = existing.includes(tag) ? existing : [...existing, tag].slice(0, 60);
      return {
        ...prev,
        carExplorationEvidence: recordCarCameraAction(prev.carExplorationEvidence, action),
        labInteractions: nextTags,
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const handleNext = () => {
    if (!canAdvanceCurrent) return;
    setCompletionResult(null);
    const nextCompleted = uniqueCompleted.includes(progress.currentStage)
      ? uniqueCompleted
      : [...uniqueCompleted, progress.currentStage];
    const nextIdx = Math.min(course.orderedStages.length - 1, stageIdx + 1);
    setProgress((prev) => ({
      ...prev,
      completedStages: nextCompleted,
      currentStage: course.orderedStages[nextIdx],
      updatedAt: new Date().toISOString(),
    }));
  };

  const handlePrev = () => {
    if (stageIdx > 0) {
      setCompletionResult(null);
      setProgress((prev) => ({
        ...prev,
        currentStage: course.orderedStages[stageIdx - 1],
      }));
    }
  };

  const handleSelectStageChip = (targetStage: LearningStageId, idx: number) => {
    // Allow revisiting completed stages and entering only up to the sequentially unlocked stage
    if (idx > maxReachableIdx && !uniqueCompleted.includes(targetStage)) return;
    setCompletionResult(null);
    setProgress((prev) => ({ ...prev, currentStage: targetStage }));
  };

  const handleFinalizeSkill = () => {
    if (!canAdvanceCurrent) return;
    // CRITICAL INTEGRITY: ONLY add the final stage (`adaptive_test`), NEVER auto-append earlier stages!
    const nextCompleted: LearningStageId[] = uniqueCompleted.includes('adaptive_test')
      ? uniqueCompleted
      : [...uniqueCompleted, 'adaptive_test'];

    const candidate: SkillLearningProgress = {
      ...progress,
      skillId: course.skillId,
      completedStages: nextCompleted,
      updatedAt: new Date().toISOString(),
    };

    const result = onCompleteSkill(candidate);
    setCompletionResult(result);

    if (result.status === 'failed') {
      // Do NOT mark as completed or claim XP on failure
      return;
    }

    setProgress((prev) => ({
      ...prev,
      completedStages: nextCompleted,
      masteryScore: result.recomputedMasteryScore ?? prev.masteryScore,
      completedAt: prev.completedAt ?? new Date().toISOString(),
      xpAwarded: result.status === 'first_completion' ? result.xpNewlyAwarded : prev.xpAwarded,
      updatedAt: new Date().toISOString(),
    }));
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

  const selectedVisualNode =
    course.visualNodes.find((n) => n.id === selectedVisualId) ?? course.visualNodes[0];

  const isFinished =
    completedCount === course.orderedStages.length &&
    Boolean(progress.completedAt) &&
    completionResult?.status !== 'failed';

  const interactiveLabCount = (progress.labInteractions ?? []).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex flex-col bg-[#070B18] text-slate-100"
      data-skill-player={course.skillId}
      data-skill-stage={progress.currentStage}
    >
      {/* Top Bar */}
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-[#1E2747] bg-[#0B1124] px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#263156] px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-violet-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{language === 'bn' ? 'দক্ষতা বিশ্বে ফিরুন' : 'Back to Skills'}</span>
          </button>
          <div className="min-w-0">
            <div className="font-mono text-[11px] text-violet-300 tabular-nums">
              {course.skillId} · {completedCount}/{course.orderedStages.length}{' '}
              {language === 'bn' ? 'ধাপ সম্পন্ন' : 'stages done'}
            </div>
            <h2 className="truncate text-sm font-bold text-white sm:text-base">
              {course.title[language]}
            </h2>
          </div>
        </div>
      </header>

      {/* 10-Stage Navigation Strip (strict sequential lock; completed stages revisitable) */}
      <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-[#1E2747] bg-[#090F20] px-4 py-2">
        {LEARNING_STAGES.map((st, idx) => {
          const isActive = st.id === progress.currentStage;
          const isDone = uniqueCompleted.includes(st.id);
          const reachable = idx <= maxReachableIdx || isDone;
          return (
            <button
              key={st.id}
              type="button"
              disabled={!reachable}
              onClick={() => handleSelectStageChip(st.id, idx)}
              data-stage-chip={st.id}
              className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-colors ${
                isActive
                  ? 'bg-violet-600 text-white'
                  : isDone
                    ? 'bg-emerald-950/60 text-emerald-300 hover:bg-emerald-900/60'
                    : reachable
                      ? 'bg-[#131C3A] text-slate-300 hover:text-white'
                      : 'cursor-not-allowed text-slate-600 opacity-55'
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
              ) : !reachable ? (
                <Lock className="h-2.5 w-2.5" aria-hidden="true" />
              ) : null}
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
                {course.introPoints.map((p, i) => (
                  <div key={i} className="rounded-xl border border-[#1E2747] bg-[#0B1124] p-4">
                    <h4 className="text-sm font-bold text-white">{p.title[language]}</h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">{p.body[language]}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Stage 2: Visual Learning (Flow Map for U1-S04 OR 3D Tap Lab for U5-S01) */}
            {progress.currentStage === 'visual_learning' && (
              <div className="space-y-4">
                {course.visualType === 'tap_3d_lab' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                      <span>
                        {language === 'bn'
                          ? 'তিনটি ভিন্ন কল ঘুরিয়ে দেখুন ও স্পাউট, হ্যান্ডেল, লিভার, অ্যারেটর, লাল/নীল চিহ্ন ও সেন্সর জানালা ক্লিক করুন।'
                          : 'Orbit and inspect all 3 taps — click the spout, handle, lever, aerator, hot/cold marks, and sensor window.'}
                      </span>
                      <span className="font-mono text-[11px] text-emerald-300">
                        {language === 'bn'
                          ? `পর্যবেক্ষণ রেকর্ড: ${interactiveLabCount}`
                          : `Inspections logged: ${interactiveLabCount}`}
                      </span>
                    </div>
                    <TapLabScene
                      lang={language}
                      selectedTapId={selectedTapId}
                      selectedComponentId={selectedComponentId}
                      waterFlow={waterFlow}
                      mixerSide={mixerSide}
                      mode="explore"
                      onSelectTap={handleSelectTap}
                      onSelectComponent={handleSelectComponent}
                      onToggleWater={handleToggleWater}
                      onToggleMixerSide={handleToggleMixerSide}
                    />
                  </div>
                )}

                {course.visualType === 'car_anatomy_map' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                      <span>
                        {language === 'bn'
                          ? 'বাহ্যিক, ভেতরের কেবিন ও কাটঅ্যাওয়ে দৃশ্য পরিবর্তন করুন এবং ৩ডি গাড়ির অংশ বা তালিকা ক্লিক করে দেখুন।'
                          : 'Switch between Exterior, Interior & Cutaway modes and click parts on the 3D car or directory.'}
                      </span>
                      <span className="font-mono text-[11px] text-sky-300">
                        {language === 'bn'
                          ? `পর্যবেক্ষণ রেকর্ড: ${interactiveLabCount}`
                          : `Inspections logged: ${interactiveLabCount}`}
                      </span>
                    </div>
                    <CarLabScene
                      lang={language}
                      viewMode={carViewMode}
                      selectedComponentId={selectedCarComponentId}
                      evidence={progress.carExplorationEvidence}
                      mode="explore"
                      onChangeViewMode={handleChangeCarViewMode}
                      onSelectComponent={handleSelectCarComponent}
                      onCameraAction={handleCarCameraAction}
                    />
                  </div>
                )}

                {course.visualType === 'presentation_map' && (
                  <div className="rounded-xl border border-indigo-500/40 bg-[#0B1124] px-4 py-3 text-xs text-indigo-200">
                    {language === 'bn'
                      ? 'উপস্থাপনার ৪-ধাপের কাঠামো: প্রতিটি ধাপে ক্লিক করে বাস্তব উদাহরণ দেখুন।'
                      : '4-Step Briefing Structure: click each node below to inspect its example.'}
                  </div>
                )}

                <div
                  className={`grid gap-2 ${
                    course.visualNodes.length <= 3
                      ? 'grid-cols-1 sm:grid-cols-3'
                      : course.visualNodes.length <= 4
                        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                        : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6'
                  }`}
                >
                  {course.visualNodes.map((node, idx) => {
                    const active = node.id === selectedVisualNode?.id;
                    return (
                      <div key={node.id} className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedVisualId(node.id);
                            if (
                              course.visualType === 'car_anatomy_map' &&
                              (node.id === 'exterior' ||
                                node.id === 'interior' ||
                                node.id === 'cutaway')
                            ) {
                              handleChangeCarViewMode(node.id);
                            }
                          }}
                          className={`flex h-full w-full flex-col rounded-lg border p-3 text-left text-xs transition-colors ${
                            active
                              ? 'border-violet-400 bg-[#1B234D] text-white'
                              : 'border-[#243058] bg-[#0B1124] text-slate-300 hover:border-violet-500'
                          }`}
                        >
                          <span className="font-mono text-[10px] text-violet-300">0{node.step}</span>
                          <span className="mt-1 font-bold">{node.label[language]}</span>
                        </button>
                        {idx < course.visualNodes.length - 1 && (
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
                {selectedVisualNode && (
                  <div className="rounded-xl border border-violet-500/40 bg-[#0B1124] p-4">
                    <div className="text-xs font-semibold text-violet-300">
                      {selectedVisualNode.step}. {selectedVisualNode.label[language]}
                    </div>
                    <p className="mt-1.5 text-sm text-white">
                      {selectedVisualNode.example[language]}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Stage 3: 7 Core Concepts */}
            {progress.currentStage === 'concepts' && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {course.concepts.map((c) => (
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
                {course.guidedExercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="space-y-2 rounded-xl border border-[#1E2747] bg-[#0B1124] p-4"
                  >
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
                          {picked && (
                            <div className="mt-1 text-[11px] text-amber-200">
                              {opt.feedback[language]}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            )}

            {/* Stage 5: Simulation Practice (Shop dialogue for U1-S04 OR 3D Tap Sim for U5-S01) */}
            {progress.currentStage === 'ai_simulation' && (
              <div className="space-y-4">
                {course.simulationType === 'tap_3d_sim' && (
                  <TapLabScene
                    lang={language}
                    selectedTapId={selectedTapId}
                    selectedComponentId={selectedComponentId}
                    waterFlow={waterFlow}
                    mixerSide={mixerSide}
                    mode="simulate"
                    onSelectTap={handleSelectTap}
                    onSelectComponent={handleSelectComponent}
                    onToggleWater={handleToggleWater}
                    onToggleMixerSide={handleToggleMixerSide}
                  />
                )}

                {course.simulationType === 'voice_lab_sim' && (
                  <div className="space-y-3">
                    <div
                      className={`rounded-lg border px-3.5 py-2.5 text-xs ${
                        validateVoiceRecordingEvidence(
                          progress.voicePracticeEvidence,
                          course.minRecordingDurationSec ?? U3_S06_MIN_RECORDING_SEC,
                        ).valid
                          ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                          : 'border-amber-500/40 bg-amber-950/30 text-amber-200'
                      }`}
                    >
                      {validateVoiceRecordingEvidence(
                        progress.voicePracticeEvidence,
                        course.minRecordingDurationSec ?? U3_S06_MIN_RECORDING_SEC,
                      ).valid
                        ? language === 'bn'
                          ? `রেকর্ডিং প্রমাণ যাচাইকৃত (${progress.voicePracticeEvidence?.durationSec.toFixed(1)} সে.) — এবার নিচের ডেলিভারি কৌশলটি নির্বাচন করে পরবর্তী ধাপে যান।`
                          : `Recording evidence verified (${progress.voicePracticeEvidence?.durationSec.toFixed(1)}s) — pick a delivery strategy below to continue.`
                        : language === 'bn'
                          ? `এই ধাপটি সম্পূর্ণ করতে কমপক্ষে ${course.minRecordingDurationSec ?? U3_S06_MIN_RECORDING_SEC} সেকেন্ডের একটি লোকাল ভয়েস রেকর্ড সম্পন্ন করুন এবং নিচের একটি বিকল্প নির্বাচন করুন।`
                          : `Complete at least a ${course.minRecordingDurationSec ?? U3_S06_MIN_RECORDING_SEC}s local voice practice recording AND choose one delivery strategy below to unlock Stage 6.`}
                    </div>
                    <VoiceRecorderLab
                      language={language}
                      personaId="presenter"
                      prompt={VOICE_PERSONA_CONFIGS.presenter.prompts[0]}
                      aiConfigured={aiConfigured}
                      initialEvidence={progress.voicePracticeEvidence}
                      compact
                      onPracticeSaved={(ev: VoicePracticeEvidence) => {
                        setProgress((prev) => ({
                          ...prev,
                          voicePracticeEvidence: ev,
                          updatedAt: new Date().toISOString(),
                        }));
                      }}
                    />
                  </div>
                )}

                {course.simulationType === 'car_3d_sim' && (
                  <div className="space-y-3">
                    <div
                      className={`rounded-lg border px-3.5 py-2.5 text-xs ${
                        validateCarExplorationEvidence(progress.carExplorationEvidence).valid
                          ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-200'
                          : 'border-amber-500/40 bg-amber-950/30 text-amber-200'
                      }`}
                    >
                      {validateCarExplorationEvidence(progress.carExplorationEvidence).valid
                        ? language === 'bn'
                          ? '৩ডি গাড়ি অনুসন্ধানের সব শর্ত (বাহ্যিক/ভেতরের/কাটঅ্যাওয়ে দৃশ্য, ৩+ বাইরের ও ৩+ ভেতরের অংশ এবং ক্যামেরা নিয়ন্ত্রণ) পূর্ণ হয়েছে — নিচের একটি যাত্রী অভ্যাস বেছে নিয়ে পরবর্তী ধাপে যান।'
                          : 'All 3D Car exploration checks passed (Exterior/Interior/Cutaway visited, 3+ exterior & 3+ interior parts, camera controlled) — pick a passenger habit below to continue.'
                        : language === 'bn'
                          ? 'এই ধাপটি সম্পূর্ণ করতে বাহ্যিক, ভেতরের ও কাটঅ্যাওয়ে ৩টি দৃশ্যই দেখুন, অন্তত ৩টি বাইরের ও ৩টি ভেতরের অংশ নির্বাচন করুন, ক্যামেরা ঘোরান বা জুম করুন এবং নিচের একটি বিকল্প বাছুন।'
                          : 'To unlock Stage 6: visit Exterior, Interior & Cutaway modes, inspect 3+ exterior & 3+ interior parts, rotate/zoom/reset camera, and choose one passenger habit below.'}
                    </div>
                    <CarLabScene
                      lang={language}
                      viewMode={carViewMode}
                      selectedComponentId={selectedCarComponentId}
                      evidence={progress.carExplorationEvidence}
                      mode="simulate"
                      onChangeViewMode={handleChangeCarViewMode}
                      onSelectComponent={handleSelectCarComponent}
                      onCameraAction={handleCarCameraAction}
                    />
                  </div>
                )}

                <p className="text-sm text-slate-300">{course.simulationPrompt[language]}</p>
                {course.simulationOptions.map((ch) => {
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
                        <div className="mt-2 space-y-1 border-t border-[#2D3A69] pt-2">
                          <div className="text-emerald-300">{ch.npcReply[language]}</div>
                          <div className="text-amber-300">{ch.insight[language]}</div>
                        </div>
                      )}
                    </button>
                  );
                })}

                {course.simulationType === 'shop_dialogue' && aiConfigured && (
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

            {/* Stage 6: Challenge */}
            {progress.currentStage === 'challenge' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-amber-500/40 bg-[#0B1124] p-4 text-sm text-white">
                  {course.challenge.context[language]}
                </div>
                {course.challenge.options.map((opt) => {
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
                      {picked && (
                        <div className="mt-1.5 text-amber-200">{opt.result[language]}</div>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Stage 7: Optional Safe Real Mission */}
            {progress.currentStage === 'real_mission' && (
              <div className="space-y-4 rounded-xl border border-emerald-500/30 bg-[#0B1124] p-5 text-xs text-slate-300">
                <div className="font-bold text-emerald-400">
                  {course.realMission.heading[language]}
                </div>
                <p className="leading-relaxed">{course.realMission.description[language]}</p>
                <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                  {course.realMission.safetyNotice[language]}
                </p>
                <input
                  type="text"
                  value={progress.realMissionNote}
                  onChange={(e) =>
                    setProgress((prev) => ({ ...prev, realMissionNote: e.target.value }))
                  }
                  placeholder={course.realMission.notePlaceholder[language]}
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
                  <span>{course.realMission.confirmLabel[language]}</span>
                </label>
              </div>
            )}

            {/* Stage 8: Mastery Test */}
            {progress.currentStage === 'mastery_test' && (
              <div className="space-y-4">
                {course.masteryQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="space-y-2 rounded-xl border border-[#1E2747] bg-[#0B1124] p-4"
                  >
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
                  {course.reflectionPrompt[language]}
                </label>
                <textarea
                  rows={4}
                  value={progress.reflectionText}
                  onChange={(e) =>
                    setProgress((prev) => ({ ...prev, reflectionText: e.target.value }))
                  }
                  placeholder={course.reflectionPlaceholder[language]}
                  className="w-full rounded-xl border border-[#2C3966] bg-[#0B1124] p-3 text-sm text-white"
                />
                <p className="text-[11px] text-slate-400">
                  {language === 'bn'
                    ? `ন্যূনতম ${course.minReflectionLength}টি অক্ষর প্রয়োজন (${progress.reflectionText.trim().length}/${course.minReflectionLength})`
                    : `Minimum ${course.minReflectionLength} characters required (${progress.reflectionText.trim().length}/${course.minReflectionLength})`}
                </p>
              </div>
            )}

            {/* Stage 10: Adaptive Test */}
            {progress.currentStage === 'adaptive_test' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-violet-500/40 bg-[#0B1124] p-4 text-sm text-white">
                  {course.adaptiveScenario.context[language]}
                </div>
                {course.adaptiveScenario.options.map((opt) => {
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

                {course.bridgeToSmartRoom && (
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
                )}

                {completionResult?.status === 'failed' && (
                  <div className="rounded-xl border border-rose-500/50 bg-rose-950/40 p-4 text-xs text-rose-200 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-rose-300">
                      <AlertTriangle className="h-4 w-4" />
                      <span>
                        {language === 'bn'
                          ? 'কোর্স সম্পন্ন হয়নি — যাচাইকরণ ব্যর্থ হয়েছে'
                          : 'Completion rejected — validation failed'}
                      </span>
                    </div>
                    <p>{completionResult.error}</p>
                  </div>
                )}

                {isFinished && (
                  <div className="rounded-xl border border-emerald-500/50 bg-emerald-950/30 p-4 text-sm">
                    <div className="font-bold text-emerald-400">
                      {language === 'bn'
                        ? `${course.skillId} — সম্পূর্ণ ১০টি ধাপ সম্পন্ন!`
                        : `${course.skillId} — All 10 Stages Completed!`}
                    </div>
                    <p className="mt-1 text-slate-200 tabular-nums">
                      {language === 'bn' ? 'পুনঃগণনাকৃত মূল্যায়ন স্কোর' : 'Recomputed Mastery Score'}:{' '}
                      <strong>{progress.masteryScore ?? 0}/100</strong>
                      {completionResult?.status === 'first_completion'
                        ? ` · ${
                            language === 'bn'
                              ? `প্রথম সম্পন্ন পুরস্কার (+${completionResult.xpNewlyAwarded} XP)`
                              : `First-time reward (+${completionResult.xpNewlyAwarded} XP)`
                          }`
                        : completionResult?.status === 'already_awarded'
                          ? ` · ${
                              language === 'bn'
                                ? 'পূর্বেই অর্জিত (0 XP)'
                                : 'Previously earned (0 XP)'
                            }`
                          : ` · ${
                              language === 'bn' ? 'XP একবারই প্রদান করা হয়' : 'XP awarded once'
                            }`}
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

            {stageIdx < course.orderedStages.length - 1 ? (
              <button
                type="button"
                disabled={!canAdvanceCurrent}
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-40"
              >
                <span>{language === 'bn' ? 'সম্পন্ন ও পরবর্তী ধাপ' : 'Complete & Next Stage'}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!canAdvanceCurrent}
                onClick={handleFinalizeSkill}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40"
              >
                <span>
                  {isFinished
                    ? language === 'bn'
                      ? 'সংরক্ষিত'
                      : 'Saved'
                    : language === 'bn'
                      ? `কোর্স সম্পন্ন করুন (+${course.xpReward} XP)`
                      : `Complete Skill Path (+${course.xpReward} XP)`}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
