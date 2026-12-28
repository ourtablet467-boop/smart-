import type {
  CourseAdaptiveScenario,
  CourseChallenge,
  CourseConcept,
  CourseGuidedExercise,
  CourseMasteryQuestion,
  CourseSimulationOption,
  CourseVisualNode,
  LearningStageId,
  LocalizedText,
  TapComponentId,
  TapTypeId,
} from '../types/domain';

export const U5_S01_SKILL_ID = 'U5-S01';
export const U5_S01_XP_REWARD = 130;

export const U5_S01_ORDERED_STAGES: LearningStageId[] = [
  'introduction',
  'visual_learning',
  'concepts',
  'guided_practice',
  'ai_simulation',
  'challenge',
  'real_mission',
  'mastery_test',
  'reflection',
  'adaptive_test',
];

export interface TapModelMetadata {
  id: TapTypeId;
  name: LocalizedText;
  shortLabel: LocalizedText;
  summary: LocalizedText;
  whereSeen: LocalizedText;
  controlStyle: LocalizedText;
  components: TapComponentId[];
  accentHex: string;
}

export interface TapComponentMetadata {
  id: TapComponentId;
  name: LocalizedText;
  description: LocalizedText;
  safetyTip: LocalizedText;
}

export const TAP_MODELS: Record<TapTypeId, TapModelMetadata> = {
  twist_tap: {
    id: 'twist_tap',
    name: { bn: 'সাধারণ ঘোরানো কল (Twist-Handle Tap)', en: 'Traditional Twist-Handle Tap' },
    shortLabel: { bn: 'টুইস্ট ট্যাপ', en: 'Twist Tap' },
    summary: {
      bn: 'উপরের বা পাশের ক্রস/নব হ্যান্ডেল ঘুরিয়ে পানি খোলা ও বন্ধ করা হয়। বাংলাদেশের বহু বাসা, স্কুল ও মসজিদে এটি পরিচিত।',
      en: 'Opens and closes water flow by rotating a top or side handle knob. Very common in Bangladeshi homes, schools, and mosques.',
    },
    whereSeen: {
      bn: 'বাসার বাথরুম, উঠান, স্কুলের বেসিন',
      en: 'Home utility sinks, courtyards, school washbasins',
    },
    controlStyle: {
      bn: 'ধীরে ঘুরিয়ে খুলুন এবং ব্যবহারের পর পুরোপুরি বন্ধ করুন',
      en: 'Rotate gently to open; turn back snugly to stop drips',
    },
    components: ['base', 'spout', 'handle', 'aerator'],
    accentHex: '#38BDF8',
  },
  lever_mixer: {
    id: 'lever_mixer',
    name: { bn: 'সিঙ্গেল-লিভার মিক্সার কল (Single-Lever Mixer)', en: 'Single-Lever Mixer Tap' },
    shortLabel: { bn: 'লিভার মিক্সার', en: 'Lever Mixer' },
    summary: {
      bn: 'একটি লিভার উপরে তুললে পানি আসে এবং ডান/বামে সরালে সাধারণত ঠান্ডা (নীল) ও গরম (লাল) দিক নির্দেশিত হয়।',
      en: 'Lifting the single lever opens flow; side rotation points toward blue (cold) or red (hot) markings where connected.',
    },
    whereSeen: {
      bn: 'আধুনিক ফ্ল্যাট, হোটেল, অফিস ও হাসপাতালের বেসিন',
      en: 'Apartments, hotels, offices, and clinics',
    },
    controlStyle: {
      bn: 'ব্যবহারের আগে লাল/নীল চিহ্ন দেখে নিন এবং সবসময় ঠান্ডা/মাঝামাঝি থেকে শুরু করুন',
      en: 'Always check red/blue markings first and start gently on the cold side',
    },
    components: ['base', 'spout', 'lever', 'aerator', 'hot_cold_mark'],
    accentHex: '#8B5CF6',
  },
  sensor_tap: {
    id: 'sensor_tap',
    name: { bn: 'স্পর্শহীন সেন্সর কল (Touchless Sensor Tap)', en: 'Touchless Sensor Tap' },
    shortLabel: { bn: 'সেন্সর ট্যাপ', en: 'Sensor Tap' },
    summary: {
      bn: 'হ্যান্ডেল বা লিভার ছাড়াই নিচের কালো সেন্সর জানালার সামনে হাত ধরলে স্বয়ংক্রিয়ভাবে পানি চালু হয় ও হাত সরালে বন্ধ হয়।',
      en: 'No handle to push or twist — placing hands in front of the dark infrared sensor window activates water flow automatically.',
    },
    whereSeen: {
      bn: 'শপিং মল, বিমানবন্দর, আধুনিক অফিস ও রেস্তোরাঁ',
      en: 'Shopping malls, airports, modern offices, and restaurants',
    },
    controlStyle: {
      bn: 'সেন্সর জানালার সামনে হাত ধরুন; কখনো সেন্সর ঘষা বা খোলা চেষ্টা করবেন না',
      en: 'Hold hands smoothly in front of the sensor window; never pry or tamper with it',
    },
    components: ['base', 'spout', 'aerator', 'sensor_window'],
    accentHex: '#10B981',
  },
};

