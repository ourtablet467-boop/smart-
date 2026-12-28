import type {
  Mission,
  ObservationChallengeItem,
  ObservationScenario,
  SmartRoomSession,
  VoicePersona,
} from '../types/domain';

export const PATRICK_JANE_LAB_ITEMS: ObservationChallengeItem[] = [
  {
    id: 'pj_item_1',
    statement: {
      bn: 'রহিম স্টোরের তাকের ৩ পিস ফ্যামিলি প্যাকের ডেমো মূল্য ৳১৪০ লেখা আছে।',
      en: 'The 3-bar Family Pack on Rahim Store shelf lists a demo price of ৳140.',
    },
    correctCategory: 'FACT',
    explanation: {
      bn: 'এটি সরাসরি প্রদত্ত ও যাচাইকৃত তথ্য — কোনো অনুমান নয়।',
      en: 'This is directly established, verifiable information from the scene.',
    },
    uncertaintyNote: {
      bn: 'অনিশ্চয়তা নেই (যদি না লেবেল পরিবর্তন হয়)।',
      en: 'Low uncertainty — directly documented price tag.',
    },
  },
  {
    id: 'pj_item_2',
    statement: {
      bn: 'আপনি লক্ষ্য করলেন তাকে ফ্যামিলি প্যাকের মাত্র কয়েকটি বাক্স অবশিষ্ট আছে।',
      en: 'You notice only a few Family Pack boxes remain on the shelf.',
    },
    correctCategory: 'OBSERVATION',
    explanation: {
      bn: 'এটি আপনি সরাসরি পরিবেশে নিজের চোখে লক্ষ্য করেছেন।',
      en: 'This is something you directly noticed in the environment.',
    },
    uncertaintyNote: {
      bn: 'পেছনের গোডাউনে আরও স্টক থাকতে পারে — তাই শুধু তাক দেখে পুরো স্টক নিশ্চিত হওয়া যায় না।',
      en: 'Additional stock could be stored in the back room; shelf count alone does not guarantee total stock.',
    },
  },
  {
    id: 'pj_item_3',
    statement: {
      bn: 'প্যাকেট কম থাকায় মনে হচ্ছে ফ্যামিলি প্যাকটি হয়তো বেশি বিক্রি হচ্ছে।',
      en: 'Because fewer boxes are visible, the Family Pack might be selling quickly.',
    },
    correctCategory: 'INFERENCE',
    explanation: {
      bn: 'এটি পর্যবেক্ষণের ওপর ভিত্তি করে একটি সম্ভাব্য ব্যাখ্যা।',
      en: 'This is a plausible explanation drawn from what you observed.',
    },
    uncertaintyNote: {
      bn: 'বিকল্প ব্যাখ্যা: হয়তো কম পরিমাণেই অর্ডার করা হয়েছিল বা এখনো নতুন স্টক তাকে সাজানো হয়নি।',
      en: 'Alternative explanations: fewer boxes were ordered originally, or staff have not restocked yet.',
    },
  },
  {
    id: 'pj_item_4',
    statement: {
      bn: 'দোকানদারকে জিজ্ঞাসা করে যাচাই করতে হবে যে শুক্রবারে নতুন স্টক আসবে কি না।',
      en: 'Restocking may happen on Friday, which should be verified by asking the shopkeeper.',
    },
    correctCategory: 'HYPOTHESIS',
    explanation: {
      bn: 'এটি একটি অনুমানভিত্তিক প্রস্তাব যা নিশ্চিত করতে আরও প্রমাণ বা প্রশ্ন প্রয়োজন।',
      en: 'This explanation requires additional evidence or a direct question before accepting it.',
    },
    uncertaintyNote: {
      bn: 'অনিশ্চয়তা বেশি — প্রমাণের আগে এটাকে নিশ্চিত সত্য বলা যাবে না।',
      en: 'High uncertainty — never treat a hypothesis as a fact before asking.',
    },
  },
];

