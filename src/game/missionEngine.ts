import {
  FIRST_SHOP_MISSION_ID,
  KNOWLEDGE_CHALLENGE_QUESTIONS,
  REFLECTION_QUESTIONS,
} from '../data/shopMission';
import type {
  Assessment,
  AssessmentDimension,
  LocalizedText,
  MissionAttempt,
  MissionEventType,
  MissionState,
} from '../types/domain';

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

/**
 * Pure mission state progression based on recorded events.
 * Prevents skipping directly to COMPLETED without completing required mission steps.
 */
export function deriveNextMissionState(attempt: MissionAttempt): MissionState {
  if (attempt.state === 'COMPLETED') {
    return 'COMPLETED';
  }

  const enteredShop = hasEvent(attempt, 'ENTERED_SHOP');
  const exploredShelf = hasEvent(attempt, 'EXPLORED_SHELF') || hasEvent(attempt, 'INSPECTED_PRODUCT');
  const selectedProduct = hasEvent(attempt, 'SELECTED_PRODUCT') || Boolean(attempt.selectedProductId);
  const spokeShopkeeper =
    hasEvent(attempt, 'GREETED_SHOPKEEPER') ||
    hasEvent(attempt, 'ASKED_AVAILABILITY') ||
    hasEvent(attempt, 'ASKED_PRICE');
  const askedPrice = hasEvent(attempt, 'ASKED_PRICE');
  const madeDecision =
    hasEvent(attempt, 'DECISION_BUY') ||
    hasEvent(attempt, 'DECISION_COMPARE') ||
    hasEvent(attempt, 'DECISION_LEAVE');
  const reflected =
    hasEvent(attempt, 'SUBMITTED_REFLECTION') ||
    Object.keys(attempt.reflectionAnswers).length >= REFLECTION_QUESTIONS.length;
  const challenged =
    hasEvent(attempt, 'ANSWERED_CHALLENGE') ||
    Object.keys(attempt.challengeAnswers).length >= KNOWLEDGE_CHALLENGE_QUESTIONS.length;

  if (madeDecision && reflected && challenged) return 'COMPLETED';
  if (madeDecision && reflected) return 'KNOWLEDGE_CHALLENGE';
  if (madeDecision) return 'REFLECTION';
  if (askedPrice) return 'MAKE_DECISION';
  if (spokeShopkeeper) return 'ASK_PRICE';
  if (selectedProduct) return 'SPEAK_TO_SHOPKEEPER';
  if (exploredShelf) return 'FIND_PRODUCT';
  if (enteredShop) return 'EXPLORE_SHOP';
  return 'ENTER_SHOP';
}