export const TAP_MODEL_ORDER: TapTypeId[] = ['twist_tap', 'lever_mixer', 'sensor_tap'];

export const TAP_COMPONENTS: Record<TapComponentId, TapComponentMetadata> = {
  base: {
    id: 'base',
    name: { bn: 'ভিত্তি / বডি (Base)', en: 'Base / Body' },
    description: {
      bn: 'কলের মূল কাঠামো যা বেসিন বা দেয়ালে দৃঢ়ভাবে আটকানো থাকে।',
      en: 'The stationary housing anchored securely to the sink deck or countertop.',
    },
    safetyTip: {
      bn: 'ভিত্তি আলগা মনে হলে বা পানি চুইয়ে পড়লে নিজে না খুলে অভিজ্ঞ বড়জন বা প্লাম্বারকে জানান।',
      en: 'If the base feels loose or leaks around the deck, alert an adult or plumber instead of twisting it.',
    },
  },
  spout: {
    id: 'spout',
    name: { bn: 'নল / স্পাউট (Spout)', en: 'Spout (Water Outlet)' },
    description: {
      bn: 'যে বাঁকানো পাইপ দিয়ে পানি বেসিনের ভেতরে প্রবাহিত হয়।',
      en: 'The curved outlet channel directing water smoothly into the washbasin.',
    },
    safetyTip: {
      bn: 'পানি চালু করার সময় হাত ও মুখ স্পাউটের সরাসরি নিচে নিরাপদ দূরত্বে রাখুন।',
      en: 'Check where the spout points before opening the flow to avoid unexpected splashes.',
    },
  },
  handle: {
    id: 'handle',
    name: { bn: 'ঘোরানো হ্যান্ডেল (Twist Handle)', en: 'Twist Handle / Knob' },
    description: {
      bn: 'টুইস্ট ট্যাপের ওপরে থাকা নব বা ক্রস-হ্যান্ডেল যা ঘুরিয়ে পানি নিয়ন্ত্রণ করা হয়।',
      en: 'The rotating cross or knob control on a traditional tap that opens or closes the valve.',
    },
    safetyTip: {
      bn: 'কখনো জোর করে অতিরিক্ত ঘোরাবেন না; হালকা চাপেই বন্ধ না হলে বড়দের জানান।',
      en: 'Never force a stiff handle; ask an adult or technician if it drips or jams.',
    },
  },
  lever: {
    id: 'lever',
    name: { bn: 'লিভার (Single Lever)', en: 'Single Lever' },
    description: {
      bn: 'উপরে তুললে পানির গতি বাড়ে এবং ডানে-বামে সরালে তাপমাত্রার দিক পরিবর্তিত হয়।',
      en: 'Lifts up to control flow rate and pivots left/right to select cold or warm mix where plumbed.',
    },
    safetyTip: {
      bn: 'প্রথমে ঠান্ডা (নীল) দিকে রেখে ধীরে তুলুন; গরম পানির দিক পরীক্ষা করবেন না।',
      en: 'Start tilted toward blue (cold) and lift gently. Never test hot-water extremes.',
    },
  },
  aerator: {
    id: 'aerator',
    name: { bn: 'অ্যারেটর (Aerator)', en: 'Aerator' },
    description: {
      bn: 'স্পাউটের মুখে থাকা ছোট জালি, যা পানির সাথে বাতাস মিশিয়ে ছিটকে পড়া কমায় ও পানি সাশ্রয় করে।',
      en: 'A small mesh tip at the end of the spout that blends air into water to reduce splashing and save water.',
    },
    safetyTip: {
      bn: 'অ্যারেটর খুলে পরিষ্কার করার প্রয়োজন হলে বড়দের বা টেকনিশিয়ানের সাহায্য নিন।',
      en: 'Do not unscrew the aerator yourself; tell a responsible adult if flow looks blocked.',
    },
  },
  hot_cold_mark: {
    id: 'hot_cold_mark',
    name: { bn: 'গরম/ঠান্ডা চিহ্ন (Hot / Cold Markings)', en: 'Hot / Cold Indicator Markings' },
    description: {
      bn: 'মিক্সার কলের রঙিন চিহ্ন: নীল মানে সাধারণত ঠান্ডা (Cold) এবং লাল মানে গরম (Hot)।',
      en: 'Color-coded indicator spots on mixer taps: blue typically marks cold water and red marks hot.',
    },
    safetyTip: {
      bn: 'অপরিচিত জায়গায় লাল/নীল সংযোগ উল্টোও লাগানো থাকতে পারে — তাই সবসময় ধীরে সতর্কভাবে শুরু করুন।',
      en: 'Markings may occasionally be reversed in unfamiliar buildings, so start with gentle flow away from skin.',
    },
  },
  sensor_window: {
    id: 'sensor_window',
    name: { bn: 'সেন্সর জানালা (Sensor Window)', en: 'Infrared Sensor Window' },
    description: {
      bn: 'কলের নিচে বা সামনে থাকা ছোট গাঢ় জানালা, যা হাতের উপস্থিতি শনাক্ত করে স্বয়ংক্রিয়ভাবে পানি চালু করে।',
      en: 'A dark optical window that detects hand motion nearby and triggers automatic water flow.',
    },
    safetyTip: {
      bn: 'সেন্সর কাজ না করলে নিজে বিদ্যুৎ বা ব্যাটারি খুলবেন না; দায়িত্বপ্রাপ্ত কর্মীকে জানান।',
      en: 'Never open battery or electrical housings behind a sensor tap. Report issues to staff.',
    },
  },
};

