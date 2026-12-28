import type { LocalizedText, SmartRoomNpc, SmartRoomNpcId } from '../types/domain';

export const SMART_ROOM_SEMINAR_ID = 'sr_university_seminar';

export const SMART_ROOM_SEMINAR_META = {
  id: SMART_ROOM_SEMINAR_ID,
  xpReward: 180,
  skillIds: ['U1-S04', 'U2-S04', 'U3-S07'],
  title: {
    bn: 'বিশ্ববিদ্যালয় সেমিনার: শিক্ষার্থীর পড়ার পরিবেশ উন্নয়ন',
    en: 'University Seminar: Improving a Student Learning Space',
  },
  subtitle: {
    bn: 'সীমিত বাজেটে নীরব পড়ার কক্ষ বনাম ডিজিটাল রিসোর্স ও নমনীয় সময়সূচি',
    en: 'Balancing quiet study rooms vs digital resources and flexible access hours',
  },
  context: {
    bn: 'বিভাগীয় পাঠাগারের জন্য সীমিত বাজেট রয়েছে। কোনো একটি একমাত্র "সঠিক উত্তর" নেই — লক্ষ্য হলো সবার যুক্তি শোনা, তথ্য ও অনুমান আলাদা করা, ভালো প্রশ্ন করা এবং সমন্বিত অবস্থান তৈরি করা।',
    en: 'A department learning space has limited funds. There is no single universally correct answer — the goal is to listen, separate facts from claims, ask useful questions, and build a reasoned, inclusive position.',
  },
};

