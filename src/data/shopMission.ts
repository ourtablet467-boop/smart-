import type {
  DialogueNode,
  KnowledgeChallengeQuestion,
  Mission,
  NPC,
  ReflectionQuestion,
  Scenario,
  ShopProduct,
} from '../types/domain';

export const FIRST_SHOP_MISSION_ID = 'first_shop_visit';

export const SHOPKEEPER_NPC: NPC = {
  id: 'npc_rahim_chacha',
  name: { bn: 'রহিম চাচা', en: 'Rahim Chacha' },
  role: { bn: 'স্থানীয় মুদি দোকানি', en: 'Local Grocery Shopkeeper' },
  persona: {
    bn: 'আন্তরিক, বাস্তববাদী ও ব্যস্ত পাড়ার দোকানদার যিনি ভদ্র ও স্পষ্ট প্রশ্ন পছন্দ করেন।',
    en: 'Warm, practical, busy neighbourhood shopkeeper who appreciates polite and clear questions.',
  },
  greeting: {
    bn: 'আসসালামু আলাইকুম! আসো, কী লাগবে বলো?',
    en: 'Assalamu Alaikum! Welcome in, what do you need today?',
  },
  communicationStyle: {
    bn: 'স্বাভাবিক কথ্য বাংলা ও সরাসরি তথ্য',
    en: 'Natural conversational Bengali & concise direct answers',
  },
  knowledgeBase: [
    'Sandal soap demo price: 55 BDT (100g)',
    'Neem Fresh soap demo price: 48 BDT (100g)',
    'Family Pack 3pcs soap demo price: 140 BDT (3x100g)',
    'All demo stock expiry: 2027-08',
    'All prices shown are fictional demonstration prices in BDT',
  ],
  accentHex: '#F59E0B',
};

export const SHOP_PRODUCTS: ShopProduct[] = [
  {
    id: 'prod_sandal_soap',
    name: { bn: 'স্যান্ডাল সাবান (১০০ গ্রাম)', en: 'Sandal Soap (100g)' },
    brandLabel: 'Demo Brand A',
    category: { bn: 'ব্যক্তিগত যত্ন', en: 'Personal Care' },
    priceBdt: 55,
    netWeight: '100g',
    expiryLabel: { bn: 'মেয়াদ: আগস্ট ২০২৭', en: 'Expiry: Aug 2027' },
    features: {
      bn: 'মৃদু সুগন্ধি, দৈনন্দিন ব্যবহারের উপযোগী। (কাল্পনিক ডেমো মূল্য)',
      en: 'Mild scent, suitable for daily use. (Fictional demo price)',
    },
    isRequestedItem: true,
    shelfColorHex: '#334155',
    boxColorHex: '#F59E0B',
    stockStatus: 'in_stock',
  },
  {
    id: 'prod_neem_soap',
    name: { bn: 'নিম ফ্রেশ সাবান (১০০ গ্রাম)', en: 'Neem Fresh Soap (100g)' },
    brandLabel: 'Demo Brand B',
    category: { bn: 'ব্যক্তিগত যত্ন', en: 'Personal Care' },
    priceBdt: 48,
    netWeight: '100g',
    expiryLabel: { bn: 'মেয়াদ: অক্টোবর ২০২৭', en: 'Expiry: Oct 2027' },
    features: {
      bn: 'তুলনামূলক কম দাম, সাধারণ ত্বকের জন্য। (কাল্পনিক ডেমো মূল্য)',
      en: 'Lower price per bar, everyday cleansing. (Fictional demo price)',
    },
    isRequestedItem: true,
    shelfColorHex: '#334155',
    boxColorHex: '#10B981',
    stockStatus: 'in_stock',
  },
  {
    id: 'prod_family_pack',
    name: { bn: 'ফ্যামিলি প্যাক ৩টি সাবান (৩০০ গ্রাম)', en: 'Family Pack 3 Bars (300g)' },
    brandLabel: 'Demo Brand A',
    category: { bn: 'সঞ্চয় প্যাক', en: 'Value Pack' },
    priceBdt: 140,
    netWeight: '3 × 100g',
    expiryLabel: { bn: 'মেয়াদ: আগস্ট ২০২৭', en: 'Expiry: Aug 2027' },
    features: {
      bn: 'প্রতি পিস ~৳৪৭ পড়ে; পরিবারের জন্য সাশ্রয়ী। (কাল্পনিক ডেমো মূল্য)',
      en: 'Approx. ৳47 per bar; economical for regular household use. (Fictional demo price)',
    },
    isRequestedItem: true,
    shelfColorHex: '#334155',
    boxColorHex: '#8B5CF6',
    stockStatus: 'low_stock',
  },
];

