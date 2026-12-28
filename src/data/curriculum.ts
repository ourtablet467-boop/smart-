import type {
  Achievement,
  IntelligenceDomain,
  IntelligenceUniverse,
  LearningMode,
  LearningModeId,
  LearningStage,
  Skill,
} from '../types/domain';

export const LEARNING_MODES: LearningMode[] = [
  {
    id: 'explore_3d',
    name: { bn: 'এক্সপ্লোর ৩ডি', en: 'Explore 3D' },
    description: {
      bn: 'ইন্টারেক্টিভ ৩ডি পরিবেশে ভবন, দোকান ও বস্তু ঘুরে দেখুন।',
      en: 'Investigate real-world environments and objects in interactive 3D.',
    },
    status: 'available',
    implementedDetail: {
      bn: 'পাড়া-মহল্লা, ৩ডি ট্যাপ ল্যাব ও ৩ডি গাড়ির অংশ পরিচিতি (U4-S01) দৃশ্য চালু আছে।',
      en: 'Neighbourhood, 3D Tap Lab & 3D Car Anatomy Lab (U4-S01) scenes are playable.',
    },
  },
  {
    id: 'interactive_simulation',
    name: { bn: 'ইন্টারেক্টিভ সিমুলেশন', en: 'Interactive Simulation' },
    description: {
      bn: 'বাস্তব পরিস্থিতিতে সিদ্ধান্ত নিয়ে ফলাফল পর্যবেক্ষণ করুন।',
      en: 'Scenario-based experiences that respond to your choices.',
    },
    status: 'available',
    implementedDetail: {
      bn: 'প্রথম দোকান ভিজিট মিশন সম্পূর্ণ চালু আছে।',
      en: 'First Shop Visit mission is fully playable.',
    },
  },
  {
    id: 'ai_roleplay',
    name: { bn: 'এআই রোলপ্লে', en: 'AI Roleplay' },
    description: {
      bn: 'দোকানদার ও অন্যান্য চরিত্রের সাথে শাখাযুক্ত কথোপকথন অনুশীলন।',
      en: 'Contextual character conversations with deterministic fallback & optional Gemini AI.',
    },
    status: 'available',
    implementedDetail: {
      bn: 'দোকানদার ও স্মার্ট রুম আলফা সেমিনারের (৩ জন এনপিসি) সংলাপ চালু; ঐচ্ছিক জেমিনি সার্ভার রুট প্রস্তুত।',
      en: 'Shopkeeper & Smart Room Alpha (3 NPCs) deterministic dialogues active; optional Gemini server route ready.',
    },
  },
  {
    id: 'voice_lab',
    name: { bn: 'ভয়েস ও পারফরম্যান্স ল্যাব', en: 'Voice & Performance Lab' },
    description: {
      bn: 'স্পষ্টতা, গতি, বিরতি এবং উপস্থাপনার গঠন অনুশীলন।',
      en: 'Clarity, pacing, pauses, articulation, and presentation structure practice.',
    },
    status: 'available',
    implementedDetail: {
      bn: '৩টি পারসোনা, লোকাল রেকর্ডিং/ওয়েভফর্ম, IndexedDB ও U3-S06 কোর্স চালু আছে।',
      en: '3 personas, local recording/waveform, IndexedDB storage & U3-S06 course active.',
    },
  },
  {
    id: 'real_world_missions',
    name: { bn: 'বাস্তব মিশন', en: 'Real-World Missions' },
    description: {
      bn: 'নিরাপদ, ঐচ্ছিক বাস্তব জীবনের অনুশীলন আলাদাভাবে লিপিবদ্ধ করুন।',
      en: 'Optional, safe real-world practice recorded separately from virtual progress.',
    },
    status: 'available',
    implementedDetail: {
      bn: 'GPS বা ছবি ছাড়াই নিরাপদ অনুশীলন লগার চালু আছে।',
      en: 'Manual safe practice log available without GPS or photos.',
    },
  },
  {
    id: 'intelligence_challenges',
    name: { bn: 'বুদ্ধিমত্তা চ্যালেঞ্জ', en: 'Intelligence Challenges' },
    description: {
      bn: 'পর্যবেক্ষণ, যুক্তি, প্রশ্ন তৈরি এবং সিদ্ধান্ত নেওয়ার চ্যালেঞ্জ।',
      en: 'Observable challenges in observation, reasoning, questioning, and decisions.',
    },
    status: 'in_development',
    implementedDetail: {
      bn: 'দোকান চ্যালেঞ্জ, স্মার্ট রুম আলফা ও প্যাট্রিক জেন ল্যাবের পর্যবেক্ষণ চ্যালেঞ্জ চালু আছে।',
      en: 'Shop challenge, Smart Room Alpha assessment & upgraded Patrick Jane Lab scenario active.',
    },
  },
];