export const PATRICK_JANE_SCENARIO: ObservationScenario = {
  id: 'patrick_jane_shop_proto_1',
  title: {
    bn: 'রহিম স্টোর পর্যবেক্ষণ কেস',
    en: 'Rahim Store Observation Case',
  },
  sceneContext: {
    bn: 'আপনি বিকেলবেলা রহিম স্টোরের সাবানের তাকে দেখলেন ফ্যামিলি প্যাকের মাত্র ৩টি বাক্স আছে, পাশে একক প্যাকের অনেক বাক্স সাজানো, এবং কাউন্টারে ডিজিটাল ওজন মেশিন রাখা আছে।',
    en: 'In the afternoon at Rahim Store, you notice only 3 Family Pack soap boxes left on the shelf, plenty of single bars beside them, and a digital scale sitting on the counter.',
  },
  items: PATRICK_JANE_LAB_ITEMS,
  relevantDetails: [
    {
      id: 'rd_price_tag',
      label: { bn: '৩ পিস ফ্যামিলি প্যাকের ডেমো ট্যাগ ৳১৪০', en: '3-bar Family Pack demo tag shows ৳140' },
      isRelevant: true,
      reason: {
        bn: 'ইউনিট মূল্য ও তুলনার জন্য এটি সরাসরি প্রাসঙ্গিক তথ্য।',
        en: 'Directly relevant to unit-price and value comparison.',
      },
    },
    {
      id: 'rd_low_shelf_count',
      label: { bn: 'সামনের তাকে ফ্যামিলি প্যাকের মাত্র ৩টি বাক্স থাকা', en: 'Only 3 Family Pack boxes visible on front shelf' },
      isRelevant: true,
      reason: {
        bn: 'এটি একটি পর্যবেক্ষণ যা স্টক বা চাহিদা নিয়ে প্রশ্ন তুলতে সাহায্য করে।',
        en: 'An observation that prompts a verifying question about stock or demand.',
      },
    },
    {
      id: 'rd_wall_color',
      label: { bn: 'দোকানের বাইরের শামিয়ানার রং', en: 'The color of the outdoor awning stripe' },
      isRelevant: false,
      reason: {
        bn: 'পণ্যের মজুত বা দামের সাথে শামিয়ানার রঙের কোনো সম্পর্ক নেই।',
        en: 'Unrelated noise — awning color tells us nothing about stock or pricing.',
      },
    },
    {
      id: 'rd_digital_scale',
      label: { bn: 'কাউন্টারের এক পাশে ওজন মেশিন থাকা', en: 'A digital scale on the side of the counter' },
      isRelevant: false,
      reason: {
        bn: 'সিল করা সাবান প্যাকের ওজন সাধারণত প্যাকেটে লেখা থাকে; এটি এই সিদ্ধান্তের মূল সূত্র নয়।',
        en: 'Sealed soap packs list printed net weight; the scale is incidental to this case.',
      },
    },
  ],
  followUpQuestions: [
    {
      id: 'fq_verify_stock',
      label: {
        bn: '“চাচা, গোডাউনে কি ফ্যামিলি প্যাকের আরও স্টক আছে, আর এগুলোর মেয়াদ কতদিন?”',
        en: '“Chacha, do you have more Family Packs in the back, and what is their expiry date?”',
      },
      isEffective: true,
      explanation: {
        bn: 'সরাসরি অনিশ্চয়তা কমায় এবং অনুমানকে প্রমাণে রূপান্তর করতে সাহায্য করে।',
        en: 'Directly reduces uncertainty and turns an assumption into verifiable evidence.',
      },
    },
    {
      id: 'fq_confirm_bias',
      label: {
        bn: '“এই প্যাক নিশ্চয়ই সবার প্রিয়, তাই না? আজকেই শেষ হয়ে যাবে!”',
        en: '“This pack must be everyone’s favourite, right? It will sell out today!”',
      },
      isEffective: false,
      explanation: {
        bn: 'এটি লিডিং প্রশ্ন — নিজের অনুমান চাপিয়ে দেয় এবং আসল তথ্য লুকিয়ে রাখতে পারে।',
        en: 'A leading question that assumes the conclusion instead of checking facts.',
      },
    },
  ],
  alternativeExplanations: [
    {
      bn: 'দোকানদার হয়তো অল্প পরিমাণেই ফ্যামিলি প্যাক অর্ডার করেছিলেন।',
      en: 'The shopkeeper may have ordered only a small quantity originally.',
    },
    {
      bn: 'নতুন বাক্সগুলো হয়তো পেছনের গোডাউনে আছে, এখনো তাকে সাজানো হয়নি।',
      en: 'Additional boxes may still be waiting in the back room to be restocked.',
    },
    {
      bn: 'প্রতিবেশী কোনো পরিবার হয়তো সকালে একসাথে কয়েকটি প্যাক কিনে নিয়েছে।',
      en: 'One household may simply have bought multiple packs earlier that day.',
    },
  ],
  uncertaintySummary: {
    bn: 'দৃশ্যমান একটি সূত্র থেকে একাধিক ব্যাখ্যা সম্ভব। তাই প্রশ্ন করে যাচাই করার আগে কোনো ব্যাখ্যাকে নিশ্চিত সত্য বলা যাবে না।',
    en: 'Multiple explanations fit a single visible clue. Never treat one guess as confirmed truth before asking.',
  },
  ethicsReminder: {
    bn: 'এই অনুশীলনটি নৈতিক পর্যবেক্ষণ ও যৌক্তিক চিন্তা শেখানোর জন্য — এটি কোনো মানুষের মন পড়া বা অতিপ্রাকৃত বিশ্লেষণ নয়।',
    en: 'This lab teaches ethical observation and careful reasoning — never mind reading or overconfident judgment about people.',
  },
};