export const SMART_ROOM_NPCS: Record<SmartRoomNpcId, SmartRoomNpc> = {
  moderator: {
    id: 'moderator',
    name: { bn: 'অধ্যাপক করিম', en: 'Professor Karim' },
    role: { bn: 'মডারেটর / অধ্যাপক', en: 'Moderator / Professor' },
    positionSummary: {
      bn: 'নিরপেক্ষভাবে আলোচনা পরিচালনা করেন এবং প্রমাণভিত্তিক যুক্তি ও পারস্পরিক শ্রদ্ধা উৎসাহিত করেন।',
      en: 'Guides the seminar neutrally and encourages evidence-based reasoning and mutual respect.',
    },
    communicationStyle: {
      bn: 'কাঠামোবদ্ধ, শান্ত ও সংক্ষিপ্ত',
      en: 'Structured, calm, and concise',
    },
    knowledgeBase: [
      'Budget is fixed for this semester.',
      'No final student survey has been run yet.',
      'Both noise reduction and digital access serve different student groups.',
    ],
    accentHex: '#8B5CF6',
    shirtHex: 0x334155,
    seatPosition: { x: 0, z: -2.4, yaw: 0 },
    openingStatement: {
      bn: 'স্বাগতম সবাইকে। আমাদের বিভাগের স্টাডি স্পেস উন্নয়নে বাজেট সীমিত। নাদিয়া নীরব পড়ার কক্ষের পক্ষে এবং তানভীর ডিজিটাল রিসোর্স ও নমনীয় সময়ের পক্ষে মত দেবেন। সবার বক্তব্য মনোযোগ দিয়ে শুনে প্রশ্ন ও আপনার অবস্থান তৈরি করুন।',
      en: 'Welcome everyone. Our department has limited funds for improving the student learning space. Nadia supports quiet study rooms, while Tanvir supports digital resources and flexible hours. Please listen carefully before questioning and presenting your view.',
    },
    followUpResponses: [
      {
        id: 'mod_q_criteria',
        intent: 'clarification',
        questionLabel: {
          bn: 'স্যার, সিদ্ধান্ত নেওয়ার জন্য আমাদের কোন মূল তথ্যটি এখনো জানা নেই?',
          en: 'Sir, what core information do we still lack before deciding?',
        },
        reply: {
          bn: 'খুব ভালো প্রশ্ন। এখনো শিক্ষার্থীদের সময়সূচি ও বাস্তব ব্যবহারের কোনো নিরপেক্ষ জরিপ নেই, আর খরচ ভাঙা কোটেশনও আসেনি।',
          en: 'Good question. We still lack an unbiased student usage survey and exact cost breakdowns for both options.',
        },
        coachingNote: {
          bn: 'সিদ্ধান্ত নেওয়ার আগে অজানা তথ্য চিহ্নিত করা শক্তিশালী বিশ্লেষণের লক্ষণ।',
          en: 'Identifying missing data before taking a side shows disciplined reasoning.',
        },
        qualityTag: 'strong',
      },
      {
        id: 'mod_q_connect',
        intent: 'connect',
        questionLabel: {
          bn: 'দুটি প্রস্তাবকে ধাপে ধাপে ভাগ করে করা কি নিয়মের মধ্যে পড়ে?',
          en: 'Could the budget be phased across both needs under department rules?',
        },
        reply: {
          bn: 'হ্যাঁ, সীমিত বাজেট ধাপে ধাপে পাইলট প্রকল্প হিসেবে ব্যবহার করা সম্ভব, যদি যুক্তি ও পরিমাপযোগ্য ফলাফল দেখানো যায়।',
          en: 'Yes, a phased pilot approach is permitted if backed by clear reasoning and measurable feedback.',
        },
        coachingNote: {
          bn: 'দ্বিমতকে "হয়-নয়" এর বদলে বাস্তবসম্মত বিকল্পে রূপান্তর করা কার্যকর।',
          en: 'Exploring phased trade-offs moves discussions past rigid all-or-nothing framing.',
        },
        qualityTag: 'strong',
      },
    ],
  },
  participant_a: {
    id: 'participant_a',
    name: { bn: 'নাদিয়া', en: 'Nadia' },
    role: { bn: 'অংশগ্রহণকারী A (নীরব পড়ার কক্ষ)', en: 'Participant A (Quiet Study Spaces)' },
    positionSummary: {
      bn: 'মনোযোগ দিয়ে পড়া ও পরীক্ষার প্রস্তুতির জন্য শব্দমুক্ত কক্ষকে অগ্রাধিকার দিতে চান।',
      en: 'Prioritizes quiet, distraction-free study rooms for deep focus and exam readiness.',
    },
    communicationStyle: {
      bn: 'বিশ্লেষণধর্মী ও তথ্য-কেন্দ্রিক',
      en: 'Analytical and evidence-focused',
    },
    knowledgeBase: [
      'Shared rooms and crowded homes make deep focus hard for many students.',
      'Simple acoustic partitions and quiet zones cost less than full computer labs.',
      'Acknowledges that digital tools matter too, especially for coding or research.',
    ],
    accentHex: '#10B981',
    shirtHex: 0x0f766e,
    seatPosition: { x: -2.4, z: -0.2, yaw: Math.PI / 2 },
    openingStatement: {
      bn: 'আমি মনে করি নীরব পড়ার কক্ষ আগে দরকার। অনেক শিক্ষার্থীর বাসায় বা মেসে নিরিবিলি পরিবেশ নেই। গত মাসে পরীক্ষার সময় লাইব্রেরিতে বসার জায়গার অভাব ও শব্দ নিয়ে একাধিক অভিযোগ উঠেছিল।',
      en: 'I believe quiet study rooms should come first. Many students lack a calm space at home or in shared dorms. During last month’s exams, several students complained about noise and limited seating.',
    },
    followUpResponses: [
      {
        id: 'pa_q_evidence',
        intent: 'evidence',
        questionLabel: {
          bn: 'নাদিয়া, পরীক্ষার সময় ঠিক কতজন শিক্ষার্থী নীরব জায়গা না পেয়ে ফিরে গিয়েছিলেন তার তথ্য কি আছে?',
          en: 'Nadia, do we have numbers on how many students left due to noise during exams?',
        },
        reply: {
          bn: 'সঠিক সংখ্যাটা এখনো নথিভুক্ত হয়নি — তবে আমার সহপাঠীদের অভিজ্ঞতা ও অভিযোগের সংখ্যাটা স্পষ্ট। একটি ছোট পাইলট গণনা করলে প্রমাণ শক্তিশালী হবে।',
          en: 'We do not have an exact headcount yet — my claim relies on repeated peer complaints. Tracking occupancy during one week would strengthen the evidence.',
        },
        coachingNote: {
          bn: 'সদাচারীভাবে প্রমাণের সীমাবদ্ধতা জানতে চাওয়া দাবি ও তথ্য আলাদা করে।',
          en: 'Politely checking sample size separates real complaints from verified numbers.',
        },
        qualityTag: 'strong',
      },
      {
        id: 'pa_q_limitations',
        intent: 'limitations',
        questionLabel: {
          bn: 'শুধু নীরব কক্ষ করলে যেসব শিক্ষার্থীর বাসায় কম্পিউটার বা ই-বুক নেই, তাদের কী হবে?',
          en: 'If we only fund quiet rooms, how will students without computers or e-books manage?',
        },
        reply: {
          bn: 'এটি একটি বাস্তব সীমাবদ্ধতা। আমি ডিজিটাল রিসোর্সের বিরোধী নই; হয়তো কম খরচে পার্টিশন দিয়ে বাকি বাজেট ডিজিটাল এক্সেসে রাখা যেতে পারে।',
          en: 'That is a fair limitation. I am not against digital access — low-cost acoustic dividers might leave room in the budget for shared devices.',
        },
        coachingNote: {
          bn: 'সীমাবদ্ধতা নিয়ে প্রশ্ন করলে সমাধানমুখী সমন্বয়ের পথ খোলে।',
          en: 'Exploring limitations invites collaborative compromise instead of defensiveness.',
        },
        qualityTag: 'strong',
      },
    ],
  },
  participant_b: {
    id: 'participant_b',
    name: { bn: 'তানভীর', en: 'Tanvir' },
    role: { bn: 'অংশগ্রহণকারী B (ডিজিটাল ও নমনীয় সময়)', en: 'Participant B (Digital & Flexible Hours)' },
    positionSummary: {
      bn: 'শেয়ার্ড কম্পিউটার, ই-বুক এক্সেস এবং সন্ধ্যার পর খোলা রাখার ওপর জোর দেন।',
      en: 'Supports shared digital learning tools and extended evening hours for commuters and working students.',
    },
    communicationStyle: {
      bn: 'ব্যবহারিক ও সমাধানমুখী',
      en: 'Practical and solution-oriented',
    },
    knowledgeBase: [
      'Many students commute long distances or tutor/work in afternoons.',
      'Access to e-books and shared terminals lowers textbook cost.',
      'Extended hours require lighting, staffing, and safety planning.',
    ],
    accentHex: '#F59E0B',
    shirtHex: 0xb45309,
    seatPosition: { x: 2.4, z: -0.2, yaw: -Math.PI / 2 },
    openingStatement: {
      bn: 'আমাদের অনেক শিক্ষার্থী দূরে থেকে আসে বা বিকেলে টিউশন করে। তাই শুধু বিকেল পর্যন্ত নীরব কক্ষ থাকলেও তারা ব্যবহার করতে পারবে না। শেয়ার্ড ডিজিটাল রিসোর্স ও সন্ধ্যা পর্যন্ত নমনীয় সময়সূচি বেশি শিক্ষার্থীর কাজে লাগবে।',
      en: 'Many students commute or tutor in the afternoon. Even a quiet room closing early will not help them. Shared digital resources and extended evening hours would reach more learners.',
    },
    followUpResponses: [
      {
        id: 'pb_q_consequences',
        intent: 'consequences',
        questionLabel: {
          bn: 'তানভীর, সন্ধ্যা পর্যন্ত খোলা রাখলে নিরাপত্তা ও স্টাফিংয়ের বাড়তি খরচ কীভাবে মেটানো হবে?',
          en: 'Tanvir, how would we cover extra staffing, lighting, and safety costs for evening hours?',
        },
        reply: {
          bn: 'ভালো পয়েন্ট। পুরো সপ্তাহের বদলে শুধু পরীক্ষা ও অ্যাসাইনমেন্টের সময় সপ্তাহে ৩ দিন রাত ৮টা পর্যন্ত পাইলটভাবে খোলা রাখলে খরচ নিয়ন্ত্রণে থাকবে।',
          en: 'Good point. Starting with a pilot of 3 evenings per week until 8 PM during peak deadlines keeps recurring costs manageable.',
        },
        coachingNote: {
          bn: 'ব্যবহারিক পরিণতি (খরচ, নিরাপত্তা) জিজ্ঞাসা করা প্রস্তাবটিকে বাস্তবসম্মত করে।',
          en: 'Asking about operational consequences turns big ideas into testable plans.',
        },
        qualityTag: 'strong',
      },
      {
        id: 'pb_q_connect',
        intent: 'connect',
        questionLabel: {
          bn: 'ডিজিটাল ডিভাইসগুলোর শব্দ যাতে নীরব পড়ার পরিবেশ নষ্ট না করে, সেজন্য কী করা যায়?',
          en: 'How could shared digital stations avoid disrupting students who need silence?',
        },
        reply: {
          bn: 'আমরা কক্ষটাকে দুই জোনে ভাগ করতে পারি — এক পাশে হেডফোনসহ ডিজিটাল কর্নার, অন্য পাশে শব্দমুক্ত জোন।',
          en: 'We could zone the space — a headphone-only digital corner on one side and a strict quiet zone on the other.',
        },
        coachingNote: {
          bn: 'দুটি দৃষ্টিকোণকে সংযুক্ত করার প্রশ্ন সরাসরি সমন্বিত সমাধান বের করে।',
          en: 'Bridging questions help competing participants co-design a workable solution.',
        },
        qualityTag: 'strong',
      },
    ],
  },
};