export const LEARNING_STAGES: LearningStage[] = [
  {
    order: 1,
    id: 'introduction',
    name: { bn: 'পরিচিতি', en: 'Introduction' },
    description: { bn: 'দক্ষতাটি কেন গুরুত্বপূর্ণ।', en: 'Why the skill matters.' },
  },
  {
    order: 2,
    id: 'visual_learning',
    name: { bn: 'দৃশ্যমান শিক্ষা', en: 'Visual Learning' },
    description: { bn: 'ছবি, ডায়াগ্রাম বা ৩ডি মডেল।', en: 'Diagrams, visuals, or 3D representations.' },
  },
  {
    order: 3,
    id: 'concepts',
    name: { bn: 'মূল ধারণা', en: 'Concepts' },
    description: { bn: 'বিষয়টি গভীরভাবে বোঝা।', en: 'Understanding the core principles.' },
  },
  {
    order: 4,
    id: 'guided_practice',
    name: { bn: 'নির্দেশিত অনুশীলন', en: 'Guided Practice' },
    description: { bn: 'ধাপে ধাপে অনুশীলন।', en: 'Step-by-step exercises.' },
  },
  {
    order: 5,
    id: 'ai_simulation',
    name: { bn: 'এআই সিমুলেশন', en: 'AI Simulation' },
    description: { bn: 'পরিস্থিতিভিত্তিক সংলাপ অনুশীলন।', en: 'Scenario-based conversational practice.' },
  },
  {
    order: 6,
    id: 'challenge',
    name: { bn: 'চ্যালেঞ্জ', en: 'Challenge' },
    description: { bn: 'পরিবর্তিত পরিস্থিতিতে প্রয়োগ।', en: 'Applying skills under changing conditions.' },
  },
  {
    order: 7,
    id: 'real_mission',
    name: { bn: 'বাস্তব মিশন', en: 'Real Mission' },
    description: { bn: 'ঐচ্ছিক নিরাপদ বাস্তব প্রয়োগ।', en: 'Optional safe real-world application.' },
  },
  {
    order: 8,
    id: 'mastery_test',
    name: { bn: 'দক্ষতা পরীক্ষা', en: 'Mastery Test' },
    description: { bn: 'প্রদর্শিত পারফরম্যান্স যাচাই।', en: 'Demonstrated performance check.' },
  },
  {
    order: 9,
    id: 'reflection',
    name: { bn: 'প্রতিফলন', en: 'Reflection' },
    description: { bn: 'সিদ্ধান্ত ও ভুল পর্যালোচনা।', en: 'Reviewing mistakes and choices.' },
  },
  {
    order: 10,
    id: 'adaptive_test',
    name: { bn: 'অভিযোজিত পরীক্ষা', en: 'Adaptive Test' },
    description: { bn: 'নতুন পরিস্থিতিতে প্রয়োগ।', en: 'Applying the skill in an unfamiliar scenario.' },
  },
];