export const U5_S01_INTRO_POINTS: Array<{ title: LocalizedText; body: LocalizedText }> = [
  {
    title: { bn: 'বাসা ও জনসমাগমস্থলে আত্মবিশ্বাস', en: 'Everyday Confidence Everywhere' },
    body: {
      bn: 'বাড়ির কল, স্কুলের বেসিন, অফিস বা শপিং মলের সেন্সর কল — ধরন চিনতে পারলে অস্বস্তি বা পানির অপচয় কমে।',
      en: 'Whether at home, school, an office, or a mall, recognizing tap styles prevents confusion and wasted water.',
    },
  },
  {
    title: { bn: 'দৃশ্যমান চিহ্ন আগে লক্ষ্য করুন', en: 'Observe Before Activating' },
    body: {
      bn: 'কোনো কল ধরার আগে হ্যান্ডেল, লিভার, লাল/নীল চিহ্ন এবং সেন্সর জানালা আছে কি না এক নজর দেখে নিন।',
      en: 'Pause briefly to look for a knob, single lever, red/blue markings, or a dark sensor window before touching.',
    },
  },
  {
    title: { bn: 'নিরাপত্তা ও সাহায্য চাওয়া', en: 'Safety & Asking for Help' },
    body: {
      bn: 'কল লিক করলে, আলগা থাকলে বা সেন্সর কাজ না করলে নিজে মেরামত বা খোলাখুলি করবেন না — বড়জন বা টেকনিশিয়ানকে জানান।',
      en: 'Never attempt plumbing disassembly or electrical checks on faulty taps — notify a qualified adult or technician.',
    },
  },
];