export const FIRST_SHOP_MISSION: Mission = {
  id: FIRST_SHOP_MISSION_ID,
  title: {
    bn: 'প্রথম দোকান ভিজিট (মুদি দোকান)',
    en: 'First Shop Visit (Grocery Shop)',
  },
  subtitle: {
    bn: 'রহিম স্টোরে গিয়ে সাবান কেনা ও ভদ্র যোগাযোগ',
    en: 'Visit Rahim Store, inspect soap, ask clear questions, and decide wisely.',
  },
  description: {
    bn: 'পাড়ার মুদি দোকানে গিয়ে একটি সাবানের প্যাকেট খুঁজুন, দোকানদার রহিম চাচার সাথে ভদ্রভাবে কথা বলুন, দাম ও মেয়াদ জেনে বুঝেশুনে সিদ্ধান্ত নিন। সব মূল্য কাল্পনিক ডেমো মূল্য (BDT)।',
    en: 'Enter a Bangladeshi neighbourhood grocery shop, locate a soap package, speak politely with Rahim Chacha, ask about price and expiry, and make an informed decision. All prices are fictional demo BDT values.',
  },
  skillIds: ['U1-S01', 'U1-S04', 'U7-S06', 'U9-S01', 'U9-S03'],
  universeIds: ['U1', 'U7', 'U9'],
  xpReward: 150,
  difficulty: 'beginner',
  status: 'available',
  locationName: { bn: 'রহিম স্টোর, পাড়ার রাস্তা', en: 'Rahim Store, Neighbourhood Street' },
  estimatedMinutes: 6,
  isDemoPricing: true,
};

export const FIRST_SHOP_SCENARIO: Scenario = {
  id: 'scenario_first_shop',
  missionId: FIRST_SHOP_MISSION_ID,
  title: { bn: 'রহিম স্টোর সিমুলেশন', en: 'Rahim Store Simulation' },
  setting: { bn: 'বাংলাদেশি পাড়ার মুদি দোকান', en: 'Bangladeshi neighbourhood mudi dokan' },
  npcs: [SHOPKEEPER_NPC],
  objectives: [
    { bn: 'দোকানে প্রবেশ ও তাক পর্যবেক্ষণ', en: 'Enter shop and inspect the shelf' },
    { bn: 'একটি সাবান নির্বাচন', en: 'Select a soap product' },
    { bn: 'দোকানদারকে সালাম/সম্ভাষণ ও প্রশ্ন করা', en: 'Greet shopkeeper and ask relevant questions' },
    { bn: 'দাম ও মেয়াদ/তথ্য যাচাই করে সিদ্ধান্ত', en: 'Verify price & details before deciding' },
    { bn: 'প্রতিফলন ও জ্ঞান চ্যালেঞ্জ সম্পন্ন করা', en: 'Complete reflection and knowledge challenge' },
  ],
  status: 'available',
};

