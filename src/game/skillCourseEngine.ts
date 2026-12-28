import { OFFICIAL_LEARNING_STAGES, OFFICIAL_STAGE_SET, getCourseDefinition } from '../data/courseRegistry';
import type { CourseDefinition, LearningStageId, SkillLearningProgress } from '../types/domain';
import {
  MIN_VALID_RECORDING_SECONDS,
  sanitizeVoicePracticeEvidence,
  validateVoiceRecordingEvidence,
} from './voiceLabEngine';
import {
  sanitizeCarExplorationEvidence,
  validateCarExplorationEvidence,
} from './carLabEngine';

export function createInitialCourseProgress(
  skillId: string,
  nowIso: string = new Date().toISOString(),
): SkillLearningProgress {
  return {
    skillId,
    currentStage: 'introduction',
    completedStages: [],
    guidedPracticeAnswers: {},
    masteryAnswers: {},
    reflectionText: '',
    realMissionNote: '',
    realMissionConfirmed: false,
    labInteractions: [],
    masteryScore: null,
    xpAwarded: 0,
    updatedAt: nowIso,
  };
}

/**
 * Returns deduplicated, officially recognized completed stages for a course.
 * Never counts unknown IDs or duplicates toward the 10-stage requirement.
 */
export function getUniqueValidCompletedStages(
  completedStages: unknown,
  course?: CourseDefinition | null,
): LearningStageId[] {
  if (!Array.isArray(completedStages)) return [];
  const allowed = course ? new Set<LearningStageId>(course.orderedStages) : OFFICIAL_STAGE_SET;
  const seen = new Set<LearningStageId>();
  const out: LearningStageId[] = [];
  for (const raw of completedStages) {
    if (typeof raw === 'string' && allowed.has(raw as LearningStageId)) {
      const stageId = raw as LearningStageId;
      if (!seen.has(stageId)) {
        seen.add(stageId);
        out.push(stageId);
      }
    }
  }
  return out;
}

export function countValidCompletedStages(
  progress: Pick<SkillLearningProgress, 'skillId' | 'completedStages'> | undefined | null,
): number {
  if (!progress) return 0;
  const course = getCourseDefinition(progress.skillId);
  return getUniqueValidCompletedStages(progress.completedStages, course).length;
}

export function hasValidGuidedPracticeAnswers(
  course: CourseDefinition,
  answers: Record<string, string>,
): boolean {
  if (!answers || typeof answers !== 'object') return false;
  return course.guidedExercises.every((ex) => {
    const picked = answers[ex.id];
    return typeof picked === 'string' && ex.options.some((o) => o.id === picked);
  });
}

export function hasValidSimulationChoice(course: CourseDefinition, choiceId?: string): boolean {
  return typeof choiceId === 'string' && course.simulationOptions.some((o) => o.id === choiceId);
}

export function hasValidChallengeChoice(course: CourseDefinition, choiceId?: string): boolean {
  return typeof choiceId === 'string' && course.challenge.options.some((o) => o.id === choiceId);
}

export function hasValidMasteryAnswers(
  course: CourseDefinition,
  answers: Record<string, string>,
): boolean {
  if (!answers || typeof answers !== 'object') return false;
  return course.masteryQuestions.every((q) => {
    const picked = answers[q.id];
    return typeof picked === 'string' && q.options.some((o) => o.id === picked);
  });
}

export function hasValidReflection(course: CourseDefinition, reflectionText: string): boolean {
  return typeof reflectionText === 'string' && reflectionText.trim().length >= course.minReflectionLength;
}

export function hasValidAdaptiveAnswer(course: CourseDefinition, answerId?: string): boolean {
  return (
    typeof answerId === 'string' &&
    course.adaptiveScenario.options.some((o) => o.id === answerId)
  );
}

/**
 * Checks whether the learner has satisfied the stage requirement to mark a specific stage complete.
 */
export function isCourseStageRequirementMet(
  course: CourseDefinition,
  progress: SkillLearningProgress,
  stageId: LearningStageId,
): boolean {
  switch (stageId) {
    case 'introduction':
    case 'visual_learning':
    case 'concepts':
      return true;
    case 'guided_practice':
      return hasValidGuidedPracticeAnswers(course, progress.guidedPracticeAnswers);
    case 'ai_simulation': {
      if (!hasValidSimulationChoice(course, progress.simulationChoiceId)) {
        return false;
      }
      if (course.simulationType === 'voice_lab_sim') {
        const minSec = course.minRecordingDurationSec ?? MIN_VALID_RECORDING_SECONDS;
        return validateVoiceRecordingEvidence(progress.voicePracticeEvidence, minSec).valid;
      }
      if (course.simulationType === 'car_3d_sim') {
        return validateCarExplorationEvidence(progress.carExplorationEvidence).valid;
      }
      return true;
    }
    case 'challenge':
      return hasValidChallengeChoice(course, progress.challengeQuestionId);
    case 'real_mission':
      return true; // Optional safe practice — never forces strangers, GPS, or photo uploads
    case 'mastery_test':
      return hasValidMasteryAnswers(course, progress.masteryAnswers);
    case 'reflection':
      return hasValidReflection(course, progress.reflectionText);
    case 'adaptive_test':
      return hasValidAdaptiveAnswer(course, progress.adaptiveAnswerId);
    default:
      return false;
  }
}