export const U5_S01_VISUAL_NODES: CourseVisualNode[] = [
  {
    id: 'twist_tap',
    step: 1,
    label: { bn: 'টুইস্ট-হ্যান্ডেল কল', en: 'Twist-Handle Tap' },
    example: {
      bn: 'ওপরে ঘোরানো নব বা ক্রস-হ্যান্ডেল থাকে; বাসা ও স্কুলে বেশি দেখা যায়।',
      en: 'Rotating top knob or cross-handle; common in homes and schools.',
    },
  },
  {
    id: 'lever_mixer',
    step: 2,
    label: { bn: 'সিঙ্গেল-লিভার মিক্সার', en: 'Single-Lever Mixer' },
    example: {
      bn: 'একটি লিভার ও লাল/নীল (গরম/ঠান্ডা) চিহ্ন থাকে।',
      en: 'Single lift-and-swivel lever with red/blue indicator markings.',
    },
  },
  {
    id: 'sensor_tap',
    step: 3,
    label: { bn: 'স্পর্শহীন সেন্সর কল', en: 'Touchless Sensor Tap' },
    example: {
      bn: 'হ্যান্ডেল থাকে না; নিচে কালো সেন্সর জানালায় হাত দেখালে পানি আসে।',
      en: 'No lever or knob; hands near the dark sensor window start flow.',
    },
  },
];

export const U5_S01_CONCEPTS: CourseConcept[] = [
  {
    id: 'spout',
    name: TAP_COMPONENTS.spout.name,
    definition: TAP_COMPONENTS.spout.description,
    example: { bn: 'সব ধরনের কলেই পানি বের হওয়ার স্পাউট থাকে।', en: 'Present on twist, mixer, and sensor taps.' },
  },
  {
    id: 'handle',
    name: TAP_COMPONENTS.handle.name,
    definition: TAP_COMPONENTS.handle.description,
    example: { bn: 'বাসার সাধারণ কলে ঘুরিয়ে খোলা-বন্ধ করা হয়।', en: 'Turn smoothly rather than pulling up.' },
  },
  {
    id: 'lever',
    name: TAP_COMPONENTS.lever.name,
    definition: TAP_COMPONENTS.lever.description,
    example: { bn: 'উপরে তুললে প্রবাহ বাড়ে, পাশে ঘোরানো যায়।', en: 'Lift gently; start toward blue (cold).' },
  },
  {
    id: 'base',
    name: TAP_COMPONENTS.base.name,
    definition: TAP_COMPONENTS.base.description,
    example: { bn: 'কাউন্টার বা বেসিনের ওপর শক্তভাবে বসানো থাকে।', en: 'Should remain steady without wobbling.' },
  },
  {
    id: 'aerator',
    name: TAP_COMPONENTS.aerator.name,
    definition: TAP_COMPONENTS.aerator.description,
    example: { bn: 'নলের ডগায় ছোট জালির মতো অংশ।', en: 'Keeps the water stream soft and steady.' },
  },
  {
    id: 'hot_cold_mark',
    name: TAP_COMPONENTS.hot_cold_mark.name,
    definition: TAP_COMPONENTS.hot_cold_mark.description,
    example: { bn: 'নীল = ঠান্ডা, লাল = গরম।', en: 'Blue indicates cold; red indicates hot.' },
  },
  {
    id: 'sensor_window',
    name: TAP_COMPONENTS.sensor_window.name,
    definition: TAP_COMPONENTS.sensor_window.description,
    example: { bn: 'মল বা বিমানবন্দরের স্পর্শহীন কলে দেখা যায়।', en: 'Detects hands without touching metal parts.' },
  },
];

