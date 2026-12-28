import type { CourseDefinition, LearningStageId } from '../types/domain';
import {
  U1_S04_ADAPTIVE_SCENARIO,
  U1_S04_CHALLENGE,
  U1_S04_CONCEPTS,
  U1_S04_FLOW_NODES,
  U1_S04_GUIDED_EXERCISES,
  U1_S04_INTRO_POINTS,
  U1_S04_MASTERY_QUESTIONS,
  U1_S04_ORDERED_STAGES,
  U1_S04_SIMULATION_CHOICES,
  U1_S04_SKILL_ID,
  U1_S04_XP_REWARD,
} from './u1s04LearningContent';
import {
  U5_S01_ADAPTIVE_SCENARIO,
  U5_S01_CHALLENGE,
  U5_S01_CONCEPTS,
  U5_S01_GUIDED_EXERCISES,
  U5_S01_INTRO_POINTS,
  U5_S01_MASTERY_QUESTIONS,
  U5_S01_ORDERED_STAGES,
  U5_S01_SIMULATION_OPTIONS,
  U5_S01_SKILL_ID,
  U5_S01_VISUAL_NODES,
  U5_S01_XP_REWARD,
} from './u5s01LearningContent';
import {
  U3_S06_ADAPTIVE_SCENARIO,
  U3_S06_CHALLENGE,
  U3_S06_CONCEPTS,
  U3_S06_GUIDED_EXERCISES,
  U3_S06_INTRO_POINTS,
  U3_S06_MASTERY_QUESTIONS,
  U3_S06_MIN_RECORDING_SEC,
  U3_S06_ORDERED_STAGES,
  U3_S06_SIMULATION_OPTIONS,
  U3_S06_SKILL_ID,
  U3_S06_PRESENTATION_NODES,
  U3_S06_XP_REWARD,
} from './u3s06LearningContent';
import {
  U4_S01_ADAPTIVE_SCENARIO,
  U4_S01_CHALLENGE,
  U4_S01_CONCEPTS,
  U4_S01_GUIDED_EXERCISES,
  U4_S01_INTRO_POINTS,
  U4_S01_MASTERY_QUESTIONS,
  U4_S01_ORDERED_STAGES,
  U4_S01_SIMULATION_OPTIONS,
  U4_S01_SKILL_ID,
  U4_S01_VISUAL_NODES,
  U4_S01_XP_REWARD,
} from './u4s01LearningContent';