export const SMART_ROOM_SCENARIOS: SmartRoomSession[] = [
  {
    id: 'sr_corporate_meeting',
    scenarioType: 'corporate_meeting',
    title: { bn: 'কর্পোরেট মিটিং', en: 'Corporate Meeting' },
    description: {
      bn: 'দলীয় আলোচনায় যুক্তি যুক্ত করা, ভিন্নমত শোনা ও নতুন তথ্যে মানিয়ে নেওয়া।',
      en: 'Contributing relevant points, acknowledging opposing arguments, and adapting to new facts.',
    },
    status: 'in_development',
    npcRoles: [
      { bn: 'টিম লিড', en: 'Team Lead' },
      { bn: 'বিশ্লেষক সহকর্মী', en: 'Analyst Colleague' },
      { bn: 'সংশয়ী স্টেকহোল্ডার', en: 'Cautious Stakeholder' },
    ],
    objectives: [
      { bn: 'আলোচনার মূল সমস্যা চিহ্নিত করা', en: 'Identify the core agenda point' },
      { bn: 'তথ্যভিত্তিক প্রশ্ন করা', en: 'Ask an evidence-reducing question' },
    ],
    targetSkills: ['U1-S06', 'U2-S07', 'U3-S09'],
  },
  {
    id: 'sr_university_seminar',
    scenarioType: 'university_seminar',
    title: { bn: 'বিশ্ববিদ্যালয় সেমিনার', en: 'University Seminar' },
    description: {
      bn: 'সীমিত বাজেটে পড়ার পরিবেশ উন্নয়নে ৩ জন অংশগ্রহণকারীর সাথে তথ্যভিত্তিক সংলাপ, প্রশ্ন ও সমন্বয়।',
      en: 'Interactive 3D seminar with 3 distinct participants on improving a student learning space.',
    },
    status: 'available',
    npcRoles: [
      { bn: 'অধ্যাপক করিম (মডারেটর)', en: 'Professor Karim (Moderator)' },
      { bn: 'নাদিয়া (নীরব পরিবেশ)', en: 'Nadia (Quiet Space)' },
      { bn: 'তানভীর (ডিজিটাল অ্যাক্সেস)', en: 'Tanvir (Digital Access)' },
    ],
    objectives: [
      { bn: '৩টি ভিন্ন দৃষ্টিভঙ্গি শোনা ও যুক্তি যাচাই করা', en: 'Observe all 3 perspectives & check arguments' },
      { bn: 'প্রমাণভিত্তিক প্রশ্ন ও কাঠামোবদ্ধ যুক্তি উপস্থাপন', en: 'Ask evidence questions & present a 4-part argument' },
      { bn: 'পাল্টা প্রশ্নের উত্তর ও মতের সমন্বয়', en: 'Handle a counterpoint & synthesize perspectives' },
    ],
    targetSkills: ['U1-S04', 'U2-S04', 'U3-S07'],
  },
  {
    id: 'sr_business_discussion',
    scenarioType: 'business_discussion',
    title: { bn: 'ব্যবসায়িক আলোচনা', en: 'Business Discussion' },
    description: {
      bn: 'নৈতিক দর-কষাকষি ও উভয়পক্ষের উপকার হয় এমন সমাধান খোঁজা।',
      en: 'Ethical negotiation and transparent trade-off evaluation.',
    },
    status: 'planned',
    npcRoles: [
      { bn: 'সরবরাহকারী', en: 'Supplier' },
      { bn: 'হিসাবরক্ষক', en: 'Finance Advisor' },
    ],
    objectives: [
      { bn: 'খরচ ও শর্ত পরিষ্কার করা', en: 'Clarify costs and constraints politely' },
    ],
    targetSkills: ['U2-S09', 'U9-S10'],
  },
  {
    id: 'sr_formal_dinner',
    scenarioType: 'formal_dinner',
    title: { bn: 'আনুষ্ঠানিক ডিনার', en: 'Formal Dinner' },
    description: {
      bn: 'বহু মানুষের আড্ডায় স্বাভাবিকভাবে কথা শুরু করা ও মনোযোগী শ্রোতা হওয়া।',
      en: 'Graceful conversation initiation, turn-taking, and attentive listening.',
    },
    status: 'planned',
    npcRoles: [
      { bn: 'আয়োজক', en: 'Host' },
      { bn: 'অতিথি', en: 'Guest' },
    ],
    objectives: [{ bn: 'সবার অংশগ্রহণ নিশ্চিত করা', en: 'Keep conversation inclusive' }],
    targetSkills: ['U1-S01', 'U1-S02', 'U7-S08'],
  },
  {
    id: 'sr_social_gathering',
    scenarioType: 'social_gathering',
    title: { bn: 'সামাজিক অনুষ্ঠান', en: 'Social Gathering' },
    description: {
      bn: 'নতুন পরিচিতদের সাথে সহজ ও সম্মানজনক সম্পর্ক গড়ে তোলা।',
      en: 'Building rapport naturally without forcing attention.',
    },
    status: 'planned',
    npcRoles: [
      { bn: 'নতুন পরিচিত', en: 'New Acquaintance' },
      { bn: 'বন্ধু', en: 'Mutual Friend' },
    ],
    objectives: [{ bn: 'অভিন্ন আগ্রহের বিষয় খুঁজে পাওয়া', en: 'Find genuine shared topics' }],
    targetSkills: ['U2-S08', 'U1-S08'],
  },
  {
    id: 'sr_hotel_reception',
    scenarioType: 'hotel_reception',
    title: { bn: 'হোটেল রিসেপশন', en: 'Hotel Reception' },
    description: {
      bn: 'চেক-ইন, রুমের তথ্য যাচাই ও বিনীতভাবে সমস্যা সমাধানের অনুশীলন।',
      en: 'Check-in clarity, verifying reservation details, and calm requests.',
    },
    status: 'planned',
    npcRoles: [{ bn: 'রিসেপশনিস্ট', en: 'Receptionist' }],
    objectives: [{ bn: 'চেক-ইন ও খরচ নিশ্চিত করা', en: 'Confirm room details and policies' }],
    targetSkills: ['U7-S02', 'U7-S10'],
  },
  {
    id: 'sr_interview_room',
    scenarioType: 'interview_room',
    title: { bn: 'ইন্টারভিউ রুম', en: 'Interview Room' },
    description: {
      bn: 'কাঠামোবদ্ধ উত্তর দেওয়া এবং অজানা প্রশ্নে শান্তভাবে যুক্তি উপস্থাপন করা।',
      en: 'Structured answers, honest handling of unknowns, and composure.',
    },
    status: 'planned',
    npcRoles: [
      { bn: 'ইন্টারভিউয়ার', en: 'Interviewer' },
      { bn: 'প্যানেল সদস্য', en: 'Panel Member' },
    ],
    objectives: [{ bn: 'স্পষ্টভাবে অভিজ্ঞতা ব্যাখ্যা করা', en: 'Communicate competence clearly' }],
    targetSkills: ['U1-S06', 'U3-S08', 'U3-S10'],
  },
];