export const U5_S01_GUIDED_EXERCISES: CourseGuidedExercise[] = [
  {
    id: 'u5_gp_1',
    scenario: {
      bn: 'একটি পাবলিক ওয়াশরুমে কলে কোনো হ্যান্ডেল বা লিভার নেই, শুধু সামনে একটা গাঢ় কালো জানালা আছে। এটি কোন ধরনের কল?',
      en: 'In a public washroom, a tap has no handle or lever — only a dark front window. What type of tap is it?',
    },
    options: [
      {
        id: 'u5_gp1_sensor',
        label: { bn: 'স্পর্শহীন সেন্সর কল (Touchless Sensor Tap)', en: 'Touchless sensor tap' },
        isBest: true,
        feedback: {
          bn: 'সঠিক! গাঢ় ইনফ্রারেড সেন্সর জানালার সামনে হাত ধরলে পানি চালু হয়।',
          en: 'Correct! The dark optical sensor window detects hand movement automatically.',
        },
      },
      {
        id: 'u5_gp1_twist',
        label: { bn: 'সাধারণ ঘোরানো কল (Twist Tap)', en: 'Traditional twist tap' },
        isBest: false,
        feedback: {
          bn: 'টুইস্ট ট্যাপে ঘোরানোর জন্য অবশ্যই একটি নব বা ক্রস-হ্যান্ডেল থাকে।',
          en: 'Traditional twist taps always include a rotating knob or cross-handle.',
        },
      },
    ],
  },
  {
    id: 'u5_gp_2',
    scenario: {
      bn: 'স্পাউটের মুখের ছোট জালি অংশটির নাম কী যা পানি ছিটকে পড়া কমায়?',
      en: 'What is the small mesh tip at the end of a spout that softens water flow and reduces splashing?',
    },
    options: [
      {
        id: 'u5_gp2_aerator',
        label: { bn: 'অ্যারেটর (Aerator)', en: 'Aerator' },
        isBest: true,
        feedback: {
          bn: 'চমৎকার! অ্যারেটর পানির সাথে বাতাস মিশিয়ে প্রবাহকে মসৃণ রাখে।',
          en: 'Correct! The aerator mixes air into the water stream smoothly.',
        },
      },
      {
        id: 'u5_gp2_base',
        label: { bn: 'ভিত্তি / বেস (Base)', en: 'Base / Body' },
        isBest: false,
        feedback: {
          bn: 'বেস কলের নিচের অংশ যা বেসিনে আটকানো থাকে, নলের মুখে নয়।',
          en: 'The base anchors the tap to the sink deck, not the outlet tip.',
        },
      },
    ],
  },
  {
    id: 'u5_gp_3',
    scenario: {
      bn: 'একটি সিঙ্গেল-লিভার মিক্সার কলের বডি আলগা হয়ে গেছে এবং নিচ দিয়ে পানি পড়ছে। আপনার করণীয় কী?',
      en: 'A single-lever mixer base feels loose and water seeps underneath. What is the safest action?',
    },
    options: [
      {
        id: 'u5_gp3_report',
        label: {
          bn: 'নিজে না খুলে দায়িত্বপ্রাপ্ত বড়জন বা প্লাম্বার/টেকনিশিয়ানকে জানানো',
          en: 'Leave it alone and notify a qualified adult or plumber/technician',
        },
        isBest: true,
        feedback: {
          bn: 'সঠিক! কল খোলা বা মেরামতের চেষ্টা না করে অভিজ্ঞ ব্যক্তির সাহায্য নেওয়া নিরাপদ।',
          en: 'Correct! Reporting leaks safely prevents damage without risking improper disassembly.',
        },
      },
      {
        id: 'u5_gp3_disassemble',
        label: {
          bn: 'টুল দিয়ে নিজেই কল খুলে ঠিক করার চেষ্টা করা',
          en: 'Try to disassemble the tap yourself with tools',
        },
        isBest: false,
        feedback: {
          bn: 'না — প্রশিক্ষণ ছাড়া প্লাম্বিং খোলাখুলি করলে পানি লিক বা ক্ষতি বাড়তে পারে।',
          en: 'No — attempting plumbing disassembly without training can worsen leaks or damage.',
        },
      },
    ],
  },
];

