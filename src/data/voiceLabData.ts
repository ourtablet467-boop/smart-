import type { LocalizedText, VoicePersonaConfig, VoicePersonaId } from '../types/domain';

export const VOICE_SELF_REVIEW_CHECKS: Array<{ id: string; label: LocalizedText }> = [
  {
    id: 'main_point_clear',
    label: {
      bn: 'আমার মূল কথা প্রথমদিকেই স্পষ্ট ছিল।',
      en: 'My main point was clear near the beginning.',
    },
  },
  {
    id: 'comfortable_pace',
    label: {
      bn: 'কথার গতি স্বাভাবিক ও আরামদায়ক ছিল।',
      en: 'My speaking pace felt steady and comfortable.',
    },
  },
  {
    id: 'useful_pauses',
    label: {
      bn: 'মূল তথ্যের আগে-পরে ছোট বিরতি রেখেছি।',
      en: 'I used brief pauses around key points.',
    },
  },
  {
    id: 'clear_ending',
    label: {
      bn: 'স্পষ্ট ও সংক্ষিপ্ত উপসংহারে বক্তব্য শেষ করেছি।',
      en: 'I ended with a clear, concise takeaway.',
    },
  },
];

export const VOICE_PERSONA_CONFIGS: Record<VoicePersonaId, VoicePersonaConfig> = {
  presenter: {
    id: 'presenter',
    title: { bn: 'দ্য প্রেজেন্টার', en: 'The Presenter' },
    subtitle: {
      bn: 'পরিষ্কার, নিরপেক্ষ, নির্ভুল ও গোছানো তথ্য পরিবেশন',
      en: 'Clear, accurate, neutral, and engaging information delivery',
    },
    description: {
      bn: 'কোনো নাটকীয়তা বা নির্দিষ্ট কণ্ঠস্বর নকল না করে কীভাবে প্রয়োজনীয় তথ্য শ্রোতার কাছে পরিষ্কার ও নির্ভরযোগ্যভাবে পৌঁছে দিতে হয় তা অনুশীলন করুন।',
      en: 'Practise delivering factual information cleanly and reliably without imitating any real person or forcing a specific pitch.',
    },
    objectives: [
      { bn: 'স্পষ্ট উচ্চারণ ও বাক্য-বিভাজন', en: 'Clear articulation and phrase grouping' },
      { bn: 'তথ্যের যৌক্তিক ধারাবাহিকতা', en: 'Logical sequencing of facts' },
      { bn: 'গুরুত্বপূর্ণ তথ্যের আগে-পরে বিরতি', en: 'Intentional pauses around key details' },
      { bn: 'সংক্ষিপ্ত ও নির্ভুল উপস্থাপনা', en: 'Concise, accurate delivery' },
    ],
    exampleStructure: [
      {
        step: 1,
        label: { bn: 'শুরু (Opening)', en: 'Opening' },
        tip: { bn: 'কোন বিষয়ে বলছেন এক বাক্যে বলুন।', en: 'State the topic in one crisp sentence.' },
      },
      {
        step: 2,
        label: { bn: 'মূল তথ্য (Main Fact)', en: 'Main Information' },
        tip: { bn: 'সবচেয়ে জরুরি তথ্য (কী, কখন, কোথায়) আগে দিন।', en: 'Lead with what, when, and where.' },
      },
      {
        step: 3,
        label: { bn: 'সহায়ক বিবরণ (Details)', en: 'Supporting Details' },
        tip: { bn: '১–২টি প্রয়োজনীয় কারণ বা করণীয় যোগ করুন।', en: 'Add 1–2 essential supporting facts.' },
      },
      {
        step: 4,
        label: { bn: 'সমাপ্তি (Conclusion)', en: 'Clear Conclusion' },
        tip: { bn: 'শ্রোতার পরবর্তী পদক্ষেপটি স্পষ্টভাবে বলুন।', en: 'Close with a practical next step.' },
      },
    ],
    rubric: [
      {
        id: 'clarity',
        label: { bn: 'মূল তথ্যের স্পষ্টতা', en: 'Information Clarity' },
        description: { bn: 'শ্রোতা সহজেই মূল বিষয় বুঝতে পেরেছেন কি?', en: 'Is the key update immediately understandable?' },
      },
      {
        id: 'sequence',
        label: { bn: 'যৌক্তিক ক্রম', en: 'Logical Sequence' },
        description: { bn: 'গুরুত্বপূর্ণ তথ্য আগে ও বিবরণ পরে আছে কি?', en: 'Do headline facts precede minor details?' },
      },
      {
        id: 'neutrality',
        label: { bn: 'তথ্য বনাম মতামত', en: 'Fact vs Opinion' },
        description: { bn: 'অপ্রমাণিত অনুমান বাদ দিয়ে তথ্য বলেছেন কি?', en: 'Are facts kept separate from speculation?' },
      },
    ],
    prompts: [
      {
        id: 'pres_neighbourhood_notice',
        personaId: 'presenter',
        title: { bn: 'পাড়ার সংক্ষিপ্ত ঘোষণা', en: 'Short Neighbourhood Announcement' },
        instruction: {
          bn: 'একটি কাল্পনিক ঘোষণা দিন: আগামীকাল সকাল ৮টা থেকে দুপুর ১২টা পর্যন্ত পানির লাইন রক্ষণাবেক্ষণের জন্য পানি সরবরাহ বন্ধ থাকবে। আগে প্রয়োজনীয় পানি সংগ্রহের অনুরোধ জানান।',
          en: 'Deliver a fictional notice: Water maintenance will run tomorrow from 8 AM to 12 PM in Block B. Remind residents calmly to store water ahead of time.',
        },
        suggestedSeconds: 25,
        structureHint: {
          bn: 'শুরু → সময় ও স্থান → কারণ → করণীয়',
          en: 'Opening → Time & place → Reason → Action to take',
        },
      },
      {
        id: 'pres_fictional_news',
        personaId: 'presenter',
        title: { bn: 'কাল্পনিক সংবাদের সারাংশ', en: 'Summarize a Fictional Update' },
        instruction: {
          bn: 'একটি কাল্পনিক সংবাদ সংক্ষেপে বলুন: স্থানীয় লাইব্রেরি আগামী সপ্তাহ থেকে শুক্রবার বিকেল ৩টা–৭টা পর্যন্ত খোলা থাকবে এবং ছাত্রছাত্রীদের জন্য নতুন রিডিং টেবিল যুক্ত হয়েছে।',
          en: 'Summarize this fictional item: The community library will open Fridays 3–7 PM starting next week, adding 20 new reading seats for students.',
        },
        suggestedSeconds: 30,
        structureHint: {
          bn: 'মূল ঘোষণা → নতুন সময় → উপকারিতা → শেষ লাইন',
          en: 'Headline → New hours → Benefit → Closing line',
        },
      },
      {
        id: 'pres_public_notice',
        personaId: 'presenter',
        title: { bn: 'জনসচেতনতামূলক নোটিশ', en: 'Explain a Public Notice' },
        instruction: {
          bn: 'একটি কাল্পনিক ক্যাম্পাস বিজ্ঞপ্তি ব্যাখ্যা করুন: লিফট মেরামতের কারণে ৩য় তলায় যেতে সিঁড়ি ব্যবহার করতে হবে এবং সিনিয়র বা অসুস্থ ব্যক্তিদের জন্য নিচতলায় সহায়তা ডেস্ক চালু আছে।',
          en: 'Explain a fictional campus notice: Due to elevator servicing today, visitors should use the east staircase; a ground-floor assistance desk is open.',
        },
        suggestedSeconds: 25,
        structureHint: {
          bn: 'বিজ্ঞপ্তি → বিকল্প পথ → সহায়তা ডেস্ক → ধন্যবাদ',
          en: 'Notice → Alternative route → Support desk → Sign-off',
        },
      },
      {
        id: 'pres_30s_briefing',
        personaId: 'presenter',
        title: { bn: '৩০-সেকেন্ডের ব্রিফিং', en: '30-Second Informative Briefing' },
        instruction: {
          bn: 'একটি কাল্পনিক অনুষ্ঠানের সংক্ষিপ্ত ব্রিফিং দিন: শনিবার সকাল ১০টায় অডিটোরিয়ামে ক্যারিয়ার ওয়ার্কশপ, রেজিস্ট্রেশন সকাল ৯:৩০-এ শুরু, সাথে একটি নোটবুক আনতে হবে।',
          en: 'Deliver a 30-second briefing for a fictional workshop: Saturday at 10 AM in Hall A, check-in opens 9:30 AM, bring a notebook and student ID.',
        },
        suggestedSeconds: 30,
        structureHint: {
          bn: 'অনুষ্ঠান → সময় ও স্থান → চেক-ইন → যা আনবেন',
          en: 'Event → Time & hall → Check-in → What to bring',
        },
      },
      {
        id: 'pres_complex_summary',
        personaId: 'presenter',
        title: { bn: 'জটিল পরিস্থিতি সংক্ষেপে বলা', en: 'Summarize Without Losing Facts' },
        instruction: {
          bn: 'সংক্ষেপে বলুন: বাসের রুট-৪ অস্থায়ীভাবে স্টেশন রোড এড়িয়ে বাজার মোড় হয়ে যাবে। ফলে প্রায় ১০ মিনিট বেশি সময় লাগতে পারে, তবে ভাড়া অপরিবর্তিত থাকবে।',
          en: 'Summarize clearly: Fictional Bus Route 4 is detouring via Market Square today, adding ~10 minutes to travel time, with fares unchanged.',
        },
        suggestedSeconds: 25,
        structureHint: {
          bn: 'পরিবর্তন → প্রভাব (সময়) → কী বদলায়নি (ভাড়া)',
          en: 'Change → Impact (time) → Unchanged detail (fare)',
        },
      },
    ],
    accentHex: '#8B5CF6',
  },
  educator: {
    id: 'educator',
    title: { bn: 'দ্য এডুকেটর', en: 'The Educator' },
    subtitle: {
      bn: 'জটিল ধারণা সহজ ভাষা ও দৈনন্দিন উদাহরণে বোঝানো',
      en: 'Explaining complex concepts simply with everyday analogies',
    },
    description: {
      bn: 'যেকোনো কঠিন বা অপরিচিত বিষয় একজন নতুন শিক্ষার্থীর জন্য ধাপে ধাপে ও উদাহরণ দিয়ে সহজভাবে ব্যাখ্যা করার দক্ষতা তৈরি করুন।',
      en: 'Train yourself to break unfamiliar topics into clear steps, everyday analogies, and beginner-friendly takeaways.',
    },
    objectives: [
      { bn: 'কঠিন পরিভাষা ছাড়াই সহজ ব্যাখ্যা', en: 'Plain language without unnecessary jargon' },
      { bn: 'বাস্তব জীবনের উদাহরণ ও উপমা', en: 'Everyday examples and analogies' },
      { bn: 'ধীর ও ভারসাম্যপূর্ণ গতি', en: 'Balanced, digestible pacing' },
      { bn: 'বোঝাপড়া যাচাই করার প্রশ্ন', en: 'Checking comprehension gently' },
    ],
    exampleStructure: [
      {
        step: 1,
        label: { bn: 'মূল প্রশ্ন (Hook)', en: 'Core Question' },
        tip: { bn: 'আমরা কী বুঝতে চাই তা সহজ ভাষায় বলুন।', en: 'Name the question the learner cares about.' },
      },
      {
        step: 2,
        label: { bn: 'সহজ উপমা (Analogy)', en: 'Everyday Analogy' },
        tip: { bn: 'পরিচিত একটি ঘটনার সাথে তুলনা করুন।', en: 'Link it to something already familiar.' },
      },
      {
        step: 3,
        label: { bn: 'ধাপে ধাপে ব্যাখ্যা (Steps)', en: 'Step-by-Step' },
        tip: { bn: '২–৩টি ছোট ধাপে কারণটি বোঝান।', en: 'Explain the mechanism in 2–3 clear steps.' },
      },
      {
        step: 4,
        label: { bn: 'সারসংক্ষেপ ও যাচাই (Check)', en: 'Recap & Check' },
        tip: { bn: 'একটি সহজ সারসংক্ষেপ বলে বোঝাপড়া নিশ্চিত করুন।', en: 'Recap in one line and invite a question.' },
      },
    ],
    rubric: [
      {
        id: 'simplicity',
        label: { bn: 'ভাষার সরলতা', en: 'Simplicity' },
        description: { bn: 'নতুন একজন ব্যক্তি সহজেই বুঝতে পারবেন কি?', en: 'Would a beginner follow without pausing?' },
      },
      {
        id: 'analogy',
        label: { bn: 'কার্যকর উদাহরণ', en: 'Helpful Analogy' },
        description: { bn: 'অপরিচিত বিষয়টি পরিচিত উদাহরণে যুক্ত হয়েছে কি?', en: 'Is an everyday example used accurately?' },
      },
      {
        id: 'pacing',
        label: { bn: 'ভারসাম্যপূর্ণ গতি', en: 'Digestible Pacing' },
        description: { bn: 'প্রতিটি ধাপের মাঝে থামার সময় দিয়েছেন কি?', en: 'Were ideas spaced out with brief pauses?' },
      },
    ],
    prompts: [
      {
        id: 'edu_water_pressure',
        personaId: 'educator',
        title: { bn: 'পানির চাপ কেন বদলায়', en: 'Why Water Pressure Changes' },
        instruction: {
          bn: 'একজন নতুন শিক্ষার্থীকে সহজ ভাষায় বোঝান কেন ছাদের ট্যাংকে পানি বেশি থাকলে বা নিচের তলায় কলের পানির গতি বেশি হয়।',
          en: 'Explain simply why water flows faster on a lower floor than on a top floor right beneath a rooftop tank.',
        },
        suggestedSeconds: 35,
        structureHint: {
          bn: 'প্রশ্ন → পানির ওজনের উপমা → তলার পার্থক্য → সারসংক্ষেপ',
          en: 'Question → Weight analogy → Floor difference → One-line recap',
        },
      },
      {
        id: 'edu_math_concept',
        personaId: 'educator',
        title: { bn: 'শতাংশ (Percentage) সহজে বোঝানো', en: 'Explain Percentages Simply' },
        instruction: {
          bn: 'দোকানে ২০% ছাড় বলতে কী বোঝায় তা একজন কিশোরকে দৈনন্দিন হিসাব দিয়ে ব্যাখ্যা করুন।',
          en: 'Explain what a 20% discount means using a simple everyday ৳100 or ৳500 shopping example.',
        },
        suggestedSeconds: 35,
        structureHint: {
          bn: '১০০-এর ধারণা → বাস্তব দাম উদাহরণ → ফলাফল',
          en: 'Out-of-100 idea → Concrete price example → Takeaway',
        },
      },
      {
        id: 'edu_science_analogy',
        personaId: 'educator',
        title: { bn: 'দৈনন্দিন উদাহরণে বিজ্ঞান', en: 'Science via Everyday Analogy' },
        instruction: {
          bn: 'একটি সহজ উদাহরণ ব্যবহার করে ব্যাখ্যা করুন কেন গরমের দিনে ভেজা কাপড় তাড়াতাড়ি শুকায়।',
          en: 'Explain why wet clothes dry faster on a breezy sunny day using simple everyday language.',
        },
        suggestedSeconds: 30,
        structureHint: {
          bn: 'পর্যবেক্ষণ → বাতাস ও রোদের ভূমিকা → সারসংক্ষেপ',
          en: 'Observation → Heat & breeze roles → Recap',
        },
      },
      {
        id: 'edu_price_comparison',
        personaId: 'educator',
        title: { bn: 'দাম তুলনা করার কৌশল', en: 'How to Compare Product Prices' },
        instruction: {
          bn: 'একজন নতুন ক্রেতাকে বোঝান কেন শুধু বড় প্যাকেট বা কম দাম না দেখে ওজন অনুযায়ী প্রতি ১০০ গ্রামের দাম দেখা জরুরি।',
          en: 'Teach a beginner shopper why comparing unit price (per 100g) beats judging only the sticker price.',
        },
        suggestedSeconds: 35,
        structureHint: {
          bn: 'সাধারণ ভুল → সহজ উদাহরণ → নিয়ম',
          en: 'Common mistake → Quick comparison → Practical rule',
        },
      },
      {
        id: 'edu_one_minute',
        personaId: 'educator',
        title: { bn: '১ মিনিটে কঠিন ধারণা', en: 'Difficult Idea in One Minute' },
        instruction: {
          bn: 'ইন্টারনেট কীভাবে ছোট ছোট তথ্য-প্যাকেট পাঠিয়ে একটি ছবি আপনার ফোনে দেখায় তা সহজ উপমায় বোঝান।',
          en: 'Explain in plain terms how sending data in small packets delivers a photo across the internet.',
        },
        suggestedSeconds: 45,
        structureHint: {
          bn: 'ডাকঘর/পাজল উপমা → ধাপ ১-২ → মূল কথা',
          en: 'Puzzle/post-card analogy → 2 simple steps → Takeaway',
        },
      },
    ],
    accentHex: '#0EA5E9',
  },
  speaker: {
    id: 'speaker',
    title: { bn: 'দ্য স্পিকার', en: 'The Speaker' },
    subtitle: {
      bn: 'সম্মান ও যুক্তিসহ মতামত এবং সমাধান উপস্থাপন',
      en: 'Presenting opinions, evidence, and solutions calmly and respectfully',
    },
    description: {
      bn: 'চিৎকার বা আক্রমণাত্মক ভঙ্গি ছাড়া একটি পরিষ্কার অবস্থান, যুক্তি, সীমাবদ্ধতা স্বীকার ও সম্মানজনক সমাধান উপস্থাপনের অভ্যাস গড়ে তুলুন।',
      en: 'Build calm, persuasive presence by stating a clear position, supporting it with reasons, acknowledging limits, and offering a takeaway.',
    },
    objectives: [
      { bn: 'স্পষ্ট মূল অবস্থান (Thesis)', en: 'Stating a clear position' },
      { bn: 'যুক্তি ও প্রাসঙ্গিক উদাহরণ', en: 'Supporting claims with examples' },
      { bn: 'ভিন্নমত ও সীমাবদ্ধতা স্বীকার', en: 'Acknowledging opposing viewpoints' },
      { bn: 'স্মরণীয় ও সম্মানজনক সমাপ্তি', en: 'Closing with a respectful takeaway' },
    ],
    exampleStructure: [
      {
        step: 1,
        label: { bn: 'অবস্থান (Position)', en: 'Clear Position' },
        tip: { bn: 'আপনি কী মনে করেন স্পষ্টভাবে বলুন।', en: 'State your viewpoint directly and calmly.' },
      },
      {
        step: 2,
        label: { bn: 'যুক্তি ও উদাহরণ (Evidence)', en: 'Reason & Example' },
        tip: { bn: '১–২টি শক্ত কারণ ও বাস্তব উদাহরণ দিন।', en: 'Give 1–2 concrete reasons and an example.' },
      },
      {
        step: 3,
        label: { bn: 'ভিন্নমত স্বীকার (Balance)', en: 'Acknowledge Limit' },
        tip: { bn: 'অন্য দিকের বাস্তব সীমাবদ্ধতাকে সম্মান জানান।', en: 'Recognize a valid counterpoint or trade-off.' },
      },
      {
        step: 4,
        label: { bn: 'সমাপ্তি (Takeaway)', en: 'Takeaway' },
        tip: { bn: 'বাস্তবসম্মত একটি প্রস্তাব দিয়ে শেষ করুন।', en: 'End with one practical suggestion.' },
      },
    ],
    rubric: [
      {
        id: 'position',
        label: { bn: 'অবস্থানের স্পষ্টতা', en: 'Thesis Clarity' },
        description: { bn: 'বক্তার মূল বক্তব্য পরিষ্কারভাবে বোঝা গেছে কি?', en: 'Is the main position unmistakable?' },
      },
      {
        id: 'evidence',
        label: { bn: 'যুক্তি ও উদাহরণ', en: 'Reasoning & Evidence' },
        description: { bn: 'মতামতের সাথে বাস্তব কারণ যুক্ত আছে কি?', en: 'Are reasons connected to examples?' },
      },
      {
        id: 'respect',
        label: { bn: 'ভিন্নমতের প্রতি সম্মান', en: 'Respectful Balance' },
        description: { bn: 'পাল্টা যুক্তি বা সীমাবদ্ধতা স্বীকার করা হয়েছে কি?', en: 'Are trade-offs handled respectfully?' },
      },
    ],
    prompts: [
      {
        id: 'spk_practical_education',
        personaId: 'speaker',
        title: { bn: 'ব্যবহারিক শিক্ষার গুরুত্ব', en: 'Why Practical Education Matters' },
        instruction: {
          bn: 'কেন শুধু মুখস্থ নয় বরং বাস্তব জীবনের দক্ষতা শেখাও জরুরি তা ৪০ সেকেন্ডে যুক্তিসহ বলুন।',
          en: 'Make a calm 40-second case for pairing textbook study with practical real-world skills.',
        },
        suggestedSeconds: 40,
        structureHint: {
          bn: 'অবস্থান → উদাহরণ → ভারসাম্য (থিওরিও দরকারি) → সমাপ্তি',
          en: 'Position → Example → Balance (theory matters too) → Takeaway',
        },
      },
      {
        id: 'spk_learning_env',
        personaId: 'speaker',
        title: { bn: 'শিক্ষার পরিবেশ উন্নয়ন', en: 'Improve Learning Environments' },
        instruction: {
          bn: 'সীমিত বাজেটে লাইব্রেরি বা ক্লাসরুমে শান্ত পড়ার জায়গা বাড়ানোর পক্ষে একটি সংক্ষিপ্ত যুক্তি তুলে ধরুন।',
          en: 'Argue for dedicating quiet focus zones inside a shared student study space on a limited budget.',
        },
        suggestedSeconds: 35,
        structureHint: {
          bn: 'প্রস্তাব → লাভ → অন্য চাহিদার স্বীকৃতি → সমাধান',
          en: 'Proposal → Benefit → Acknowledge other needs → Solution',
        },
      },
      {
        id: 'spk_balanced_disagreement',
        personaId: 'speaker',
        title: { bn: 'ভিন্নমতের ভারসাম্যপূর্ণ সমাধান', en: 'Balanced Solution to Disagreement' },
        instruction: {
          bn: 'দলের একজন দ্রুত কাজ শেষ করতে চান, অন্যজন নিখুঁত যাচাই চান — একটি ন্যায্য সমাধান প্রস্তাব করুন।',
          en: 'One teammate prioritizes speed, another prioritizes thorough checking. Propose a respectful compromise.',
        },
        suggestedSeconds: 35,
        structureHint: {
          bn: 'উভয় দিকের গুরুত্ব → মাঝামাঝি পরিকল্পনা → ফলাফল',
          en: 'Value both sides → Two-step plan → Outcome',
        },
      },
      {
        id: 'spk_short_persuasion',
        personaId: 'speaker',
        title: { bn: 'সংক্ষিপ্ত যুক্তিমূলক বক্তব্য', en: 'Short Persuasive Explanation' },
        instruction: {
          bn: 'কেন কেনার আগে পণ্যের মেয়াদ ও ওজন যাচাই করা প্রত্যেক ক্রেতার অভ্যাস হওয়া উচিত তা যুক্তি দিয়ে বলুন।',
          en: 'Present a concise case for making expiry and weight checks an everyday shopping habit.',
        },
        suggestedSeconds: 30,
        structureHint: {
          bn: 'মূল কথা → ঝুঁকি ও উদাহরণ → সহজ অভ্যাস',
          en: 'Main point → Practical example → Habit takeaway',
        },
      },
      {
        id: 'spk_tough_question',
        personaId: 'speaker',
        title: { bn: 'কঠিন প্রশ্নের শান্ত উত্তর', en: 'Answer a Challenging Question' },
        instruction: {
          bn: 'ধরুন কেউ বললেন: “এসব অনুশীলনে সময় নষ্ট হয়, বাস্তবে তো সবাই নিজের মতো কথা বলে।” ভদ্রভাবে উত্তর দিন।',
          en: 'Respond respectfully to: “Why practise speaking? In real life everyone just wings it.”',
        },
        suggestedSeconds: 35,
        structureHint: {
          bn: 'অনুভূতি স্বীকার → কেন প্রস্তুতি সহায়তা করে → ছোট উদাহরণ',
          en: 'Acknowledge concern → Why preparation helps → Small example',
        },
      },
    ],
    accentHex: '#10B981',
  },
};

export const VOICE_PERSONA_ORDER: VoicePersonaId[] = ['presenter', 'educator', 'speaker'];

export function getVoicePromptById(promptId: string) {
  for (const persona of Object.values(VOICE_PERSONA_CONFIGS)) {
    const found = persona.prompts.find((p) => p.id === promptId);
    if (found) return found;
  }
  return null;
}