export const INTELLIGENCE_UNIVERSES: IntelligenceUniverse[] = [
  {
    id: 'U1',
    code: 'U1',
    domain: 'social_psychological',
    name: { bn: 'সামাজিক ও যোগাযোগ দক্ষতা', en: 'Social & Communication Mastery' },
    description: {
      bn: 'কথোপকথন শুরু, মনোযোগ দিয়ে শোনা, প্রশ্ন করা এবং স্পষ্টভাবে ভাব প্রকাশ।',
      en: 'Initiating conversations, active listening, follow-up questioning, and clear expression.',
    },
    status: 'in_development',
    availableModes: ['interactive_simulation', 'ai_roleplay', 'real_world_missions'],
    accentHex: '#8B5CF6',
  },
  {
    id: 'U2',
    code: 'U2',
    domain: 'social_psychological',
    name: { bn: 'মনস্তাত্ত্বিক ও মানবীয় বুদ্ধিমত্তা', en: 'Psychological & Human Intelligence' },
    description: {
      bn: 'প্রমাণভিত্তিক পর্যবেক্ষণ, সহমর্মিতা, স্মৃতিশক্তি ও যৌক্তিক অনুমান।',
      en: 'Evidence-based observation, empathy, recall, bias recognition, and ethical persuasion.',
    },
    status: 'in_development',
    availableModes: ['intelligence_challenges', 'ai_roleplay', 'interactive_simulation'],
    accentHex: '#A855F7',
    specialSystem: 'patrick_jane_lab',
  },
  {
    id: 'U3',
    code: 'U3',
    domain: 'intellectual',
    name: { bn: 'কণ্ঠস্বর, ব্যক্তিত্ব ও বুদ্ধিবৃত্তিক উপস্থিতি', en: 'Voice, Charisma & Intellectual Presence' },
    description: {
      bn: 'উচ্চারণ, গতি নিয়ন্ত্রণ, গল্প বলা এবং জটিল বিষয় সহজভাবে বোঝানো।',
      en: 'Projection, pacing, clear articulation, storytelling, and structured speaking.',
    },
    status: 'in_development',
    availableModes: ['voice_lab', 'ai_roleplay', 'intelligence_challenges'],
    accentHex: '#6366F1',
    specialSystem: 'voice_personas',
  },
  {
    id: 'U4',
    code: 'U4',
    domain: 'practical',
    name: { bn: 'যানবাহন ও যান্ত্রিক বুদ্ধিমত্তা', en: 'Vehicle & Mechanical Intelligence' },
    description: {
      bn: 'যাত্রী হিসেবে গাড়ি ও গণপরিবহনের অংশ চেনা এবং নিরাপত্তা সচেতনতা।',
      en: 'Passenger familiarity, component recognition, warning indicators, and safety awareness.',
    },
    status: 'in_development',
    availableModes: ['explore_3d', 'intelligence_challenges'],
    accentHex: '#3B82F6',
  },
  {
    id: 'U5',
    code: 'U5',
    domain: 'practical',
    name: { bn: 'গৃহস্থালি ও ইউটিলিটি বুদ্ধিমত্তা', en: 'Household & Utility Intelligence' },
    description: {
      bn: 'কল, সুইচ, রান্নাঘরের সরঞ্জাম এবং নিরাপদ গৃহস্থালি ব্যবস্থাপনা।',
      en: 'Taps, switches, appliances, plumbing awareness, and safe household maintenance.',
    },
    status: 'in_development',
    availableModes: ['explore_3d', 'real_world_missions'],
    accentHex: '#0EA5E9',
  },
  {
    id: 'U6',
    code: 'U6',
    domain: 'practical',
    name: { bn: 'ভ্রমণ ও পরিবহন বুদ্ধিমত্তা', en: 'Travel & Transportation Intelligence' },
    description: {
      bn: 'বাস, ট্রেন, বিমানবন্দর নেভিগেশন ও ভ্রমণের নথিপত্র পরিচালনা।',
      en: 'City transit, bus/train ticketing, airport check-in, and travel documents.',
    },
    status: 'planned',
    availableModes: ['explore_3d', 'interactive_simulation'],
    accentHex: '#14B8A6',
  },
  {
    id: 'U7',
    code: 'U7',
    domain: 'practical',
    name: { bn: 'জনসমাগমস্থল ও প্রাতিষ্ঠানিক বুদ্ধিমত্তা', en: 'Public Place & Institutional Intelligence' },
    description: {
      bn: 'দোকান, রেস্তোরাঁ, ব্যাংক, হাসপাতাল ও সরকারি অফিসের নিয়মকানুন।',
      en: 'Shops, restaurants, hotels, hospitals, banks, and public office etiquette.',
    },
    status: 'in_development',
    availableModes: ['explore_3d', 'interactive_simulation', 'ai_roleplay'],
    accentHex: '#10B981',
  },
  {
    id: 'U8',
    code: 'U8',
    domain: 'practical',
    name: { bn: 'রাস্তা, বহিরাঙ্গন ও পরিবেশ বুদ্ধিমত্তা', en: 'Street, Outdoor & Environmental Intelligence' },
    description: {
      bn: 'সড়ক নিরাপত্তা, মানচিত্র পড়া, আবহাওয়া ও জরুরি যোগাযোগ।',
      en: 'Traffic awareness, map reading, weather preparedness, and emergency communication.',
    },
    status: 'planned',
    availableModes: ['explore_3d', 'intelligence_challenges'],
    accentHex: '#F59E0B',
  },
  {
    id: 'U9',
    code: 'U9',
    domain: 'practical',
    name: { bn: 'আর্থিক ও লেনদেন বুদ্ধিমত্তা', en: 'Financial & Transaction Intelligence' },
    description: {
      bn: 'নগদ হিসাব, দাম তুলনা, রসিদ, মোবাইল ব্যাংকিং ও প্রতারণা প্রতিরোধ।',
      en: 'Cash handling, price comparison, bargaining, MFS safety, bills, and scam awareness.',
    },
    status: 'in_development',
    availableModes: ['interactive_simulation', 'ai_roleplay', 'intelligence_challenges'],
    accentHex: '#EAB308',
  },
  {
    id: 'U10',
    code: 'U10',
    domain: 'practical',
    name: { bn: 'ব্যক্তিগত স্বনির্ভরতা ও জীবন ব্যবস্থাপনা', en: 'Personal Independence & Life Management' },
    description: {
      bn: 'রান্না, পরিচ্ছন্নতা, নথিপত্র, ফোনালাপ ও সময় ব্যবস্থাপনা।',
      en: 'Cooking basics, grooming, organization, appointments, calls, and daily management.',
    },
    status: 'planned',
    availableModes: ['real_world_missions', 'interactive_simulation'],
    accentHex: '#EC4899',
  },
];

type RawSkillDef = [string, string, string, string, ('available' | 'in_development' | 'planned')?, string?];