export const U5_S01_SIMULATION_OPTIONS: CourseSimulationOption[] = [
  {
    id: 'u5_sim_cold_check',
    label: {
      bn: 'লিভার মিক্সারের নীল (ঠান্ডা) চিহ্ন দেখে হালকাভাবে উপরে তুলে নিরাপদ প্রবাহ পরীক্ষা করুন',
      en: 'Identify the blue (cold) mark on the lever mixer and gently lift to test flow',
    },
    npcReply: {
      bn: 'সঠিক অভ্যাস! অপরিচিত বেসিনে আগে ঠান্ডা (নীল) দিক দেখে ধীরে পানি ছাড়া নিরাপদ।',
      en: 'Smart habit! Starting gently on the blue (cold) side keeps splashes and surprises away.',
    },
    insight: {
      bn: 'এটি ব্যবহারের আগে পর্যবেক্ষণ করার বাস্তব বুদ্ধিমত্তা দেখায়।',
      en: 'Shows practical awareness: inspect markings before activating controls.',
    },
  },
  {
    id: 'u5_sim_sensor_wave',
    label: {
      bn: 'সেন্সর কলের নিচে গাঢ় জানালার সামনে হাত রেখে স্পর্শহীন প্রবাহ পর্যবেক্ষণ করুন',
      en: 'Hold hands calmly in front of the dark sensor window on the touchless tap',
    },
    npcReply: {
      bn: 'হ্যাঁ! স্পর্শ ছাড়াই সেন্সর কাজ করছে এবং হাত সরালে পানি বন্ধ হয়ে যায়।',
      en: 'Yes! No twisting needed — removing your hands automatically stops the stream.',
    },
    insight: {
      bn: 'পাবলিক জায়গায় পরিচ্ছন্নতা ও পানি সাশ্রয়ের জন্য সেন্সর কল কার্যকর।',
      en: 'Sensor taps support hygiene and water savings in shared public places.',
    },
  },
  {
    id: 'u5_sim_force_twist',
    label: {
      bn: 'জাম হওয়া টুইস্ট হ্যান্ডেল শক্তভাবে ঘোরানোর চেষ্টা করুন',
      en: 'Force a stiff twist handle harder until it spins',
    },
    npcReply: {
      bn: 'সতর্কতা: জোর করলে হ্যান্ডেল ভেঙে যেতে বা লিক হতে পারে। বড়জন বা প্লাম্বারকে জানান।',
      en: 'Caution: forcing a stuck handle can snap parts or cause leaks. Alert an adult or plumber.',
    },
    insight: {
      bn: 'সমস্যা দেখলে থেমে সাহায্য চাওয়াই নিরাপদ সিদ্ধান্ত।',
      en: 'Pausing and reporting a fault is safer than applying force.',
    },
  },
];

