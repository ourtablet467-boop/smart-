import type { Language } from '../types/domain';

export interface Translations {
  appName: string;
  tagline: string;
  academySubtitle: string;
  nav: {
    home: string;
    world: string;
    skills: string;
    ai_training: string;
    missions: string;
    profile: string;
  };
  status: {
    available: string;
    in_development: string;
    planned: string;
    demo: string;
    notAssessed: string;
    completed: string;
    inProgress: string;
    notStarted: string;
    guestLocal: string;
    cloudNotConnected: string;
    aiLive: string;
    aiNotConnected: string;
    deterministicEngine: string;
    demoPrices: string;
    placeholderAssets: string;
  };
  domains: {
    practical: string;
    social_psychological: string;
    intellectual: string;
  };
  masteryStages: {
    observer: { name: string; desc: string };
    explorer: { name: string; desc: string };
    simulator: { name: string; desc: string };
    practitioner: { name: string; desc: string };
    adaptive_master: { name: string; desc: string };
  };
  home: {
    enterWorldCta: string;
    continueMissionCta: string;
    exploreSkillsCta: string;
    levelLabel: string;
    xpLabel: string;
    masteryStageLabel: string;
    nextLevelLabel: string;
    currentMissionHeading: string;
    skillScoresHeading: string;
    skillScoresNote: string;
    recommendedHeading: string;
    recentSkillsHeading: string;
    noRecentSkills: string;
    academyPillarsHeading: string;
    progressBoundaryNote: string;
    statsMissions: string;
    statsRealWorld: string;
    statsSkillsAvailable: string;
  };
  world: {
    title: string;
    loading: string;
    exitToHome: string;
    interact: string;
    enterShop: string;
    talkTo: string;
    controlsHintDesktop: string;
    controlsHintMobile: string;
    hideHud: string;
    showHud: string;
    missionTracker: string;
    currentObjective: string;
    restartMission: string;
    cameraAngle: string;
    resetView: string;
    webglUnavailableTitle: string;
    webglUnavailableDesc: string;
    accessibleModeLabel: string;
    shopSign: string;
    productInspectionTitle: string;
    selectProductBtn: string;
    productSelectedLabel: string;
    benchRestTitle: string;
    benchRestBody: string;
    close: string;
    dialogue: {
      title: string;
      demoBadge: string;
      liveAiBadge: string;
      aiPromptLabel: string;
      aiPromptPlaceholder: string;
      askAiBtn: string;
      aiSending: string;
      aiUnavailableNotice: string;
      coachingPrefix: string;
      endConversation: string;
      proceedReflection: string;
      backToShop: string;
      youSaid: string;
    };
    reflection: {
      title: string;
      subtitle: string;
      continueToChallenge: string;
    };
    challenge: {
      title: string;
      subtitle: string;
      submitMission: string;
      correct: string;
      incorrect: string;
    };
    result: {
      title: string;
      completedStatus: string;
      xpAwarded: string;
      xpAlreadyEarned: string;
      overallScore: string;
      breakdownHeading: string;
      strengthsHeading: string;
      improvementsHeading: string;
      nextActivityHeading: string;
      methodDisclaimer: string;
      viewProfile: string;
      returnWorld: string;
    };
    objectives: {
      NOT_STARTED: string;
      ENTER_SHOP: string;
      EXPLORE_SHOP: string;
      FIND_PRODUCT: string;
      SPEAK_TO_SHOPKEEPER: string;
      ASK_PRICE: string;
      MAKE_DECISION: string;
      REFLECTION: string;
      KNOWLEDGE_CHALLENGE: string;
      COMPLETED: string;
    };
  };
  skills: {
    title: string;
    subtitle: string;
    totalCount: string;
    searchPlaceholder: string;
    filterAll: string;
    allUniverses: string;
    learningModesHeading: string;
    tenStagesHeading: string;
    skillDetailsClose: string;
    availableModes: string;
    languagesLabel: string;
    openMission: string;
    noResults: string;
  };
  aiTraining: {
    title: string;
    subtitle: string;
    aiConnectionTitle: string;
    aiConnectedBody: string;
    aiDisconnectedBody: string;
    roleplayTitle: string;
    roleplayDesc: string;
    roleplayCta: string;
    patrickJaneTitle: string;
    patrickJaneDesc: string;
    patrickJaneNotice: string;
    patrickJanePlayCta: string;
    patrickJaneComplete: string;
    patrickJaneUncertaintyTitle: string;
    smartRoomTitle: string;
    smartRoomDesc: string;
    smartRoomNotice: string;
    voiceLabTitle: string;
    voiceLabDesc: string;
    voiceLabPrivacy: string;
    voiceLabNoGenderBias: string;
    challengesTitle: string;
    challengesDesc: string;
  };
  missions: {
    title: string;
    subtitle: string;
    availableHeading: string;
    upcomingHeading: string;
    realWorldHeading: string;
    realWorldSafetyNote: string;
    logPracticeBtn: string;
    practiceTitleLabel: string;
    practiceSkillLabel: string;
    practiceNotesLabel: string;
    practiceReflectionLabel: string;
    practiceSupervisionLabel: string;
    savePracticeBtn: string;
    savedRealWorldHeading: string;
    noRealWorldYet: string;
    startMission: string;
    replayMission: string;
  };
  profile: {
    title: string;
    subtitle: string;
    languageHeading: string;
    bengaliOption: string;
    englishOption: string;
    persistenceHeading: string;
    guestModeNote: string;
    firebaseConfigNote: string;
    simVsRealHeading: string;
    simMasteryTitle: string;
    realWorldTitle: string;
    noSimMasteryYet: string;
    achievementsHeading: string;
    historyHeading: string;
    noHistoryYet: string;
    resetDataBtn: string;
    resetConfirmText: string;
    confirmReset: string;
    cancel: string;
  };
}