/**
 * Computes the highest stage index reachable strictly sequentially from completed stages.
 * Future uncompleted stages remain locked; completed stages may be revisited.
 */
export function getMaxReachableStageIndex(
  course: CourseDefinition,
  completedStages: LearningStageId[],
): number {
  const doneSet = new Set(getUniqueValidCompletedStages(completedStages, course));
  let idx = 0;
  while (idx < course.orderedStages.length - 1 && doneSet.has(course.orderedStages[idx])) {
    idx += 1;
  }
  return idx;
}

/**
 * Always recalculates mastery score from actual registered answers.
 * Never trusts caller-supplied masteryScore values.
 */
export function computeCourseMasteryScore(
  course: CourseDefinition,
  progress: SkillLearningProgress,
): number {
  const masteryCorrect = course.masteryQuestions.filter((q) => {
    const picked = progress.masteryAnswers[q.id];
    return q.options.find((o) => o.id === picked)?.isCorrect === true;
  }).length;
  const adaptiveCorrect = course.adaptiveScenario.options.find(
    (o) => o.id === progress.adaptiveAnswerId,
  )?.isCorrect
    ? 1
    : 0;
  const totalQuestions = course.masteryQuestions.length + 1;
  return totalQuestions > 0
    ? Math.round(((masteryCorrect + adaptiveCorrect) / totalQuestions) * 100)
    : 0;
}

export interface CourseValidationResult {
  valid: boolean;
  errors: string[];
  course: CourseDefinition | null;
  computedMasteryScore: number | null;
  validCompletedStages: LearningStageId[];
}

/**
 * Independently validates the ENTIRE 10-stage learning path before awarding XP or achievements.
 */
export function validateCourseCompletion(progress: SkillLearningProgress): CourseValidationResult {
  const errors: string[] = [];
  if (!progress || typeof progress !== 'object') {
    return {
      valid: false,
      errors: ['Progress record is missing or invalid.'],
      course: null,
      computedMasteryScore: null,
      validCompletedStages: [],
    };
  }

  const course = getCourseDefinition(progress.skillId);
  if (!course) {
    return {
      valid: false,
      errors: [`Skill ID "${String(progress.skillId)}" is not a registered 10-stage course.`],
      course: null,
      computedMasteryScore: null,
      validCompletedStages: [],
    };
  }

  // Reject unknown stage IDs explicitly
  const rawStages = Array.isArray(progress.completedStages) ? progress.completedStages : [];
  const allowedSet = new Set<string>(course.orderedStages);
  const unknownStages = rawStages.filter(
    (s) => typeof s !== 'string' || !allowedSet.has(s),
  );
  if (unknownStages.length > 0) {
    errors.push(`Unknown stage ID(s) detected: ${unknownStages.join(', ')}`);
  }

  const validCompletedStages = getUniqueValidCompletedStages(rawStages, course);
  const completedSet = new Set<LearningStageId>(validCompletedStages);

  // Every exact known stage (all 10) must be present uniquely
  const missingStages = course.orderedStages.filter((st) => !completedSet.has(st));
  if (missingStages.length > 0) {
    errors.push(`Missing required completed stage(s): ${missingStages.join(', ')}`);
  }

  if (!hasValidGuidedPracticeAnswers(course, progress.guidedPracticeAnswers)) {
    errors.push('Guided practice answers are incomplete or contain invalid exercise/option IDs.');
  }
  if (!hasValidSimulationChoice(course, progress.simulationChoiceId)) {
    errors.push('Simulation choice is missing or invalid.');
  }
  if (course.simulationType === 'voice_lab_sim') {
    const minSec = course.minRecordingDurationSec ?? MIN_VALID_RECORDING_SECONDS;
    const voiceCheck = validateVoiceRecordingEvidence(progress.voicePracticeEvidence, minSec);
    if (!voiceCheck.valid) {
      errors.push(...voiceCheck.errors);
    }
  }
  if (course.simulationType === 'car_3d_sim') {
    const carCheck = validateCarExplorationEvidence(progress.carExplorationEvidence);
    if (!carCheck.valid) {
      errors.push(...carCheck.errors);
    }
  }
  if (!hasValidChallengeChoice(course, progress.challengeQuestionId)) {
    errors.push('Challenge choice is missing or invalid.');
  }
  if (!hasValidMasteryAnswers(course, progress.masteryAnswers)) {
    errors.push('Mastery test answers are incomplete or contain invalid question/option IDs.');
  }
  if (!hasValidReflection(course, progress.reflectionText)) {
    errors.push(`Reflection must contain at least ${course.minReflectionLength} characters.`);
  }
  if (!hasValidAdaptiveAnswer(course, progress.adaptiveAnswerId)) {
    errors.push('Adaptive test answer is missing or invalid.');
  }

  const computedMasteryScore =
    errors.length === 0 ? computeCourseMasteryScore(course, progress) : null;

  return {
    valid: errors.length === 0,
    errors,
    course,
    computedMasteryScore,
    validCompletedStages,
  };
}