export const U5_S01_CHALLENGE: CourseChallenge = {
  context: {
    bn: 'পরিস্থিতি: একটি নতুন অফিস ভবনের বেসিনে কোনো ক্রস-হ্যান্ডেল নেই। নলের পাশে একটি বাঁকানো হ্যান্ডেল আছে এবং গোড়ায় লাল ও নীল রঙের ছোট ডট দেখা যাচ্ছে।',
    en: 'Scenario: At an unfamiliar office washbasin, there is no cross-handle. Instead there is one smooth top lever and small red and blue dots on the collar.',
  },
  options: [
    {
      id: 'u5_ch_mixer',
      label: {
        bn: 'এটি একটি সিঙ্গেল-লিভার মিক্সার কল; আগে নীল (ঠান্ডা) দিকে রেখে ধীরে তুলব।',
        en: 'It is a single-lever mixer tap; tilt toward blue (cold) and lift gently.',
      },
      isBest: true,
      result: {
        bn: 'সঠিক! আপনি লিভার ও রঙিন চিহ্ন দেখে সঠিকভাবে কলটি শনাক্ত করেছেন।',
        en: 'Correct! You identified both the lever control and hot/cold visual indicators.',
      },
    },
    {
      id: 'u5_ch_sensor',
      label: {
        bn: 'এটি সেন্সর কল; লিভারে হাত না দিয়ে অপেক্ষা করব।',
        en: 'It is a touchless sensor tap; wait without checking the lever.',
      },
      isBest: false,
      result: {
        bn: 'সেন্সর কলে লিভার বা লাল/নীল রঙের ডটসহ সাধারণত মিক্সার কন্ট্রোল থাকে না।',
        en: 'Sensor taps do not carry a top manual lever handle.',
      },
    },
    {
      id: 'u5_ch_open_red',
      label: {
        bn: 'সরাসরি লাল চিহ্নের দিকে পুরোপুরি খুলে দেব।',
        en: 'Push fully toward the red dot immediately.',
      },
      isBest: false,
      result: {
        bn: 'নিরাপদ নয় — লাল চিহ্ন সাধারণত গরম পানির দিক নির্দেশ করে।',
        en: 'Not safe — red markings generally indicate the hot-water side.',
      },
    },
  ],
};