export const SHOP_DIALOGUE_TREE: Record<string, DialogueNode> = {
  root: {
    id: 'root',
    npcText: {
      bn: 'আসসালামু আলাইকুম! কেমন আছো? বলো, দোকানে আজ কী লাগবে?',
      en: 'Assalamu Alaikum! How are you? Tell me, what are you looking for today?',
    },
    coachingNote: {
      bn: 'ভদ্র সম্ভাষণ দিয়ে কথা শুরু করলে যোগাযোগ সহজ হয়।',
      en: 'Starting with a polite greeting builds immediate comfort and respect.',
    },
    choices: [
      {
        id: 'greet_polite',
        label: {
          bn: 'ওয়ালাইকুম সালাম চাচা, ভালো আছি। আমার একটা সাবান দরকার ছিল।',
          en: 'Wa Alaikum Salam Chacha, I am well. I needed a bar of soap.',
        },
        nextNodeId: 'availability_reply',
        intent: 'greeting',
        eventType: 'GREETED_SHOPKEEPER',
        qualityTag: 'strong',
      },
      {
        id: 'direct_ask',
        label: {
          bn: 'চাচা, সাবান আছে?',
          en: 'Chacha, do you have soap?',
        },
        nextNodeId: 'availability_reply',
        intent: 'availability',
        eventType: 'ASKED_AVAILABILITY',
        qualityTag: 'acceptable',
      },
      {
        id: 'skip_to_price',
        label: {
          bn: 'সাবানের দাম কত?',
          en: 'How much is the soap?',
        },
        nextNodeId: 'price_direct_reply',
        intent: 'price',
        eventType: 'ASKED_PRICE',
        qualityTag: 'acceptable',
      },
    ],
  },
  availability_reply: {
    id: 'availability_reply',
    npcText: {
      bn: 'হ্যাঁ বাবা, আছে। তাকে স্যান্ডাল সাবান, নিম ফ্রেশ আর ৩ পিসের ফ্যামিলি প্যাক রাখা আছে। কোনটা দেখছিলে?',
      en: 'Yes, I have them. On the shelf there is Sandal soap, Neem Fresh, and a 3-bar Family Pack. Which one were you looking at?',
    },
    choices: [
      {
        id: 'ask_avail_specific',
        label: {
          bn: 'আমি তাকটা দেখেছি। স্যান্ডাল ও নিম ফ্রেশ কি দুটোই এখন পাওয়া যাচ্ছে?',
          en: 'I checked the shelf. Are both Sandal and Neem Fresh in stock right now?',
        },
        nextNodeId: 'stock_confirmed',
        intent: 'availability',
        eventType: 'ASKED_AVAILABILITY',
        qualityTag: 'strong',
      },
      {
        id: 'ask_price_now',
        label: {
          bn: 'এগুলোর দাম কত করে পড়বে?',
          en: 'How much does each of them cost?',
        },
        nextNodeId: 'price_explained',
        intent: 'price',
        eventType: 'ASKED_PRICE',
        qualityTag: 'strong',
      },
    ],
  },
  stock_confirmed: {
    id: 'stock_confirmed',
    npcText: {
      bn: 'হ্যাঁ, দুটোই আছে। ফ্যামিলি প্যাক শুধু কয়েকটা বাকি আছে। দাম জানতে চাও?',
      en: 'Yes, both are available. Only a few Family Packs are left. Would you like to know the prices?',
    },
    choices: [
      {
        id: 'ask_prices_clear',
        label: {
          bn: 'জি চাচা, প্রতিটার দাম একটু বলবেন?',
          en: 'Yes Chacha, could you share the price of each?',
        },
        nextNodeId: 'price_explained',
        intent: 'price',
        eventType: 'ASKED_PRICE',
        qualityTag: 'strong',
      },
    ],
  },
  price_direct_reply: {
    id: 'price_direct_reply',
    npcText: {
      bn: 'স্যান্ডাল সাবান ৫৫ টাকা, নিম ফ্রেশ ৪৮ টাকা, আর ৩ পিসের ফ্যামিলি প্যাক ১৪০ টাকা। (ডেমো মূল্য) — কোনটা নিবে?',
      en: 'Sandal soap is ৳55, Neem Fresh is ৳48, and the 3-bar Family Pack is ৳140 (demo prices). Which one would you like?',
    },
    coachingNote: {
      bn: 'সরাসরি দাম জিজ্ঞাসা করা কাজের, তবে আগে সম্ভাষণ ও ফলো-আপ প্রশ্ন করলে সিদ্ধান্ত আরও ভালো হয়।',
      en: 'Asking price directly gets facts quickly, though greeting first and asking a follow-up question improves decision quality.',
    },
    choices: [
      {
        id: 'followup_expiry_direct',
        label: {
          bn: 'ধন্যবাদ চাচা। এগুলোর মেয়াদ আর ওজন কি একই?',
          en: 'Thank you Chacha. Could you tell me their expiry dates and weights?',
        },
        nextNodeId: 'followup_reply',
        intent: 'follow_up',
        eventType: 'ASKED_FOLLOW_UP',
        qualityTag: 'strong',
      },
      {
        id: 'clarify_unit_direct',
        label: {
          bn: 'ফ্যামিলি প্যাক নিলে প্রতি পিস কত পড়ে?',
          en: 'With the Family Pack, roughly how much is one bar?',
        },
        nextNodeId: 'clarification_reply',
        intent: 'clarification',
        eventType: 'ASKED_CLARIFICATION',
        qualityTag: 'strong',
      },
      {
        id: 'buy_quick_direct',
        label: {
          bn: 'আচ্ছা, একটা স্যান্ডাল সাবান দিয়ে দিন।',
          en: 'Okay, please give me one Sandal soap.',
        },
        nextNodeId: 'closing_buy',
        intent: 'decide_buy',
        eventType: 'DECISION_BUY',
        qualityTag: 'acceptable',
      },
    ],
  },
  price_explained: {
    id: 'price_explained',
    npcText: {
      bn: 'স্যান্ডাল সাবান ৫৫ টাকা (১০০ গ্রাম), নিম ফ্রেশ ৪৮ টাকা (১০০ গ্রাম), আর ৩ পিসের ফ্যামিলি প্যাক ১৪০ টাকা। (সবগুলোই কাল্পনিক ডেমো মূল্য।)',
      en: 'Sandal soap is ৳55 (100g), Neem Fresh is ৳48 (100g), and the 3-bar Family Pack is ৳140. (All fictional demo prices.)',
    },
    choices: [
      {
        id: 'ask_followup_expiry',
        label: {
          bn: 'চাচা, এগুলোর মেয়াদ কবে পর্যন্ত? আর কোনটা নিয়মিত ব্যবহারের জন্য বেশি সাশ্রয়ী?',
          en: 'Chacha, when do they expire, and which option gives better value for regular use?',
        },
        nextNodeId: 'followup_reply',
        intent: 'follow_up',
        eventType: 'ASKED_FOLLOW_UP',
        qualityTag: 'strong',
      },
      {
        id: 'ask_clarification_pack',
        label: {
          bn: 'একটু বুঝিয়ে বলবেন — ফ্যামিলি প্যাক ৩ পিসের সাথে সিঙ্গেল সাবানের দামের পার্থক্য কত?',
          en: 'Could you clarify the price difference between the 3-bar pack and single bars?',
        },
        nextNodeId: 'clarification_reply',
        intent: 'clarification',
        eventType: 'ASKED_CLARIFICATION',
        qualityTag: 'strong',
      },
      {
        id: 'decide_buy_early',
        label: {
          bn: 'ঠিক আছে, আমি একটা বেছে নিয়েছি, এখন কিনে নিব।',
          en: 'Alright, I have chosen one and would like to buy it now.',
        },
        nextNodeId: 'closing_buy',
        intent: 'decide_buy',
        eventType: 'DECISION_BUY',
        qualityTag: 'acceptable',
      },
    ],
  },
  followup_reply: {
    id: 'followup_reply',
    npcText: {
      bn: 'স্যান্ডাল আর ফ্যামিলি প্যাকের মেয়াদ আগস্ট ২০২৭, নিমের মেয়াদ অক্টোবর ২০২৭। নিয়মিত পরিবারের ব্যবহারে ফ্যামিলি প্যাক নিলে প্রতিটায় প্রায় ৮–৯ টাকা সাশ্রয় হয়।',
      en: 'Sandal and Family Pack expire in Aug 2027, and Neem Fresh in Oct 2027. For regular family use, the Family Pack saves roughly ৳8–9 per bar compared to single Sandal bars.',
    },
    coachingNote: {
      bn: 'চমৎকার! মেয়াদ ও সাশ্রয় সম্পর্কে জিজ্ঞাসা করে আপনি সঠিক তথ্য জেনেছেন।',
      en: 'Great questioning! Checking expiry and value per unit helps you make an informed decision.',
    },
    choices: [
      {
        id: 'decide_buy_informed',
        label: {
          bn: 'তথ্যগুলো খুব কাজের ছিল। আমি নির্বাচিত সাবানটি কিনতে চাই — ধন্যবাদ চাচা!',
          en: 'Those details are very helpful. I will buy my selected soap — thank you Chacha!',
        },
        nextNodeId: 'closing_buy',
        intent: 'decide_buy',
        eventType: 'DECISION_BUY',
        qualityTag: 'strong',
      },
      {
        id: 'decide_compare_informed',
        label: {
          bn: 'ধন্যবাদ চাচা, আমি বাসায় সবার সাথে কথা বলে/বাজেট মিলিয়ে পরে এসে নেব।',
          en: 'Thank you Chacha, I will compare with our household budget first and come back later.',
        },
        nextNodeId: 'closing_compare',
        intent: 'decide_compare',
        eventType: 'DECISION_COMPARE',
        qualityTag: 'strong',
      },
    ],
  },
  clarification_reply: {
    id: 'clarification_reply',
    npcText: {
      bn: 'তিনটা স্যান্ডাল আলাদা কিনলে ১৬৫ টাকা (৫৫×৩) হতো, কিন্তু ফ্যামিলি প্যাক ১৪০ টাকা — মানে ২৫ টাকা সাশ্রয়। তবে একজনের জন্য শুধু একটা নিম নিলেই ৪৮ টাকায় হয়ে যাবে।',
      en: 'Buying three Sandal bars separately would be ৳165 (55×3), while the Family Pack is ৳140 — saving ৳25. For just one bar, Neem Fresh is ৳48.',
    },
    choices: [
      {
        id: 'decide_buy_after_math',
        label: {
          bn: 'হিসাবটা পরিষ্কার! আমি তাহলে কেনার সিদ্ধান্ত নিলাম।',
          en: 'That math is clear! I am ready to buy.',
        },
        nextNodeId: 'closing_buy',
        intent: 'decide_buy',
        eventType: 'DECISION_BUY',
        qualityTag: 'strong',
      },
      {
        id: 'decide_compare_after_math',
        label: {
          bn: 'বুঝতে পেরেছি, ধন্যবাদ। আজকে শুধু তুলনা করে দেখলাম, পরে নিব।',
          en: 'Understood, thank you. Today I am just comparing options before buying.',
        },
        nextNodeId: 'closing_compare',
        intent: 'decide_compare',
        eventType: 'DECISION_COMPARE',
        qualityTag: 'strong',
      },
    ],
  },
  closing_buy: {
    id: 'closing_buy',
    npcText: {
      bn: 'এই নাও তোমার সাবান ও খুচরা হিসাবের রসিদ। আর কিছু লাগলে বলো!',
      en: 'Here is your soap and the itemized demo receipt. Let me know if you need anything else!',
    },
    choices: [
      {
        id: 'polite_goodbye_buy',
        label: {
          bn: 'না চাচা, অনেক ধন্যবাদ। আসসালামু আলাইকুম, ভালো থাকবেন।',
          en: 'No Chacha, thank you very much. Assalamu Alaikum, take care.',
        },
        nextNodeId: 'done',
        intent: 'closing',
        eventType: 'USED_POLITE_CLOSING',
        qualityTag: 'strong',
      },
      {
        id: 'short_goodbye_buy',
        label: {
          bn: 'আচ্ছা, যাচ্ছি।',
          en: 'Okay, leaving now.',
        },
        nextNodeId: 'done',
        intent: 'closing',
        qualityTag: 'acceptable',
      },
    ],
  },
  closing_compare: {
    id: 'closing_compare',
    npcText: {
      bn: 'কোনো সমস্যা নেই বাবা! দেখে-শুনে বুঝে কেনাটাই ভালো। পরে প্রয়োজন হলে এসো।',
      en: 'No problem at all! Checking carefully before buying is smart. Visit again when you need it.',
    },
    choices: [
      {
        id: 'polite_goodbye_compare',
        label: {
          bn: 'সময় দেওয়ার জন্য ধন্যবাদ চাচা। আসসালামু আলাইকুম।',
          en: 'Thank you for your time Chacha. Assalamu Alaikum.',
        },
        nextNodeId: 'done',
        intent: 'closing',
        eventType: 'USED_POLITE_CLOSING',
        qualityTag: 'strong',
      },
    ],
  },
  done: {
    id: 'done',
    npcText: {
      bn: 'ওয়ালাইকুম সালাম! সাবধানে যাও।',
      en: 'Wa Alaikum Salam! Take care.',
    },
    choices: [],
    isEnd: true,
  },
};