const RAW_SKILLS_BY_UNIVERSE: Record<string, { domain: IntelligenceDomain; modes: LearningModeId[]; items: RawSkillDef[] }> = {
  U1: {
    domain: 'social_psychological',
    modes: ['interactive_simulation', 'ai_roleplay', 'real_world_missions'],
    items: [
      ['U1-S01', 'Conversation Initiation', 'কথোপকথন শুরু করা', 'Starting polite, natural interactions with context.', 'available', 'first_shop_visit'],
      ['U1-S02', 'Conversation Flow', 'কথোপকথনের ধারাবাহিকতা', 'Maintaining smooth turn-taking and relevant responses.', 'in_development'],
      ['U1-S03', 'Active Listening & Fast Speech Processing', 'সক্রিয় শ্রবণ ও দ্রুত কথা বোঝা', 'Catching key details when others speak quickly.'],
      ['U1-S04', 'Questioning & Follow-up Techniques', 'প্রশ্ন ও ফলো-আপ কৌশল', 'Asking clear follow-up questions to reduce confusion. Full 10-stage learning player available.', 'available', 'first_shop_visit'],
      ['U1-S05', 'Standard Bengali Fluency', 'প্রমিত বাংলা সাবলীলতা', 'Clear standard Bengali for formal and cross-regional settings.'],
      ['U1-S06', 'Formal & Professional Communication', 'আনুষ্ঠানিক ও পেশাদার যোগাযোগ', 'Respectful phrasing in institutions, interviews, and offices.'],
      ['U1-S07', 'Dialect Adaptation', 'আঞ্চলিক ভাষার সাথে মানিয়ে নেওয়া', 'Adapting across contexts while respecting every regional identity.'],
      ['U1-S08', 'Storytelling & Information Delivery', 'গল্প বলা ও তথ্য উপস্থাপন', 'Structuring facts and stories so listeners stay engaged.'],
      ['U1-S09', 'Voice Control, Articulation & Vocal Presence', 'কণ্ঠ নিয়ন্ত্রণ ও স্পষ্ট উচ্চারণ', 'Managing pace, pauses, and articulation clearly.'],
      ['U1-S10', 'Public Speaking & Memorable Communication', 'জনসমক্ষে বক্তব্য ও স্মরণীয় উপস্থাপনা', 'Delivering structured ideas to groups with confidence.'],
    ],
  },
  U2: {
    domain: 'social_psychological',
    modes: ['intelligence_challenges', 'ai_roleplay', 'interactive_simulation'],
    items: [
      ['U2-S01', 'Human Observation', 'মানুষ ও আচরণ পর্যবেক্ষণ', 'Noticing concrete facts and context without guessing motives.', 'in_development'],
      ['U2-S02', 'Behavioural Pattern Recognition', 'আচরণগত ধারা চেনা', 'Tracking repeated actions over time rather than snap judgements.'],
      ['U2-S03', 'Emotional Intelligence', 'আবেগীয় বুদ্ধিমত্তা', 'Recognizing emotions in yourself and responding thoughtfully.'],
      ['U2-S04', 'Empathy & Perspective Taking', 'সহমর্মিতা ও অন্যের দৃষ্টিকোণ বোঝা', 'Understanding how another person experiences a situation.'],
      ['U2-S05', 'Memory Training & Recall', 'স্মৃতিশক্তি ও পুনঃস্মরণ', 'Retaining environmental details, names, and key facts.'],
      ['U2-S06', 'Cognitive Bias Recognition', 'চিন্তার পক্ষপাত চেনা', 'Spotting assumptions and confirmation bias in your own thinking.'],
      ['U2-S07', 'Situational Inference', 'পরিস্থিতিগত অনুমান ও যুক্তি', 'Separating facts, observations, inferences, and hypotheses.', 'in_development'],
      ['U2-S08', 'Rapport Building', 'সুসম্পর্ক গড়ে তোলা', 'Building genuine trust through respectful listening.'],
      ['U2-S09', 'Negotiation & Ethical Persuasion', 'নৈতিক দর-কষাকষি ও যুক্তি উপস্থাপন', 'Finding fair outcomes honestly without manipulation.'],
      ['U2-S10', 'Conflict Management & Emotional Control', 'দ্বন্দ্ব নিরসন ও আবেগ নিয়ন্ত্রণ', 'De-escalating disagreements calmly and respectfully.'],
    ],
  },
  U3: {
    domain: 'intellectual',
    modes: ['voice_lab', 'ai_roleplay', 'intelligence_challenges'],
    items: [
      ['U3-S01', 'Voice Projection', 'কণ্ঠের স্পষ্ট প্রক্ষেপণ', 'Being clearly heard in a room without shouting.'],
      ['U3-S02', 'Voice Modulation', 'স্বরের ওঠানামা', 'Varying tone and emphasis for clarity and engagement.'],
      ['U3-S03', 'Speech Rhythm & Pacing', 'কথার ছন্দ ও গতি', 'Using intentional pauses so ideas land clearly.'],
      ['U3-S04', 'Clear Articulation', 'স্পষ্ট উচ্চারণ', 'Pronouncing words crisply across Bengali and English.'],
      ['U3-S05', 'Expressive Storytelling', 'অভিব্যক্তিপূর্ণ গল্প বলা', 'Bringing real examples alive with narrative flow.'],
      ['U3-S06', 'News Presenter-style Delivery', 'সংবাদ উপস্থাপকের মতো পরিবেশন', 'Neutral, structured, crisp information delivery. Full 10-stage voice course available.', 'available'],
      ['U3-S07', 'Explaining Complex Topics Simply', 'জটিল বিষয় সহজভাবে ব্যাখ্যা', 'Breaking difficult ideas into clear everyday steps.'],
      ['U3-S08', 'Spontaneous Speaking', 'তাৎক্ষণিক বক্তব্য', 'Organizing coherent answers on the spot.'],
      ['U3-S09', 'Persuasive Presentation', 'প্রভাবশালী উপস্থাপনা', 'Supporting claims with clear evidence and structure.'],
      ['U3-S10', 'Commanding Presence & Assertiveness', 'দৃঢ় উপস্থিতি ও আত্মবিশ্বাসী মতপ্রকাশ', 'Demonstrating calm competence without arrogance.'],
    ],
  },
  U4: {
    domain: 'practical',
    modes: ['explore_3d', 'intelligence_challenges'],
    items: [
      ['U4-S01', 'Car Anatomy', 'গাড়ির বাহ্যিক ও অভ্যন্তরীণ অংশ', 'Identifying major passenger-visible exterior and cabin components in interactive 3D.', 'available'],
      ['U4-S02', 'Mirrors & Window Systems', 'আয়না ও জানালা ব্যবস্থা', 'Understanding side mirrors, rear-view, and window controls.'],
      ['U4-S03', 'Doors, Locks & Central Locking', 'দরজা, লক ও চাইল্ড লক', 'Recognizing handles, locks, and passenger child-safety locks.'],
      ['U4-S04', 'Seats, Seatbelts & Passenger Controls', 'সিট, সিটবেল্ট ও যাত্রী নিয়ন্ত্রণ', 'Safe seating adjustment and seatbelt fastening awareness.'],
      ['U4-S05', 'Dashboard & Instrument Recognition', 'ড্যাশবোর্ড ও সূচক পরিচিতি', 'Reading speedometer, fuel gauge, and basic indicators.'],
      ['U4-S06', 'AC & Ventilation Systems', 'এসি ও বায়ু চলাচল ব্যবস্থা', 'Recirculation, vents, and passenger climate controls.'],
      ['U4-S07', 'Luggage & Trunk Systems', 'লাগেজ ও ট্রাঙ্ক ব্যবস্থা', 'Identifying boot release levers and safe luggage placement.'],
      ['U4-S08', 'Bus & Microbus Familiarity', 'বাস ও মাইক্রোবাস পরিচিতি', 'Doors, emergency exits, seats, and storage awareness.'],
      ['U4-S09', 'Common Vehicle Warning Indicators', 'সাধারণ সতর্কীকরণ বাতি', 'Recognizing red vs amber warning signals as a passenger.'],
      ['U4-S10', 'Vehicle Passenger Emergency Awareness', 'যাত্রীর জরুরি নিরাপত্তা সচেতনতা', 'Hazard lights, exit procedures, and asking for help calmly.'],
    ],
  },
  U5: {
    domain: 'practical',
    modes: ['explore_3d', 'real_world_missions'],
    items: [
      ['U5-S01', 'Tap & Faucet Systems', 'ট্যাপ ও পানির কল ব্যবস্থা', 'Recognizing lever, twist, and sensor taps safely.', 'available'],
      ['U5-S02', 'Shower & Mixer Systems', 'শাওয়ার ও মিক্সার ব্যবস্থা', 'Identifying hot/cold mixer direction before turning water on.'],
      ['U5-S03', 'Toilet Types & Operation', 'টয়লেটের ধরন ও ব্যবহার', 'Proper hygienic use of standard and Western toilets.'],
      ['U5-S04', 'Flush & Bidet Systems', 'ফ্লাশ ও বিডেট ব্যবস্থা', 'Dual-flush buttons and handheld sprayer operation.'],
      ['U5-S05', 'Kitchen Appliances', 'রান্নাঘরের সরঞ্জাম', 'Recognizing everyday kitchen devices and safe handling cues.'],
      ['U5-S06', 'Household Switches & Lighting', 'সুইচবোর্ড ও আলোক ব্যবস্থা', 'Understanding regulator knobs, sockets, and breaker labels.'],
      ['U5-S07', 'Water Tank & Pump Awareness', 'পানির ট্যাংক ও পাম্প সচেতনতা', 'Noticing water levels and knowing when to turn off switches.'],
      ['U5-S08', 'Basic Plumbing Recognition', 'সাধারণ প্লাম্বিং পরিচিতি', 'Spotting leaks, shutoff valves, and when to call a technician.'],
      ['U5-S09', 'Laundry & Washing Machines', 'লন্ড্রি ও ওয়াশিং মেশিন', 'Reading wash symbols, load limits, and cycle dials.'],
      ['U5-S10', 'Household Maintenance & Safety', 'গৃহস্থালি রক্ষণাবেক্ষণ ও নিরাপত্তা', 'Identifying basic hazards and keeping living spaces safe.'],
    ],
  },
  U6: {
    domain: 'practical',
    modes: ['explore_3d', 'interactive_simulation'],
    items: [
      ['U6-S01', 'City Navigation', 'শহরের পথচলা ও নেভিগেশন', 'Navigating landmarks, stops, and routes in Bangladeshi cities.'],
      ['U6-S02', 'Bus Ticketing & Travel', 'বাসের টিকিট ও ভ্রমণ', 'Checking route, counter, fare, and boarding platform.'],
      ['U6-S03', 'Train Ticketing & Station Navigation', 'ট্রেনের টিকিট ও স্টেশন নেভিগেশন', 'Reading platform boards, coach numbers, and seat tags.'],
      ['U6-S04', 'Flight Search & Booking', 'ফ্লাইট অনুসন্ধান ও বুকিং', 'Understanding itineraries, baggage allowance, and fare rules.'],
      ['U6-S05', 'Travel Documents', 'ভ্রমণের প্রয়োজনীয় নথিপত্র', 'Organizing NID, passport, tickets, and copies safely.'],
      ['U6-S06', 'Airport Entry & Check-in', 'বিমানবন্দরে প্রবেশ ও চেক-ইন', 'Reading departure screens and completing check-in steps.'],
      ['U6-S07', 'Baggage Drop & Security', 'ব্যাগেজ ড্রপ ও নিরাপত্তা তল্লাশি', 'Following liquid/electronics rules through security smoothly.'],
      ['U6-S08', 'Boarding Gate Navigation', 'বোর্ডিং গেট নেভিগেশন', 'Tracking boarding time, gate changes, and announcements.'],
      ['U6-S09', 'Arrival & Baggage Collection', 'আগমন ও ব্যাগেজ সংগ্রহ', 'Reading carousel monitors and exiting safely.'],
      ['U6-S10', 'International Travel Fundamentals', 'আন্তর্জাতিক ভ্রমণের মূল ভিত্তি', 'Customs forms, time zones, and respectful cross-border etiquette.'],
    ],
  },
  U7: {
    domain: 'practical',
    modes: ['explore_3d', 'interactive_simulation', 'ai_roleplay'],
    items: [
      ['U7-S01', 'Restaurant Etiquette & Ordering', 'রেস্তোরাঁর আদবকেতা ও অর্ডার', 'Reading menus, asking about ingredients, and polite ordering.'],
      ['U7-S02', 'Hotel Check-in & Services', 'হোটেল চেক-ইন ও সেবা', 'Confirming bookings, room details, and service requests.'],
      ['U7-S03', 'Hospital Reception & Navigation', 'হাসপাতালের রিসেপশন ও নেভিগেশন', 'Finding departments, serials, and asking reception clearly.'],
      ['U7-S04', 'Bank & ATM Awareness', 'ব্যাংক ও এটিএম সচেতনতা', 'Basic account counters, privacy at ATMs, and slip checks.'],
      ['U7-S05', 'Government Office Procedures', 'সরকারি অফিসের প্রক্রিয়া', 'Preparing forms, understanding queues, and polite inquiries.'],
      ['U7-S06', 'Shopping Mall Navigation', 'শপিং মল ও দোকান পরিচিতি', 'Locating sections, comparing items, and multi-floor mall visits (full mall mission planned).', 'in_development'],
      ['U7-S07', 'Courier & Parcel Services', 'কুরিয়ার ও পার্সেল সেবা', 'Addressing, tracking receipts, and checking parcel condition.'],
      ['U7-S08', 'Public Event & Conference Etiquette', 'অনুষ্ঠান ও সম্মেলনের আদবকেতা', 'Entering sessions, introductions, and audience etiquette.'],
      ['U7-S09', 'Professional Office Behaviour', 'পেশাদার অফিস আচরণ', 'Punctuality, workspace respect, and clear updates.'],
      ['U7-S10', 'Public Service Communication', 'জনসেবামূলক যোগাযোগ', 'Asking for help calmly and clearly at public counters.'],
    ],
  },
  U8: {
    domain: 'practical',
    modes: ['explore_3d', 'intelligence_challenges'],
    items: [
      ['U8-S01', 'Road & Traffic Awareness', 'সড়ক ও ট্রাফিক সচেতনতা', 'Reading pedestrian crossings, signals, and street flow.'],
      ['U8-S02', 'Public Transport Navigation', 'গণপরিবহন নেভিগেশন', 'Evaluating safe boarding, stops, and route signs.'],
      ['U8-S03', 'Reading Maps & Direction Signs', 'মানচিত্র ও দিকনির্দেশক চিহ্ন পড়া', 'Orienting with north, landmarks, and street boards.'],
      ['U8-S04', 'Weather & Environmental Awareness', 'আবহাওয়া ও পরিবেশ সচেতনতা', 'Planning around heat, storms, and visibility changes.'],
      ['U8-S05', 'Rain & Flood Preparedness', 'বৃষ্টি ও জলাবদ্ধতা প্রস্তুতি', 'Avoiding electrical and drainage hazards during heavy rain.'],
      ['U8-S06', 'Hill & Trail Safety', 'পাহাড় ও ট্রেইল নিরাপত্তা', 'Basic footing, hydration, weather caution, and group safety.'],
      ['U8-S07', 'Outdoor Navigation', 'বহিরাঙ্গন দিকনির্ণয়', 'Tracking reference landmarks without relying solely on battery.'],
      ['U8-S08', 'Getting Lost: Recovery & Assistance', 'পথ হারালে নিরাপদে ফিরে আসা', 'Staying calm, checking landmarks, and contacting trusted help.'],
      ['U8-S09', 'Emergency Communication', 'জরুরি যোগাযোগ', 'Giving concise location, situation, and needed help details.'],
      ['U8-S10', 'Environmental Risk Assessment', 'পরিবেশগত ঝুঁকি মূল্যায়ন', 'Noticing slippery surfaces, traffic, and unsafe structures.'],
    ],
  },
  U9: {
    domain: 'practical',
    modes: ['interactive_simulation', 'ai_roleplay', 'intelligence_challenges'],
    items: [
      ['U9-S01', 'Currency & Cash Handling', 'মুদ্রা ও নগদ টাকার হিসাব', 'Counting Bangladeshi Taka accurately and checking change.', 'available', 'first_shop_visit'],
      ['U9-S02', 'Bargaining & Negotiation', 'সম্মানজনক দর-কষাকষি', 'Negotiating politely using fair market information.'],
      ['U9-S03', 'Price Comparison', 'দাম ও মান তুলনা করা', 'Comparing unit price, pack size, and expiry before deciding.', 'available', 'first_shop_visit'],
      ['U9-S04', 'Mobile Financial Services', 'মোবাইল ফিন্যান্সিয়াল সার্ভিস (MFS)', 'Understanding PIN privacy, fees, and verifying numbers.'],
      ['U9-S05', 'Bank Transfer Fundamentals', 'ব্যাংক ট্রান্সফারের মূল ভিত্তি', 'Routing details, confirmation slips, and double-checking amounts.'],
      ['U9-S06', 'Bills & Receipts', 'বিল ও রসিদ যাচাই', 'Reading itemized totals, VAT notes, and keeping proof of purchase.'],
      ['U9-S07', 'Online Payment Safety', 'অনলাইন পেমেন্ট নিরাপত্তা', 'Spotting insecure links, OTP sharing scams, and fake receipts.'],
      ['U9-S08', 'Financial Scam Recognition', 'আর্থিক প্রতারণা চেনা', 'Recognizing urgent pressure tactics and impersonation calls.'],
      ['U9-S09', 'Personal Budgeting', 'ব্যক্তিগত বাজেট পরিকল্পনা', 'Allocating essentials, savings, and discretionary spending.'],
      ['U9-S10', 'Basic Business Transactions', 'মৌলিক ব্যবসায়িক লেনদেন', 'Tracking cost, selling price, invoice basics, and profit.'],
    ],
  },
  U10: {
    domain: 'practical',
    modes: ['real_world_missions', 'interactive_simulation'],
    items: [
      ['U10-S01', 'Cooking Fundamentals', 'রান্নার মৌলিক দক্ষতা', 'Food hygiene, prep sequence, and basic kitchen safety.'],
      ['U10-S02', 'Personal Grooming & Hygiene', 'ব্যক্তিগত পরিচ্ছন্নতা ও যত্ন', 'Daily routines for cleanliness, health, and presentation.'],
      ['U10-S03', 'Clothing & Laundry', 'পোশাক ও লন্ড্রি যত্ন', 'Sorting colors, reading tags, drying, and folding neatly.'],
      ['U10-S04', 'Basic Sewing & Repair', 'মৌলিক সেলাই ও মেরামত', 'Safe button sewing and simple mending habits.'],
      ['U10-S05', 'Room Organization', 'ঘর ও পড়ার টেবিল গোছানো', 'Creating functional zones so essentials are easy to find.'],
      ['U10-S06', 'Personal Document Management', 'ব্যক্তিগত নথিপত্র সংরক্ষণ', 'Keeping certificates, IDs, and warranties backed up safely.'],
      ['U10-S07', 'Making Appointments', 'অ্যাপয়েন্টমেন্ট নেওয়া', 'Confirming time, location, purpose, and contact details.'],
      ['U10-S08', 'Professional Phone Calls', 'পেশাদার ফোনালাপ', 'Clear greeting, concise purpose, and polite wrap-up.'],
      ['U10-S09', 'Time & Responsibility Management', 'সময় ও দায়িত্ব ব্যবস্থাপনা', 'Prioritizing commitments and setting realistic buffers.'],
      ['U10-S10', 'Independent Day Management', 'স্বনির্ভর দৈনন্দিন পরিচালনা', 'Planning meals, errands, budget, and rest sustainably.'],
    ],
  },
};