export const SMART_ROOM_NPC_ORDER: SmartRoomNpcId[] = [
  'moderator',
  'participant_a',
  'participant_b',
];

export interface SeminarCheckQuestion {
  id: string;
  prompt: LocalizedText;
  options: Array<{
    id: string;
    label: LocalizedText;
    isCorrect: boolean;
    explanation: LocalizedText;
  }>;
}

export const SEMINAR_ARGUMENT_CHECKS: SeminarCheckQuestion[] = [
  {
    id: 'arg_a_main',
    prompt: {
      bn: 'অংশগ্রহণকারী A (নাদিয়া)-এর মূল যুক্তি কোনটি?',
      en: 'What is Participant A (Nadia)’s main argument?',
    },
    options: [
      {
        id: 'opt_a1',
        label: {
          bn: 'মনোযোগ ও পরীক্ষার প্রস্তুতির জন্য নীরব পড়ার কক্ষকে অগ্রাধিকার দেওয়া',
          en: 'Prioritize quiet study rooms for focus and exam preparation',
        },
        isCorrect: true,
        explanation: {
          bn: 'সঠিক! তিনি বাসা/মেসে শব্দের সমস্যার কারণে নিরিবিলি কক্ষের প্রয়োজনীয়তা তুলে ধরেছেন।',
          en: 'Correct — she highlighted the need for quiet focus spaces during exams.',
        },
      },
      {
        id: 'opt_a2',
        label: {
          bn: 'লাইব্রেরি পুরোপুরি বন্ধ করে কেবল অনলাইন ক্লাস করা',
          en: 'Close the physical library and move everything online',
        },
        isCorrect: false,
        explanation: {
          bn: 'নাদিয়া ফিজিক্যাল লাইব্রেরি বন্ধ করার কথা বলেননি।',
          en: 'Nadia never argued for closing the physical library.',
        },
      },
    ],
  },
  {
    id: 'arg_b_main',
    prompt: {
      bn: 'অংশগ্রহণকারী B (তানভীর)-এর মূল যুক্তি কোনটি?',
      en: 'What is Participant B (Tanvir)’s main argument?',
    },
    options: [
      {
        id: 'opt_b1',
        label: {
          bn: 'যারা দূরে থাকে বা কাজ করে, তাদের জন্য ডিজিটাল রিসোর্স ও নমনীয় সময় জরুরি',
          en: 'Digital resources and flexible hours serve commuting and working students',
        },
        isCorrect: true,
        explanation: {
          bn: 'সঠিক! তিনি ব্যবহারযোগ্যতা ও সময়ের সীমাবদ্ধতার দিকে নজর দিয়েছেন।',
          en: 'Correct — he emphasized access and scheduling barriers.',
        },
      },
      {
        id: 'opt_b2',
        label: {
          bn: 'নীরবতা শিক্ষার্থীদের জন্য কখনোই প্রয়োজন হয় না',
          en: 'Students never need silence to study',
        },
        isCorrect: false,
        explanation: {
          bn: 'তানভীর নীরবতার গুরুত্ব অস্বীকার করেননি; তিনি সময়ের সীমাবদ্ধতা ও রিসোর্স এক্সেস যোগ করেছেন।',
          en: 'Tanvir did not deny the value of silence; he added access and scheduling needs.',
        },
      },
    ],
  },
  {
    id: 'arg_fact_vs_claim',
    prompt: {
      bn: '"গত মাসে অভিযোগ উঠেছিল" এবং "ডিজিটাল রিসোর্স বেশি কাজে লাগবে" — এগুলোর মধ্যে কোনটি তথ্য (Fact) আর কোনটি মত/দাবি (Claim)?',
      en: 'Between "budget is limited" and "evening hours will help more learners", which is established fact vs a claim needing evidence?',
    },
    options: [
      {
        id: 'opt_fc1',
        label: {
          bn: '"বাজেট সীমিত" প্রদত্ত তথ্য; "বেশি শিক্ষার্থীর কাজে লাগবে" একটি দাবি যার জরিপ প্রমাণ দরকার',
          en: '"Budget is limited" is established fact; "will help more learners" is a claim needing survey evidence',
        },
        isCorrect: true,
        explanation: {
          bn: 'সঠিক! ভবিষ্যৎ প্রভাব যাচাই করতে বাস্তব ব্যবহারের ডেটা প্রয়োজন।',
          en: 'Correct — predicted impact should be checked with real student usage data.',
        },
      },
      {
        id: 'opt_fc2',
        label: {
          bn: 'দুটোই শতভাগ প্রমাণিত তথ্য',
          en: 'Both are 100% proven facts',
        },
        isCorrect: false,
        explanation: {
          bn: 'ভবিষ্যতে কতজন ব্যবহার করবে তা এখনো জরিপ ছাড়া অনুমান/দাবি।',
          en: 'Without usage data, reach predictions remain claims/hypotheses.',
        },
      },
    ],
  },
  {
    id: 'arg_missing_info',
    prompt: {
      bn: 'চূড়ান্ত সিদ্ধান্তের আগে কোন তথ্যটি এখনো অনুপস্থিত?',
      en: 'Which critical piece of information is still missing?',
    },
    options: [
      {
        id: 'opt_m1',
        label: {
          bn: 'শিক্ষার্থীদের প্রকৃত ব্যবহার-সময়ের জরিপ ও দুটি প্রস্তাবের খরচ ভাঙা হিসাব',
          en: 'Student usage survey and exact cost breakdown for both proposals',
        },
        isCorrect: true,
        explanation: {
          bn: 'সঠিক! খরচ ও প্রকৃত চাহিদার তথ্য ছাড়া ন্যায্য সিদ্ধান্ত নেওয়া কঠিন।',
          en: 'Correct — cost and demand data are essential for fair prioritization.',
        },
      },
      {
        id: 'opt_m2',
        label: {
          bn: 'কোন বক্তা জোরে কথা বলেন',
          en: 'Which speaker talks the loudest',
        },
        isCorrect: false,
        explanation: {
          bn: 'বক্তার কণ্ঠের জোর যুক্তির প্রমাণ নয়।',
          en: 'Speaking volume is irrelevant to the strength of evidence.',
        },
      },
    ],
  },
];