export const REFLECTION_QUESTIONS: ReflectionQuestion[] = [
  {
    id: 'ref_communication',
    prompt: {
      bn: 'দোকানদারের সাথে কথা বলার সময় সবচেয়ে কার্যকর অভ্যাস কোনটি মনে হয়েছে?',
      en: 'Which communication habit felt most effective when speaking with the shopkeeper?',
    },
    options: [
      {
        id: 'opt_polite_clear',
        label: {
          bn: 'ভদ্র সম্ভাষণ দিয়ে স্পষ্ট ও নির্দিষ্ট প্রশ্ন করা',
          en: 'Greeting politely and asking clear, specific questions',
        },
        insight: {
          bn: 'এটি পারস্পরিক সম্মান বাড়ায় এবং ভুল বোঝাবুঝি কমায়।',
          en: 'This builds mutual respect and reduces misunderstandings.',
        },
        isThoughtful: true,
      },
      {
        id: 'opt_silent_guess',
        label: {
          bn: 'কোনো প্রশ্ন না করে আন্দাজে নিয়ে নেওয়া',
          en: 'Taking an item without asking anything',
        },
        insight: {
          bn: 'প্রশ্ন না করলে দাম, মেয়াদ বা উপযোগিতা সম্পর্কে অজানা থেকে যায়।',
          en: 'Skipping questions leaves price, expiry, and suitability uncertain.',
        },
        isThoughtful: false,
      },
    ],
  },
  {
    id: 'ref_decision',
    prompt: {
      bn: 'কেনার আগে কোন তথ্যটি সবচেয়ে বেশি সিদ্ধান্তে সাহায্য করেছে?',
      en: 'Which information helped most before deciding whether to buy?',
    },
    options: [
      {
        id: 'opt_compare_value',
        label: {
          bn: 'প্রতি ইউনিট দাম, মেয়াদ ও নিজের প্রয়োজন মিলিয়ে দেখা',
          en: 'Comparing unit price, expiry date, and actual need',
        },
        insight: {
          bn: 'তুলনা করে সিদ্ধান্ত নিলে অপ্রয়োজনীয় খরচ কমে।',
          en: 'Comparing value and expiry leads to smarter everyday spending.',
        },
        isThoughtful: true,
      },
      {
        id: 'opt_only_color',
        label: {
          bn: 'শুধু প্যাকেটের রঙ দেখে বেছে নেওয়া',
          en: 'Choosing solely by the color of the wrapper',
        },
        insight: {
          bn: 'প্যাকেটের চেয়ে মেয়াদ, ওজন ও ইউনিট দাম বেশি নির্ভরযোগ্য তথ্য।',
          en: 'Expiry, weight, and unit price are more reliable than packaging color.',
        },
        isThoughtful: false,
      },
    ],
  },
];