/**
 * Sanitizes a raw SkillLearningProgress record loaded from persistence.
 * Drops invalid stage IDs, duplicates, and invalid answer IDs without discarding valid progress.
 */
export function sanitizeSkillLearningProgress(
  expectedSkillKey: string,
  raw: Record<string, unknown>,
): SkillLearningProgress | null {
  const skillId = typeof raw.skillId === 'string' ? raw.skillId : '';
  const course = getCourseDefinition(skillId);
  if (!course || skillId !== expectedSkillKey) return null;

  const sanitizeAnswerMap = (
    rawMap: unknown,
    validQuestions: Array<{ id: string; options: Array<{ id: string }> }>,
  ): Record<string, string> => {
    const out: Record<string, string> = {};
    if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return out;
    const rec = rawMap as Record<string, unknown>;
    for (const q of validQuestions) {
      const picked = rec[q.id];
      if (typeof picked === 'string' && q.options.some((o) => o.id === picked)) {
        out[q.id] = picked;
      }
    }
    return out;
  };

  const guidedPracticeAnswers = sanitizeAnswerMap(raw.guidedPracticeAnswers, course.guidedExercises);
  const masteryAnswers = sanitizeAnswerMap(raw.masteryAnswers, course.masteryQuestions);
  const simulationChoiceId =
    typeof raw.simulationChoiceId === 'string' &&
    hasValidSimulationChoice(course, raw.simulationChoiceId)
      ? raw.simulationChoiceId
      : undefined;
  const challengeQuestionId =
    typeof raw.challengeQuestionId === 'string' &&
    hasValidChallengeChoice(course, raw.challengeQuestionId)
      ? raw.challengeQuestionId
      : undefined;
  const adaptiveAnswerId =
    typeof raw.adaptiveAnswerId === 'string' &&
    hasValidAdaptiveAnswer(course, raw.adaptiveAnswerId)
      ? raw.adaptiveAnswerId
      : undefined;
  const reflectionText = typeof raw.reflectionText === 'string' ? raw.reflectionText.slice(0, 1000) : '';

  const draftForCheck: SkillLearningProgress = {
    skillId,
    currentStage: 'introduction',
    completedStages: [],
    guidedPracticeAnswers,
    simulationChoiceId,
    challengeQuestionId,
    masteryAnswers,
    reflectionText,
    adaptiveAnswerId,
    realMissionNote: typeof raw.realMissionNote === 'string' ? raw.realMissionNote.slice(0, 500) : '',
    realMissionConfirmed: Boolean(raw.realMissionConfirmed),
    labInteractions: Array.isArray(raw.labInteractions)
      ? Array.from(
          new Set(
            raw.labInteractions
              .filter((x): x is string => typeof x === 'string')
              .map((x) => x.slice(0, 60)),
          ),
        ).slice(0, 40)
      : [],
    voicePracticeEvidence: sanitizeVoicePracticeEvidence(raw.voicePracticeEvidence),
    carExplorationEvidence: sanitizeCarExplorationEvidence(raw.carExplorationEvidence),
    masteryScore: null,
    xpAwarded: typeof raw.xpAwarded === 'number' && Number.isFinite(raw.xpAwarded) ? Math.max(0, raw.xpAwarded) : 0,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  };

  // Deduplicate, strip unknown stage IDs, and ensure each completed stage actually meets its requirements
  const uniqueStages = getUniqueValidCompletedStages(raw.completedStages, course);
  const verifiedCompleted: LearningStageId[] = [];
  for (const st of course.orderedStages) {
    if (uniqueStages.includes(st) && isCourseStageRequirementMet(course, draftForCheck, st)) {
      verifiedCompleted.push(st);
    } else {
      // Stop sequential chain so saved malformed progress cannot jump ahead to stage 10
      break;
    }
  }

  const maxReachableIdx = getMaxReachableStageIndex(course, verifiedCompleted);
  const requestedStage =
    typeof raw.currentStage === 'string' && OFFICIAL_LEARNING_STAGES.includes(raw.currentStage as LearningStageId)
      ? (raw.currentStage as LearningStageId)
      : 'introduction';
  const requestedIdx = course.orderedStages.indexOf(requestedStage);
  const clampedStage =
    requestedIdx >= 0 && requestedIdx <= maxReachableIdx
      ? course.orderedStages[requestedIdx]
      : course.orderedStages[maxReachableIdx];

  const candidate: SkillLearningProgress = {
    ...draftForCheck,
    currentStage: clampedStage,
    completedStages: verifiedCompleted,
  };

  const fullCheck = validateCourseCompletion(candidate);
  candidate.masteryScore = fullCheck.valid ? fullCheck.computedMasteryScore : null;
  candidate.completedAt =
    fullCheck.valid && typeof raw.completedAt === 'string' ? raw.completedAt : undefined;

  return candidate;
}