export const translations: Record<Language, Translations> = {
  bn: {
    appName: 'REALITY QUEST',
    tagline: 'দক্ষ হও। আত্মবিশ্বাসী হও। অপ্রতিরোধ্য হও।',
    academySubtitle: 'বাস্তব-জগতের বুদ্ধিমত্তা একাডেমি',
    nav: {
      home: 'হোম',
      world: '৩ডি বিশ্ব',
      skills: 'দক্ষতা বিশ্ব',
      ai_training: 'এআই ট্রেনিং',
      missions: 'মিশন',
      profile: 'প্রোফাইল',
    },
    status: {
      available: 'চালু আছে',
      in_development: 'উন্নয়নশীল',
      planned: 'পরিকল্পিত',
      demo: 'ডেমো',
      notAssessed: 'মূল্যায়ন হয়নি',
      completed: 'সম্পন্ন',
      inProgress: 'চলমান',
      notStarted: 'শুরু হয়নি',
      guestLocal: 'গেস্ট মোড (লোকালাইজড সংরক্ষণ)',
      cloudNotConnected: 'ফায়ারবেস ক্লাউড সংযুক্ত নয়',
      aiLive: 'জেমিনি এআই সংযুক্ত',
      aiNotConnected: 'লাইভ এআই সংযুক্ত নয় (ডেমো সংলাপ চালু)',
      deterministicEngine: 'নিয়মভিত্তিক ডেমো সংলাপ',
      demoPrices: 'কাল্পনিক ডেমো মূল্য (BDT)',
      placeholderAssets: 'প্রসিডিউরাল ৩ডি প্লেসহোল্ডার মডেল',
    },
    domains: {
      practical: 'ব্যবহারিক বুদ্ধিমত্তা',
      social_psychological: 'সামাজিক ও মনস্তাত্ত্বিক বুদ্ধিমত্তা',
      intellectual: 'বুদ্ধিবৃত্তিক উপস্থিতি',
    },
    masteryStages: {
      observer: {
        name: 'পর্যবেক্ষক',
        desc: 'মৌলিক তথ্য চিনতে ও বুঝতে পারে।',
      },
      explorer: {
        name: 'অনুসন্ধানকারী',
        desc: 'পরিবেশ পর্যবেক্ষণ করে জিনিস কীভাবে কাজ করে তা আবিষ্কার করে।',
      },
      simulator: {
        name: 'সিমুলেটর',
        desc: 'ভার্চুয়াল পরিস্থিতিতে সফলভাবে অনুশীলন করে।',
      },
      practitioner: {
        name: 'অনুশীলনকারী',
        desc: 'নিরাপদ বাস্তব জীবনের অনুশীলন আলাদাভাবে লিপিবদ্ধ করেছে।',
      },
      adaptive_master: {
        name: 'অভিযোজিত দক্ষ',
        desc: 'নতুন ও ভিন্ন পরিস্থিতিতে দক্ষতা মানিয়ে নিতে পারে।',
      },
    },
    home: {
      enterWorldCta: '৩ডি বিশ্বে প্রবেশ করুন',
      continueMissionCta: 'মিশন শুরু করুন',
      exploreSkillsCta: '১০০টি দক্ষতা দেখুন',
      levelLabel: 'লেভেল',
      xpLabel: 'অর্জিত XP',
      masteryStageLabel: 'দক্ষতার ধাপ',
      nextLevelLabel: 'পরবর্তী লেভেল',
      currentMissionHeading: 'বর্তমান সক্রিয় মিশন',
      skillScoresHeading: 'পাঁচটি শিক্ষামূলক দক্ষতা সূচক',
      skillScoresNote:
        'এগুলো বৈজ্ঞানিক IQ পরীক্ষা নয়; কেবল সম্পন্নকৃত মূল্যায়নভিত্তিক শিক্ষামূলক সূচক।',
      recommendedHeading: 'পরবর্তী প্রস্তাবিত অনুশীলন',
      recentSkillsHeading: 'সাম্প্রতিক অনুশীলিত দক্ষতা',
      noRecentSkills: 'এখনো কোনো দক্ষতা অনুশীলন করা হয়নি। প্রথম দোকান ভিজিট মিশন শুরু করুন।',
      academyPillarsHeading: 'বুদ্ধিমত্তার তিনটি স্তম্ভ',
      progressBoundaryNote: 'ভার্চুয়াল সিমুলেশন স্কোর এবং বাস্তব জীবনের অনুশীলন আলাদাভাবে সংরক্ষিত হয়।',
      statsMissions: 'সম্পন্ন মিশন',
      statsRealWorld: 'বাস্তব অনুশীলন',
      statsSkillsAvailable: 'চালু দক্ষতা',
    },
    world: {
      title: 'পাড়া-মহল্লা ও মুদি দোকান (৩ডি)',
      loading: '৩ডি পাড়া তৈরি হচ্ছে…',
      exitToHome: 'হোমে ফিরুন',
      interact: 'ব্যবহার করুন (E)',
      enterShop: 'দোকানে প্রবেশ করুন',
      talkTo: 'কথা বলুন',
      controlsHintDesktop: 'WASD / Arrow: হাঁটা · Q/R বা মাউস ড্র্যাগ: ক্যামেরা ঘোরান · E: ইন্টারঅ্যাক্ট',
      controlsHintMobile: 'বোতাম দিয়ে হাঁটুন · ইন্টারঅ্যাক্ট ট্যাপ করুন',
      hideHud: 'নিয়ন্ত্রণ লুকান',
      showHud: 'নিয়ন্ত্রণ দেখান',
      missionTracker: 'মিশন অগ্রগতি',
      currentObjective: 'বর্তমান লক্ষ্য',
      restartMission: 'মিশন রিস্টার্ট',
      cameraAngle: 'ক্যামেরা',
      resetView: 'ভিউ রিসেট',
      webglUnavailableTitle: 'আপনার ব্রাউজারে ৩ডি WebGL চালু নেই',
      webglUnavailableDesc:
        'এটি পূর্ণ ৩ডি গেমের বিকল্প অ্যাক্সেসযোগ্য ২ডি মানচিত্র। সব ইন্টারঅ্যাকশন ও প্রথম দোকান ভিজিট মিশন এখানেও সম্পন্ন করা যাবে।',
      accessibleModeLabel: 'বিকল্প ২ডি অ্যাক্সেসযোগ্য মোড',
      shopSign: 'রহিম স্টোর · মুদি দোকান',
      productInspectionTitle: 'পণ্য পর্যবেক্ষণ ও তুলনা',
      selectProductBtn: 'এই পণ্যটি বেছে নিন',
      productSelectedLabel: 'নির্বাচিত',
      benchRestTitle: 'মহল্লার বিশ্রাম বেঞ্চ',
      benchRestBody:
        'চারপাশ লক্ষ্য করুন: ডানদিকে আবাসিক ভবন, সামনে পাকা রাস্তা আর বামদিকে রহিম স্টোর (মুদি দোকান)। মানুষের আচরণ ও পরিবেশ পর্যবেক্ষণ বাস্তব বুদ্ধিমত্তার প্রথম ধাপ।',
      close: 'বন্ধ করুন',
      dialogue: {
        title: 'দোকানদারের সাথে কথোপকথন',
        demoBadge: 'নিয়মভিত্তিক ডেমো সংলাপ',
        liveAiBadge: 'জেমিনি এআই (লাইভ)',
        aiPromptLabel: 'ঐচ্ছিক প্রশ্ন (শুধু লাইভ এআই চালু থাকলে):',
        aiPromptPlaceholder: 'যেমন: এই সাবানটি কি সংবেদনশীল ত্বকের জন্য উপযোগী?',
        askAiBtn: 'এআই-কে জিজ্ঞাসা করুন',
        aiSending: 'উত্তর তৈরি হচ্ছে…',
        aiUnavailableNotice:
          'সার্ভারে জেমিনি এআই সংযুক্ত নেই। নিচের নিয়মভিত্তিক ডেমো সংলাপ দিয়ে পুরো মিশন নির্বিঘ্নে সম্পন্ন করুন।',
        coachingPrefix: 'পর্যবেক্ষণ নোট',
        endConversation: 'কথোপকথন শেষ করুন',
        proceedReflection: 'প্রতিফলনে যান',
        backToShop: 'দোকানে ফিরুন',
        youSaid: 'আপনার প্রশ্ন',
      },
      reflection: {
        title: 'মিশন প্রতিফলন (Reflection)',
        subtitle: 'আপনার সিদ্ধান্ত ও কথোপকথনের অভিজ্ঞতা নিয়ে ভাবুন।',
        continueToChallenge: 'জ্ঞান চ্যালেঞ্জে যান',
      },
      challenge: {
        title: 'জ্ঞান ও সিদ্ধান্ত চ্যালেঞ্জ',
        subtitle: 'দোকানের পরিস্থিতির ভিত্তিতে সঠিক উত্তর বেছে নিন।',
        submitMission: 'মিশন সম্পন্ন ও মূল্যায়ন দেখুন',
        correct: 'সঠিক',
        incorrect: 'পুনর্বিবেচনা করুন',
      },
      result: {
        title: 'মিশনের ফলাফল ও মূল্যায়ন',
        completedStatus: 'প্রথম দোকান ভিজিট সম্পন্ন',
        xpAwarded: 'অর্জিত XP',
        xpAlreadyEarned: 'এই মিশনের XP আগে একবার অর্জিত হয়েছে (পুনরায় প্রদান করা হয়নি)।',
        overallScore: 'সামগ্রিক শিক্ষামূলক স্কোর',
        breakdownHeading: 'চারটি দক্ষতার স্বচ্ছ মূল্যায়ন',
        strengthsHeading: 'আপনার শক্তির দিক',
        improvementsHeading: 'উন্নতির সুযোগ',
        nextActivityHeading: 'পরবর্তী প্রস্তাবিত কাজ',
        methodDisclaimer:
          'এই মূল্যায়ন আপনার রেকর্ডকৃত কাজের ভিত্তিতে স্বচ্ছ নিয়ম মেনে হিসাব করা হয়েছে; এটি কোনো মনস্তাত্ত্বিক পরীক্ষা নয়।',
        viewProfile: 'প্রোফাইল ও অগ্রগতি দেখুন',
        returnWorld: '৩ডি বিশ্বে ফিরুন',
      },
      objectives: {
        NOT_STARTED: 'রহিম স্টোরের সামনে গিয়ে দোকানে প্রবেশ করুন।',
        ENTER_SHOP: 'দোকানের দরজায় গিয়ে E চাপুন অথবা প্রবেশ বাটন ট্যাপ করুন।',
        EXPLORE_SHOP: 'দোকানের তাক (Shelf) খুঁজে বের করে পর্যবেক্ষণ করুন।',
        FIND_PRODUCT: 'তাক থেকে একটি সাবান (যেমন: স্যান্ডাল বা নিম সোপ) নির্বাচন করুন।',
        SPEAK_TO_SHOPKEEPER: 'কাউন্টারে রহিম চাচার কাছে গিয়ে কথা বলুন।',
        ASK_PRICE: 'রহিম চাচাকে পণ্যটির দাম ও দরকারি তথ্য জিজ্ঞাসা করুন।',
        MAKE_DECISION: 'তথ্য যাচাই করে কেনা বা তুলনা করার সিদ্ধান্ত নিন।',
        REFLECTION: 'আপনার অভিজ্ঞতা নিয়ে সংক্ষিপ্ত প্রতিফলন সম্পন্ন করুন।',
        KNOWLEDGE_CHALLENGE: '২টি ব্যবহারিক প্রশ্নের উত্তর দিন।',
        COMPLETED: 'মিশন সম্পন্ন! আপনি আশেপাশে ঘুরে দেখতে বা ফলাফল দেখতে পারেন।',
      },
    },
    skills: {
      title: 'দক্ষতা বিশ্ব (১০টি ইউনিভার্স, ১০০টি দক্ষতা)',
      subtitle: 'প্রতিটি দক্ষতার স্থায়ী আইডি, শেখার মাধ্যম ও সৎ উন্নয়ন অবস্থা।',
      totalCount: 'মোট দক্ষতা',
      searchPlaceholder: 'দক্ষতার নাম বা আইডি খুঁজুন (যেমন: U9-S01)',
      filterAll: 'সব',
      allUniverses: 'সব ইউনিভার্স',
      learningModesHeading: '৬টি মূল শেখার মাধ্যম',
      tenStagesHeading: '১০-ধাপের শেখার কাঠামো',
      skillDetailsClose: 'বন্ধ করুন',
      availableModes: 'পরিকল্পিত/সক্রিয় মাধ্যম',
      languagesLabel: 'ভাষা সমর্থন',
      openMission: 'সংশ্লিষ্ট মিশন খুলুন',
      noResults: 'এই ফিল্টারে কোনো দক্ষতা পাওয়া যায়নি।',
    },
    aiTraining: {
      title: 'এআই ট্রেনিং ও বিশেষায়িত ল্যাব',
      subtitle: 'সংলাপ অনুশীলন, প্রমাণভিত্তিক পর্যবেক্ষণ এবং ভবিষ্যৎ মাল্টি-ক্যারেক্টার সিমুলেশন।',
      aiConnectionTitle: 'এআই সংযোগের বর্তমান অবস্থা',
      aiConnectedBody:
        'সার্ভার-সাইড জেমিনি এআই সংযুক্ত আছে। ৩ডি দোকানের কথোপকথনে আপনি ডেমো সংলাপের পাশাপাশি লাইভ প্রশ্নও করতে পারবেন।',
      aiDisconnectedBody:
        'বর্তমানে জেমিনি এআই সংযুক্ত নয়। নিয়মভিত্তিক ডেমো সংলাপ ও প্যাট্রিক জেন ল্যাবের প্রোটোটাইপ সম্পূর্ণ চালু আছে।',
      roleplayTitle: 'এআই রোলপ্লে (দোকানদার ও সামাজিক পরিস্থিতি)',
      roleplayDesc: 'নিয়মভিত্তিক শাখাযুক্ত সংলাপ এখন ৩ডি মুদি দোকানে খেলার জন্য প্রস্তুত।',
      roleplayCta: '৩ডি দোকান রোলপ্লেতে যান',
      patrickJaneTitle: 'প্যাট্রিক জেন ল্যাব (পর্যবেক্ষণ ও যুক্তি)',
      patrickJaneDesc:
        'এটি মন পড়া বা বিভ্রান্তি তৈরির জায়গা নয়। প্রমাণভিত্তিক পর্যবেক্ষণ, অনিশ্চয়তা প্রকাশ এবং তথ্য ও অনুমানের পার্থক্য শেখার ল্যাব।',
      patrickJaneNotice: 'সক্রিয় প্রোটোটাইপ · ১টি মৌলিক পর্যবেক্ষণ অনুশীলন চালু আছে',
      patrickJanePlayCta: 'পর্যবেক্ষণ চ্যালেঞ্জ সমাধান করুন',
      patrickJaneComplete: 'প্রোটোটাইপ সম্পন্ন! আপনার বিশ্লেষণাত্মক স্কোর যাচাই করা হয়েছে।',
      patrickJaneUncertaintyTitle: 'গুরুত্বপূর্ণ নীতি',
      smartRoomTitle: 'দ্য স্মার্ট রুম (ভবিষ্যৎ মাল্টি-ক্যারেক্টার সিমুলেশন)',
      smartRoomDesc:
        'কর্পোরেট মিটিং, বিশ্ববিদ্যালয় সেমিনার, ফর্মাল ডিনার ও ইন্টারভিউ রুমে একাধিক এনপিসির সাথে দলগত আলোচনা ও মানিয়ে নেওয়ার অনুশীলন।',
      smartRoomNotice: 'উন্নয়নশীল কাঠামো — সম্পূর্ণ মাল্টি-ক্যারেক্টার রুম এখনো তৈরি হয়নি।',
      voiceLabTitle: 'ভয়েস ও পারফরম্যান্স ল্যাব',
      voiceLabDesc: 'স্পষ্টতা, গতি, বিরতি এবং বক্তব্যের গঠন অনুশীলনের তিনটি পারসোনা।',
      voiceLabPrivacy: 'মাইক্রোফোন অনুমতি কখনো স্বয়ংক্রিয়ভাবে চাওয়া হবে না এবং অডিও অপ্রয়োজনে সংরক্ষণ করা হবে না।',
      voiceLabNoGenderBias: 'কণ্ঠের মান কখনোই লিঙ্গ বা প্রাকৃতিক গলার গভীরতা দিয়ে বিচার করা হবে না।',
      challengesTitle: 'বুদ্ধিমত্তা চ্যালেঞ্জ',
      challengesDesc: 'পর্যবেক্ষণ, স্মৃতিশক্তি, প্রশ্ন তৈরি এবং পরিস্থিতিগত সিদ্ধান্তের নিয়মভিত্তিক চ্যালেঞ্জ।',
    },
    missions: {
      title: 'মিশন ও বাস্তব অনুশীলন',
      subtitle: 'ভার্চুয়াল সিমুলেশন এবং নিরাপদ, ঐচ্ছিক বাস্তব-জগতের অনুশীলন।',
      availableHeading: 'চালু মিশন',
      upcomingHeading: 'ভবিষ্যৎ মিশন বিভাগসমূহ',
      realWorldHeading: 'বাস্তব জীবনের ঐচ্ছিক অনুশীলন (পৃথক রেকর্ড)',
      realWorldSafetyNote:
        'নিরাপত্তা নীতি: কোনো GPS ট্র্যাকিং, অপরিচিত ব্যক্তির সাথে কথা বলা, ছবি প্রমাণ বা ঝুঁকিপূর্ণ কাজ বাধ্যতামূলক নয়।',
      logPracticeBtn: 'নিরাপদ অনুশীলন লিপিবদ্ধ করুন',
      practiceTitleLabel: 'কী অনুশীলন করেছেন?',
      practiceSkillLabel: 'সংশ্লিষ্ট দক্ষতা',
      practiceNotesLabel: 'সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)',
      practiceReflectionLabel: 'কী শিখলেন?',
      practiceSupervisionLabel: 'আমি নিশ্চিত করছি এটি একটি নিরাপদ পরিবেশে (প্রয়োজনে অভিভাবকের সাথে) সম্পন্ন হয়েছে।',
      savePracticeBtn: 'পৃথকভাবে সংরক্ষণ করুন',
      savedRealWorldHeading: 'লিপিবদ্ধ বাস্তব অনুশীলন',
      noRealWorldYet: 'এখনো কোনো বাস্তব জীবনের অনুশীলন লিপিবদ্ধ করা হয়নি।',
      startMission: 'মিশন শুরু করুন',
      replayMission: 'আবার খেলুন (XP একবারই)',
    },
    profile: {
      title: 'ব্যবহারকারী প্রোফাইল ও অগ্রগতি',
      subtitle: 'অর্জিত XP, দক্ষতার ধাপ, সিমুলেশন রেকর্ড এবং ভাষা সেটিংস।',
      languageHeading: 'ভাষা পরিবর্তন',
      bengaliOption: 'বাংলা',
      englishOption: 'English',
      persistenceHeading: 'ডেটা সংরক্ষণ ও ক্লাউড অবস্থা',
      guestModeNote: 'আপনার গেস্ট অগ্রগতি বর্তমানে এই ব্রাউজারের localStorage-এ সংরক্ষিত হচ্ছে।',
      firebaseConfigNote:
        'ক্লাউড সিঙ্ক ও অ্যাকাউন্ট চালু করতে Firebase Authentication এবং Cloud Firestore কনফিগারেশন (VITE_FIREBASE_*) প্রয়োজন। বর্তমানে ফায়ারবেস সংযুক্ত নয়।',
      simVsRealHeading: 'ভার্চুয়াল দক্ষতা বনাম বাস্তব অনুশীলন (আলাদা)',
      simMasteryTitle: 'ভার্চুয়াল সিমুলেশন দক্ষতা',
      realWorldTitle: 'বাস্তব জীবনের অনুশীলন সংখ্যা',
      noSimMasteryYet: 'এখনো কোনো সিমুলেশন রেকর্ড নেই।',
      achievementsHeading: 'অর্জনসমূহ',
      historyHeading: 'মিশন ইতিহাস',
      noHistoryYet: 'এখনো কোনো মিশন সম্পন্ন হয়নি।',
      resetDataBtn: 'গেস্ট অগ্রগতি রিসেট করুন',
      resetConfirmText: 'আপনার সব লোকাল XP, মিশন ইতিহাস ও বাস্তব অনুশীলন মুছে যাবে। নিশ্চিত?',
      confirmReset: 'হ্যাঁ, রিসেট করুন',
      cancel: 'বাতিল',
    },
  },
  en: {
    appName: 'REALITY QUEST',
    tagline: 'Become Capable. Become Confident. Become Unstoppable.',
    academySubtitle: 'The Real-World Intelligence Academy',
    nav: {
      home: 'Home',
      world: '3D World',
      skills: 'Skills',
      ai_training: 'AI Lab',
      missions: 'Missions',
      profile: 'Profile',
    },
    status: {
      available: 'Available',
      in_development: 'In Development',
      planned: 'Planned',
      demo: 'Demo',
      notAssessed: 'Not Assessed',
      completed: 'Completed',
      inProgress: 'In Progress',
      notStarted: 'Not Started',
      guestLocal: 'Guest Mode (Local Storage)',
      cloudNotConnected: 'Firebase Cloud Not Connected',
      aiLive: 'Gemini AI Connected',
      aiNotConnected: 'Live AI Not Connected (Demo Dialogue Active)',
      deterministicEngine: 'Deterministic Demo Dialogue',
      demoPrices: 'Fictional Demo Prices (BDT)',
      placeholderAssets: 'Procedural 3D Placeholder Assets',
    },
    domains: {
      practical: 'Practical Intelligence',
      social_psychological: 'Social & Psychological Intelligence',
      intellectual: 'Intellectual Presence',
    },
    masteryStages: {
      observer: {
        name: 'Observer',
        desc: 'Recognizes and understands basic information.',
      },
      explorer: {
        name: 'Explorer',
        desc: 'Investigates environments and discovers how things work.',
      },
      simulator: {
        name: 'Simulator',
        desc: 'Practises effectively in virtual scenarios.',
      },
      practitioner: {
        name: 'Practitioner',
        desc: 'Logs separate safe real-world practice.',
      },
      adaptive_master: {
        name: 'Adaptive Master',
        desc: 'Demonstrates adaptation across unfamiliar scenarios.',
      },
    },
    home: {
      enterWorldCta: 'Enter 3D World',
      continueMissionCta: 'Start Mission',
      exploreSkillsCta: 'Explore 100 Skills',
      levelLabel: 'Level',
      xpLabel: 'XP Earned',
      masteryStageLabel: 'Mastery Stage',
      nextLevelLabel: 'Next Level',
      currentMissionHeading: 'Current Mission',
      skillScoresHeading: 'Five Educational Skill Scores',
      skillScoresNote:
        'Educational indicators based only on assessed activities — not scientific IQ tests or psychological diagnoses.',
      recommendedHeading: 'Recommended Activity',
      recentSkillsHeading: 'Recently Practised Skills',
      noRecentSkills: 'No skills practised yet. Start the First Shop Visit mission.',
      academyPillarsHeading: 'Three Intelligence Pillars',
      progressBoundaryNote:
        'Virtual simulation mastery and real-world practice records are tracked separately.',
      statsMissions: 'Missions Done',
      statsRealWorld: 'Real Practice',
      statsSkillsAvailable: 'Active Skills',
    },
    world: {
      title: 'Neighbourhood & Grocery Shop (3D)',
      loading: 'Building 3D neighbourhood…',
      exitToHome: 'Exit World',
      interact: 'Interact (E)',
      enterShop: 'Enter Shop',
      talkTo: 'Speak With',
      controlsHintDesktop: 'WASD / Arrows: Move · Q/R or Drag: Orbit Camera · E: Interact',
      controlsHintMobile: 'Use pad to walk · Tap Interact button',
      hideHud: 'Hide Controls',
      showHud: 'Show Controls',
      missionTracker: 'Mission Progress',
      currentObjective: 'Current Objective',
      restartMission: 'Restart Mission',
      cameraAngle: 'Camera',
      resetView: 'Reset View',
      webglUnavailableTitle: 'WebGL 3D rendering is unavailable in this browser',
      webglUnavailableDesc:
        'This is an accessible 2D map alternative — not the full 3D game. You can still complete every interaction and the First Shop Visit mission here.',
      accessibleModeLabel: 'Accessible 2D Alternative',
      shopSign: 'Rahim Store · Grocery Shop',
      productInspectionTitle: 'Inspect & Compare Products',
      selectProductBtn: 'Select this item',
      productSelectedLabel: 'Selected',
      benchRestTitle: 'Public Seating Corner',
      benchRestBody:
        'Observe your surroundings: residential building on the right, paved street ahead, and Rahim Store on the left. Careful observation is the foundation of real-world intelligence.',
      close: 'Close',
      dialogue: {
        title: 'Conversation with Shopkeeper',
        demoBadge: 'Deterministic Demo Dialogue',
        liveAiBadge: 'Gemini AI (Live)',
        aiPromptLabel: 'Optional custom question (only when live AI is connected):',
        aiPromptPlaceholder: 'e.g., Is this soap gentle for everyday use?',
        askAiBtn: 'Ask Live AI',
        aiSending: 'Generating reply…',
        aiUnavailableNotice:
          'Server-side Gemini AI is not connected. Use the deterministic demo dialogue choices below to complete the mission.',
        coachingPrefix: 'Observation Note',
        endConversation: 'End Conversation',
        proceedReflection: 'Continue to Reflection',
        backToShop: 'Return to Shop',
        youSaid: 'You asked',
      },
      reflection: {
        title: 'Mission Reflection',
        subtitle: 'Think briefly about how you approached the conversation and decision.',
        continueToChallenge: 'Continue to Knowledge Challenge',
      },
      challenge: {
        title: 'Knowledge Challenge',
        subtitle: 'Answer two practical questions based on the shop visit.',
        submitMission: 'Complete Mission & View Assessment',
        correct: 'Correct',
        incorrect: 'Review this',
      },
      result: {
        title: 'Mission Result & Assessment',
        completedStatus: 'First Shop Visit Completed',
        xpAwarded: 'XP Awarded',
        xpAlreadyEarned: 'XP for this mission was already claimed once (no duplicate reward).',
        overallScore: 'Overall Educational Score',
        breakdownHeading: 'Transparent Four-Dimension Breakdown',
        strengthsHeading: 'Strengths',
        improvementsHeading: 'Areas to Improve',
        nextActivityHeading: 'Recommended Next Activity',
        methodDisclaimer:
          'Calculated transparently using rule-based checks on your recorded mission actions — not a scientific psychological measurement.',
        viewProfile: 'View Profile & Progress',
        returnWorld: 'Return to 3D World',
      },
      objectives: {
        NOT_STARTED: 'Walk up to Rahim Store and enter the grocery shop.',
        ENTER_SHOP: 'Approach the shop entrance and press E (or tap Interact).',
        EXPLORE_SHOP: 'Walk inside and inspect the product shelf.',
        FIND_PRODUCT: 'Select a soap package from the shelf (e.g., Sandal or Neem soap).',
        SPEAK_TO_SHOPKEEPER: 'Approach Rahim Chacha at the counter to talk.',
        ASK_PRICE: 'Ask Rahim Chacha about the price and relevant details.',
        MAKE_DECISION: 'Evaluate the info and decide whether to buy or compare.',
        REFLECTION: 'Complete the brief reflection prompts.',
        KNOWLEDGE_CHALLENGE: 'Answer the 2 practical knowledge questions.',
        COMPLETED: 'Mission complete! Explore freely or review your results.',
      },
    },
    skills: {
      title: 'Skill Universe (10 Universes, 100 Skills)',
      subtitle: 'Permanent skill IDs, learning modes, and honest development statuses.',
      totalCount: 'Total Skills',
      searchPlaceholder: 'Search skill name or ID (e.g. U9-S01)',
      filterAll: 'All',
      allUniverses: 'All Universes',
      learningModesHeading: 'Six Core Learning Modes',
      tenStagesHeading: 'Ten-Stage Learning Architecture',
      skillDetailsClose: 'Close',
      availableModes: 'Supported Modes',
      languagesLabel: 'Languages',
      openMission: 'Open Related Mission',
      noResults: 'No skills match this filter.',
    },
    aiTraining: {
      title: 'AI Training & Specialized Labs',
      subtitle: 'Conversational practice, evidence-based observation, and future multi-character simulation.',
      aiConnectionTitle: 'AI Service Status',
      aiConnectedBody:
        'Server-side Gemini AI is connected. In addition to deterministic demo choices, you can ask custom questions inside the 3D shop.',
      aiDisconnectedBody:
        'Gemini AI is currently not connected. Deterministic demo dialogue and the Patrick Jane Lab prototype remain fully playable.',
      roleplayTitle: 'AI Roleplay (Shopkeeper & Everyday Scenarios)',
      roleplayDesc: 'Branching deterministic dialogue is playable inside the 3D grocery shop.',
      roleplayCta: 'Launch 3D Shop Roleplay',
      patrickJaneTitle: 'The Patrick Jane Lab (Observation & Reasoning)',
      patrickJaneDesc:
        'Evidence-based observation, questioning, and logical reasoning — never mind-reading or manipulation.',
      patrickJaneNotice: 'Active Prototype · 1 foundational classification exercise playable',
      patrickJanePlayCta: 'Submit Classification',
      patrickJaneComplete: 'Prototype complete! Explanations and uncertainty notes unlocked.',
      patrickJaneUncertaintyTitle: 'Core Epistemic Rule',
      smartRoomTitle: 'The Smart Room (Future Multi-Character Simulation)',
      smartRoomDesc:
        'Architectural blueprint for corporate meetings, university seminars, formal dinners, and interviews with multiple NPC roles.',
      smartRoomNotice: 'In Development — full multi-character room is not implemented yet.',
      voiceLabTitle: 'Voice & Performance Lab',
      voiceLabDesc: 'Three controllable communication personas focusing on clarity, pacing, pauses, and structure.',
      voiceLabPrivacy:
        'Microphone permissions are never requested automatically, and recordings are not uploaded or stored unnecessarily.',
      voiceLabNoGenderBias:
        'Voice quality is never judged by gendered appearance standards or assumptions about deep voices.',
      challengesTitle: 'Intelligence Challenges',
      challengesDesc: 'Observable performance challenges for observation, memory, questioning, and decisions.',
    },
    missions: {
      title: 'Missions & Real-World Practice',
      subtitle: 'Virtual simulations and optional, safe real-world practice records.',
      availableHeading: 'Available Missions',
      upcomingHeading: 'Upcoming Mission Categories',
      realWorldHeading: 'Optional Real-World Practice (Separate Record)',
      realWorldSafetyNote:
        'Safety policy: No GPS, no tracking, no photo proof, and never approach strangers or perform unsafe tasks.',
      logPracticeBtn: 'Record Safe Practice',
      practiceTitleLabel: 'What did you practise?',
      practiceSkillLabel: 'Related Skill',
      practiceNotesLabel: 'Brief notes (optional)',
      practiceReflectionLabel: 'What did you learn?',
      practiceSupervisionLabel:
        'I confirm this practice was done in a safe environment (with a trusted adult where appropriate).',
      savePracticeBtn: 'Save Separately',
      savedRealWorldHeading: 'Recorded Real-World Practice',
      noRealWorldYet: 'No real-world practice logged yet.',
      startMission: 'Start Mission',
      replayMission: 'Replay (XP awarded once)',
    },
    profile: {
      title: 'Profile & Progress',
      subtitle: 'XP, mastery stage, simulation records, achievements, and language preferences.',
      languageHeading: 'Language Switch',
      bengaliOption: 'বাংলা',
      englishOption: 'English',
      persistenceHeading: 'Data Storage & Cloud Sync',
      guestModeNote: 'Guest Mode progress is persisted locally in this browser (localStorage).',
      firebaseConfigNote:
        'To enable cloud sync and user accounts, configure Firebase Authentication and Cloud Firestore (VITE_FIREBASE_* environment variables). Firebase is not connected right now.',
      simVsRealHeading: 'Virtual Mastery vs Real-World Practice (Separated)',
      simMasteryTitle: 'Virtual Simulation Mastery',
      realWorldTitle: 'Real-World Practice Logs',
      noSimMasteryYet: 'No simulation mastery records yet.',
      achievementsHeading: 'Achievements',
      historyHeading: 'Mission History',
      noHistoryYet: 'No missions completed yet.',
      resetDataBtn: 'Reset Guest Progress',
      resetConfirmText: 'This clears local XP, mission history, and real-world logs. Continue?',
      confirmReset: 'Yes, Reset',
      cancel: 'Cancel',
    },
  },
};