export const U5_S01_MASTERY_QUESTIONS: CourseMasteryQuestion[] = [
  {
    id: 'u5_m_q1',
    prompt: {
      bn: 'নিচের কোন কলটি স্পর্শ না করেই শুধু হাতের নড়াচড়া শনাক্ত করে চালু হয়?',
      en: 'Which tap type starts water flow automatically without touching any handle or lever?',
    },
    options: [
      { id: 'u5_m1_sensor', label: { bn: 'সেন্সর কল (Touchless Sensor Tap)', en: 'Touchless sensor tap' }, isCorrect: true },
      { id: 'u5_m1_twist', label: { bn: 'টুইস্ট-হ্যান্ডেল কল', en: 'Traditional twist-handle tap' }, isCorrect: false },
      { id: 'u5_m1_lever', label: { bn: 'সিঙ্গেল-লিভার মিক্সার কল', en: 'Single-lever mixer tap' }, isCorrect: false },
    ],
    explanation: {
      bn: 'সেন্সর কলের নিচে বা সামনে থাকা গাঢ় জানালা হাতের উপস্থিতি শনাক্ত করে।',
      en: 'Sensor taps use an optical infrared window to detect nearby hands.',
    },
  },
  {
    id: 'u5_m_q2',
    prompt: {
      bn: 'মিক্সার কলে নীল ও লাল চিহ্ন সাধারণত কী নির্দেশ করে?',
      en: 'On a mixer tap, what do blue and red markings usually indicate?',
    },
    options: [
      { id: 'u5_m2_temp', label: { bn: 'নীল = ঠান্ডা পানি, লাল = গরম পানি', en: 'Blue = cold water, red = hot water' }, isCorrect: true },
      { id: 'u5_m2_speed', label: { bn: 'নীল = দ্রুত, লাল = ধীর প্রবাহ', en: 'Blue = fast flow, red = slow flow' }, isCorrect: false },
    ],
    explanation: {
      bn: 'সতর্কতার জন্য ব্যবহারের আগে সবসময় নীল (ঠান্ডা) দিক থেকে ধীরে শুরু করা উচিত।',
      en: 'Always inspect the color dots and begin carefully toward the cold (blue) side.',
    },
  },
  {
    id: 'u5_m_q3',
    prompt: {
      bn: 'কলের স্পাউট ও অ্যারেটরের মধ্যে মূল পার্থক্য কী?',
      en: 'What is the difference between a spout and an aerator?',
    },
    options: [
      {
        id: 'u5_m3_diff',
        label: {
          bn: 'স্পাউট হলো মূল নল যেখান দিয়ে পানি আসে, আর অ্যারেটর হলো মুখে থাকা জালি যা ছিটকানো কমায়।',
          en: 'The spout channels water out; the aerator is the mesh tip that mixes air to reduce splashing.',
        },
        isCorrect: true,
      },
      {
        id: 'u5_m3_same',
        label: { bn: 'দুটোই একই জিনিস এবং বিদ্যুৎ চালায়।', en: 'They are identical electrical components.' },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'স্পাউট পানির পথ এবং অ্যারেটর তার ডগায় থাকা ছোট পানি-সাশ্রয়ী ছাঁকনি।',
      en: 'The spout is the outlet pipe; the aerator sits inside the nozzle tip.',
    },
  },
  {
    id: 'u5_m_q4',
    prompt: {
      bn: 'কখন একজন অভিজ্ঞ বড়জন বা প্লাম্বার/টেকনিশিয়ানকে জানানো উচিত?',
      en: 'When should you notify a qualified adult or plumber/technician?',
    },
    options: [
      {
        id: 'u5_m4_leak',
        label: {
          bn: 'বেস আলগা থাকলে, কল বন্ধের পরও পানি লিক করলে বা সেন্সর কাজ না করলে',
          en: 'When the base wobbles, water leaks after closing, or a sensor tap stops responding',
        },
        isCorrect: true,
      },
      {
        id: 'u5_m4_never',
        label: { bn: 'কখনো না; নিজেই খুলে ফেলা উচিত', en: 'Never; always open and repair it yourself' },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'নিরাপদ পর্যবেক্ষণ ও সময়মতো জানানো বড় ক্ষতি ও দুর্ঘটনা এড়ায়।',
      en: 'Recognizing problems early and calling qualified help keeps everyone safe.',
    },
  },
];

export const U5_S01_ADAPTIVE_SCENARIO: CourseAdaptiveScenario = {
  context: {
    bn: 'নতুন পরিবেশ (হাসপাতালের বেসিন): আপনি এমন একটি লম্বা উঁচু-আর্কের কল দেখলেন যেখানে কোনো ঘোরানোর নব নেই এবং নলের ঠিক নিচে ছোট কালো কাঁচের মতো জানালা আছে। পাশে একটি সতর্কবার্তা লেখা আছে: "অযথা স্পর্শ করবেন না।"',
    en: 'Unfamiliar Setting (Hospital Washbasin): You encounter a tall arched spout with no twisting knob and no top lever, plus a small dark glass window beneath the spout beside a "Hands-free wash" sign.',
  },
  options: [
    {
      id: 'u5_ad_sensor_correct',
      label: {
        bn: 'এটি স্পর্শহীন সেন্সর কল — হাত কালো জানালার সামনে ধরলে পানি আসবে; কাজ না করলে স্টাফকে জানাব।',
        en: 'Recognize it as a touchless sensor tap — position hands in front of the dark window, and notify staff if it does not respond.',
      },
      isCorrect: true,
      feedback: {
        bn: 'দারুণ অভিযোজন! ভিন্ন আকার ও নতুন পরিবেশেও সেন্সর অংশটি দেখে সঠিকভাবে বুঝতে পেরেছেন।',
        en: 'Strong transfer! Even with a taller spout shape in a clinic, you spotted the sensor window and safe fallback.',
      },
    },
    {
      id: 'u5_ad_pull_spout',
      label: {
        bn: 'স্পাউটটা টেনে বা ঘুরিয়ে পানি চালু করার চেষ্টা করব।',
        en: 'Pull or twist the spout firmly until water comes out.',
      },
      isCorrect: false,
      feedback: {
        bn: 'নল (স্পাউট) জোর করে ঘোরানো বা টানা উচিত নয়; এতে ফিটিং ক্ষতিগ্রস্ত হতে পারে।',
        en: 'Never pull or twist a fixed spout; that can loosen or break the fitting.',
      },
    },
  ],
};