export const SKILLS: Skill[] = INTELLIGENCE_UNIVERSES.flatMap((universe) => {
  const def = RAW_SKILLS_BY_UNIVERSE[universe.id];
  return def.items.map(([id, enName, bnName, enDesc, status = 'planned', missionId]) => ({
    id,
    universeId: universe.id,
    domain: def.domain,
    name: { bn: bnName, en: enName },
    description: {
      bn: `${bnName} — ${enDesc}`,
      en: enDesc,
    },
    languages: ['bn', 'en'],
    learningModes: def.modes,
    recommendedStages:
      id === 'U1-S04' || id === 'U5-S01' || id === 'U3-S06' || id === 'U4-S01'
        ? [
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
          ]
        : status === 'available'
          ? ['introduction', 'visual_learning', 'ai_simulation', 'challenge', 'reflection']
          : ['introduction', 'visual_learning', 'concepts', 'guided_practice', 'real_mission'],
    status,
    missionId,
  }));
});

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_shop_complete',
    title: { bn: 'প্রথম দোকান বিজয়ী', en: 'First Shop Visitor' },
    description: {
      bn: 'রহিম স্টোরে প্রথম দোকান ভিজিট মিশনটি সফলভাবে সম্পন্ন করেছেন।',
      en: 'Completed the First Shop Visit mission at Rahim Store.',
    },
    criteriaNote: {
      bn: 'মিশন সম্পন্ন হলে আনলক হয়',
      en: 'Unlocked upon completing First Shop Visit',
    },
  },
  {
    id: 'curious_questioner',
    title: { bn: 'সচেতন প্রশ্নকর্তা', en: 'Thoughtful Questioner' },
    description: {
      bn: 'শুধু দাম নয়, মেয়াদ বা মান সম্পর্কে অতিরিক্ত ফলো-আপ প্রশ্ন করেছেন।',
      en: 'Asked a follow-up question beyond price (such as expiry or suitability).',
    },
    criteriaNote: {
      bn: 'দোকানে ফলো-আপ প্রশ্ন করলে আনলক হয়',
      en: 'Ask a follow-up question during the shop conversation',
    },
  },
  {
    id: 'evidence_thinker',
    title: { bn: 'প্রমাণভিত্তিক চিন্তাবিদ', en: 'Evidence-First Thinker' },
    description: {
      bn: 'প্যাট্রিক জেন ল্যাবে তথ্য ও অনুমানের পার্থক্য অনুশীলন সম্পন্ন করেছেন।',
      en: 'Completed the Patrick Jane Lab fact vs inference prototype.',
    },
    criteriaNote: {
      bn: 'প্যাট্রিক জেন ল্যাব প্রোটোটাইপ সম্পন্ন করলে',
      en: 'Complete the Patrick Jane Lab observation prototype',
    },
  },
  {
    id: 'real_world_starter',
    title: { bn: 'বাস্তব জীবনের প্রথম ধাপ', en: 'Real-World Step' },
    description: {
      bn: 'পৃথকভাবে অন্তত ১টি নিরাপদ বাস্তব-জগতের স্ব-প্রতিবেদিত অনুশীলন লিপিবদ্ধ করেছেন।',
      en: 'Logged at least 1 safe self-reported real-world practice record separately.',
    },
    criteriaNote: {
      bn: '১টি নিরাপদ বাস্তব অনুশীলন যোগ করলে',
      en: 'Log 1 safe real-world practice entry',
    },
  },
  {
    id: 'smart_room_seminar_complete',
    title: { bn: 'সেমিনার অংশগ্রহণকারী', en: 'Seminar Contributor' },
    description: {
      bn: 'স্মার্ট রুম আলফায় (বিশ্ববিদ্যালয় সেমিনার) ৩ জন চরিত্রের সাথে আলোচনা সম্পন্ন করেছেন।',
      en: 'Completed the 3-NPC University Seminar scenario in Smart Room Alpha.',
    },
    criteriaNote: {
      bn: 'স্মার্ট রুম আলফা সেমিনার সম্পন্ন করলে',
      en: 'Complete Smart Room Alpha University Seminar',
    },
  },
  {
    id: 'skill_u1_s04_master',
    title: { bn: 'প্রশ্ন ও ফলো-আপ দক্ষ', en: 'Questioning Path Complete' },
    description: {
      bn: 'U1-S04 এর সম্পূর্ণ ১০-ধাপের লার্নিং প্লেয়ার সম্পন্ন করেছেন।',
      en: 'Completed all 10 stages of the U1-S04 Questioning & Follow-up learning path.',
    },
    criteriaNote: {
      bn: 'U1-S04 এর ১০টি ধাপ সম্পন্ন করলে',
      en: 'Complete all 10 stages of U1-S04',
    },
  },
  {
    id: 'skill_u5_s01_master',
    title: { bn: 'ট্যাপ ও কল পর্যবেক্ষণ দক্ষ', en: 'Tap Systems Lab Complete' },
    description: {
      bn: 'U5-S01 এর ৩ডি ট্যাপ ল্যাব ও সম্পূর্ণ ১০-ধাপের কোর্স সম্পন্ন করেছেন।',
      en: 'Completed the 3D Tap Exploration Lab and all 10 stages of U5-S01.',
    },
    criteriaNote: {
      bn: 'U5-S01 এর ১০টি ধাপ সম্পন্ন করলে',
      en: 'Complete all 10 stages of U5-S01',
    },
  },
  {
    id: 'skill_u3_s06_master',
    title: { bn: 'উপস্থাপনা ও ভয়েস দক্ষ', en: 'Presenter Delivery Complete' },
    description: {
      bn: 'U3-S06 এর ভয়েস ল্যাব অনুশীলন ও সম্পূর্ণ ১০-ধাপের কোর্স সম্পন্ন করেছেন।',
      en: 'Completed the local Voice Lab exercise and all 10 stages of U3-S06.',
    },
    criteriaNote: {
      bn: 'U3-S06 এর ১০টি ধাপ ও ভয়েস অনুশীলন সম্পন্ন করলে',
      en: 'Complete all 10 stages of U3-S06 with voice practice evidence',
    },
  },
  {
    id: 'skill_u4_s01_master',
    title: { bn: 'গাড়ির অংশ ও যাত্রী সচেতনতা দক্ষ', en: '3D Car Anatomy Complete' },
    description: {
      bn: 'U4-S01 এর ৩ডি গাড়ি ল্যাব (বাহ্যিক, ভেতরের ও কাটঅ্যাওয়ে) ও সম্পূর্ণ ১০-ধাপের কোর্স সম্পন্ন করেছেন।',
      en: 'Completed the 3D Passenger Car Lab (Exterior, Interior & Cutaway) and all 10 stages of U4-S01.',
    },
    criteriaNote: {
      bn: 'U4-S01 এর ১০টি ধাপ ও ৩ডি অনুসন্ধান সম্পন্ন করলে',
      en: 'Complete all 10 stages of U4-S01 with verified 3D vehicle exploration',
    },
  },
];