export const VOICE_PERSONAS: VoicePersona[] = [
  {
    id: 'presenter',
    title: { bn: 'দ্য প্রেজেন্টার', en: 'The Presenter' },
    subtitle: {
      bn: 'পরিষ্কার, গোছানো ও আকর্ষণীয় তথ্য পরিবেশন',
      en: 'Clear, structured, engaging information delivery',
    },
    focusAreas: [
      { bn: 'স্পষ্ট উচ্চারণ', en: 'Clear articulation' },
      { bn: 'সঠিক বিরতি (Pause)', en: 'Intentional pauses' },
      { bn: 'মূল পয়েন্টের ক্রম', en: 'Logical sequencing' },
    ],
    samplePrompt: {
      bn: 'আজকের আবহাওয়া ও যানবাহনের পরিস্থিতি ৩০ সেকেন্ডে স্পষ্টভাবে উপস্থাপন করুন।',
      en: 'Summarize a neighbourhood notice clearly in 30 seconds.',
    },
    status: 'available',
  },
  {
    id: 'educator',
    title: { bn: 'দ্য এডুকেটর', en: 'The Educator' },
    subtitle: {
      bn: 'জটিল ধারণা সহজ ও বোধগম্য ভাষায় ব্যাখ্যা করা',
      en: 'Explaining complicated concepts in understandable language',
    },
    focusAreas: [
      { bn: 'সহজ উদাহরণ', en: 'Everyday analogies' },
      { bn: 'সন্তুলিত গতি', en: 'Steady pacing' },
      { bn: 'বোঝাপড়া যাচাই', en: 'Checking comprehension' },
    ],
    samplePrompt: {
      bn: 'ইউনিট প্রাইস তুলনা করে কীভাবে সাশ্রয় করা যায় তা একজন নতুন ক্রেতাকে বোঝান।',
      en: 'Explain unit-price comparison simply to a first-time shopper.',
    },
    status: 'available',
  },
  {
    id: 'speaker',
    title: { bn: 'দ্য স্পিকার', en: 'The Speaker' },
    subtitle: {
      bn: 'আত্মবিশ্বাস ও সম্মানের সাথে মতামত ও যুক্তি তুলে ধরা',
      en: 'Expressing opinions and arguments confidently and respectfully',
    },
    focusAreas: [
      { bn: 'মূল যুক্তির স্পষ্টতা', en: 'Thesis clarity' },
      { bn: 'প্রতিপক্ষের মত স্বীকার', en: 'Respectful counter-points' },
      { bn: 'স্মরণীয় সমাপ্তি', en: 'Clear takeaway ending' },
    ],
    samplePrompt: {
      bn: 'কেন কেনার আগে মেয়াদ যাচাই করা জরুরি — ৪৫ সেকেন্ডে যুক্তি দিন।',
      en: 'Present a calm 45-second case for checking expiry dates before buying.',
    },
    status: 'available',
  },
];

