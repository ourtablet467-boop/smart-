import {
  COUNTERPOINT_PROMPT,
  SEMINAR_ARGUMENT_CHECKS,
  SEMINAR_REFLECTION_QUESTIONS,
  SMART_ROOM_NPCS,
  SMART_ROOM_SEMINAR_ID,
  SYNTHESIS_OPTIONS,
} from '../data/smartRoomScenario';
import type {
  SmartRoomArgumentDraft,
  SmartRoomAssessment,
  SmartRoomAttempt,
  SmartRoomDimension,
  SmartRoomEventType,
  SmartRoomNpcId,
  SmartRoomState,
} from '../types/domain';

const STATE_ORDER: Record<SmartRoomState, number> = {
  NOT_STARTED: 0,
  ENTER_ROOM: 1,
  OBSERVE_DISCUSSION: 2,
  IDENTIFY_ARGUMENTS: 3,
  QUESTION_PARTICIPANT: 4,
  PRESENT_ARGUMENT: 5,
  RESPOND_TO_COUNTERPOINT: 6,
  CONNECT_PERSPECTIVES: 7,
  REFLECTION: 8,
  COMPLETED: 9,
};

export function createInitialSmartRoomAttempt(
  scenarioId: string = SMART_ROOM_SEMINAR_ID,
  nowIso: string = new Date().toISOString(),
): SmartRoomAttempt {
  return {
    attemptId: `${scenarioId}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    scenarioId,
    state: 'ENTER_ROOM',
    startedAt: nowIso,
    activeNpcId: 'moderator',
    visitedNpcIds: [],
    events: [{ type: 'SCENARIO_STARTED', timestamp: nowIso }],
    chatHistory: [],
    argumentChecks: {},
    askedQuestionIds: [],
    argumentDraft: {
      mainPoint: '',
      supportingReason: '',
      exampleOrEvidence: '',
      conclusion: '',
    },
    synthesisNote: '',
    reflectionAnswers: {},
    xpAwarded: 0,
    dialogueModeUsed: 'deterministic',
  };
}

function hasSrEvent(attempt: SmartRoomAttempt, eventType: SmartRoomEventType): boolean {
  return attempt.events.some((e) => e.type === eventType);
}

export function isValidArgumentDraft(draft: SmartRoomArgumentDraft): boolean {
  return draft.mainPoint.trim().length >= 8 && draft.supportingReason.trim().length >= 8;
}

export function hasValidArgumentChecks(checks: Record<string, string>): boolean {
  return SEMINAR_ARGUMENT_CHECKS.every((q) => {
    const picked = checks[q.id];
    return typeof picked === 'string' && q.options.some((o) => o.id === picked);
  });
}

export function hasValidSeminarReflections(answers: Record<string, string>): boolean {
  return SEMINAR_REFLECTION_QUESTIONS.every((q) => {
    const picked = answers[q.id];
    return typeof picked === 'string' && q.options.some((o) => o.id === picked);
  });
}

export const REQUIRED_SMART_ROOM_NPCS: SmartRoomNpcId[] = [
  'moderator',
  'participant_a',
  'participant_b',
];

export const VALID_SMART_ROOM_NPC_SET = new Set<SmartRoomNpcId>(REQUIRED_SMART_ROOM_NPCS);

export function getUniqueObservedNpcs(visitedNpcIds: unknown): SmartRoomNpcId[] {
  if (!Array.isArray(visitedNpcIds)) return [];
  const seen = new Set<SmartRoomNpcId>();
  const unique: SmartRoomNpcId[] = [];
  for (const id of visitedNpcIds) {
    if (typeof id === 'string' && VALID_SMART_ROOM_NPC_SET.has(id as SmartRoomNpcId)) {
      const npcId = id as SmartRoomNpcId;
      if (!seen.has(npcId)) {
        seen.add(npcId);
        unique.push(npcId);
      }
    }
  }
  return unique;
}

export function hasObservedAllDistinctNpcs(attempt: SmartRoomAttempt): boolean {
  const uniqueSet = new Set(getUniqueObservedNpcs(attempt.visitedNpcIds));
  return REQUIRED_SMART_ROOM_NPCS.every((id) => uniqueSet.has(id));
}

export function isValidQuestionForNpc(npcId: SmartRoomNpcId, questionId: string): boolean {
  const npc = SMART_ROOM_NPCS[npcId];
  return Boolean(npc && npc.followUpResponses.some((r) => r.id === questionId));
}

export function hasValidAskedQuestions(attempt: SmartRoomAttempt): boolean {
  const observedSet = new Set(getUniqueObservedNpcs(attempt.visitedNpcIds));
  return attempt.askedQuestionIds.some((qid) =>
    REQUIRED_SMART_ROOM_NPCS.some(
      (npcId) => observedSet.has(npcId) && isValidQuestionForNpc(npcId, qid),
    ),
  );
}

export function deriveNextSmartRoomState(attempt: SmartRoomAttempt): SmartRoomState {
  if (attempt.state === 'COMPLETED' && canCompleteSmartRoom(attempt)) return 'COMPLETED';

  const entered = hasSrEvent(attempt, 'ENTERED_ROOM');
  const observedAll = hasObservedAllDistinctNpcs(attempt);
  const identifiedArgs = hasValidArgumentChecks(attempt.argumentChecks);
  const askedQuestion = hasValidAskedQuestions(attempt);
  const presentedArg =
    isValidArgumentDraft(attempt.argumentDraft) && hasSrEvent(attempt, 'PRESENTED_ARGUMENT');
  const respondedCounter =
    typeof attempt.counterpointChoiceId === 'string' &&
    COUNTERPOINT_PROMPT.choices.some((c) => c.id === attempt.counterpointChoiceId);
  const connected =
    typeof attempt.synthesisChoiceId === 'string' &&
    SYNTHESIS_OPTIONS.some((o) => o.id === attempt.synthesisChoiceId);
  const reflected = hasValidSeminarReflections(attempt.reflectionAnswers);

  let derived: SmartRoomState = 'ENTER_ROOM';
  if (
    entered &&
    observedAll &&
    identifiedArgs &&
    askedQuestion &&
    presentedArg &&
    respondedCounter &&
    connected &&
    reflected
  ) {
    derived = 'COMPLETED';
  } else if (
    entered &&
    observedAll &&
    identifiedArgs &&
    askedQuestion &&
    presentedArg &&
    respondedCounter &&
    connected
  ) {
    derived = 'REFLECTION';
  } else if (
    entered &&
    observedAll &&
    identifiedArgs &&
    askedQuestion &&
    presentedArg &&
    respondedCounter
  ) {
    derived = 'CONNECT_PERSPECTIVES';
  } else if (entered && observedAll && identifiedArgs && askedQuestion && presentedArg) {
    derived = 'RESPOND_TO_COUNTERPOINT';
  } else if (entered && observedAll && identifiedArgs && askedQuestion) {
    derived = 'PRESENT_ARGUMENT';
  } else if (entered && observedAll && identifiedArgs) {
    derived = 'QUESTION_PARTICIPANT';
  } else if (entered && observedAll) {
    derived = 'IDENTIFY_ARGUMENTS';
  } else if (entered) {
    derived = 'OBSERVE_DISCUSSION';
  }

  return derived;
}

export function enterSmartRoom(attempt: SmartRoomAttempt): SmartRoomAttempt {
  if (hasSrEvent(attempt, 'ENTERED_ROOM')) return attempt;
  const updated: SmartRoomAttempt = {
    ...attempt,
    events: [...attempt.events, { type: 'ENTERED_ROOM', timestamp: new Date().toISOString() }],
  };
  updated.state = deriveNextSmartRoomState(updated);
  return updated;
}

export function selectAndObserveNpc(
  attempt: SmartRoomAttempt,
  npcId: SmartRoomNpcId,
  lang: 'bn' | 'en',
): SmartRoomAttempt {
  // Room entry MUST occur before NPC observations are recorded
  if (!hasSrEvent(attempt, 'ENTERED_ROOM')) return attempt;
  if (!VALID_SMART_ROOM_NPC_SET.has(npcId)) return attempt;
  const npc = SMART_ROOM_NPCS[npcId];
  if (!npc) return attempt;

  const uniqueVisited = getUniqueObservedNpcs(attempt.visitedNpcIds);
  const alreadyVisited = uniqueVisited.includes(npcId);
  const visitedNpcIds = alreadyVisited ? uniqueVisited : [...uniqueVisited, npcId];

  const observeEventType: SmartRoomEventType =
    npcId === 'moderator'
      ? 'OBSERVED_MODERATOR'
      : npcId === 'participant_a'
        ? 'OBSERVED_PARTICIPANT_A'
        : 'OBSERVED_PARTICIPANT_B';

  const now = new Date().toISOString();
  const nextEvents = [...attempt.events];
  if (attempt.activeNpcId !== npcId) {
    nextEvents.push({ type: 'SWITCHED_SPEAKER', npcId, timestamp: now });
  }
  if (!alreadyVisited) {
    nextEvents.push({ type: observeEventType, npcId, timestamp: now });
  }

  const nextChat = alreadyVisited
    ? attempt.chatHistory
    : [
        ...attempt.chatHistory,
        {
          role: 'npc' as const,
          npcId,
          text: npc.openingStatement[lang],
          source: 'deterministic' as const,
        },
      ];

  const updated: SmartRoomAttempt = {
    ...attempt,
    activeNpcId: npcId,
    visitedNpcIds,
    events: nextEvents,
    chatHistory: nextChat,
  };
  updated.state = deriveNextSmartRoomState(updated);
  return updated;
}

export function submitSeminarArgumentChecks(
  attempt: SmartRoomAttempt,
  answers: Record<string, string>,
): SmartRoomAttempt {
  // Require room entry AND all 3 distinct NPCs observed first
  if (!hasSrEvent(attempt, 'ENTERED_ROOM') || !hasObservedAllDistinctNpcs(attempt)) {
    return attempt;
  }

  const sanitized: Record<string, string> = {};
  for (const q of SEMINAR_ARGUMENT_CHECKS) {
    const val = answers[q.id];
    if (typeof val === 'string' && q.options.some((o) => o.id === val)) {
      sanitized[q.id] = val;
    } else if (
      typeof attempt.argumentChecks[q.id] === 'string' &&
      q.options.some((o) => o.id === attempt.argumentChecks[q.id])
    ) {
      sanitized[q.id] = attempt.argumentChecks[q.id];
    }
  }

  const updated: SmartRoomAttempt = {
    ...attempt,
    argumentChecks: sanitized,
    events:
      hasValidArgumentChecks(sanitized) && !hasSrEvent(attempt, 'IDENTIFIED_ARGUMENTS')
        ? [...attempt.events, { type: 'IDENTIFIED_ARGUMENTS', timestamp: new Date().toISOString() }]
        : attempt.events,
  };
  updated.state = deriveNextSmartRoomState(updated);
  return updated;
}

export function askSmartRoomDeterministicQuestion(
  attempt: SmartRoomAttempt,
  npcId: SmartRoomNpcId,
  questionId: string,
  lang: 'bn' | 'en',
): SmartRoomAttempt {
  // Enforce room entry, valid NPC, prior observation of that NPC, and argument checks
  if (!hasSrEvent(attempt, 'ENTERED_ROOM')) return attempt;
  if (!VALID_SMART_ROOM_NPC_SET.has(npcId)) return attempt;
  const uniqueVisited = getUniqueObservedNpcs(attempt.visitedNpcIds);
  if (!uniqueVisited.includes(npcId)) return attempt;
  if (!hasObservedAllDistinctNpcs(attempt) || !hasValidArgumentChecks(attempt.argumentChecks)) {
    return attempt;
  }

  const npc = SMART_ROOM_NPCS[npcId];
  if (!npc) return attempt;
  const item = npc.followUpResponses.find((r) => r.id === questionId);
  if (!item) return attempt;

  const now = new Date().toISOString();
  const nextAsked = attempt.askedQuestionIds.includes(questionId)
    ? attempt.askedQuestionIds
    : [...attempt.askedQuestionIds, questionId];

  const updated: SmartRoomAttempt = {
    ...attempt,
    activeNpcId: npcId,
    visitedNpcIds: uniqueVisited,
    askedQuestionIds: nextAsked,
    events: [
      ...attempt.events,
      { type: 'ASKED_PARTICIPANT_QUESTION', npcId, detail: questionId, timestamp: now },
    ],
    chatHistory: [
      ...attempt.chatHistory,
      { role: 'user', npcId, text: item.questionLabel[lang] },
      {
        role: 'npc',
        npcId,
        text: item.reply[lang],
        source: 'deterministic',
        note: item.coachingNote[lang],
      },
    ],
  };
  updated.state = deriveNextSmartRoomState(updated);
  return updated;
}

export function appendSmartRoomAiTurn(
  attempt: SmartRoomAttempt,
  npcId: SmartRoomNpcId,
  question: string,
  reply: string,
): SmartRoomAttempt {
  if (!hasSrEvent(attempt, 'ENTERED_ROOM')) return attempt;
  if (!VALID_SMART_ROOM_NPC_SET.has(npcId)) return attempt;
  const uniqueVisited = getUniqueObservedNpcs(attempt.visitedNpcIds);
  if (!uniqueVisited.includes(npcId)) return attempt;

  const now = new Date().toISOString();
  return {
    ...attempt,
    dialogueModeUsed: 'hybrid_gemini',
    events: [...attempt.events, { type: 'AI_ROLEPLAY_TURN', npcId, timestamp: now }],
    chatHistory: [
      ...attempt.chatHistory,
      { role: 'user', npcId, text: question },
      { role: 'npc', npcId, text: reply, source: 'gemini_live' },
    ],
  };
}

export function submitSmartRoomArgument(
  attempt: SmartRoomAttempt,
  draft: SmartRoomArgumentDraft,
  aiFeedbackText?: string,
): SmartRoomAttempt {
  // Argument submission requires prior room entry, 3 distinct NPCs, argument checks & at least 1 valid question
  if (
    !hasSrEvent(attempt, 'ENTERED_ROOM') ||
    !hasObservedAllDistinctNpcs(attempt) ||
    !hasValidArgumentChecks(attempt.argumentChecks) ||
    !hasValidAskedQuestions(attempt)
  ) {
    return attempt;
  }
  if (!isValidArgumentDraft(draft)) return attempt;
  const cleaned: SmartRoomArgumentDraft = {
    mainPoint: draft.mainPoint.trim().slice(0, 350),
    supportingReason: draft.supportingReason.trim().slice(0, 350),
    exampleOrEvidence: draft.exampleOrEvidence.trim().slice(0, 350),
    conclusion: draft.conclusion.trim().slice(0, 280),
  };
  const updated: SmartRoomAttempt = {
    ...attempt,
    argumentDraft: cleaned,
    aiFeedbackText: aiFeedbackText ?? attempt.aiFeedbackText,
    events: hasSrEvent(attempt, 'PRESENTED_ARGUMENT')
      ? attempt.events
      : [...attempt.events, { type: 'PRESENTED_ARGUMENT', timestamp: new Date().toISOString() }],
  };
  updated.state = deriveNextSmartRoomState(updated);
  return updated;
}

export function submitCounterpointResponse(
  attempt: SmartRoomAttempt,
  choiceId: string,
): SmartRoomAttempt {
  // Counterpoint response requires a submitted valid argument
  if (
    !hasSrEvent(attempt, 'PRESENTED_ARGUMENT') ||
    !isValidArgumentDraft(attempt.argumentDraft)
  ) {
    return attempt;
  }
  if (!COUNTERPOINT_PROMPT.choices.some((c) => c.id === choiceId)) return attempt;
  const updated: SmartRoomAttempt = {
    ...attempt,
    counterpointChoiceId: choiceId,
    events: [
      ...attempt.events.filter((e) => e.type !== 'RESPONDED_COUNTERPOINT'),
      { type: 'RESPONDED_COUNTERPOINT', detail: choiceId, timestamp: new Date().toISOString() },
    ],
  };
  updated.state = deriveNextSmartRoomState(updated);
  return updated;
}

export function submitPerspectiveSynthesis(
  attempt: SmartRoomAttempt,
  choiceId: string,
  note: string,
): SmartRoomAttempt {
  // Perspective synthesis requires a valid counterpoint response
  const hasCounterpoint =
    typeof attempt.counterpointChoiceId === 'string' &&
    COUNTERPOINT_PROMPT.choices.some((c) => c.id === attempt.counterpointChoiceId);
  if (!hasCounterpoint) return attempt;
  if (!SYNTHESIS_OPTIONS.some((o) => o.id === choiceId)) return attempt;

  const updated: SmartRoomAttempt = {
    ...attempt,
    synthesisChoiceId: choiceId,
    synthesisNote: note.trim().slice(0, 300),
    events: [
      ...attempt.events.filter((e) => e.type !== 'CONNECTED_PERSPECTIVES'),
      { type: 'CONNECTED_PERSPECTIVES', detail: choiceId, timestamp: new Date().toISOString() },
    ],
  };
  updated.state = deriveNextSmartRoomState(updated);
  return updated;
}

export function submitSmartRoomReflections(
  attempt: SmartRoomAttempt,
  answers: Record<string, string>,
): SmartRoomAttempt {
  // Reflection requires completed perspective synthesis
  const hasSynthesis =
    typeof attempt.synthesisChoiceId === 'string' &&
    SYNTHESIS_OPTIONS.some((o) => o.id === attempt.synthesisChoiceId);
  if (!hasSynthesis) return attempt;

  const sanitized: Record<string, string> = {};
  for (const q of SEMINAR_REFLECTION_QUESTIONS) {
    const val = answers[q.id];
    if (typeof val === 'string' && q.options.some((o) => o.id === val)) {
      sanitized[q.id] = val;
    } else if (
      typeof attempt.reflectionAnswers[q.id] === 'string' &&
      q.options.some((o) => o.id === attempt.reflectionAnswers[q.id])
    ) {
      sanitized[q.id] = attempt.reflectionAnswers[q.id];
    }
  }
  const updated: SmartRoomAttempt = {
    ...attempt,
    reflectionAnswers: sanitized,
    events:
      hasValidSeminarReflections(sanitized) && !hasSrEvent(attempt, 'SUBMITTED_REFLECTION')
        ? [...attempt.events, { type: 'SUBMITTED_REFLECTION', timestamp: new Date().toISOString() }]
        : attempt.events,
  };
  updated.state = deriveNextSmartRoomState(updated);
  return updated;
}

export function canCompleteSmartRoom(attempt: SmartRoomAttempt): boolean {
  if (!attempt || attempt.scenarioId !== SMART_ROOM_SEMINAR_ID) return false;
  const hasCounterpoint =
    typeof attempt.counterpointChoiceId === 'string' &&
    COUNTERPOINT_PROMPT.choices.some((c) => c.id === attempt.counterpointChoiceId);
  const hasSynthesis =
    typeof attempt.synthesisChoiceId === 'string' &&
    SYNTHESIS_OPTIONS.some((o) => o.id === attempt.synthesisChoiceId);

  return (
    hasSrEvent(attempt, 'ENTERED_ROOM') &&
    hasObservedAllDistinctNpcs(attempt) &&
    hasValidArgumentChecks(attempt.argumentChecks) &&
    hasValidAskedQuestions(attempt) &&
    hasSrEvent(attempt, 'PRESENTED_ARGUMENT') &&
    isValidArgumentDraft(attempt.argumentDraft) &&
    hasCounterpoint &&
    hasSynthesis &&
    hasValidSeminarReflections(attempt.reflectionAnswers)
  );
}

/**
 * Evaluates all 6 Smart Room educational dimensions transparently.
 * Does NOT inflate scores for long text length or Gemini AI usage.
 */
export function evaluateSmartRoomAttempt(attempt: SmartRoomAttempt): SmartRoomAssessment {
  const correctArgChecks = SEMINAR_ARGUMENT_CHECKS.filter((q) => {
    const picked = attempt.argumentChecks[q.id];
    return q.options.find((o) => o.id === picked)?.isCorrect === true;
  }).length;

  const uniqueVisitedCount = getUniqueObservedNpcs(attempt.visitedNpcIds).length;
  const observedAll = hasObservedAllDistinctNpcs(attempt);
  const listeningScore = Math.min(
    100,
    (observedAll ? 20 : 0) + correctArgChecks * 20,
  );

  // Question quality: 1 question = 65, 2+ distinct intents = 95 (NO bonus for AI turn count)
  const observedSet = new Set(getUniqueObservedNpcs(attempt.visitedNpcIds));
  const askedIntents = new Set<string>();
  for (const qid of attempt.askedQuestionIds) {
    for (const [npcId, npc] of Object.entries(SMART_ROOM_NPCS)) {
      if (!observedSet.has(npcId as SmartRoomNpcId)) continue;
      const hit = npc.followUpResponses.find((r) => r.id === qid);
      if (hit) askedIntents.add(hit.intent);
    }
  }
  const questionScore =
    askedIntents.size >= 2 ? 95 : askedIntents.size === 1 ? 65 : 0;

  // Connection between ideas: synthesis choice + thoughtful note
  const pickedSyn = SYNTHESIS_OPTIONS.find((o) => o.id === attempt.synthesisChoiceId);
  const connectionScore =
    (pickedSyn?.isBalanced ? 85 : pickedSyn ? 35 : 0) +
    (attempt.synthesisNote.trim().length >= 12 ? 15 : 0);

  // Reasoning & Clarity: checks structured parts (main point, reason, example/evidence, conclusion) — NOT sheer word count
  const hasMain = attempt.argumentDraft.mainPoint.trim().length >= 8;
  const hasReason = attempt.argumentDraft.supportingReason.trim().length >= 8;
  const hasExample = attempt.argumentDraft.exampleOrEvidence.trim().length >= 8;
  const hasConclusion = attempt.argumentDraft.conclusion.trim().length >= 6;
  const reasoningScore =
    (hasMain ? 30 : 0) + (hasReason ? 30 : 0) + (hasExample ? 25 : 0) + (hasConclusion ? 15 : 0);

  // Respectful disagreement
  const cpChoice = COUNTERPOINT_PROMPT.choices.find((c) => c.id === attempt.counterpointChoiceId);
  const respectfulScore =
    cpChoice?.quality === 'strong' ? 92 : cpChoice ? 35 : 0;

  // Adaptability: responding constructively to counterpoint + balancing both views
  const refThoughtful = SEMINAR_REFLECTION_QUESTIONS.filter((q) => {
    const picked = attempt.reflectionAnswers[q.id];
    return q.options.find((o) => o.id === picked)?.isThoughtful === true;
  }).length;
  const adaptabilityScore =
    (cpChoice?.quality === 'strong' ? 40 : 10) +
    (pickedSyn?.isBalanced ? 35 : 0) +
    refThoughtful * 12;

  const dimensions: SmartRoomDimension[] = [
    {
      key: 'active_listening',
      label: { bn: 'সক্রিয় শ্রবণ', en: 'Active Listening' },
      score: listeningScore,
      evidenceStatus: 'provisional',
      reason: {
        bn: `${uniqueVisitedCount}/৩ জন স্বতন্ত্র বক্তার বক্তব্য শোনা এবং যুক্তি যাচাইয়ে ${correctArgChecks}/${SEMINAR_ARGUMENT_CHECKS.length}টি সঠিক।`,
        en: `Observed ${uniqueVisitedCount}/3 distinct speakers and answered ${correctArgChecks}/${SEMINAR_ARGUMENT_CHECKS.length} argument checks accurately.`,
      },
      relevantAction: {
        bn: 'বক্তব্য পর্যবেক্ষণ ও তথ্য/দাবি শনাক্তকরণ',
        en: 'Speaker observation & fact vs claim check',
      },
      improvement: {
        bn: 'প্রতিটি বক্তার মূল দাবি আলাদা করে নোট করুন।',
        en: 'Note each speaker’s core claim before replying.',
      },
    },
    {
      key: 'question_quality',
      label: { bn: 'প্রশ্নের মান', en: 'Question Quality' },
      score: questionScore,
      evidenceStatus: 'provisional',
      reason: {
        bn: `${askedIntents.size}টি ভিন্ন ধরনের উদ্দেশ্যমূলক প্রশ্ন করেছেন। (এআই ব্যবহারে স্বয়ংক্রিয় বোনাস নেই।)`,
        en: `Asked questions across ${askedIntents.size} distinct intent(s). (No automatic AI bonus.)`,
      },
      relevantAction: {
        bn: 'প্রমাণ, সীমাবদ্ধতা বা পরিণতি নিয়ে প্রশ্ন',
        en: 'Evidence, limitation, or consequence questions',
      },
      improvement: {
        bn: 'একাধিক অংশগ্রহণকারীকে ভিন্ন ধরনের প্রশ্ন করার চেষ্টা করুন।',
        en: 'Ask both evidence-checking and bridging questions across speakers.',
      },
    },
    {
      key: 'idea_connection',
      label: { bn: 'ধারণার সংযোগ', en: 'Connection Between Ideas' },
      score: Math.min(100, connectionScore),
      evidenceStatus: 'provisional',
      reason: {
        bn: pickedSyn?.isBalanced
          ? 'দুই পক্ষের চাহিদা ও প্রমাণের ঘাটতি মিলিয়ে সমন্বিত সমাধান বেছে নিয়েছেন।'
          : 'একটি মাত্র পক্ষের সমাধান বেছে নিয়েছেন।',
        en: pickedSyn?.isBalanced
          ? 'Chose a balanced pilot approach uniting both perspectives.'
          : 'Selected a one-sided option leaving the opposing barrier open.',
      },
      relevantAction: {
        bn: 'সমন্বিত সমাধান নির্বাচন',
        en: 'Perspective synthesis decision',
      },
      improvement: {
        bn: 'দুটি প্রস্তাবের মধ্যে বাস্তবসম্মত মধ্যপন্থা ব্যাখ্যা করুন।',
        en: 'Explain how a compromise protects quality for both groups.',
      },
    },
    {
      key: 'reasoning_clarity',
      label: { bn: 'যুক্তি ও স্পষ্টতা', en: 'Reasoning & Clarity' },
      score: reasoningScore,
      evidenceStatus: 'provisional',
      reason: {
        bn: `মূল পয়েন্ট (${hasMain ? 'হ্যাঁ' : 'না'}), কারণ (${hasReason ? 'হ্যাঁ' : 'না'}), উদাহরণ/প্রমাণ (${hasExample ? 'হ্যাঁ' : 'না'}), উপসংহার (${hasConclusion ? 'হ্যাঁ' : 'না'})।`,
        en: `Structure check: main point (${hasMain ? 'yes' : 'no'}), reason (${hasReason ? 'yes' : 'no'}), evidence (${hasExample ? 'yes' : 'no'}), conclusion (${hasConclusion ? 'yes' : 'no'}).`,
      },
      relevantAction: {
        bn: '৪-অংশের কাঠামোবদ্ধ যুক্তি উপস্থাপন',
        en: '4-part structured argument submission',
      },
      improvement: {
        bn: 'প্রতিটি মূল দাবির সাথে একটি যাচাইযোগ্য উদাহরণ বা ডেটার প্রয়োজন উল্লেখ করুন।',
        en: 'Pair your main claim with a concrete example or needed metric.',
      },
    },
    {
      key: 'respectful_disagreement',
      label: { bn: 'সম্মানজনক ভিন্নমত', en: 'Respectful Disagreement' },
      score: respectfulScore,
      evidenceStatus: 'provisional',
      reason: {
        bn:
          cpChoice?.quality === 'strong'
            ? 'পাল্টা যুক্তির বৈধ দিক স্বীকার করে গঠনমূলক উত্তর দিয়েছেন।'
            : 'পাল্টা যুক্তির ঝুঁকি এড়িয়ে উত্তর দিয়েছেন।',
        en:
          cpChoice?.quality === 'strong'
            ? 'Acknowledged the valid risk raised and responded constructively.'
            : 'Dismissed the raised budget risk instead of addressing trade-offs.',
      },
      relevantAction: {
        bn: 'পাল্টা প্রশ্নের উত্তর নির্বাচন',
        en: 'Counterpoint response choice',
      },
      improvement: {
        bn: 'ভিন্নমতের বৈধ অংশটি আগে স্বীকার করলে যুক্তি শক্তিশালী হয়।',
        en: 'Open your reply by acknowledging the strongest valid part of the objection.',
      },
    },
    {
      key: 'adaptability',
      label: { bn: 'অভিযোজন ক্ষমতা', en: 'Adaptability' },
      score: Math.min(100, adaptabilityScore),
      evidenceStatus: 'provisional',
      reason: {
        bn: 'পাল্টা যুক্তিতে সংশোধন, সমন্বিত পরিকল্পনা এবং প্রতিফলনের ভিত্তিতে হিসাবকৃত।',
        en: 'Based on revising after a counterpoint, balancing views, and self-reflection.',
      },
      relevantAction: {
        bn: 'পাইলট সংশোধন ও প্রতিফলন',
        en: 'Revision, synthesis & reflection',
      },
      improvement: {
        bn: 'নতুন তথ্য পেলে অবস্থান পরিমার্জনে খোলা মন রাখুন।',
        en: 'Revise proposals clearly when new constraints or data surface.',
      },
    },
  ];

  const overallScore = Math.round(
    dimensions.reduce((sum, d) => sum + (d.score ?? 0), 0) / dimensions.length,
  );

  const strengths = dimensions
    .filter((d) => (d.score ?? 0) >= 80)
    .map((d) => ({ bn: `${d.label.bn}: ${d.reason.bn}`, en: `${d.label.en}: ${d.reason.en}` }));
  const improvements = dimensions
    .filter((d) => (d.score ?? 0) < 80)
    .map((d) => d.improvement);

  return {
    scenarioId: attempt.scenarioId,
    overallScore,
    dimensions,
    strengths:
      strengths.length > 0
        ? strengths
        : [{ bn: 'সম্পূর্ণ সেমিনার আলোচনাটি শেষ করেছেন।', en: 'Completed the full seminar flow.' }],
    improvements:
      improvements.length > 0
        ? improvements
        : [
            {
              bn: 'ভবিষ্যৎ স্মার্ট রুম সিনারিও (যেমন কর্পোরেট মিটিং) যুক্ত হলে ভিন্ন পরিবেশে অনুশীলন করুন।',
              en: 'Practise adapting these habits in upcoming Smart Room scenarios.',
            },
          ],
    aiQualitativeFeedback: attempt.aiFeedbackText,
    methodNote: {
      bn: 'নিয়মভিত্তিক স্বচ্ছ শিক্ষামূলক মূল্যায়ন — এটি কোনো বৈজ্ঞানিক মনস্তাত্ত্বিক পরীক্ষা নয়। (এআই মতামত স্কোর থেকে আলাদা রাখা হয়েছে।)',
      en: 'Rule-based transparent educational simulation score — not a scientific psychological test. Qualitative AI feedback is kept separate from rule-based scoring.',
    },
  };
}