export const COUNTERPOINT_PROMPT = {
  speakerId: 'participant_a' as SmartRoomNpcId,
  statement: {
    bn: 'নাদিয়া: "আপনার সমন্বিত ধারণাটি শুনতে ভালো, কিন্তু বাজেট যদি দুই ভাগে ভাগ করি তবে কি কোনো কাজই পুরোপুরি মানসম্পন্ন না হওয়ার ঝুঁকি থাকবে না?"',
    en: 'Nadia: "A combined idea sounds nice, but if we split a tight budget, don’t we risk doing neither option well enough?"',
  },
  choices: [
    {
      id: 'cp_revise_pilot',
      label: {
        bn: 'আপনার উদ্বেগটি যৌক্তিক। পুরোটা একসাথে না করে ছোট পাইলট ও স্পষ্ট অগ্রাধিকার ঠিক করলে মান নষ্ট হবে না।',
        en: 'That is a valid concern. Starting with a narrow, measurable pilot protects quality instead of spreading funds too thin.',
      },
      quality: 'strong' as const,
      feedback: {
        bn: 'বৈধ অংশ স্বীকার করে সমাধানকে বাস্তবসম্মতভাবে সংশোধন করেছেন।',
        en: 'Strong: acknowledged the valid constraint and refined the proposal into a pilot.',
      },
    },
    {
      id: 'cp_clarify_zones',
      label: {
        bn: 'কম খরচের শব্দ-নিরোধক পর্দা ও সপ্তাহে ৩ দিনের নমনীয় সময় দিয়ে দুটোই ধাপে ধাপে যাচাই করা যায়।',
        en: 'Low-cost partitions plus a 3-evening pilot let us test both needs without overcommitting funds.',
      },
      quality: 'strong' as const,
      feedback: {
        bn: 'ব্যবহারিক সীমাবদ্ধতার সাথে সামঞ্জস্যপূর্ণ স্পষ্ট প্রস্তাব দিয়েছেন।',
        en: 'Strong: proposed concrete, testable scope matching budget realities.',
      },
    },
    {
      id: 'cp_dismiss',
      label: {
        bn: 'না, কোনো ঝুঁকি নেই — শুধু করলেই সব ঠিক হয়ে যাবে।',
        en: 'No, there is zero risk — it will just work out automatically.',
      },
      quality: 'weak' as const,
      feedback: {
        bn: 'বৈধ ঝুঁকি এড়িয়ে যাওয়ার বদলে তা স্বীকার করে পরিকল্পনা সাজানো বেশি বিশ্বাসযোগ্য।',
        en: 'Dismissing real budget risk weakens credibility; address trade-offs directly.',
      },
    },
  ],
};