export const UPCOMING_MISSION_CATEGORIES: Mission[] = [
  {
    id: 'mission_car_explorer',
    title: { bn: 'গাড়ির অভ্যন্তরীণ পরিচিতি', en: 'Passenger Car Familiarization' },
    subtitle: { bn: 'যাত্রী হিসেবে অংশ চেনা ও নিরাপত্তা', en: 'Component recognition & passenger safety' },
    description: {
      bn: 'ভবিষ্যৎ ৩ডি গাড়ি এক্সপ্লোরেশন মিশন (ড্রাইভিং প্রশিক্ষণ নয়)।',
      en: 'Future 3D vehicle exploration focusing on passenger controls and safety (not driving instruction).',
    },
    skillIds: ['U4-S01', 'U4-S04', 'U4-S09'],
    universeIds: ['U4'],
    xpReward: 180,
    difficulty: 'beginner',
    status: 'planned',
    locationName: { bn: '৩ডি গাড়ি কেবিন', en: '3D Car Cabin' },
    estimatedMinutes: 8,
    isDemoPricing: false,
  },
  {
    id: 'mission_restaurant_order',
    title: { bn: 'রেস্তোরাঁয় অর্ডার ও বিল যাচাই', en: 'Restaurant Ordering & Bill Check' },
    subtitle: { bn: 'মেনু বোঝা ও ভদ্র যোগাযোগ', en: 'Menu reading & polite requests' },
    description: {
      bn: 'ভবিষ্যৎ ইন্টারেক্টিভ রেস্তোরাঁ সিমুলেশন।',
      en: 'Future interactive simulation for ordering and reviewing an itemized receipt.',
    },
    skillIds: ['U7-S01', 'U9-S06'],
    universeIds: ['U7', 'U9'],
    xpReward: 170,
    difficulty: 'beginner',
    status: 'planned',
    locationName: { bn: 'স্থানীয় রেস্তোরাঁ', en: 'Local Restaurant' },
    estimatedMinutes: 7,
    isDemoPricing: true,
  },
  {
    id: 'mission_train_station',
    title: { bn: 'ট্রেন স্টেশন নেভিগেশন', en: 'Train Station Navigation' },
    subtitle: { bn: 'প্ল্যাটফর্ম, বগি ও সময়সূচি বোঝা', en: 'Reading boards, coaches & schedules' },
    description: {
      bn: 'ভবিষ্যৎ রেলস্টেশন ও ভ্রমণ মিশন।',
      en: 'Future station navigation and polite inquiry mission.',
    },
    skillIds: ['U6-S03', 'U8-S03'],
    universeIds: ['U6', 'U8'],
    xpReward: 200,
    difficulty: 'intermediate',
    status: 'planned',
    locationName: { bn: 'রেলস্টেশন', en: 'Train Station' },
    estimatedMinutes: 10,
    isDemoPricing: true,
  },
];
