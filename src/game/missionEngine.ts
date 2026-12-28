import {
  FIRST_SHOP_MISSION_ID,
  KNOWLEDGE_CHALLENGE_QUESTIONS,
  REFLECTION_QUESTIONS,
  SHOP_DIALOGUE_TREE,
  SHOP_PRODUCTS,
} from '../data/shopMission';
import type {
  Assessment,
  AssessmentDimension,
  DialogueChoice,
  LocalizedText,
  MissionAttempt,
  MissionEventType,
  MissionState,
} from '../types/domain';

const VALID_PRODUCT_IDS = new Set(SHOP_PRODUCTS.map((p) => p.id));
const VALID_EVENT_TYPES = new Set<MissionEventType>([
  'MISSION_STARTED',
  'ENTERED_SHOP',
  'EXPLORED_SHELF',
  'INSPECTED_PRODUCT',
  'SELECTED_PRODUCT',
  'GREETED_SHOPKEEPER',
  'ASKED_AVAILABILITY',
  'ASKED_PRICE',
  'ASKED_FOLLOW_UP',
  'ASKED_CLARIFICATION',
  'USED_POLITE_CLOSING',
  'DECISION_BUY',
  'DECISION_COMPARE',
  'DECISION_LEAVE',
  'SUBMITTED_REFLECTION',
  'ANSWERED_CHALLENGE',
  'INTERACTED_BENCH',
  'AI_DIALOGUE_TURN',
]);

const SINGLETON_EVENTS = new Set<MissionEventType>([
  'MISSION_STARTED',
  'ENTERED_SHOP',
  'EXPLORED_SHELF',
  'GREETED_SHOPKEEPER',
  'ASKED_AVAILABILITY',
  'ASKED_PRICE',
  'USED_POLITE_CLOSING',
  'SUBMITTED_REFLECTION',
  'ANSWERED_CHALLENGE',
  'INTERACTED_BENCH',
]);

const STATE_ORDER: Record<MissionState, number> = {
  NOT_STARTED: 0,
  ENTER_SHOP: 1,
  EXPLORE_SHOP: 2,
  FIND_PRODUCT: 3,
  SPEAK_TO_SHOPKEEPER: 4,
  ASK_PRICE: 5,
  MAKE_DECISION: 6,
  REFLECTION: 7,
  KNOWLEDGE_CHALLENGE: 8,
  COMPLETED: 9,
};

export function isValidProductId(productId: string | undefined): productId is string {
  return typeof productId === 'string' && VALID_PRODUCT_IDS.has(productId);
}