export const SYNTHESIS_OPTIONS = [
  {
    id: 'syn_phased_hybrid',
    label: {
      bn: 'জোনিং ও পাইলট পরিকল্পনা: কম খরচে নীরব জোন + হেডফোন ডিজিটাল কর্নার + সপ্তাহে ৩ সন্ধ্যা খোলা রাখা + ১ মাস পর জরিপ পর্যালোচনা',
      en: 'Zoned Pilot: low-cost quiet zone + headphone digital corner + 3 extended evenings/week + 1-month usage review',
    },
    isBalanced: true,
    note: {
      bn: 'উভয় পক্ষের মূল চাহিদা ও প্রমাণের অভাব — দুটোই বিবেচনায় নেওয়া হয়েছে।',
      en: 'Integrates both viewpoints and builds in evidence gathering.',
    },
  },
  {
    id: 'syn_quiet_only',
    label: {
      bn: 'সব বাজেট শুধু নীরব কক্ষে খরচ করা ও অন্যদের চাহিদা বাদ দেওয়া',
      en: 'Spend 100% on quiet rooms and defer all digital/access needs indefinitely',
    },
    isBalanced: false,
    note: {
      bn: 'এতে যাতায়াতকারী ও ডিজিটাল রিসোর্সনির্ভর শিক্ষার্থীরা বাদ পড়ে।',
      en: 'Solves one group’s barrier while ignoring the other viewpoint.',
    },
  },
  {
    id: 'syn_digital_only',
    label: {
      bn: 'সব বাজেট শুধু কম্পিউটার ও রাতের সময়ে খরচ করা, শব্দের বিষয়টি না দেখা',
      en: 'Spend 100% on devices and late hours without addressing noise control',
    },
    isBalanced: false,
    note: {
      bn: 'এতে মনোযোগ ও শব্দের অভিযোগটি অমীমাংসিত থেকে যায়।',
      en: 'Helps access while leaving focus/noise complaints unaddressed.',
    },
  },
];

