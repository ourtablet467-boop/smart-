import type { LearningStageId, LocalizedText } from '../types/domain';

export const U1_S04_SKILL_ID = 'U1-S04';
export const U1_S04_XP_REWARD = 120;

export const U1_S04_ORDERED_STAGES: LearningStageId[] = [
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

export const U1_S04_INTRO_POINTS: Array<{ title: LocalizedText; body: LocalizedText }> = [
  {
    title: { bn: 'ভালো প্রশ্ন অনিশ্চয়তা কমায়', en: 'Good Questions Reduce Uncertainty' },
    body: {
      bn: 'বাংলাদেশে দোকানে, অফিসে বা বিশ্ববিদ্যালয়ে অস্পষ্ট তথ্যের ভিত্তিতে সিদ্ধান্ত না নিয়ে সঠিক প্রশ্ন করলে ভুল বোঝাবুঝি ও আর্থিক ক্ষতি কমে।',
      en: 'Whether at a local shop, office desk, or university seminar, clear questions prevent costly assumptions and misunderstandings.',
    },
  },
  {
    title: { bn: 'মনোযোগ দিয়ে শোনা ছাড়া ফলো-আপ হয় না', en: 'Listening Precedes Useful Follow-ups' },
    body: {
      bn: 'পরবর্তী প্রশ্নটি অবশ্যই অন্যজনের উত্তরের ওপর ভিত্তি করে তৈরি হতে হবে — মুখস্থ তালিকা নয়।',
      en: 'A strong follow-up builds directly on what the other person just said — not a rigid checklist.',
    },
  },
  {
    title: { bn: 'প্রাসঙ্গিক বনাম অপ্রাসঙ্গিক প্রশ্ন', en: 'Relevant vs Irrelevant Questions' },
    body: {
      bn: 'দোকানে সাবান কেনার সময় দাম, ওজন ও মেয়াদ প্রাসঙ্গিক; কিন্তু "গতকাল বৃষ্টি হয়েছিল কি?" অনিশ্চয়তা কমায় না।',
      en: 'Asking about net weight and expiry reduces risk; unrelated small talk does not clarify your decision.',
    },
  },
];

export const U1_S04_FLOW_NODES: Array<{
  id: string;
  step: number;
  label: LocalizedText;
  example: LocalizedText;
}> = [
  {
    id: 'context',
    step: 1,
    label: { bn: 'প্রেক্ষাপট (Context)', en: 'Conversation Context' },
    example: { bn: 'দোকানে ৩ ধরনের সাবান দেখছেন।', en: 'Comparing 3 soap options on a shelf.' },
  },
  {
    id: 'initial',
    step: 2,
    label: { bn: 'প্রথম প্রশ্ন', en: 'Initial Question' },
    example: { bn: '"স্যান্ডাল ও নিম সাবানের দাম কত?"', en: '"What are the prices for Sandal and Neem?"' },
  },
  {
    id: 'response',
    step: 3,
    label: { bn: 'উত্তর শোনা', en: 'Response' },
    example: { bn: '"স্যান্ডাল ৳৫৫, ফ্যামিলি প্যাক ৳১৪০।"', en: '"Sandal is ৳55, Family Pack is ৳140."' },
  },
  {
    id: 'followup',
    step: 4,
    label: { bn: 'ফলো-আপ প্রশ্ন', en: 'Follow-up' },
    example: { bn: '"ফ্যামিলি প্যাকের ওজন ও মেয়াদ কত?"', en: '"What is the pack weight and expiry date?"' },
  },
  {
    id: 'clarification',
    step: 5,
    label: { bn: 'স্পষ্টীকরণ', en: 'Clarification' },
    example: { bn: '"মানে ৩ পিসে মোট ৳২৫ সাশ্রয় হচ্ছে?"', en: '"So the 3-pack saves ৳25 vs single bars?"' },
  },
  {
    id: 'understanding',
    step: 6,
    label: { bn: 'সচেতন বোঝাপড়া', en: 'Informed Understanding' },
    example: { bn: 'বাজেট ও প্রয়োজন মিলিয়ে সঠিক সিদ্ধান্ত।', en: 'Confident decision matching real need.' },
  },
];

export const U1_S04_CONCEPTS: Array<{
  id: string;
  name: LocalizedText;
  definition: LocalizedText;
  example: LocalizedText;
}> = [
  {
    id: 'open',
    name: { bn: 'মুক্ত প্রশ্ন (Open-ended)', en: 'Open-ended Questions' },
    definition: {
      bn: 'হ্যাঁ/না এর বদলে বিস্তারিত ব্যাখ্যা জানার প্রশ্ন।',
      en: 'Invites detailed explanation rather than a yes/no reply.',
    },
    example: {
      bn: '"এই দুই সাবানের মধ্যে কোনটি কোন প্রয়োজনে বেশি উপযোগী?"',
      en: '"How do these two study-space proposals differ in daily impact?"',
    },
  },
  {
    id: 'closed',
    name: { bn: 'বদ্ধ প্রশ্ন (Closed)', en: 'Closed Questions' },
    definition: {
      bn: 'নির্দিষ্ট তথ্য বা হ্যাঁ/না নিশ্চিত করার প্রশ্ন।',
      en: 'Confirms a specific fact quickly (price, stock, deadline).',
    },
    example: {
      bn: '"ফ্যামিলি প্যাকটি কি এখন স্টকে আছে?"',
      en: '"Is the Family Pack currently in stock?"',
    },
  },
  {
    id: 'clarifying',
    name: { bn: 'স্পষ্টীকরণ প্রশ্ন (Clarifying)', en: 'Clarifying Questions' },
    definition: {
      bn: 'অস্পষ্ট কথা বা হিসাব ভুল বোঝাবুঝি এড়াতে পুনরায় নিশ্চিত করা।',
      en: 'Prevents misreading ambiguous claims, terms, or totals.',
    },
    example: {
      bn: '"অর্থ্যাৎ সন্ধ্যা ৮টা পর্যন্ত খোলা থাকলে নিরাপত্তা খরচ আলাদা লাগবে?"',
      en: '"Do you mean evening hours need a separate staffing budget?"',
    },
  },
  {
    id: 'followup',
    name: { bn: 'ফলো-আপ প্রশ্ন (Follow-up)', en: 'Follow-up Questions' },
    definition: {
      bn: 'সদ্য পাওয়া উত্তরের সূত্র ধরে আরও গভীরে যাওয়ার প্রশ্ন।',
      en: 'Builds directly on the speaker’s last sentence to go deeper.',
    },
    example: {
      bn: '"আপনি বললেন কম বিক্রি হয় — এটা কি দামের কারণে নাকি স্টকের?"',
      en: '"You mentioned fewer boxes left — was it high demand or a smaller order?"',
    },
  },
  {
    id: 'evidence',
    name: { bn: 'প্রমাণ-সন্ধানী প্রশ্ন (Evidence-seeking)', en: 'Evidence-seeking Questions' },
    definition: {
      bn: 'দাবি বা মতামতের পেছনে বাস্তব সংখ্যা বা উৎস জানতে চাওয়া।',
      en: 'Asks respectfully what data or observation supports a claim.',
    },
    example: {
      bn: '"কতজন শিক্ষার্থী শব্দের অভিযোগ করেছেন তার হিসাব কি আছে?"',
      en: '"Do we have an occupancy count showing how many students lacked quiet seats?"',
    },
  },
  {
    id: 'context_sensitive',
    name: { bn: 'প্রেক্ষাপট-সংবেদনশীল প্রশ্ন', en: 'Context-sensitive Questioning' },
    definition: {
      bn: 'পরিবেশ, সময় ও বক্তার ব্যস্ততা বিবেচনা করে ভদ্রভাবে সংক্ষিপ্ত প্রশ্ন করা।',
      en: 'Matches tone, length, and timing to the setting and speaker.',
    },
    example: {
      bn: 'ব্যস্ত দোকানে একসাথে দাম ও মেয়াদ স্পষ্ট করে জিজ্ঞাসা করা।',
      en: 'Asking concisely at a busy counter rather than lecturing.',
    },
  },
  {
    id: 'relevance',
    name: { bn: 'প্রাসঙ্গিক বনাম অপ্রাসঙ্গিক প্রশ্ন', en: 'Relevant vs Irrelevant' },
    definition: {
      bn: 'প্রকৃত সিদ্ধান্ত বা সমস্যার সাথে যুক্ত প্রশ্ন বেছে নেওয়া।',
      en: 'Keeps inquiry tied to the decision at hand.',
    },
    example: {
      bn: 'ভালো: "মেয়াদ কবে?" · দুর্বল: "প্যাকেটের ডিজাইন কে করেছে?"',
      en: 'Relevant: "What is the expiry?" · Irrelevant: "Who painted the shelf?"',
    },
  },
];

export const U1_S04_GUIDED_EXERCISES = [
  {
    id: 'gp_1',
    scenario: {
      bn: 'দোকানদার বললেন: "এই প্যাকটা কিনলে অনেক সাশ্রয় হবে।" আপনার সেরা পরবর্তী প্রশ্ন কোনটি?',
      en: 'A shopkeeper says: "This pack saves you a lot." What is your best follow-up question?',
    },
    options: [
      {
        id: 'gp1_a',
        label: {
          bn: '"আলাদা ১টির দাম ও এই প্যাকের মোট ওজন কত?"',
          en: '"What is the single-bar price and total net weight of this pack?"',
        },
        isBest: true,
        feedback: {
          bn: 'চমৎকার! সরাসরি তুলনামূলক তথ্য দিয়ে দাবিটি যাচাই করতে পারবেন।',
          en: 'Excellent — verifies the savings claim using concrete unit numbers.',
        },
      },
      {
        id: 'gp1_b',
        label: {
          bn: '"ঠিক আছে, আপনার কথায় বিশ্বাস করে নিয়ে নিলাম।"',
          en: '"Okay, I trust you completely — give it to me."',
        },
        isBest: false,
        feedback: {
          bn: 'যাচাই না করে মেনে নিলে প্রকৃত সাশ্রয় জানা যায় না।',
          en: 'Accepting claims unverified leaves actual savings unknown.',
        },
      },
    ],
  },
  {
    id: 'gp_2',
    scenario: {
      bn: 'সেমিনারে একজন বললেন: "সবাই রাতের বেলা পড়তে চায়।" সবচেয়ে কার্যকর প্রমাণ-সন্ধানী প্রশ্ন কোনটি?',
      en: 'A peer says: "Everyone wants evening library hours." Which evidence-seeking question works best?',
    },
    options: [
      {
        id: 'gp2_a',
        label: {
          bn: '"আমরা কি কোনো জরিপ করেছি যে ঠিক কত শতাংশ শিক্ষার্থীর সন্ধ্যায় সুবিধা হবে?"',
          en: '"Have we run a survey showing what percentage of students need evening access?"',
        },
        isBest: true,
        feedback: {
          bn: 'সঠিক! ভদ্রভাবে দাবি ও তথ্যের পার্থক্য যাচাই করে।',
          en: 'Correct — respectfully tests a broad generalization with real data.',
        },
      },
      {
        id: 'gp2_b',
        label: {
          bn: '"আপনি ভুল বলছেন, কেউ রাতে পড়ে না!"',
          en: '"You are wrong — nobody studies at night!"',
        },
        isBest: false,
        feedback: {
          bn: 'একটি অপ্রমাণিত দাবির বদলে আরেকটি অপ্রমাণিত দাবি দিলে আলোচনা এগোয় না।',
          en: 'Countering one unproven generalization with another blocks productive reasoning.',
        },
      },
    ],
  },
];

export const U1_S04_SIMULATION_CHOICES = [
  {
    id: 'sim_ask_reason',
    label: {
      bn: 'রহিম চাচা, আপনি বললেন ফ্যামিলি প্যাক কম আছে — এগুলো কি দ্রুত বিক্রি হচ্ছে নাকি কম আনা হয়েছিল?',
      en: 'Rahim Chacha, you mentioned few Family Packs remain — are they selling fast or ordered in smaller stock?',
    },
    npcReply: {
      bn: 'ভালো জিজ্ঞাসা করেছ! গত সপ্তাহে আমি মাত্র ৪টাই এনেছিলাম, তাই এখন ২টা বাকি।',
      en: 'Good question! I only ordered 4 packs last week, so 2 remain.',
    },
    insight: {
      bn: 'এতে ভুল অনুমান (অতিরিক্ত জনপ্রিয়তা) দূর হয়ে প্রকৃত কারণ জানা গেছে।',
      en: 'This prevented falsely assuming massive demand from low shelf count.',
    },
  },
  {
    id: 'sim_assume',
    label: {
      bn: 'কম আছে মানে নিশ্চয়ই সবাই এটাই কিনছে, আমাকেও একটা দিন।',
      en: 'Few boxes must mean everyone buys it — just give me one.',
    },
    npcReply: {
      bn: 'তোমার প্রয়োজন হলে নাও, তবে কম থাকার মানে সবসময় বেশি বিক্রি নয়।',
      en: 'Take it if it fits your need, though low stock alone does not prove popularity.',
    },
    insight: {
      bn: 'প্রশ্ন ছাড়া অনুমান করলে ভুল সিদ্ধান্ত হতে পারে।',
      en: 'Jumping to conclusions skips useful context.',
    },
  },
];

export const U1_S04_CHALLENGE = {
  context: {
    bn: 'পরিস্থিতি: একজন সহপাঠী একটি নোটবুক দেখিয়ে বললেন, "প্রজেক্টের সময়সীমা মনে হয় পরিবর্তন হয়েছে।" তথ্যটি অসম্পূর্ণ।',
    en: 'Scenario: A classmate mentions, "I think the project deadline might have moved." Information is incomplete.',
  },
  options: [
    {
      id: 'ch_verify_source',
      label: {
        bn: '"এই তথ্যটা কি শিক্ষক আনুষ্ঠানিকভাবে ঘোষণা করেছেন, নাকি অনুমান?"',
        en: '"Did the instructor officially announce that change, or was it an estimate?"',
      },
      isBest: true,
      result: {
        bn: 'সঠিক! উৎস যাচাই করলে গুজব ও নিশ্চিত তথ্য আলাদা করা যায়।',
        en: 'Correct — checking the source immediately separates rumor from confirmed fact.',
      },
    },
    {
      id: 'ch_panic',
      label: {
        bn: '"ওহ! তাহলে আজ থেকেই কাজ বন্ধ রাখি।"',
        en: '"Oh! Then I will stop working on it today."',
      },
      isBest: false,
      result: {
        bn: 'যাচাই ছাড়া পদক্ষেপ নিলে সময়সীমা মিস হওয়ার ঝুঁকি তৈরি হয়।',
        en: 'Acting on unverified rumor risks missing the real deadline.',
      },
    },
  ],
};

export const U1_S04_MASTERY_QUESTIONS = [
  {
    id: 'm_q1',
    prompt: {
      bn: 'একজন বিক্রেতার অস্পষ্ট দাবি যাচাই করতে কোন ধরনের প্রশ্ন সবচেয়ে কার্যকর?',
      en: 'Which question type best verifies a vague claim from a seller or speaker?',
    },
    options: [
      {
        id: 'm1_a',
        label: { bn: 'নির্দিষ্ট সংখ্যা, ওজন বা প্রমাণ-সন্ধানী প্রশ্ন', en: 'Evidence-seeking / specific unit-data question' },
        isCorrect: true,
      },
      {
        id: 'm1_b',
        label: { bn: 'প্রসঙ্গহীন সাধারণ মন্তব্য', en: 'Unrelated small talk' },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'তথ্য ও প্রমাণ জানতে চাইলে অনিশ্চয়তা দ্রুত কমে।',
      en: 'Asking for concrete figures or evidence reduces uncertainty directly.',
    },
  },
  {
    id: 'm_q2',
    prompt: {
      bn: 'কার্যকর ফলো-আপ প্রশ্নের প্রধান শর্ত কী?',
      en: 'What is the key requirement of an effective follow-up question?',
    },
    options: [
      {
        id: 'm2_a',
        label: { bn: 'অন্যজনের ঠিক আগের উত্তর মনোযোগ দিয়ে শোনা', en: 'Listening closely to what was just said' },
        isCorrect: true,
      },
      {
        id: 'm2_b',
        label: { bn: 'কথা থামিয়ে মুখস্থ প্রশ্ন করা', en: 'Interrupting with a memorized question list' },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'শোনার ওপর ভিত্তি করে প্রশ্ন করলেই সংলাপ অর্থপূর্ণ হয়।',
      en: 'Relevant follow-ups respond to actual details in the previous answer.',
    },
  },
  {
    id: 'm_q3',
    prompt: {
      bn: 'ভিন্নমতের আলোচনায় "স্পষ্টীকরণ প্রশ্ন" কেন কাজে লাগে?',
      en: 'Why are clarifying questions valuable during a disagreement?',
    },
    options: [
      {
        id: 'm3_a',
        label: { bn: 'ভুল বোঝাবুঝি কমিয়ে উভয়ের প্রকৃত মানে পরিষ্কার করে', en: 'They reduce misunderstanding and confirm exact intent' },
        isCorrect: true,
      },
      {
        id: 'm3_b',
        label: { bn: 'প্রতিপক্ষকে চুপ করিয়ে দেওয়া যায়', en: 'They silence the other speaker' },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'স্পষ্টীকরণ প্রশ্ন গঠনমূলক আলোচনা ও সমাধান তৈরি করে।',
      en: 'Clarifying prevents strawman misunderstandings and builds shared understanding.',
    },
  },
];

export const U1_S04_ADAPTIVE_SCENARIO = {
  context: {
    bn: 'নতুন পরিবেশ (কমিউনিটি ক্লাব মিটিং): একজন স্বেচ্ছাসেবক বললেন, "বৃষ্টির কারণে আমাদের বাইরের ইভেন্টটা বাতিল করা উচিত।" এখানে দোকানের চেয়ে ভিন্ন পরিস্থিতি।',
    en: 'Unfamiliar Context (Community Club Meeting): A volunteer says, "Because of possible rain, we should cancel our outdoor event." Notice this is a different setting from a shop.',
  },
  options: [
    {
      id: 'ad_best',
      label: {
        bn: '"আবহাওয়ার পূর্বাভাস অনুযায়ী বৃষ্টির সম্ভাবনা কত, এবং কাছাকাছি কোনো ইনডোর বিকল্প আছে কি?"',
        en: '"What is the forecast probability, and do we have a nearby indoor backup space?"',
      },
      isCorrect: true,
      feedback: {
        bn: 'দারুণ অভিযোজন! নতুন পরিস্থিতিতেও প্রমাণ ও বিকল্প যাচাইয়ের প্রশ্ন প্রয়োগ করেছেন।',
        en: 'Strong transfer! You applied evidence-checking and backup-option questioning in a fresh context.',
      },
    },
    {
      id: 'ad_weak',
      label: {
        bn: '"দোকানের সাবানের দাম কত ছিল?"',
        en: '"Wait, how much was the soap at the store?"',
      },
      isCorrect: false,
      feedback: {
        bn: 'পূর্বের পরিস্থিতির প্রশ্ন নতুন পরিবেশে প্রাসঙ্গিক নয়।',
        en: 'A memorized shop question does not transfer to a planning decision.',
      },
    },
  ],
};