export function createInitialMissionAttempt(
  missionId: string = FIRST_SHOP_MISSION_ID,
  nowIso: string = new Date().toISOString(),
): MissionAttempt {
  return {
    attemptId: `${missionId}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    missionId,
    state: 'ENTER_SHOP',
    startedAt: nowIso,
    events: [{ type: 'MISSION_STARTED', timestamp: nowIso }],
    reflectionAnswers: {},
    challengeAnswers: {},
    xpAwarded: 0,
    dialogueModeUsed: 'deterministic',
  };
}

export function hasEvent(attempt: MissionAttempt, eventType: MissionEventType): boolean {
  return attempt.events.some((e) => e.type === eventType);
}

export function hasValidReflectionAnswers(answers: Record<string, string>): boolean {
  return REFLECTION_QUESTIONS.every((q) => {
    const chosenId = answers[q.id];
    if (typeof chosenId !== 'string') return false;
    return q.options.some((opt) => opt.id === chosenId);
  });
}

export function hasValidChallengeAnswers(answers: Record<string, string>): boolean {
  return KNOWLEDGE_CHALLENGE_QUESTIONS.every((q) => {
    const chosenId = answers[q.id];
    if (typeof chosenId !== 'string') return false;
    return q.options.some((opt) => opt.id === chosenId);
  });
}

/**
 * Pure monotonic state derivation from strictly verified mission evidence.
 * Prevents skipping directly to COMPLETED without completing every objective in sequence.
 */
export function deriveNextMissionState(attempt: MissionAttempt): MissionState {
  if (attempt.state === 'COMPLETED') {
    return 'COMPLETED';
  }

  const enteredShop = hasEvent(attempt, 'ENTERED_SHOP');
  const exploredShelf =
    enteredShop &&
    (hasEvent(attempt, 'EXPLORED_SHELF') || hasEvent(attempt, 'INSPECTED_PRODUCT'));
  const selectedProduct =
    exploredShelf &&
    hasEvent(attempt, 'SELECTED_PRODUCT') &&
    isValidProductId(attempt.selectedProductId);
  const spokeShopkeeper =
    selectedProduct &&
    (hasEvent(attempt, 'GREETED_SHOPKEEPER') ||
      hasEvent(attempt, 'ASKED_AVAILABILITY') ||
      hasEvent(attempt, 'ASKED_PRICE'));
  const askedPrice = spokeShopkeeper && hasEvent(attempt, 'ASKED_PRICE');
  const madeDecision =
    askedPrice &&
    (hasEvent(attempt, 'DECISION_BUY') ||
      hasEvent(attempt, 'DECISION_COMPARE') ||
      hasEvent(attempt, 'DECISION_LEAVE'));
  const reflected =
    madeDecision &&
    hasEvent(attempt, 'SUBMITTED_REFLECTION') &&
    hasValidReflectionAnswers(attempt.reflectionAnswers);
  const challenged =
    reflected &&
    hasEvent(attempt, 'ANSWERED_CHALLENGE') &&
    hasValidChallengeAnswers(attempt.challengeAnswers);

  let derived: MissionState = 'ENTER_SHOP';
  if (challenged) derived = 'COMPLETED';
  else if (reflected) derived = 'KNOWLEDGE_CHALLENGE';
  else if (madeDecision) derived = 'REFLECTION';
  else if (askedPrice) derived = 'MAKE_DECISION';
  else if (spokeShopkeeper) derived = 'ASK_PRICE';
  else if (selectedProduct) derived = 'SPEAK_TO_SHOPKEEPER';
  else if (exploredShelf) derived = 'FIND_PRODUCT';
  else if (enteredShop) derived = 'EXPLORE_SHOP';

  // Enforce monotonic progression (never move backwards because of unrelated events)
  return STATE_ORDER[derived] >= STATE_ORDER[attempt.state] ? derived : attempt.state;
}

/**
 * Checks whether an event is valid at the current mission stage.
 */
export function isEventAllowedForAttempt(
  attempt: MissionAttempt,
  eventType: MissionEventType,
): boolean {
  if (!VALID_EVENT_TYPES.has(eventType)) return false;
  if (attempt.state === 'COMPLETED') return false;

  const enteredShop = hasEvent(attempt, 'ENTERED_SHOP');
  const exploredShelf =
    hasEvent(attempt, 'EXPLORED_SHELF') || hasEvent(attempt, 'INSPECTED_PRODUCT');
  const selectedValidProduct =
    hasEvent(attempt, 'SELECTED_PRODUCT') && isValidProductId(attempt.selectedProductId);
  const askedPrice = hasEvent(attempt, 'ASKED_PRICE');
  const madeDecision =
    hasEvent(attempt, 'DECISION_BUY') ||
    hasEvent(attempt, 'DECISION_COMPARE') ||
    hasEvent(attempt, 'DECISION_LEAVE');

  switch (eventType) {
    case 'MISSION_STARTED':
    case 'INTERACTED_BENCH':
    case 'ENTERED_SHOP':
      return true;
    case 'EXPLORED_SHELF':
    case 'INSPECTED_PRODUCT':
      return enteredShop;
    case 'SELECTED_PRODUCT':
      return enteredShop && exploredShelf;
    case 'GREETED_SHOPKEEPER':
    case 'ASKED_AVAILABILITY':
    case 'ASKED_PRICE':
    case 'AI_DIALOGUE_TURN':
      return enteredShop;
    case 'ASKED_FOLLOW_UP':
    case 'ASKED_CLARIFICATION':
      return enteredShop && askedPrice;
    case 'DECISION_BUY':
    case 'DECISION_COMPARE':
    case 'DECISION_LEAVE':
      return enteredShop && selectedValidProduct && askedPrice;
    case 'USED_POLITE_CLOSING':
      return enteredShop && madeDecision;
    case 'SUBMITTED_REFLECTION':
      return madeDecision && hasValidReflectionAnswers(attempt.reflectionAnswers);
    case 'ANSWERED_CHALLENGE':
      return (
        madeDecision &&
        hasValidReflectionAnswers(attempt.reflectionAnswers) &&
        hasValidChallengeAnswers(attempt.challengeAnswers)
      );
    default:
      return false;
  }
}

export function recordMissionEvent(
  attempt: MissionAttempt,
  eventType: MissionEventType,
  detail?: string,
  timestamp: string = new Date().toISOString(),
): MissionAttempt {
  if (!isEventAllowedForAttempt(attempt, eventType)) {
    return attempt;
  }
  if (SINGLETON_EVENTS.has(eventType) && hasEvent(attempt, eventType)) {
    return attempt;
  }
  if (eventType === 'SELECTED_PRODUCT' && !isValidProductId(detail)) {
    return attempt;
  }

  const nextEvents = [...attempt.events, { type: eventType, timestamp, detail }];
  const updated: MissionAttempt = {
    ...attempt,
    events: nextEvents,
    dialogueModeUsed:
      eventType === 'AI_DIALOGUE_TURN' ? 'hybrid_gemini' : attempt.dialogueModeUsed,
  };
  updated.state = deriveNextMissionState(updated);
  return updated;
}

/**
 * Validates and selects a product strictly from the SHOP_PRODUCTS registry.
 */
export function selectMissionProduct(attempt: MissionAttempt, productId: string): MissionAttempt {
  if (!isValidProductId(productId)) {
    return attempt;
  }
  if (!hasEvent(attempt, 'ENTERED_SHOP')) {
    return attempt;
  }
  let updated = attempt;
  if (!hasEvent(updated, 'EXPLORED_SHELF')) {
    updated = recordMissionEvent(updated, 'EXPLORED_SHELF', 'shelf_auto_open');
  }
  updated = recordMissionEvent(updated, 'INSPECTED_PRODUCT', productId);
  const withProduct: MissionAttempt = {
    ...updated,
    selectedProductId: productId,
  };
  return recordMissionEvent(withProduct, 'SELECTED_PRODUCT', productId);
}

/**
 * Validates that a dialogue choice belongs to the current node before transitioning & recording events.
 */
export function applyValidatedDialogueChoice(
  attempt: MissionAttempt,
  currentNodeId: string,
  choiceId: string,
  timestamp: string = new Date().toISOString(),
): {
  accepted: boolean;
  attempt: MissionAttempt;
  nextNodeId: string;
  choice: DialogueChoice | null;
  error?: string;
} {
  const node = SHOP_DIALOGUE_TREE[currentNodeId];
  if (!node) {
    return {
      accepted: false,
      attempt,
      nextNodeId: currentNodeId,
      choice: null,
      error: 'Invalid dialogue node.',
    };
  }
  const choice = node.choices.find((c) => c.id === choiceId);
  if (!choice) {
    return {
      accepted: false,
      attempt,
      nextNodeId: currentNodeId,
      choice: null,
      error: 'Choice does not belong to the active dialogue node.',
    };
  }
  if (!SHOP_DIALOGUE_TREE[choice.nextNodeId]) {
    return {
      accepted: false,
      attempt,
      nextNodeId: currentNodeId,
      choice: null,
      error: 'Target dialogue node does not exist.',
    };
  }

  let updated = attempt;
  if (choice.eventType) {
    // Only record decision events when prerequisites are satisfied; still allow dialogue to inform player
    updated = recordMissionEvent(updated, choice.eventType, choice.id, timestamp);
  }
  return {
    accepted: true,
    attempt: updated,
    nextNodeId: choice.nextNodeId,
    choice,
  };
}

/**
 * Strictly validates reflection answers against REFLECTION_QUESTIONS IDs and option IDs.
 * Unknown question IDs or invalid option IDs are rejected.
 */
export function submitReflectionAnswers(
  attempt: MissionAttempt,
  answers: Record<string, string>,
): MissionAttempt {
  const sanitized: Record<string, string> = {};
  for (const question of REFLECTION_QUESTIONS) {
    const candidate = answers[question.id];
    if (typeof candidate === 'string' && question.options.some((o) => o.id === candidate)) {
      sanitized[question.id] = candidate;
    } else if (
      typeof attempt.reflectionAnswers[question.id] === 'string' &&
      question.options.some((o) => o.id === attempt.reflectionAnswers[question.id])
    ) {
      sanitized[question.id] = attempt.reflectionAnswers[question.id];
    }
  }

  const updated: MissionAttempt = {
    ...attempt,
    reflectionAnswers: sanitized,
  };
  if (hasValidReflectionAnswers(sanitized)) {
    return recordMissionEvent(updated, 'SUBMITTED_REFLECTION');
  }
  return updated;
}

/**
 * Strictly validates knowledge challenge answers against KNOWLEDGE_CHALLENGE_QUESTIONS IDs and option IDs.
 */
export function submitChallengeAnswers(
  attempt: MissionAttempt,
  answers: Record<string, string>,
): MissionAttempt {
  const sanitized: Record<string, string> = {};
  for (const question of KNOWLEDGE_CHALLENGE_QUESTIONS) {
    const candidate = answers[question.id];
    if (typeof candidate === 'string' && question.options.some((o) => o.id === candidate)) {
      sanitized[question.id] = candidate;
    } else if (
      typeof attempt.challengeAnswers[question.id] === 'string' &&
      question.options.some((o) => o.id === attempt.challengeAnswers[question.id])
    ) {
      sanitized[question.id] = attempt.challengeAnswers[question.id];
    }
  }

  const updated: MissionAttempt = {
    ...attempt,
    challengeAnswers: sanitized,
  };
  if (hasValidChallengeAnswers(sanitized)) {
    return recordMissionEvent(updated, 'ANSWERED_CHALLENGE');
  }
  return updated;
}

export function getMissingMissionRequirements(attempt: MissionAttempt): string[] {
  const missing: string[] = [];
  if (!hasEvent(attempt, 'ENTERED_SHOP')) missing.push('ENTERED_SHOP');
  if (!hasEvent(attempt, 'EXPLORED_SHELF') && !hasEvent(attempt, 'INSPECTED_PRODUCT')) {
    missing.push('EXPLORED_SHELF');
  }
  if (!hasEvent(attempt, 'SELECTED_PRODUCT') || !isValidProductId(attempt.selectedProductId)) {
    missing.push('SELECTED_PRODUCT');
  }
  const spokeShopkeeper =
    hasEvent(attempt, 'GREETED_SHOPKEEPER') ||
    hasEvent(attempt, 'ASKED_AVAILABILITY') ||
    hasEvent(attempt, 'ASKED_PRICE');
  if (!spokeShopkeeper) missing.push('SPEAK_TO_SHOPKEEPER');
  if (!hasEvent(attempt, 'ASKED_PRICE')) missing.push('ASKED_PRICE');
  const madeDecision =
    hasEvent(attempt, 'DECISION_BUY') ||
    hasEvent(attempt, 'DECISION_COMPARE') ||
    hasEvent(attempt, 'DECISION_LEAVE');
  if (!madeDecision) missing.push('DECISION');
  if (!hasValidReflectionAnswers(attempt.reflectionAnswers)) missing.push('REFLECTION');
  if (!hasValidChallengeAnswers(attempt.challengeAnswers)) missing.push('CHALLENGE');
  return missing;
}

export function canCompleteMission(attempt: MissionAttempt): boolean {
  return getMissingMissionRequirements(attempt).length === 0;
}

function levelFromScore(score: number): LocalizedText {
  if (score >= 85) return { bn: 'দৃঢ় পারফরম্যান্স', en: 'Strong' };
  if (score >= 60) return { bn: 'সন্তোষজনক অগ্রগতি', en: 'Developing Well' };
  if (score > 0) return { bn: 'আরও অনুশীলন প্রয়োজন', en: 'Needs Practice' };
  return { bn: 'প্রমাণ পাওয়া যায়নি', en: 'No Evidence Yet' };
}

/**
 * Transparent, rule-based educational assessment computed strictly from relevant recorded actions & answers.
 * Zero bonus for Gemini AI turns, zero bonus for irrelevant bench clicks, zero fake baseline competence points.
 */
export function evaluateMissionAttempt(attempt: MissionAttempt): Assessment {
  const greeted = hasEvent(attempt, 'GREETED_SHOPKEEPER');
  const politeClosing = hasEvent(attempt, 'USED_POLITE_CLOSING');
  const askedAvailability = hasEvent(attempt, 'ASKED_AVAILABILITY');
  const askedPrice = hasEvent(attempt, 'ASKED_PRICE');
  const askedFollowUp = hasEvent(attempt, 'ASKED_FOLLOW_UP');
  const askedClarification = hasEvent(attempt, 'ASKED_CLARIFICATION');
  const enteredShop = hasEvent(attempt, 'ENTERED_SHOP');
  const exploredShelf =
    hasEvent(attempt, 'EXPLORED_SHELF') || hasEvent(attempt, 'INSPECTED_PRODUCT');
  const selectedValidProduct = isValidProductId(attempt.selectedProductId);
  const madeDecision =
    hasEvent(attempt, 'DECISION_BUY') ||
    hasEvent(attempt, 'DECISION_COMPARE') ||
    hasEvent(attempt, 'DECISION_LEAVE');

  const thoughtfulReflections = REFLECTION_QUESTIONS.filter((q) => {
    const selectedId = attempt.reflectionAnswers[q.id];
    return q.options.find((o) => o.id === selectedId)?.isThoughtful === true;
  }).length;

  const correctChallenges = KNOWLEDGE_CHALLENGE_QUESTIONS.filter((q) => {
    const selectedId = attempt.challengeAnswers[q.id];
    return q.options.find((o) => o.id === selectedId)?.isCorrect === true;
  }).length;

  // Communication (0-100): Greeting (40) + Polite closing (40) + Thoughtful communication reflection (20)
  const commRefThoughtful =
    REFLECTION_QUESTIONS[0] &&
    REFLECTION_QUESTIONS[0].options.find(
      (o) => o.id === attempt.reflectionAnswers[REFLECTION_QUESTIONS[0].id],
    )?.isThoughtful === true;
  const commScore =
    (greeted ? 40 : 0) + (politeClosing ? 40 : 0) + (commRefThoughtful ? 20 : 0);

  // Questioning (0-100): Availability (20) + Price (35) + Follow-up/Expiry (25) + Clarification/Unit price (20)
  // NO bonus for AI_DIALOGUE_TURN.
  const questioningScore = Math.min(
    100,
    (askedAvailability ? 20 : 0) +
      (askedPrice ? 35 : 0) +
      (askedFollowUp ? 25 : 0) +
      (askedClarification ? 20 : 0),
  );

  // Situational Awareness (0-100): Entered shop (25) + Explored shelf (35) + Valid product selected (25) + Checked expiry/unit follow-up (15)
  // NO bonus for INTERACTED_BENCH.
  const situationalScore = Math.min(
    100,
    (enteredShop ? 25 : 0) +
      (exploredShelf ? 35 : 0) +
      (selectedValidProduct ? 25 : 0) +
      (askedFollowUp || askedClarification ? 15 : 0),
  );

  // Decision-making (0-100): Valid decision after price check (20) + Knowledge challenge (25 × 2 = 50) + Thoughtful reflections (15 × 2 = 30)
  const decisionScore = Math.min(
    100,
    (madeDecision && askedPrice ? 20 : 0) +
      correctChallenges * 25 +
      thoughtfulReflections * 15,
  );

  const selectedProductObj = SHOP_PRODUCTS.find((p) => p.id === attempt.selectedProductId);

  const dimensions: AssessmentDimension[] = [
    {
      key: 'communication',
      label: { bn: 'যোগাযোগ ও সৌজন্য', en: 'Communication' },
      score: commScore,
      levelLabel: levelFromScore(commScore),
      reason: {
        bn: `সম্ভাষণ: ${greeted ? 'হ্যাঁ (+৪০)' : 'না (০)'} · বিনয়ী সমাপ্তি: ${
          politeClosing ? 'হ্যাঁ (+৪০)' : 'না (০)'
        } · যোগাযোগ প্রতিফলন: ${commRefThoughtful ? 'চিন্তাশীল (+২০)' : 'উন্নয়নের সুযোগ (০)'}।`,
        en: `Greeting: ${greeted ? 'Yes (+40)' : 'No (0)'} · Polite closing: ${
          politeClosing ? 'Yes (+40)' : 'No (0)'
        } · Communication reflection: ${commRefThoughtful ? 'Thoughtful (+20)' : 'Review (0)'}.`,
      },
    },
    {
      key: 'questioning',
      label: { bn: 'প্রশ্ন করার দক্ষতা', en: 'Questioning' },
      score: questioningScore,
      levelLabel: levelFromScore(questioningScore),
      reason: {
        bn: `প্রাপ্যতা: ${askedAvailability ? '+২০' : '০'} · দাম: ${
          askedPrice ? '+৩৫' : '০'
        } · ফলো-আপ: ${askedFollowUp ? '+২৫' : '০'} · স্পষ্টীকরণ: ${
          askedClarification ? '+২০' : '০'
        }। (এআই ব্যবহারে স্বয়ংক্রিয় বোনাস নেই।)`,
        en: `Availability: ${askedAvailability ? '+20' : '0'} · Price: ${
          askedPrice ? '+35' : '0'
        } · Follow-up: ${askedFollowUp ? '+25' : '0'} · Clarification: ${
          askedClarification ? '+20' : '0'
        }. (No automatic AI bonus.)`,
      },
    },
    {
      key: 'situational_awareness',
      label: { bn: 'পরিস্থিতিগত সচেতনতা', en: 'Situational Awareness' },
      score: situationalScore,
      levelLabel: levelFromScore(situationalScore),
      reason: {
        bn: `প্রবেশ: ${enteredShop ? '+২৫' : '০'} · তাক পর্যবেক্ষণ: ${
          exploredShelf ? '+৩৫' : '০'
        } · বৈধ পণ্য (${selectedProductObj ? selectedProductObj.name.bn : 'নেই'}): ${
          selectedValidProduct ? '+২৫' : '০'
        } · মেয়াদ/তথ্য যাচাই: ${askedFollowUp || askedClarification ? '+১৫' : '০'}। (বেঞ্চে বসার বোনাস নেই।)`,
        en: `Shop entry: ${enteredShop ? '+25' : '0'} · Shelf check: ${
          exploredShelf ? '+35' : '0'
        } · Valid product (${selectedProductObj ? selectedProductObj.name.en : 'none'}): ${
          selectedValidProduct ? '+25' : '0'
        } · Detail verification: ${askedFollowUp || askedClarification ? '+15' : '0'}. (No bench bonus.)`,
      },
    },
    {
      key: 'decision_making',
      label: { bn: 'সিদ্ধান্ত গ্রহণ', en: 'Decision-making' },
      score: decisionScore,
      levelLabel: levelFromScore(decisionScore),
      reason: {
        bn: `দাম জানার পর সিদ্ধান্ত: ${madeDecision && askedPrice ? '+২০' : '০'} · জ্ঞান চ্যালেঞ্জ: ${correctChallenges}/${KNOWLEDGE_CHALLENGE_QUESTIONS.length} (+${correctChallenges * 25}) · প্রতিফলন: ${thoughtfulReflections}/${REFLECTION_QUESTIONS.length} (+${thoughtfulReflections * 15})।`,
        en: `Informed decision: ${madeDecision && askedPrice ? '+20' : '0'} · Knowledge check: ${correctChallenges}/${KNOWLEDGE_CHALLENGE_QUESTIONS.length} (+${correctChallenges * 25}) · Reflection: ${thoughtfulReflections}/${REFLECTION_QUESTIONS.length} (+${thoughtfulReflections * 15}).`,
      },
    },
  ];

  const overallScore = Math.round(
    dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length,
  );

  const strengths: LocalizedText[] = [];
  const improvements: LocalizedText[] = [];

  if (greeted && politeClosing) {
    strengths.push({
      bn: 'শুরু ও শেষে সম্মানজনক সামাজিক আদবকেতা মেনে চলেছেন।',
      en: 'Maintained respectful greetings and polite closing etiquette.',
    });
  } else {
    improvements.push({
      bn: 'কথোপকথনের শুরুতে সম্ভাষণ ও শেষে ধন্যবাদ/সালাম যোগ করার অভ্যাস করুন।',
      en: 'Add a polite greeting at the start and a courteous thank-you at the end.',
    });
  }

  if (askedFollowUp || askedClarification) {
    strengths.push({
      bn: 'শুধু দামে থেমে না থেকে মেয়াদ বা ইউনিট দামের ফলো-আপ প্রশ্ন করেছেন।',
      en: 'Asked clarifying or follow-up questions beyond just the headline price.',
    });
  } else {
    improvements.push({
      bn: 'অনিশ্চয়তা কমাতে মেয়াদ, ওজন এবং প্রতি ইউনিট মূল্য জিজ্ঞাসা করুন।',
      en: 'Reduce uncertainty by asking about expiry date, net weight, and unit value.',
    });
  }

  if (correctChallenges === KNOWLEDGE_CHALLENGE_QUESTIONS.length) {
    strengths.push({
      bn: 'ইউনিট দামের হিসাব ও তথ্যভিত্তিক সিদ্ধান্তের প্রশ্নগুলো সঠিকভাবে সমাধান করেছেন।',
      en: 'Solved both unit-price comparison and evidence-gathering questions accurately.',
    });
  } else {
    improvements.push({
      bn: 'একক পণ্যের দামের সাথে ফ্যামিলি প্যাকের মোট দাম তুলনা করে অনুশীলন করুন।',
      en: 'Practise multiplying single-item price to compare against bundle packs.',
    });
  }

  if (strengths.length === 0) {
    strengths.push({
      bn: 'মিশনের প্রতিটি আবশ্যিক ধাপ সম্পন্ন করেছেন — এখন প্রশ্ন ও সম্ভাষণ শক্তিশালী করুন।',
      en: 'Completed every required step — focus next on greetings and follow-up questioning.',
    });
  }

  return {
    missionId: attempt.missionId,
    overallScore,
    dimensions,
    strengths,
    improvements,
    recommendedNext: {
      bn: 'এআই ল্যাব থেকে স্মার্ট রুম আলফা (বিশ্ববিদ্যালয় সেমিনার) অথবা দক্ষতা বিশ্ব থেকে U1-S04 ১০-ধাপের কোর্স চেষ্টা করুন।',
      en: 'Try Smart Room Alpha (University Seminar) in AI Lab or the 10-stage U1-S04 Questioning learning player.',
    },
    methodNote: {
      bn: 'এটি রেকর্ডকৃত প্রাসঙ্গিক অ্যাকশন ও উত্তরের ওপর ভিত্তি করে স্বচ্ছ নিয়মভিত্তিক শিক্ষামূলক স্কোর — কোনো বৈজ্ঞানিক IQ বা মনস্তাত্ত্বিক পরীক্ষা নয়।',
      en: 'Transparent rule-based educational score derived solely from relevant recorded actions and answers — not a scientific IQ or psychological test.',
    },
  };
}