export function recordMissionEvent(
  attempt: MissionAttempt,
  eventType: MissionEventType,
  detail?: string,
  timestamp: string = new Date().toISOString(),
): MissionAttempt {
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

export function selectMissionProduct(attempt: MissionAttempt, productId: string): MissionAttempt {
  const withProduct: MissionAttempt = {
    ...attempt,
    selectedProductId: productId,
  };
  return recordMissionEvent(
    recordMissionEvent(withProduct, 'INSPECTED_PRODUCT', productId),
    'SELECTED_PRODUCT',
    productId,
  );
}

export function submitReflectionAnswers(
  attempt: MissionAttempt,
  answers: Record<string, string>,
): MissionAttempt {
  const updated: MissionAttempt = {
    ...attempt,
    reflectionAnswers: { ...attempt.reflectionAnswers, ...answers },
  };
  if (Object.keys(updated.reflectionAnswers).length >= REFLECTION_QUESTIONS.length) {
    return recordMissionEvent(updated, 'SUBMITTED_REFLECTION');
  }
  return updated;
}

export function submitChallengeAnswers(
  attempt: MissionAttempt,
  answers: Record<string, string>,
): MissionAttempt {
  const updated: MissionAttempt = {
    ...attempt,
    challengeAnswers: { ...attempt.challengeAnswers, ...answers },
  };
  if (Object.keys(updated.challengeAnswers).length >= KNOWLEDGE_CHALLENGE_QUESTIONS.length) {
    return recordMissionEvent(updated, 'ANSWERED_CHALLENGE');
  }
  return updated;
}

function levelFromScore(score: number): LocalizedText {
  if (score >= 85) return { bn: 'দৃঢ় পারফরম্যান্স', en: 'Strong' };
  if (score >= 65) return { bn: 'সন্তোষজনক', en: 'Developing Well' };
  return { bn: 'আরও অনুশীলন প্রয়োজন', en: 'Needs Practice' };
}

/**
 * Transparent, rule-based educational assessment computed strictly from recorded mission events.
 */
export function evaluateMissionAttempt(attempt: MissionAttempt): Assessment {
  const greeted = hasEvent(attempt, 'GREETED_SHOPKEEPER');
  const politeClosing = hasEvent(attempt, 'USED_POLITE_CLOSING');
  const askedAvailability = hasEvent(attempt, 'ASKED_AVAILABILITY');
  const askedPrice = hasEvent(attempt, 'ASKED_PRICE');
  const askedFollowUp = hasEvent(attempt, 'ASKED_FOLLOW_UP');
  const askedClarification = hasEvent(attempt, 'ASKED_CLARIFICATION');
  const enteredShop = hasEvent(attempt, 'ENTERED_SHOP');
  const exploredShelf = hasEvent(attempt, 'EXPLORED_SHELF') || hasEvent(attempt, 'INSPECTED_PRODUCT');
  const selectedProduct = Boolean(attempt.selectedProductId);
  const madeInformedDecision =
    hasEvent(attempt, 'DECISION_BUY') || hasEvent(attempt, 'DECISION_COMPARE');

  const thoughtfulReflections = REFLECTION_QUESTIONS.filter((q) => {
    const selectedId = attempt.reflectionAnswers[q.id];
    return q.options.find((o) => o.id === selectedId)?.isThoughtful;
  }).length;

  const correctChallenges = KNOWLEDGE_CHALLENGE_QUESTIONS.filter((q) => {
    const selectedId = attempt.challengeAnswers[q.id];
    return q.options.find((o) => o.id === selectedId)?.isCorrect;
  }).length;

  // Communication score (0-100)
  const commScore = Math.min(
    100,
    (greeted ? 45 : 15) +
      (politeClosing ? 35 : 10) +
      (thoughtfulReflections >= 1 ? 20 : 0),
  );

  // Questioning score (0-100)
  const questioningScore = Math.min(
    100,
    (askedAvailability ? 25 : 0) +
      (askedPrice ? 30 : 0) +
      (askedFollowUp ? 30 : 0) +
      (askedClarification ? 25 : 0) +
      (hasEvent(attempt, 'AI_DIALOGUE_TURN') ? 10 : 0),
  );

  // Situational awareness score (0-100)
  const situationalScore = Math.min(
    100,
    (enteredShop ? 30 : 0) +
      (exploredShelf ? 35 : 0) +
      (selectedProduct ? 20 : 0) +
      (hasEvent(attempt, 'INTERACTED_BENCH') ? 15 : 0) +
      (askedFollowUp ? 15 : 0),
  );

  // Decision-making score (0-100)
  const decisionScore = Math.min(
    100,
    (madeInformedDecision ? 35 : 10) +
      (correctChallenges * 25) +
      (thoughtfulReflections === REFLECTION_QUESTIONS.length ? 15 : 5),
  );

  const dimensions: AssessmentDimension[] = [
    {
      key: 'communication',
      label: { bn: 'যোগাযোগ ও সৌজন্য', en: 'Communication' },
      score: commScore,
      levelLabel: levelFromScore(commScore),
      reason: {
        bn: `${greeted ? 'ভদ্র সম্ভাষণ দিয়েছেন' : 'সরাসরি প্রশ্ন শুরু করেছেন'} এবং ${
          politeClosing ? 'ধন্যবাদ/সালাম দিয়ে শেষ করেছেন।' : 'সমাপ্তি আরও বিনয়ী করা যেত।'
        }`,
        en: `${greeted ? 'Used a polite greeting' : 'Skipped greeting'} and ${
          politeClosing ? 'ended politely.' : 'could close more politely.'
        }`,
      },
    },
    {
      key: 'questioning',
      label: { bn: 'প্রশ্ন করার দক্ষতা', en: 'Questioning' },
      score: questioningScore,
      levelLabel: levelFromScore(questioningScore),
      reason: {
        bn: `${askedPrice ? 'দাম জিজ্ঞাসা করেছেন' : 'দাম জিজ্ঞাসা বাদ গেছে'}, ${
          askedFollowUp || askedClarification
            ? 'মেয়াদ বা ইউনিট দামের ফলো-আপ প্রশ্ন করেছেন।'
            : 'মেয়াদ বা ইউনিট দামের ফলো-আপ প্রশ্ন যোগ করলে আরও ভালো হতো।'
        }`,
        en: `${askedPrice ? 'Asked for price' : 'Missed asking price'}, ${
          askedFollowUp || askedClarification
            ? 'and asked a useful follow-up/clarification.'
            : 'but could add a follow-up question on expiry or unit price.'
        }`,
      },
    },
    {
      key: 'situational_awareness',
      label: { bn: 'পরিস্থিতিগত সচেতনতা', en: 'Situational Awareness' },
      score: situationalScore,
      levelLabel: levelFromScore(situationalScore),
      reason: {
        bn: `${exploredShelf ? 'তাক ও পণ্য পর্যবেক্ষণ করেছেন' : 'তাক পর্যবেক্ষণ ছাড়াই এগিয়েছেন'}${
          selectedProduct ? ' ও পণ্য নির্বাচন করেছেন।' : '।'
        }`,
        en: `${exploredShelf ? 'Inspected the shelf and product' : 'Bypassed shelf inspection'}${
          selectedProduct ? ' and selected a specific item.' : '.'
        }`,
      },
    },
    {
      key: 'decision_making',
      label: { bn: 'সিদ্ধান্ত গ্রহণ', en: 'Decision-making' },
      score: decisionScore,
      levelLabel: levelFromScore(decisionScore),
      reason: {
        bn: `জ্ঞান চ্যালেঞ্জে ${correctChallenges}/${KNOWLEDGE_CHALLENGE_QUESTIONS.length}টি সঠিক এবং ${thoughtfulReflections}/${REFLECTION_QUESTIONS.length}টি চিন্তাশীল প্রতিফলন।`,
        en: `Scored ${correctChallenges}/${KNOWLEDGE_CHALLENGE_QUESTIONS.length} on the knowledge check with ${thoughtfulReflections}/${REFLECTION_QUESTIONS.length} thoughtful reflections.`,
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
      bn: 'শুরু ও শেষে সম্মানজনক বাংলাদেশি সামাজিক আদবকেতা মেনে চলেছেন।',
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
      bn: 'পুরো দোকান ভিজিট মিশনটি ধৈর্য সহকারে শেষ করেছেন।',
      en: 'Completed the full First Shop Visit workflow from start to finish.',
    });
  }

  return {
    missionId: attempt.missionId,
    overallScore,
    dimensions,
    strengths,
    improvements,
    recommendedNext: {
      bn: 'এআই ট্রেনিং সেকশনে গিয়ে "প্যাট্রিক জেন ল্যাব"-এর প্রমাণভিত্তিক পর্যবেক্ষণ প্রোটোটাইপটি চেষ্টা করুন।',
      en: 'Visit AI Lab and try the Patrick Jane Lab fact vs inference observation prototype.',
    },
    methodNote: {
      bn: 'এই ফলাফলটি আপনার রেকর্ডকৃত অ্যাকশন ও উত্তরগুলোর ওপর ভিত্তি করে স্বচ্ছ নিয়মে হিসাব করা হয়েছে।',
      en: 'Rule-based transparent scoring derived solely from your recorded mission events and answers.',
    },
  };
}

export function canCompleteMission(attempt: MissionAttempt): boolean {
  const madeDecision =
    hasEvent(attempt, 'DECISION_BUY') ||
    hasEvent(attempt, 'DECISION_COMPARE') ||
    hasEvent(attempt, 'DECISION_LEAVE');
  const reflected = Object.keys(attempt.reflectionAnswers).length >= REFLECTION_QUESTIONS.length;
  const challenged =
    Object.keys(attempt.challengeAnswers).length >= KNOWLEDGE_CHALLENGE_QUESTIONS.length;
  return madeDecision && reflected && challenged;
}
