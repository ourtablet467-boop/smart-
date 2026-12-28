import type {
  CourseAdaptiveScenario,
  CourseChallenge,
  CourseConcept,
  CourseGuidedExercise,
  CourseMasteryQuestion,
  CourseSimulationOption,
  CourseVisualNode,
  LearningStageId,
} from '../types/domain';

export const U3_S06_SKILL_ID = 'U3-S06';
export const U3_S06_XP_REWARD = 150;
export const U3_S06_MIN_RECORDING_SEC = 3;

export const U3_S06_ORDERED_STAGES: LearningStageId[] = [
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

export const U3_S06_INTRO_POINTS = [
  {
    title: { bn: 'পড়া বনাম তথ্য পৌঁছে দেওয়া', en: 'Reading vs Communicating' },
    body: {
      bn: 'শব্দ মুখস্থ পড়ে যাওয়া মানেই যোগাযোগ নয়; মূল কথা শ্রোতা সহজে বুঝতে পারলে ও মনে রাখতে পারলেই পরিবেশন সফল হয়।',
      en: 'Simply reading words aloud is not communicating. Delivery succeeds when the listener absorbs the key facts clearly.',
    },
  },
  {
    title: { bn: 'নাটকীয়তার চেয়ে স্পষ্টতা বড়', en: 'Clarity Beats Theatrics' },
    body: {
      bn: 'কোনো নির্দিষ্ট ব্যক্তির কণ্ঠস্বর নকল করা বা ভারী গলা বানানোর দরকার নেই। স্পষ্ট উচ্চারণ, বিরতি ও ধারাবাহিকতাই আসল শক্তি।',
      en: 'You never need to force a deep voice or imitate any real person. Clear grouping, steady pacing, and accuracy matter far more.',
    },
  },
  {
    title: { bn: 'শ্রোতাকে মাথায় রাখা', en: 'Know Your Listener' },
    body: {
      bn: 'শ্রোতা কী আগে জানতে চান (কী, কখন, কোথায় ও কী করতে হবে) তা বুঝে তথ্য সাজালে বক্তব্য তাৎক্ষণিকভাবে কার্যকর হয়।',
      en: 'Organizing facts around what the audience needs first (what, when, where, next step) makes every briefing easier to follow.',
    },
  },
];

export const U3_S06_PRESENTATION_NODES: CourseVisualNode[] = [
  {
    id: 'opening',
    step: 1,
    label: { bn: 'শুরু (Opening)', en: 'Opening' },
    example: {
      bn: '“একটি সংক্ষিপ্ত এলাকাভিত্তিক ঘোষণা।” (শ্রোতার মনোযোগ স্থির করে)',
      en: '“Here is a short community update for Block B.” (Sets context immediately.)',
    },
  },
  {
    id: 'main_info',
    step: 2,
    label: { bn: 'মূল তথ্য (Main Info)', en: 'Main Information' },
    example: {
      bn: '“আগামীকাল সকাল ৮টা থেকে দুপুর ১২টা পর্যন্ত পানির লাইন রক্ষণাবেক্ষণ চলবে।”',
      en: '“Water maintenance runs tomorrow from 8 AM to 12 PM.”',
    },
  },
  {
    id: 'details',
    step: 3,
    label: { bn: 'সহায়ক বিবরণ (Details)', en: 'Supporting Details' },
    example: {
      bn: '“এই সময়ে সরবরাহ সাময়িকভাবে বন্ধ থাকবে; তবে দুপুরের পর স্বাভাবিক হওয়ার কথা।”',
      en: '“Supply will pause during those four hours and is expected to resume after noon.”',
    },
  },
  {
    id: 'conclusion',
    step: 4,
    label: { bn: 'স্পষ্ট সমাপ্তি (Conclusion)', en: 'Clear Conclusion' },
    example: {
      bn: '“তাই আজ রাতেই প্রয়োজনীয় পানি সংগ্রহ করে রাখুন। ধন্যবাদ।”',
      en: '“Please store needed water tonight. Thank you for listening.”',
    },
  },
];

export const U3_S06_CONCEPTS: CourseConcept[] = [
  {
    id: 'articulation',
    name: { bn: '১. স্পষ্ট উচ্চারণ (Articulation)', en: '1. Clear Articulation' },
    definition: {
      bn: 'প্রতিটি শব্দের শুরু ও শেষ পরিষ্কারভাবে বলা যাতে শব্দগুলো জড়িয়ে না যায়।',
      en: 'Giving word endings and consonants clean definition so words do not blur together.',
    },
    example: {
      bn: 'তাড়াহুড়ো না করে “আটটা থেকে বারোটা” পরিষ্কারভাবে আলাদা করুন।',
      en: 'Separate “eight AM to twelve PM” clearly instead of rushing the numbers.',
    },
  },
  {
    id: 'pace',
    name: { bn: '২. ভারসাম্যপূর্ণ গতি (Speech Pace)', en: '2. Controlled Speech Pace' },
    definition: {
      bn: 'এমন গতিতে বলা যাতে শ্রোতা তথ্যটি বোঝার ও মনে রাখার সময় পান।',
      en: 'Speaking fast enough to stay engaging, yet slow enough for listeners to track facts.',
    },
    example: {
      bn: 'তারিখ, সময় ও সংখ্যা বলার সময় গতি সামান্য কমান।',
      en: 'Ease your pace slightly when saying dates, times, or amounts.',
    },
  },
  {
    id: 'pauses',
    name: { bn: '৩. সচেতন বিরতি (Intentional Pauses)', en: '3. Intentional Pauses' },
    definition: {
      bn: 'গুরুত্বপূর্ণ বাক্যের আগে বা পরে ১ সেকেন্ড থামলে তথ্যটির গুরুত্ব বোঝা যায়।',
      en: 'Brief silence lets a key point land and prevents filler words.',
    },
    example: {
      bn: '“আগামীকাল সকাল ৮টায়... [বিরতি] ...পানি সরবরাহ বন্ধ থাকবে।”',
      en: '“Starting tomorrow at 8 AM... [pause] ...water supply will pause.”',
    },
  },
  {
    id: 'emphasis',
    name: { bn: '৪. গুরুত্ব প্রদান (Emphasis)', en: '4. Natural Emphasis' },
    definition: {
      bn: 'পুরো বাক্য একটানা না বলে মূল শব্দটির ওপর হালকা জোর দেওয়া।',
      en: 'Lightly stressing decision-making words (e.g., “tomorrow”, “unchanged”).',
    },
    example: {
      bn: '“ভাড়া অপরিবর্তিত থাকবে, শুধু সময় ১০ মিনিট বাড়তে পারে।”',
      en: '“Fares stay UNCHANGED; only travel time adds ten minutes.”',
    },
  },
  {
    id: 'grouping',
    name: { bn: '৫. বাক্য-বিভাজন (Phrase Grouping)', en: '5. Sentence & Phrase Grouping' },
    definition: {
      bn: 'লম্বা বাক্যকে অর্থপূর্ণ ছোট অংশে ভাগ করে বলা।',
      en: 'Breaking long sentences into meaningful chunks so breathing and comprehension stay easy.',
    },
    example: {
      bn: '“নতুন সময় / শুক্রবার বিকেল ৩টা থেকে ৭টা / রিডিং রুমে।”',
      en: '“New hours / Friday three to seven PM / in the main reading room.”',
    },
  },
  {
    id: 'breath',
    name: { bn: '৬. শ্বাস-প্রশ্বাস সচেতনতা (Breath Awareness)', en: '6. Breath Awareness' },
    definition: {
      bn: 'কমা বা দাঁড়ির কাছে স্বাভাবিকভাবে শ্বাস নিলে বাক্যের শেষে কণ্ঠ দুর্বল হয় না।',
      en: 'Taking calm breaths at natural breaks keeps the ends of sentences steady.',
    },
    example: {
      bn: 'এক শ্বাসে ৩টি বাক্য শেষ করার চেষ্টা না করে স্বাভাবিক বিরতি নিন।',
      en: 'Avoid forcing three clauses into a single rushed breath.',
    },
  },
  {
    id: 'neutral',
    name: { bn: '৭. নিরপেক্ষ পরিবেশন (Neutral Tone)', en: '7. Neutral Delivery' },
    definition: {
      bn: 'তথ্যমূলক ঘোষণায় অতিরঞ্জিত আবেগ বা ভয় না দেখিয়ে শান্তভাবে তথ্য দেওয়া।',
      en: 'Keeping announcements steady and trustworthy instead of dramatic or alarmist.',
    },
    example: {
      bn: '“বড় বিপদ আসছে!” না বলে বলুন “রক্ষণাবেক্ষণের জন্য ৪ ঘণ্টা পানি বন্ধ থাকবে।”',
      en: 'Say “Service pauses for 4 hours for maintenance” instead of sensational phrasing.',
    },
  },
  {
    id: 'fact_opinion',
    name: { bn: '৮. তথ্য বনাম মতামত (Fact vs Opinion)', en: '8. Fact vs Opinion' },
    definition: {
      bn: 'যাচাইকৃত তথ্যের সাথে নিজের অনুমান মিশিয়ে না ফেলা।',
      en: 'Separating verified information cleanly from guesses or personal opinions.',
    },
    example: {
      bn: '“সময় লাগবে ১০ মিনিট” হলো তথ্য; “কর্তৃপক্ষ কখনোই ঠিক করে না” হলো মতামত।',
      en: '“The detour adds 10 minutes” is a fact; “no one ever plans properly” is an opinion.',
    },
  },
  {
    id: 'concise',
    name: { bn: '৯. সংক্ষিপ্ততা (Conciseness)', en: '9. Conciseness' },
    definition: {
      bn: 'অপ্রয়োজনীয় পুনরাবৃত্তি বাদ দিয়ে মূল তথ্য কম শব্দে প্রকাশ করা।',
      en: 'Removing filler intros and repetition while preserving essential facts.',
    },
    example: {
      bn: '“আপনারা সবাই জানেন...” বাদ দিয়ে সরাসরি ঘোষণা শুরু করুন।',
      en: 'Drop filler like “As we all know in these modern times...” and lead directly.',
    },
  },
  {
    id: 'clear_ending',
    name: { bn: '১০. স্পষ্ট সমাপ্তি (Clear Endings)', en: '10. Clear Endings' },
    definition: {
      bn: 'হঠাৎ থেমে না গিয়ে একটি পরিষ্কার শেষ বাক্য বা করণীয় দিয়ে বক্তব্য শেষ করা।',
      en: 'Finishing cleanly on a purposeful takeaway rather than trailing off.',
    },
    example: {
      bn: '“বিস্তারিত তথ্য নিচতলার নোটিশ বোর্ডে দেওয়া আছে।”',
      en: '“Full details are posted at the ground-floor notice board.”',
    },
  },
];

export const U3_S06_GUIDED_EXERCISES: CourseGuidedExercise[] = [
  {
    id: 'u3_gp_1',
    scenario: {
      bn: 'কোন বাক্য-বিভাজনটি (Phrase Grouping) শুনতে সবচেয়ে পরিষ্কার?',
      en: 'Which phrase grouping makes a schedule announcement easiest to follow?',
    },
    options: [
      {
        id: 'u3_gp1_clear',
        label: {
          bn: '“শনিবার সকাল ১০টায় / অডিটোরিয়ামে / ক্যারিয়ার ওয়ার্কশপ অনুষ্ঠিত হবে।”',
          en: '“Saturday at 10 AM / in Hall A / the career workshop will begin.”',
        },
        isBest: true,
        feedback: {
          bn: 'সঠিক! সময়, স্থান ও বিষয় আলাদা ছোট অংশে ভাগ থাকায় মনে রাখা সহজ।',
          en: 'Right! Separating time, place, and event into clean chunks aids memory.',
        },
      },
      {
        id: 'u3_gp1_rushed',
        label: {
          bn: '“শনিবারসকাল১০টায়অডিটোরিয়ামেক্যারিয়ারওয়ার্কশপএকটানা...”',
          en: '“SaturdaytenamhallAcareerworkshopbeginswithnobreaks...”',
        },
        isBest: false,
        feedback: {
          bn: 'বিরতি ছাড়া একটানা বললে শ্রোতা সময় বা স্থান ধরতে পারবেন না।',
          en: 'Without pauses between chunks, listeners easily miss the time or location.',
        },
      },
    ],
  },
  {
    id: 'u3_gp_2',
    scenario: {
      bn: 'কোন জায়গায় ছোট বিরতি (Pause) দিলে অর্থ সবচেয়ে স্পষ্ট হয়?',
      en: 'Where does a brief pause add the most clarity in this update?',
    },
    options: [
      {
        id: 'u3_gp2_key',
        label: {
          bn: '“বাসের সময় ১০ মিনিট বাড়তে পারে... [বিরতি] ...তবে ভাড়া অপরিবর্তিত থাকবে।”',
          en: '“Travel time may rise by 10 minutes... [pause] ...however, fares stay unchanged.”',
        },
        isBest: true,
        feedback: {
          bn: 'সঠিক! পরিবর্তনের পর বিরতি দিলে শ্রোতা পরের নিশ্চয়তামূলক তথ্যটি ভালোভাবে শোনেন।',
          en: 'Correct! Pausing before the reassurance makes the contrast stand out.',
        },
      },
      {
        id: 'u3_gp2_midword',
        label: {
          bn: '“ভাড়া অ... [বিরতি] ...পরিবর্তিত থাকবে।”',
          en: '“Fares stay un... [pause] ...changed.”',
        },
        isBest: false,
        feedback: {
          bn: 'শব্দের মাঝখানে বিরতি দিলে শ্রোতা বিভ্রান্ত হন।',
          en: 'Breaking inside a word disrupts comprehension.',
        },
      },
    ],
  },
  {
    id: 'u3_gp_3',
    scenario: {
      bn: 'নিচের কোন শুরুর লাইনটি সবচেয়ে সংক্ষিপ্ত ও তথ্যভিত্তিক?',
      en: 'Which opening line is the most concise and informative?',
    },
    options: [
      {
        id: 'u3_gp3_concise',
        label: {
          bn: '“ব্লক-বি তে আগামীকাল সকাল ৮টা থেকে দুপুর ১২টা পর্যন্ত পানি বন্ধ থাকবে।”',
          en: '“Water supply in Block B pauses tomorrow from 8 AM to 12 PM.”',
        },
        isBest: true,
        feedback: {
          bn: 'দারুণ! অপ্রয়োজনীয় ভূমিকা ছাড়াই মূল তথ্য প্রথম বাক্যেই এসেছে।',
          en: 'Well done! Key facts arrive immediately without filler.',
        },
      },
      {
        id: 'u3_gp3_filler',
        label: {
          bn: '“আসলে আপনারা সবাই জানেন পানি আমাদের জীবনে খুব দরকারি, তাই আজ একটি লম্বা কথা বলছি...”',
          en: '“As we all know water is very important for life so let me start with a long background...”',
        },
        isBest: false,
        feedback: {
          bn: 'লম্বা ভূমিকা জরুরি তথ্যকে দেরিতে আনে।',
          en: 'Filler intros delay the urgent information listeners actually need.',
        },
      },
    ],
  },
  {
    id: 'u3_gp_4',
    scenario: {
      bn: 'কোনটি যাচাইকৃত তথ্য, মতামত নয়?',
      en: 'Which statement keeps verified fact separate from opinion?',
    },
    options: [
      {
        id: 'u3_gp4_fact',
        label: {
          bn: '“বিজ্ঞপ্তি অনুযায়ী লাইব্রেরি শুক্রবার বিকেল ৩টা থেকে ৭টা পর্যন্ত খোলা থাকবে।”',
          en: '“According to the notice, the library opens Fridays from 3 PM to 7 PM.”',
        },
        isBest: true,
        feedback: {
          bn: 'সঠিক! এতে স্পষ্ট সূত্র ও নির্দিষ্ট তথ্য আছে, কোনো অপ্রমাণিত অনুমান নেই।',
          en: 'Correct! It cites the notice and states the concrete hours neutrally.',
        },
      },
      {
        id: 'u3_gp4_opinion',
        label: {
          bn: '“এটা নিঃসন্দেহে সবচেয়ে অসাধারণ সিদ্ধান্ত, সবাই অবশ্যই আসবে।”',
          en: '“This is obviously the best decision ever and everyone will definitely show up.”',
        },
        isBest: false,
        feedback: {
          bn: 'এটি ব্যক্তিগত মতামত ও অনুমান — নিরপেক্ষ সংবাদ পরিবেশনের উপযোগী নয়।',
          en: 'That is subjective opinion and unverified prediction.',
        },
      },
    ],
  },
];

export const U3_S06_SIMULATION_OPTIONS: CourseSimulationOption[] = [
  {
    id: 'u3_sim_presenter',
    label: {
      bn: 'দ্য প্রেজেন্টার — নিরপেক্ষ ও সংক্ষিপ্ত তথ্য পরিবেশন (প্রস্তাবিত)',
      en: 'The Presenter — Neutral, concise information delivery (Recommended)',
    },
    npcReply: {
      bn: 'চমৎকার পছন্দ! শুরু → মূল তথ্য → বিবরণ → সমাপ্তি মেনে রেকর্ড করুন।',
      en: 'Great match! Structure your recording as Opening → Main Info → Details → Clear Close.',
    },
    insight: {
      bn: 'শ্রোতার সময় বাঁচাতে প্রথম বাক্যেই মূল বিষয়টি পরিষ্কার রাখুন।',
      en: 'Lead with the core update so listeners grasp the point immediately.',
    },
  },
  {
    id: 'u3_sim_educator',
    label: {
      bn: 'দ্য এডুকেটর — উদাহরণসহ সহজ ব্যাখ্যা',
      en: 'The Educator — Simple explanation with an analogy',
    },
    npcReply: {
      bn: 'ভালো অনুশীলন! অপরিচিত কোনো শব্দ থাকলে পরিচিত উদাহরণ দিয়ে ব্যাখ্যা করুন।',
      en: 'Good practice! Replace jargon with one clear everyday example.',
    },
    insight: {
      bn: 'জটিল তথ্য সহজ করতে বাক্য ছোট রাখুন এবং মাঝে বিরতি দিন।',
      en: 'Keep sentences short and insert brief pauses between steps.',
    },
  },
  {
    id: 'u3_sim_speaker',
    label: {
      bn: 'দ্য স্পিকার — যুক্তি ও ভারসাম্যপূর্ণ সমাধান',
      en: 'The Speaker — Balanced reasoning & clear takeaway',
    },
    npcReply: {
      bn: 'উপযোগী! মূল অবস্থানের পাশাপাশি অন্য দিকের বাস্তব সীমাবদ্ধতাকেও সম্মান জানান।',
      en: 'Solid angle! Pair your main reason with one respectful trade-off.',
    },
    insight: {
      bn: 'তথ্যের ওপর দাঁড়িয়ে শান্তভাবে যুক্তি দিলে বিশ্বাসযোগ্যতা বাড়ে।',
      en: 'Calm evidence builds trust far better than exaggeration.',
    },
  },
];

export const U3_S06_CHALLENGE: CourseChallenge = {
  context: {
    bn: 'তাৎক্ষণিক চ্যালেঞ্জ (কাল্পনিক বিজ্ঞপ্তি): শহরের একটি ফুটওভার ব্রিজ আগামী দুই দিন রঙ ও মেরামতের জন্য বন্ধ থাকবে। পথচারীদের বিকল্প হিসেবে ৫০ মিটার দক্ষিণের জেব্রা ক্রসিং ব্যবহার করতে হবে এবং সেখানে ট্রাফিক সহায়ক উপস্থিত থাকবেন। কোন ক্রমে বললে সবচেয়ে নিরাপদ ও পরিষ্কার হবে?',
    en: 'Unpredictable fictional notice: A footbridge closes for two days of repainting and repair. Pedestrians should use the zebra crossing 50m south, where a traffic assistant will help. Which delivery order is clearest?',
  },
  options: [
    {
      id: 'u3_ch_structured',
      label: {
        bn: '১) ব্রিজ বন্ধ থাকার তথ্য → ২) কতদিন বন্ধ → ৩) বিকল্প জেব্রা ক্রসিং (৫০ মি. দক্ষিণে) → ৪) সহায়ক থাকার নিশ্চয়তা ও সতর্ক থাকার অনুরোধ।',
        en: '1) Closure alert → 2) Duration (2 days) → 3) Alternative crossing (50m south) → 4) Assistant on site & safe closing.',
      },
      isBest: true,
      result: {
        bn: 'সঠিক! পথচারী প্রথমেই জানতে পারেন সমস্যা কী, তারপর কতদিন ও নিরাপদ বিকল্প কী।',
        en: 'Spot on! Listeners learn what changed, for how long, and the exact safe route.',
      },
    },
    {
      id: 'u3_ch_dramatic',
      label: {
        bn: '“অত্যন্ত উদ্বেগের সাথে জানাচ্ছি!” বলে শুরু করে দীর্ঘ ইতিহাস বলা ও শেষে মাত্র ব্রিজ বন্ধের কথা বলা।',
        en: 'Open dramatically about “major disruption”, share background history, and mention the closure only at the end.',
      },
      isBest: false,
      result: {
        bn: 'নাটকীয় ভূমিকা মানুষকে অযথা উদ্বিগ্ন করে এবং জরুরি নির্দেশনা আড়াল করে।',
        en: 'Alarmist openings cause unnecessary worry and bury the practical route.',
      },
    },
  ],
};

export const U3_S06_MASTERY_QUESTIONS: CourseMasteryQuestion[] = [
  {
    id: 'u3_m_q1',
    prompt: {
      bn: 'তথ্যমূলক উপস্থাপনার সঠিক কাঠামো কোনটি?',
      en: 'What is the clearest structure for an informative delivery?',
    },
    options: [
      {
        id: 'u3_m1_order',
        label: {
          bn: 'শুরু → মূল তথ্য → সহায়ক বিবরণ → স্পষ্ট সমাপ্তি',
          en: 'Opening → Main Information → Supporting Details → Clear Conclusion',
        },
        isCorrect: true,
      },
      {
        id: 'u3_m1_random',
        label: {
          bn: 'লম্বা গল্প → ব্যক্তিগত মতামত → এলোমেলো বিবরণ → হঠাৎ শেষ',
          en: 'Long story → Personal opinion → Random details → Abrupt stop',
        },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'শ্রোতা প্রথমেই মূল তথ্য পেলে পরের বিবরণগুলো সহজেই মিলিয়ে নিতে পারেন।',
      en: 'Leading with the core fact helps listeners anchor every follow-up detail.',
    },
  },
  {
    id: 'u3_m_q2',
    prompt: {
      bn: 'ভালো সংবাদ-শৈলীর উপস্থাপনায় কোনটি সবচেয়ে গুরুত্বপূর্ণ?',
      en: 'Which quality matters most in presenter-style delivery?',
    },
    options: [
      {
        id: 'u3_m2_clarity',
        label: {
          bn: 'স্পষ্ট উচ্চারণ, নিরপেক্ষ তথ্য ও নিয়ন্ত্রিত বিরতি',
          en: 'Clear articulation, accurate neutrality, and intentional pauses',
        },
        isCorrect: true,
      },
      {
        id: 'u3_m2_pitch',
        label: {
          bn: 'একজন নির্দিষ্ট জনপ্রিয় ব্যক্তির কণ্ঠ বা ভারী গলা নকল করা',
          en: 'Forcing a deep pitch or imitating a famous broadcaster',
        },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'কোনো নির্দিষ্ট পিচ বা উচ্চারণ নকল নয় — নিজের স্বাভাবিক কণ্ঠে স্পষ্টতাই মূল লক্ষ্য।',
      en: 'Transferable clarity and pacing matter — never copying someone’s voice or pitch.',
    },
  },
  {
    id: 'u3_m_q3',
    prompt: {
      bn: 'সময়, তারিখ বা নম্বর বলার সময় কী করা উচিত?',
      en: 'How should you handle dates, times, and numbers while speaking?',
    },
    options: [
      {
        id: 'u3_m3_slow',
        label: {
          bn: 'গতি সামান্য কমিয়ে পরিষ্কারভাবে আলাদা করে বলা ও ছোট বিরতি নেওয়া',
          en: 'Ease pace slightly, articulate cleanly, and pause briefly',
        },
        isCorrect: true,
      },
      {
        id: 'u3_m3_rush',
        label: {
          bn: 'যত দ্রুত সম্ভব পড়ে ফেলা',
          en: 'Speed through them so the briefing finishes faster',
        },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'সংখ্যাগুলো দ্রুত বললে শ্রোতার ভুল শোনার ঝুঁকি সবচেয়ে বেশি থাকে।',
      en: 'Numbers are easy to mishear when rushed; a brief slowdown prevents errors.',
    },
  },
  {
    id: 'u3_m_q4',
    prompt: {
      bn: 'বাস্তব তথ্য উপস্থাপনের সময় মতামত বা অনুমান কীভাবে সামলানো উচিত?',
      en: 'How should unverified assumptions be treated in an informative update?',
    },
    options: [
      {
        id: 'u3_m4_separate',
        label: {
          bn: 'যাচাইকৃত তথ্য থেকে আলাদা রাখা বা অপ্রমাণিত দাবি বাদ দেওয়া',
          en: 'Keep them separate from verified facts or omit unsupported claims',
        },
        isCorrect: true,
      },
      {
        id: 'u3_m4_mix',
        label: {
          bn: 'নিশ্চিত সত্যের মতো আত্মবিশ্বাসের সাথে মিশিয়ে বলা',
          en: 'Blend them confidently as if they were confirmed facts',
        },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'তথ্য ও অনুমানের সীমারেখা স্পষ্ট রাখা পেশাদার বিশ্বাসযোগ্যতার ভিত্তি।',
      en: 'Separating evidence from guesses protects accuracy and listener trust.',
    },
  },
];

export const U3_S06_ADAPTIVE_SCENARIO: CourseAdaptiveScenario = {
  context: {
    bn: 'নতুন পরিস্থিতি: একজন নতুন ব্যবহারকারীকে ৩০ সেকেন্ডে সংক্ষেপে বোঝাতে হবে কীভাবে বাসায় একটি মোবাইল রিচার্জ বা ইউটিলিটি বিল পরিশোধের রসিদ (Receipt) সংরক্ষণ ও যাচাই করতে হয়। কোন কৌশলটি আপনার শেখা মূলনীতি সবচেয়ে ভালোভাবে প্রয়োগ করে?',
    en: 'New context: Explain in 30 seconds to a beginner how to check and save a utility bill payment receipt cleanly. Which approach best transfers the delivery principles?',
  },
  options: [
    {
      id: 'u3_ad_transfer',
      label: {
        bn: 'সংক্ষিপ্ত উদ্দেশ্য বলে শুরু → ৩টি স্পষ্ট ধাপ (তারিখ, পরিমাণ ও ট্রানজ্যাকশন আইডি দেখা) → ছোট বিরতি → নিরাপদে সংরক্ষণের এক বাক্যের সমাপ্তি।',
        en: 'Brief goal opening → 3 clear steps (check date, amount, transaction ID) with short pauses → crisp one-line saving takeaway.',
      },
      isCorrect: true,
      feedback: {
        bn: 'চমৎকার! আপনি সংবাদ-উপস্থাপনার কাঠামো, বিরতি ও সংক্ষিপ্ততা নতুন একটি ব্যবহারিক বিষয়ে সঠিকভাবে প্রয়োগ করেছেন।',
        en: 'Excellent! You transferred structure, pacing, and concise closing to a brand-new everyday topic.',
      },
    },
    {
      id: 'u3_ad_ramble',
      label: {
        bn: 'রসিদ নিয়ে দীর্ঘ ব্যক্তিগত গল্প বলে মূল ধাপগুলো ছাড়াই শেষ করা।',
        en: 'Tell a rambling personal story about bills and end without listing the concrete checks.',
      },
      isCorrect: false,
      feedback: {
        bn: 'মূল ধাপ ও স্পষ্ট সমাপ্তি না থাকায় নতুন ব্যবহারকারী করণীয়টি বুঝতে পারবেন না।',
        en: 'Without concrete steps and a clear takeaway, a beginner cannot act on the explanation.',
      },
    },
  ],
};