export const SEMINAR_REFLECTION_QUESTIONS = [
  {
    id: 'sr_ref_listening',
    prompt: {
      bn: 'আলোচনায় কোন দৃষ্টিভঙ্গিটি আপনার প্রাথমিক ধারণাকে সবচেয়ে বেশি পরিমার্জিত করেছে?',
      en: 'Which perspective most refined your initial thinking during the seminar?',
    },
    options: [
      {
        id: 'sr_r1_both',
        label: {
          bn: 'নীরবতা ও নমনীয় সময়/ডিজিটাল এক্সেস — দুটোই ভিন্ন ভিন্ন শিক্ষার্থীর বাস্তব বাধা দূর করে',
          en: 'Both quiet focus and digital/evening access solve real, distinct student barriers',
        },
        isThoughtful: true,
      },
      {
        id: 'sr_r1_ignore',
        label: {
          bn: 'অন্যের মত শোনা অপ্রয়োজনীয়; নিজের প্রথম মতই যথেষ্ট',
          en: 'Listening to other views wasn’t needed; my first opinion was enough',
        },
        isThoughtful: false,
      },
    ],
  },
  {
    id: 'sr_ref_next',
    prompt: {
      bn: 'পরবর্তী সেমিনারে কোন প্রশ্ন করার অভ্যাসটি আরও ভালোভাবে প্রয়োগ করবেন?',
      en: 'Which questioning habit will you sharpen in your next discussion?',
    },
    options: [
      {
        id: 'sr_r2_evidence',
        label: {
          bn: 'মতামত থেকে প্রমাণ আলাদা করা এবং অজানা খরচ/ডেটা নিয়ে বিনীতভাবে জিজ্ঞাসা করা',
          en: 'Separating claims from facts and politely asking for missing cost/usage data',
        },
        isThoughtful: true,
      },
      {
        id: 'sr_r2_interrupt',
        label: {
          bn: 'অন্যের কথা শেষ হওয়ার আগেই দ্রুত নিজের দাবি জোর দিয়ে বলা',
          en: 'Interrupting early so my own claim stands out',
        },
        isThoughtful: false,
      },
    ],
  },
];