export const KNOWLEDGE_CHALLENGE_QUESTIONS: KnowledgeChallengeQuestion[] = [
  {
    id: 'kc_unit_price',
    prompt: {
      bn: '১টি স্যান্ডাল সাবানের ডেমো মূল্য ৳৫৫। ৩টির ফ্যামিলি প্যাক ৳১৪০। আলাদা ৩টি কেনার চেয়ে ফ্যামিলি প্যাকে কত সাশ্রয় হয়?',
      en: 'One Sandal bar costs ৳55 (demo price) and a 3-bar Family Pack costs ৳140. How much do you save with the pack vs buying 3 separately?',
    },
    options: [
      {
        id: 'kc_a',
        label: { bn: '৳১৫ সাশ্রয়', en: '৳15 saved' },
        isCorrect: false,
        explanation: {
          bn: 'আলাদা ৩টির দাম ৫৫ × ৩ = ৳১৬৫। তাই ১৬৫ − ১৪০ = ৳২৫।',
          en: 'Three separate bars cost 55 × 3 = ৳165, so 165 − 140 = ৳25.',
        },
      },
      {
        id: 'kc_b',
        label: { bn: '৳২৫ সাশ্রয়', en: '৳25 saved' },
        isCorrect: true,
        explanation: {
          bn: 'সঠিক! ৫৫ × ৩ = ৳১৬৫ এবং ১৬৫ − ১৪০ = ৳২৫ সাশ্রয়।',
          en: 'Correct! 55 × 3 = ৳165, and 165 − 140 = ৳25 saved.',
        },
      },
      {
        id: 'kc_c',
        label: { bn: '৳৩৫ সাশ্রয়', en: '৳35 saved' },
        isCorrect: false,
        explanation: {
          bn: 'পুনরায় হিসাব করুন: (৫৫ × ৩) − ১৪০ = ২৫।',
          en: 'Check the math: (55 × 3) − 140 = 25.',
        },
      },
    ],
  },
  {
    id: 'kc_followup',
    prompt: {
      bn: 'একটি অপরিচিত পণ্য কেনার আগে নিচের কোন প্রশ্নটি সবচেয়ে বেশি অনিশ্চয়তা কমায়?',
      en: 'Before buying an unfamiliar item, which question reduces uncertainty the most?',
    },
    options: [
      {
        id: 'kc2_a',
        label: {
          bn: 'দাম, ওজন/পরিমাণ এবং মেয়াদোত্তীর্ণের তারিখ জানতে চাওয়া',
          en: 'Asking for the price, net weight, and expiry date',
        },
        isCorrect: true,
        explanation: {
          bn: 'সঠিক! এই তিনটি প্রত্যক্ষ তথ্য তুলনা ও নিরাপদ সিদ্ধান্ত নিতে সাহায্য করে।',
          en: 'Correct! These three concrete facts support comparison and safe decisions.',
        },
      },
      {
        id: 'kc2_b',
        label: {
          bn: 'শুধু জিজ্ঞাসা করা যে অন্যরা এটি কিনছে কি না',
          en: 'Asking only whether other people buy it',
        },
        isCorrect: false,
        explanation: {
          bn: 'জনপ্রিয়তা কিছুটা ধারণা দিলেও দাম, ওজন ও মেয়াদের মতো সরাসরি তথ্য দেয় না।',
          en: 'Popularity gives limited context and skips concrete price, size, and expiry facts.',
        },
      },
    ],
  },
];