export const OFFICIAL_LEARNING_STAGES: LearningStageId[] = [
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

export const OFFICIAL_STAGE_SET = new Set<LearningStageId>(OFFICIAL_LEARNING_STAGES);

export const COURSE_REGISTRY: Record<string, CourseDefinition> = {
  [U1_S04_SKILL_ID]: {
    skillId: U1_S04_SKILL_ID,
    universeId: 'U1',
    domain: 'social_psychological',
    title: {
      bn: 'প্রশ্ন ও ফলো-আপ কৌশল (১০-ধাপের কোর্স)',
      en: 'Questioning & Follow-up Techniques (10-Stage Path)',
    },
    subtitle: {
      bn: 'সংলাপের মানচিত্র, ৭টি মূল ধারণা, অনুশীলন, সিমুলেশন ও মাস্টারি টেস্ট',
      en: 'Interactive conversation map, 7 core concepts, practice, simulation & mastery check',
    },
    shortDescription: {
      bn: 'ইন্টারেক্টিভ কনভারসেশন ম্যাপ, ৭টি মূল ধারণা, অনুশীলন, সিমুলেশন, মাস্টারি টেস্ট এবং স্মার্ট রুম সংযোগসহ সম্পূর্ণ কোর্স।',
      en: 'Complete 10-stage curriculum module with an interactive conversation map, guided practice, simulation, mastery check, reflection, and Smart Room bridge.',
    },
    status: 'available',
    xpReward: U1_S04_XP_REWARD,
    achievementId: 'skill_u1_s04_master',
    orderedStages: [...U1_S04_ORDERED_STAGES],
    minReflectionLength: 8,
    visualType: 'flow_map',
    simulationType: 'shop_dialogue',
    introPoints: U1_S04_INTRO_POINTS,
    visualNodes: U1_S04_FLOW_NODES,
    concepts: U1_S04_CONCEPTS,
    guidedExercises: U1_S04_GUIDED_EXERCISES,
    simulationPrompt: {
      bn: 'দোকানদারের একটি উত্তরের পর কোন ফলো-আপ প্রশ্নটি করবেন?',
      en: 'Choose the follow-up question after hearing Rahim Chacha’s update.',
    },
    simulationOptions: U1_S04_SIMULATION_CHOICES,
    challenge: U1_S04_CHALLENGE,
    realMission: {
      heading: {
        bn: 'নিরাপদ ও ঐচ্ছিক বাস্তব অনুশীলন (স্ব-প্রতিবেদিত)',
        en: 'Optional, Safe Real-World Practice (Self-Reported)',
      },
      description: {
        bn: 'পরিচিত কোনো বন্ধু বা পরিবারের সদস্যের সাথে কথা বলার সময় ১টি স্পষ্ট ফলো-আপ প্রশ্ন অনুশীলন করুন। অপরিচিত কারো সাথে কথা বলা, কেনাকাটা, GPS বা ছবি প্রমাণ বাধ্যতামূলক নয়।',
        en: 'Practise asking one thoughtful follow-up question during a safe conversation with a family member or friend. No strangers, purchases, GPS, or photo proof required.',
      },
      notePlaceholder: {
        bn: 'ঐচ্ছিক নোট: কী প্রশ্ন অনুশীলন করতে চান?',
        en: 'Optional note: what follow-up will you try?',
      },
      safetyNotice: {
        bn: 'অপরিচিত কারো সাথে যোগাযোগ বা কোনো তথ্য আপলোড করা বাধ্যতামূলক নয়।',
        en: 'Do not approach strangers or share location/photos.',
      },
      confirmLabel: {
        bn: 'এটি ঐচ্ছিক ও স্ব-প্রতিবেদিত হিসেবে সংরক্ষিত থাকবে।',
        en: 'I understand this is optional and self-reported.',
      },
    },
    masteryQuestions: U1_S04_MASTERY_QUESTIONS,
    reflectionPrompt: {
      bn: 'কোন ধরনের প্রশ্ন আপনার কাছে সবচেয়ে কার্যকর মনে হয়েছে এবং পরবর্তীতে কী ভিন্নভাবে জিজ্ঞাসা করবেন?',
      en: 'Which question types worked best for you, and what opportunity will you handle differently next time?',
    },
    reflectionPlaceholder: {
      bn: 'কমপক্ষে এক বাক্যে আপনার প্রতিফলন লিখুন…',
      en: 'Write at least one concise sentence…',
    },
    adaptiveScenario: U1_S04_ADAPTIVE_SCENARIO,
    bridgeToSmartRoom: true,
  },
  [U5_S01_SKILL_ID]: {
    skillId: U5_S01_SKILL_ID,
    universeId: 'U5',
    domain: 'practical',
    title: {
      bn: 'ট্যাপ ও পানির কল ব্যবস্থা (১০-ধাপের ৩ডি কোর্স)',
      en: 'Tap & Faucet Systems (10-Stage 3D Practical Lab)',
    },
    subtitle: {
      bn: 'টুইস্ট, লিভার মিক্সার ও সেন্সর কল — ৩ডি পর্যবেক্ষণ ও নিরাপদ ব্যবহার',
      en: 'Twist, lever mixer & touchless sensor taps — 3D exploration & safe recognition',
    },
    shortDescription: {
      bn: '৩ডি ওয়াশবেসিনে তিনটি ভিন্ন ধরনের কল, দৃশ্যমান অংশ, লাল/নীল চিহ্ন, সেন্সর জানালা ও নিরাপদ সিমুলেশনসহ প্রথম পূর্ণ ব্যবহারিক বুদ্ধিমত্তা কোর্স।',
      en: 'First complete Practical Intelligence course featuring a 3D washbasin lab with three interactive tap types, raycast component inspection, simulated flow, and safe awareness.',
    },
    status: 'available',
    xpReward: U5_S01_XP_REWARD,
    achievementId: 'skill_u5_s01_master',
    orderedStages: [...U5_S01_ORDERED_STAGES],
    minReflectionLength: 8,
    visualType: 'tap_3d_lab',
    simulationType: 'tap_3d_sim',
    introPoints: U5_S01_INTRO_POINTS,
    visualNodes: U5_S01_VISUAL_NODES,
    concepts: U5_S01_CONCEPTS,
    guidedExercises: U5_S01_GUIDED_EXERCISES,
    simulationPrompt: {
      bn: '৩ডি ল্যাবে কল ও অংশ নির্বাচন করুন, পানির প্রবাহ সিমুলেট করুন এবং নিচের নিরাপদ পদক্ষেপটি বেছে নিন:',
      en: 'Inspect the 3D taps, test simulated water flow, and select the safest practical control step below:',
    },
    simulationOptions: U5_S01_SIMULATION_OPTIONS,
    challenge: U5_S01_CHALLENGE,
    realMission: {
      heading: {
        bn: 'নিরাপদ ও ঐচ্ছিক গৃহস্থালি পর্যবেক্ষণ (স্ব-প্রতিবেদিত)',
        en: 'Optional, Safe Home Tap Observation (Self-Reported)',
      },
      description: {
        bn: 'বাড়ির পরিচিত একটি কল শুধু দেখে চিনুন: এটি কোন ধরনের কল (টুইস্ট, লিভার না সেন্সর) এবং কোন অংশগুলো (স্পাউট, হ্যান্ডেল/লিভার, অ্যারেটর) দেখা যাচ্ছে। কল খোলা, মেরামত, গরম পানি পরীক্ষা, ছবি তোলা বা GPS বাধ্যতামূলক নয়।',
        en: 'Visually observe a familiar tap at home: note its general type and visible parts (spout, handle/lever, base, aerator). Do NOT disassemble, repair, test hot water, take photos, or share location.',
      },
      notePlaceholder: {
        bn: 'ঐচ্ছিক নোট: আপনি কী ধরনের কল ও অংশ চিনতে পারলেন?',
        en: 'Optional note: which tap type and parts did you notice?',
      },
      safetyNotice: {
        bn: 'অপরিচিত বা ত্রুটিপূর্ণ সরঞ্জাম দেখলে একজন দায়িত্বপ্রাপ্ত বড়জন বা টেকনিশিয়ানের তত্ত্বাবধান নিন।',
        en: 'An appropriate adult should supervise any interaction with unfamiliar equipment.',
      },
      confirmLabel: {
        bn: 'এটি ঐচ্ছিক, নিরাপদ ও স্ব-প্রতিবেদিত হিসেবে সংরক্ষিত থাকবে।',
        en: 'I understand this observation is optional and self-reported.',
      },
    },
    masteryQuestions: U5_S01_MASTERY_QUESTIONS,
    reflectionPrompt: {
      bn: 'কোন অংশ বা কলের ধরন চিনতে শুরুতে কঠিন লেগেছিল এবং এখন আপনি কোনটি সঠিকভাবে শনাক্ত করতে পারবেন?',
      en: 'Which tap type or component felt hardest at first, and what can you now identify accurately?',
    },
    reflectionPlaceholder: {
      bn: 'কমপক্ষে এক বাক্যে আপনার প্রতিফলন লিখুন…',
      en: 'Write at least one concise sentence…',
    },
    adaptiveScenario: U5_S01_ADAPTIVE_SCENARIO,
    bridgeToSmartRoom: false,
  },
  [U3_S06_SKILL_ID]: {
    skillId: U3_S06_SKILL_ID,
    universeId: 'U3',
    domain: 'intellectual',
    title: {
      bn: 'সংবাদ-শৈলীর উপস্থাপনা (১০-ধাপের ভয়েস কোর্স)',
      en: 'News Presenter-style Delivery (10-Stage Voice Lab)',
    },
    subtitle: {
      bn: 'কাঠামোবদ্ধ তথ্য উপস্থাপনা, ব্রাউজার রেকর্ডিং, বিরতি ও স্পষ্ট সমাপ্তি',
      en: 'Structured briefing map, browser voice practice, pacing & clear conclusions',
    },
    shortDescription: {
      bn: 'স্পষ্ট তথ্য পরিবেশন, ৪-ধাপের উপস্থাপনা কাঠামো, লোকাল ভয়েস রেকর্ডিং সিমুলেশন, মাস্টারি টেস্ট এবং অ্যাডাপটিভ অনুশীলনসহ প্রথম সম্পূর্ণ ভয়েস কোর্স।',
      en: 'First complete Voice & Performance course with a 4-step briefing map, privacy-first local recording lab, mastery check, reflection, and adaptive transfer.',
    },
    status: 'available',
    xpReward: U3_S06_XP_REWARD,
    achievementId: 'skill_u3_s06_master',
    orderedStages: [...U3_S06_ORDERED_STAGES],
    minReflectionLength: 8,
    minRecordingDurationSec: U3_S06_MIN_RECORDING_SEC,
    visualType: 'presentation_map',
    simulationType: 'voice_lab_sim',
    introPoints: U3_S06_INTRO_POINTS,
    visualNodes: U3_S06_PRESENTATION_NODES,
    concepts: U3_S06_CONCEPTS,
    guidedExercises: U3_S06_GUIDED_EXERCISES,
    simulationPrompt: {
      bn: 'একটি ভয়েস অনুশীলন রেকর্ড করুন (কমপক্ষে ৩ সেকেন্ড) এবং নিচের পরিস্থিতি অনুযায়ী সঠিক ডেলিভারি পদ্ধতিটি বেছে নিন:',
      en: 'Complete a voice practice take (at least 3s) and choose the clearest delivery strategy below:',
    },
    simulationOptions: U3_S06_SIMULATION_OPTIONS,
    challenge: U3_S06_CHALLENGE,
    realMission: {
      heading: {
        bn: 'নিরাপদ ও ঐচ্ছিক বাস্তব উপস্থাপনা অনুশীলন (স্ব-প্রতিবেদিত)',
        en: 'Optional, Safe Real-World Briefing Practice (Self-Reported)',
      },
      description: {
        bn: 'নিজে একা বা পরিচিত কোনো বন্ধু/পরিবারের সদস্যকে ৩০ সেকেন্ডে একটি সাধারণ তথ্য (যেমন কালকের সময়সূচি বা কোনো বিজ্ঞপ্তি) পরিষ্কার কাঠামোয় বলার চেষ্টা করুন। অডিও আপলোড বা অপরিচিতদের সামনে বলা বাধ্যতামূলক নয়।',
        en: 'Practise delivering a calm 30-second everyday update alone or with a trusted friend/family member. No public speaking, uploads, or recordings required.',
      },
      notePlaceholder: {
        bn: 'ঐচ্ছিক নোট: কোন তথ্যটি কীভাবে কাঠামোবদ্ধভাবে বলেছেন?',
        en: 'Optional note: what update did you structure and practise?',
      },
      safetyNotice: {
        bn: 'সকল অডিও কেবল আপনার ব্রাউজারে থাকে এবং কোনো সার্ভারে আপলোড হয় না।',
        en: 'Audio recordings stay strictly on your device and are never uploaded.',
      },
      confirmLabel: {
        bn: 'এটি ঐচ্ছিক, নিরাপদ ও স্ব-প্রতিবেদিত হিসেবে সংরক্ষিত থাকবে।',
        en: 'I understand this practice is optional and self-reported.',
      },
    },
    masteryQuestions: U3_S06_MASTERY_QUESTIONS,
    reflectionPrompt: {
      bn: 'নিজের রেকর্ড শুনে গতি, বিরতি ও স্পষ্ট সমাপ্তির কোন দিকটি ভালো লেগেছে এবং পরের বার কোনটি উন্নত করতে চান?',
      en: 'After replaying your take, what worked well in your pacing, pauses, or closing — and what single tweak will you try next?',
    },
    reflectionPlaceholder: {
      bn: 'কমপক্ষে এক বাক্যে আপনার প্রতিফলন লিখুন…',
      en: 'Write at least one concise sentence…',
    },
    adaptiveScenario: U3_S06_ADAPTIVE_SCENARIO,
    bridgeToSmartRoom: true,
  },
  [U4_S01_SKILL_ID]: {
    skillId: U4_S01_SKILL_ID,
    universeId: 'U4',
    domain: 'practical',
    title: {
      bn: 'গাড়ির বাহ্যিক ও অভ্যন্তরীণ অংশ পরিচিতি (১০-ধাপের ৩ডি ল্যাব)',
      en: '3D Car Anatomy & Passenger Intelligence (10-Stage Lab)',
    },
    subtitle: {
      bn: 'বাহ্যিক, কেবিন ও কাটঅ্যাওয়ে দৃশ্য — ২৯টি যাত্রী-দৃশ্যমান অংশ ও নিরাপত্তা শিক্ষা',
      en: 'Exterior, Interior & Cutaway 3D exploration — 29 passenger-visible parts (non-driving)',
    },
    shortDescription: {
      bn: 'বাংলাদেশি ডান-হাতি চালনার (RHD) প্রতিনিধিত্বমূলক ৩ডি সিডানে বডি, দরজা, সিটবেল্ট, ড্যাশবোর্ড, আয়না, স্টোরেজ ও ভেন্ট শনাক্তকরণ (গাড়ি চালানো নয়)।',
      en: 'Interactive 3D RHD passenger sedan featuring Exterior, Interior, and Cutaway views, 29 selectable components, and passenger-only safety education.',
    },
    status: 'available',
    xpReward: U4_S01_XP_REWARD,
    achievementId: 'skill_u4_s01_master',
    orderedStages: [...U4_S01_ORDERED_STAGES],
    minReflectionLength: 8,
    visualType: 'car_anatomy_map',
    simulationType: 'car_3d_sim',
    introPoints: U4_S01_INTRO_POINTS,
    visualNodes: U4_S01_VISUAL_NODES,
    concepts: U4_S01_CONCEPTS,
    guidedExercises: U4_S01_GUIDED_EXERCISES,
    simulationPrompt: {
      bn: '৩ডি গাড়ির বাহ্যিক, ভেতরের ও কাটঅ্যাওয়ে দৃশ্য ঘুরে দেখুন, অন্তত ৩টি বাইরের ও ৩টি ভেতরের অংশ নির্বাচন করুন, ক্যামেরা ঘোরান এবং নিরাপদ যাত্রী অভ্যাস বেছে নিন:',
      en: 'Explore Exterior, Interior & Cutaway views, inspect at least 3 exterior and 3 interior parts, use a camera control, and pick the safest passenger habit below:',
    },
    simulationOptions: U4_S01_SIMULATION_OPTIONS,
    challenge: U4_S01_CHALLENGE,
    realMission: {
      heading: {
        bn: 'নিরাপদ ও ঐচ্ছিক স্থির গাড়ি পর্যবেক্ষণ (স্ব-প্রতিবেদিত)',
        en: 'Optional, Safe Stationary Car Observation (Self-Reported)',
      },
      description: {
        bn: 'অভিভাবক বা গাড়ির মালিকের অনুমতি ও তত্ত্বাবধানে নিরাপদে পার্ক করা পরিচিত গাড়ির বাইরে থেকে বনেট, বুট, সাইড মিরর ও চাকা চিনুন এবং ভেতরে ডান-বাম সিট ও সিটবেল্ট লক্ষ্য করুন। অপরিচিত গাড়ি, চলন্ত রাস্তা, অজানা সুইচ স্পর্শ, ছবি তোলা বা GPS বাধ্যতামূলক নয়।',
        en: 'With adult permission beside a familiar, stationary, parked car, visually note the bonnet, boot, side mirrors, passenger doors, seatbelt, and RHD front-left passenger seat. Do NOT touch unknown controls, sit in unfamiliar cars, go near traffic, or upload photos/GPS.',
      },
      notePlaceholder: {
        bn: 'ঐচ্ছিক নোট: পরিচিত পার্ক করা গাড়িতে কোন কোন অংশ চিনতে পারলেন?',
        en: 'Optional note: which parts did you observe visually on a familiar parked car?',
      },
      safetyNotice: {
        bn: 'সতর্কতা: এটি কেবল যাত্রী-পরিচিতি — কখনোই অপরিচিত গাড়িতে উঠবেন না, রাস্তা বা ট্রাফিকের পাশে দাঁড়াবেন না বা চালকের নিয়ন্ত্রণ স্পর্শ করবেন না।',
        en: 'Safety rule: passenger observation only — never enter unfamiliar vehicles, approach moving traffic, or touch driver controls.',
      },
      confirmLabel: {
        bn: 'আমি নিশ্চিত করছি এই পর্যবেক্ষণ ঐচ্ছিক, নিরাপদ পরিবেশে এবং স্ব-প্রতিবেদিত।',
        en: 'I confirm this observation is optional, safely supervised, and self-reported.',
      },
    },
    masteryQuestions: U4_S01_MASTERY_QUESTIONS,
    reflectionPrompt: {
      bn: 'গাড়ির কোন অংশটি আগে আপনার কাছে অচেনা ছিল, কোনটি এখন পরিষ্কার চিনতে পারেন, RHD ও LHD-এর কোন পার্থক্য অবাক করেছে এবং পরবর্তীতে কী দেখতে চান?',
      en: 'Which component felt unfamiliar at first, which can you now recognize clearly, what RHD/LHD or visibility detail surprised you, and what will you explore next?',
    },
    reflectionPlaceholder: {
      bn: 'কমপক্ষে এক বাক্যে আপনার প্রতিফলন লিখুন…',
      en: 'Write at least one concise sentence…',
    },
    adaptiveScenario: U4_S01_ADAPTIVE_SCENARIO,
    bridgeToSmartRoom: false,
  },
};

export function getCourseDefinition(skillId: string): CourseDefinition | null {
  return Object.prototype.hasOwnProperty.call(COURSE_REGISTRY, skillId)
    ? COURSE_REGISTRY[skillId]
    : null;
}

export function getRegisteredCourses(): CourseDefinition[] {
  return Object.values(COURSE_REGISTRY);
}
