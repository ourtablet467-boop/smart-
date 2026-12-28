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
  VehicleComponentCategory,
} from '../types/domain';
import { VEHICLE_CATEGORY_LABELS, VEHICLE_COMPONENTS } from './vehicleComponents';

export const U4_S01_SKILL_ID = 'U4-S01';
export const U4_S01_XP_REWARD = 160;

export const U4_S01_ORDERED_STAGES: LearningStageId[] = [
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

export const U4_S01_INTRO_POINTS: Array<{ title: LocalizedText; body: LocalizedText }> = [
  {
    title: {
      bn: 'যাত্রী হিসেবে গাড়ি চেনা কেন জরুরি',
      en: 'Why Vehicle Familiarity Matters for Passengers',
    },
    body: {
      bn: 'পারিবারিক গাড়ি, ট্যাক্সি বা রাইডশেয়ারে ওঠার আগে দরজা, সিটবেল্ট, আয়না, স্টোরেজ ও বাতাসের ভেন্ট চিনতে পারলে যাত্রা অনেক বেশি আরামদায়ক ও নিরাপদ হয়।',
      en: 'Recognizing doors, seatbelts, mirrors, storage, and comfort vents helps you board, ride, and exit everyday cars calmly and safely.',
    },
  },
  {
    title: {
      bn: 'বাইরের বডি বনাম ভেতরের কেবিন',
      en: 'Exterior Structure vs Passenger Cabin',
    },
    body: {
      bn: 'বাইরের অংশ (বনেট, বুট, বাম্পার, বাতি, কাঁচ ও চাকা) গাড়িকে সুরক্ষা ও দৃশ্যমানতা দেয়; আর ভেতরের কেবিন (সিট, সিটবেল্ট, ড্যাশবোর্ড, ভেন্ট ও গ্লাভবক্স) যাত্রীদের বসার ও নিয়ন্ত্রণের জায়গা।',
      en: 'Exterior panels, lights, and glass provide structure and visibility, while the interior cabin organizes seating, restraints, visibility aids, and passenger comfort.',
    },
  },
  {
    title: {
      bn: 'ডান-হাতি চালনা (RHD) বনাম যাত্রীর এলাকা',
      en: 'Driver Zone vs Passenger Zone (Not Driving Lessons)',
    },
    body: {
      bn: 'বাংলাদেশে অধিকাংশ গাড়ি RHD: ডান-সামনে চালক ও স্টিয়ারিং, বাম-সামনে যাত্রী ও গ্লাভ কম্পার্টমেন্ট। এই ল্যাব কেবল যাত্রী-সচেতনতা শেখায়—গাড়ি চালানো, গিয়ার, প্যাডেল বা মেরামত নয়।',
      en: 'In Bangladesh RHD cars, the driver sits front-right and the front passenger sits front-left facing the glovebox. This course is strictly passenger education—never driving.',
    },
  },
];

export const U4_S01_VISUAL_NODES: CourseVisualNode[] = [
  {
    id: 'exterior',
    step: 1,
    label: { bn: 'বাহ্যিক দৃশ্য (Exterior)', en: 'Exterior Shell View' },
    example: {
      bn: 'বনেট, বুট, বাম্পার, গ্রিল, হেডলাইট, টেল লাইট, উইন্ডশিল্ড, সাইড মিরর, দরজা ও চাকা চারপাশ থেকে দেখুন।',
      en: 'Inspect the bonnet, boot, bumpers, grille, lights, windshields, side mirrors, doors, handles, and wheels.',
    },
  },
  {
    id: 'interior',
    step: 2,
    label: { bn: 'ভেতরের কেবিন (Interior)', en: 'Interior Cabin View' },
    example: {
      bn: 'ড্যাশবোর্ড, RHD ডান পাশের স্টিয়ারিং চেনা, এসি ভেন্ট, সেন্টার কনসোল, গ্লাভ কম্পার্টমেন্ট ও রিয়ার-ভিউ আয়না দেখুন।',
      en: 'Look inside at the dashboard, RHD right-side steering reference, air vents, console, glovebox, and rear-view mirror.',
    },
  },
  {
    id: 'cutaway',
    step: 3,
    label: { bn: 'কাটঅ্যাওয়ে লেআউট (Cutaway)', en: 'Cutaway Cabin Layout' },
    example: {
      bn: 'ছাদ ও দরজার বাইরের অংশ সরিয়ে সামনে-ডান চালক সিট, সামনে-বাম যাত্রী সিট, পেছনের বেঞ্চ ও সিটবেল্ট স্পষ্টভাবে দেখুন।',
      en: 'Open the roof/door shell to inspect front-right driver vs front-left passenger seats, rear bench, and seatbelts together.',
    },
  },
];

export const U4_S01_CONCEPTS: CourseConcept[] = (
  Object.keys(VEHICLE_CATEGORY_LABELS) as VehicleComponentCategory[]
).map((cat) => {
  const matched = VEHICLE_COMPONENTS.filter((c) => c.category === cat);
  const sampleNamesBn = matched.slice(0, 4).map((m) => m.name.bn.split(' (')[0]).join(', ');
  const sampleNamesEn = matched.slice(0, 4).map((m) => m.name.en).join(', ');

  const definitions: Record<VehicleComponentCategory, LocalizedText> = {
    exterior: {
      bn: 'বাইরের ধাতব বডি, ছাদ, বনেট, বাম্পার ও চাকা গাড়ির সুরক্ষা খোলস তৈরি করে। পার্ক করা গাড়ির কাছে সাবধানে অবস্থান নেওয়া এবং গরম বনেট বা চাকার পাশ এড়িয়ে চলা জরুরি।',
      en: 'Outer panels, roof, bonnet, bumpers, doors, and wheels form the vehicle shell. Observe clearance safely and never sit on panels or pull locked handles.',
    },
    cabin: {
      bn: 'কেবিনের ভেতরে ড্যাশবোর্ড, ডান-পাশের স্টিয়ারিং এলাকা (RHD), দরজার প্যানেল ও ভেতরের হ্যান্ডেল থাকে। যাত্রী হিসেবে কোন অংশ চালকের এবং কোন অংশ যাত্রীর তা পরিষ্কার জানা উচিত।',
      en: 'Interior layout separates driver-zone steering (front-right in RHD) from passenger doors, inner handles, and dashboard areas (kept free of feet because of airbags).',
    },
    seating: {
      bn: 'সামনের চালক ও যাত্রী সিট, পেছনের বেঞ্চ, হেডরেস্ট ও ৩-পয়েন্ট সিটবেল্ট—প্রতিটি যাত্রার সময় সঠিকভাবে বসা এবং কাঁধ-কোমরের ওপর দিয়ে সিটবেল্ট বাঁধা আবশ্যক।',
      en: 'Seats, headrests, and 3-point seatbelts keep every front and rear passenger secure when clicked across collarbone and hips.',
    },
    visibility: {
      bn: 'সামনে-পেছনের উইন্ডশিল্ড, পাশের জানালা, হেডলাইট, টেল লাইট ও সাইড/রিয়ার-ভিউ আয়না—দরজা খোলার আগে আয়না ও জানালা দিয়ে পেছন দেখা নিরাপদ যাত্রী অভ্যাস।',
      en: 'Windshields, windows, lights, and mirrors enable communication and safe exits—always check side mirrors and windows before unlatching a door.',
    },
    storage: {
      bn: 'পেছনের বুট (ট্রাঙ্ক), সামনের বাম গ্লাভ কম্পার্টমেন্ট ও সেন্টার কনসোল—ভারী ব্যাগ বুটে রাখলে এবং বোতল কাপ-হোল্ডারে রাখলে কেবিন নিরাপদ থাকে।',
      en: 'Stowing heavy bags in the rear boot, small items in a latched glovebox, and bottles in console cup holders prevents loose hazards inside the cabin.',
    },
    comfort: {
      bn: 'এসি/বায়ুচলাচল ভেন্ট ও ওপরের কেবিন লাইট—যাত্রীর পাশের ভেন্টের দিক ট্যাব দিয়ে সামঞ্জস্য করা যায় এবং রাতে চলন্ত গাড়িতে কেবিন লাইট বন্ধ রাখা চালকের দৃষ্টিতে সাহায্য করে।',
      en: 'Adjust dashboard louver tabs gently for personal airflow, and keep overhead dome lights off while moving at night to avoid windshield glare.',
    },
  };

  return {
    id: `cat_${cat}`,
    name: VEHICLE_CATEGORY_LABELS[cat],
    definition: definitions[cat],
    example: {
      bn: `উদাহরণ: ${sampleNamesBn}`,
      en: `Examples: ${sampleNamesEn}`,
    },
  };
});

export const U4_S01_GUIDED_EXERCISES: CourseGuidedExercise[] = [
  {
    id: 'u4_gp_1',
    scenario: {
      bn: '১. ঢাকায় একটি ডান-হাতি চালনার (RHD) ৪-দরজার সিডানে সামনের যাত্রী হিসেবে বসলে আপনার ঠিক সামনে ড্যাশবোর্ডে কোন অংশটি থাকবে?',
      en: '1. In a Right-Hand Drive (RHD) sedan common in Bangladesh, what sits directly ahead of the front-left passenger seat?',
    },
    options: [
      {
        id: 'u4_gp1_glovebox',
        label: {
          bn: 'গ্লাভ কম্পার্টমেন্ট, যাত্রীর পাশের এসি ভেন্ট ও ড্যাশবোর্ডের সুরক্ষা অংশ',
          en: 'Glove compartment, passenger air vents, and passenger dashboard fascia',
        },
        isBest: true,
        feedback: {
          bn: 'সঠিক! RHD গাড়িতে চালক ও স্টিয়ারিং সামনের ডান পাশে এবং সামনের যাত্রী বাম পাশে বসেন।',
          en: 'Correct! In RHD sedans, the steering wheel is front-right and the glovebox faces the front-left passenger.',
        },
      },
      {
        id: 'u4_gp1_steering',
        label: {
          bn: 'স্টিয়ারিং হুইল ও চালকের স্পিডোমিটার',
          en: 'The steering wheel and driver speedometer',
        },
        isBest: false,
        feedback: {
          bn: 'না — বাংলাদেশের মতো RHD গাড়িতে স্টিয়ারিং হুইল ও চালকের সিট সামনের ডান পাশে থাকে।',
          en: 'Not in RHD sedans — the steering wheel and gauges sit on the front-right.',
        },
      },
    ],
  },
  {
    id: 'u4_gp_2',
    scenario: {
      bn: '২. গাড়ি থেকে নামার সময় ফুটপাতের পাশের দরজা খোলার আগে কোন দুটি দৃশ্যমান অংশ এক নজর দেখে নেওয়া নিরাপদ?',
      en: '2. Before pulling the inner door handle to exit onto a busy street, which exterior visibility parts help you check behind first?',
    },
    options: [
      {
        id: 'u4_gp2_mirror_win',
        label: {
          bn: 'সাইড মিরর ও পাশের জানালা দিয়ে পেছন থেকে রিকশা/সাইকেল আসছে কি না দেখা',
          en: 'Check the side mirror and look through the side window for cyclists or traffic',
        },
        isBest: true,
        feedback: {
          bn: 'চমৎকার! দরজা খোলার আগে সাইড মিরর ও জানালা দিয়ে পেছন দেখা দুর্ঘটনা এড়ায়।',
          en: 'Spot on! Checking the side mirror and side window prevents opening a door into approaching cyclists.',
        },
      },
      {
        id: 'u4_gp2_bonnet',
        label: {
          bn: 'সামনের বনেট ও গ্রিলের নিচের অংশ দেখা',
          en: 'Look down toward the front bonnet and grille',
        },
        isCorrect: false,
        isBest: false,
        feedback: {
          bn: 'বাইরের সামনের বনেট দিয়ে গাড়ির পাশ বা পেছন থেকে আসা মানুষ দেখা যায় না।',
          en: 'The front bonnet does not show traffic approaching beside the door.',
        },
      } as never,
    ].map((opt) => ({
      id: opt.id,
      label: opt.label,
      isBest: opt.isBest,
      feedback: opt.feedback,
    })),
  },
  {
    id: 'u4_gp_3',
    scenario: {
      bn: '৩. আপনার সাথে ভারী ব্যাকপ্যাক এবং এক বোতল পানি আছে। সাধারণ সিডানে নিরাপদ সংরক্ষণের সঠিক জায়গা কোনটি?',
      en: '3. You are boarding a 4-door sedan with a heavy suitcase and a water bottle. Where is each safest?',
    },
    options: [
      {
        id: 'u4_gp3_boot_console',
        label: {
          bn: 'ভারী ব্যাগ পেছনের বুটে (Boot/Trunk) এবং পানির বোতল সেন্টার কনসোল বা দরজার কাপ-হোল্ডারে',
          en: 'Heavy suitcase in the rear boot (trunk), and bottle in the console or door cup holder',
        },
        isBest: true,
        feedback: {
          bn: 'সঠিক! বুট ভারী লাগেজকে কেবিন থেকে আলাদা রাখে ও কাপ-হোল্ডার বোতল গড়ানো আটকায়।',
          en: 'Correct! Keeping heavy luggage in the boot and bottles anchored keeps the cabin clear.',
        },
      },
      {
        id: 'u4_gp3_rear_shelf',
        label: {
          bn: 'ভারী ব্যাগটি পেছনের কাঁচের নিচের শেলফে এবং বোতল চালকের পায়ের কাছে মেঝেতে',
          en: 'Heavy bag on the rear shelf under the rear window, and bottle loose on the floor',
        },
        isBest: false,
        feedback: {
          bn: 'এটি চালকের পেছনের দৃশ্য ঢেকে দেয় এবং খোলা জিনিস গাড়ি থামলে ছিটকে যেতে পারে।',
          en: 'That blocks the rear windshield and leaves unsecured hazards inside the cabin.',
        },
      },
    ],
  },
  {
    id: 'u4_gp_4',
    scenario: {
      bn: '৪. পেছনের সিটে বসার পর গাড়ি চলার সময় জানালা ও সিটবেল্ট সম্পর্কে কোন অভ্যাসটি সঠিক?',
      en: '4. When riding in the rear passenger bench, which habit is always safest?',
    },
    options: [
      {
        id: 'u4_gp4_belt_inside',
        label: {
          bn: 'বসার সাথে সাথে সিটবেল্ট বাঁধা এবং হাত-মাথা জানালার ভেতরে রাখা',
          en: 'Click the rear seatbelt over shoulder/hips and keep arms inside the side window',
        },
        isBest: true,
        feedback: {
          bn: 'সঠিক! সামনের মতো পেছনের সিটেও সিটবেল্ট ও জানালা-নিরাপত্তা সমান গুরুত্বপূর্ণ।',
          en: 'Correct! Rear seatbelts and keeping limbs inside windows protect every passenger.',
        },
      },
      {
        id: 'u4_gp4_no_belt',
        label: {
          bn: 'শুধু শহরের ভেতরে হলে পেছনের সিটবেল্ট পরার দরকার নেই',
          en: 'Skip rear seatbelts on short city rides',
        },
        isBest: false,
        feedback: {
          bn: 'হঠাৎ ব্রেক শহর ও মহাসড়ক উভয় স্থানেই ঘটতে পারে—সব যাত্রায় সিটবেল্ট জরুরি।',
          en: 'Sudden stops happen even at low city speeds—wear a seatbelt every ride.',
        },
      },
    ],
  },
];

export const U4_S01_SIMULATION_OPTIONS: CourseSimulationOption[] = [
  {
    id: 'u4_sim_rhd_scan',
    label: {
      bn: 'বাহ্যিক, কেবিন ও কাটঅ্যাওয়ে দৃশ্য দেখে যাত্রী সিটে উঠে বাম-পাশের দরজা ও সিটবেল্ট নিশ্চিত করুন',
      en: 'Review Exterior, Interior & Cutaway layout, board the RHD passenger side, and verify seatbelt & clear dash',
    },
    npcReply: {
      bn: 'চমৎকার পর্যবেক্ষণ! আপনি বাইরের কাঠামো, কেবিনের ভেতরের অংশ ও কাটঅ্যাওয়ে থেকে সিট বিন্যাস সব একসাথে মিলিয়ে দেখেছেন।',
      en: 'Strong orientation! You verified outer parts, cabin controls, and cutaway seat layout before choosing a passenger routine.',
    },
    insight: {
      bn: 'প্রকৃত গাড়িতে ওঠার আগে বাইরের নিরাপদ অবস্থান ও ভেতরের অংশ চেনার সঠিক ধাপ এটাই।',
      en: 'Combines spatial awareness with calm, non-driving passenger habits.',
    },
  },
  {
    id: 'u4_sim_night_glare',
    label: {
      bn: 'সন্ধ্যায় কেবিনে ওঠার পর শুধু সিটবেল্ট বাঁধার সময় ওপরের কেবিন লাইট জ্বালিয়ে চলা শুরু হলে বন্ধ রাখুন',
      en: 'Use the overhead cabin light briefly while stationary to buckle up, then switch it off before moving at night',
    },
    npcReply: {
      bn: 'সচেতন সিদ্ধান্ত! চলার সময় কেবিন অন্ধকার থাকলে উইন্ডশিল্ডে প্রতিফলন পড়ে না।',
      en: 'Thoughtful habit! Turning off the dome light avoids windshield glare once underway.',
    },
    insight: {
      bn: 'আরামদায়ক আলোর ব্যবহার কীভাবে দৃশ্যমানতাকে প্রভাবিত করে তা আপনি বুঝেছেন।',
      en: 'Connects cabin comfort controls directly to night visibility awareness.',
    },
  },
  {
    id: 'u4_sim_driver_reach',
    label: {
      bn: 'যাত্রী সিট থেকেই চালকের স্টিয়ারিং বা রিয়ার-ভিউ আয়না ঘুরিয়ে পরীক্ষা করা',
      en: 'Reach over from the passenger seat to adjust the steering wheel and driver rear-view mirror',
    },
    npcReply: {
      bn: 'সতর্কতা: যাত্রী হিসেবে কখনোই চালকের নিয়ন্ত্রণ বা আয়নায় হাত দেওয়া উচিত নয়।',
      en: 'Caution: Passengers should never touch driver controls or alter the driver’s mirror angles.',
    },
    insight: {
      bn: 'চালক অঞ্চল ও যাত্রী অঞ্চলের স্পষ্ট সীমা বজায় রাখা নিরাপদ যাত্রার মূল ভিত্তি।',
      en: 'Respecting driver-zone vs passenger-zone boundaries is essential passenger intelligence.',
    },
  },
];

export const U4_S01_CHALLENGE: CourseChallenge = {
  context: {
    bn: 'চ্যালেঞ্জ পরিস্থিতি (ভিন্ন গাড়ির বিন্যাস): আপনি ভ্রমণের সময় এমন একটি কম্প্যাক্ট ৫-দরজার হ্যাচব্যাক গাড়িতে উঠতে যাচ্ছেন যা বাম-হাতি চালনার (LHD) দেশে তৈরি এবং যার পেছনের দরজার হ্যান্ডেলটি জানালার কালো কোণায় লুকানো। যাত্রী হিসেবে আপনার প্রথম করণীয় কী?',
    en: 'Challenge Scenario (Alternative Vehicle Layout): While visiting an LHD country, you approach a compact 5-door hatchback whose rear exterior door handle is recessed up near the window corner instead of mid-panel. As a passenger, what is the smartest recognition step?',
  },
  options: [
    {
      id: 'u4_ch_lhd_adapt',
      label: {
        bn: 'LHD গাড়িতে স্টিয়ারিং সামনের বামে থাকবে তা চিনুন—তাই সামনের ডান বা পেছনের সিটে যান, এবং জানালার কোণার লুকানো হ্যান্ডেল ধীরস্থিরভাবে ব্যবহার করুন',
        en: 'Recognize that the driver zone is now front-left, head to the front-right or rear passenger seats, and check the upper window-corner rear latch gently',
      },
      isBest: true,
      result: {
        bn: 'সঠিক! গাড়ি ও দেশভেদে অবস্থান বদলালেও নীতিগতভাবে (স্টিয়ারিং দেখে চালক চেনা ও জানালার কোণায় হ্যান্ডেল খোঁজা) আপনি দ্রুত মানিয়ে নিয়েছেন।',
        en: 'Correct! You adapted immediately to both LHD driver/passenger mirroring and modern hidden rear door latches.',
      },
    },
    {
      id: 'u4_ch_assume_rhd',
      label: {
        bn: 'বাংলাদেশের মতো সামনের বাম দরজা খুলে সরাসরি চালকের সিটেই বসে পড়া',
        en: 'Board the front-left seat assuming all cars worldwide put the passenger on the left',
      },
      isBest: false,
      result: {
        bn: 'ভুল — LHD গাড়িতে সামনের বাম পাশেই স্টিয়ারিং ও চালকের সিট থাকে।',
        en: 'Incorrect — in LHD vehicles, the steering wheel and pedals occupy the front-left bay.',
      },
    },
    {
      id: 'u4_ch_pry_trim',
      label: {
        bn: 'মাঝখানে হ্যান্ডেল না পেয়ে দরজার জানালা বা রাবার ধরে জোরে টানা',
        en: 'Pull on the window frame or rubber seal when no mid-door handle is visible',
      },
      isBest: false,
      result: {
        bn: 'অনিরাপদ — জানালার কোণার প্যানেলের ভেতরের রিসেসড হ্যান্ডেল দেখে নিন বা চালককে সাহায্য করতে বলুন।',
        en: 'Unsafe — check the C-pillar window corner or ask the driver rather than pulling window glass or seals.',
      },
    },
  ],
};

export const U4_S01_MASTERY_QUESTIONS: CourseMasteryQuestion[] = [
  {
    id: 'u4_m_q1',
    prompt: {
      bn: 'বাংলাদেশের অধিকাংশ RHD গাড়িতে সামনের বাম পাশের আসন কোনটি?',
      en: 'In a Bangladeshi Right-Hand Drive (RHD) sedan, what is the front-left seat?',
    },
    options: [
      { id: 'u4_m1_pass', label: { bn: 'সামনের যাত্রী সিট (গ্লাভ কম্পার্টমেন্টের সামনে)', en: 'Front passenger seat (facing the glove compartment)' }, isCorrect: true },
      { id: 'u4_m1_drv', label: { bn: 'চালকের সিট (স্টিয়ারিং হুইলের পেছনে)', en: 'Driver seat (behind the steering wheel)' }, isCorrect: false },
    ],
    explanation: {
      bn: 'RHD গাড়িতে চালক ডানে ও সামনের যাত্রী বাম পাশে বসেন।',
      en: 'RHD puts the driver on the front-right and the front passenger on the front-left.',
    },
  },
  {
    id: 'u4_m_q2',
    prompt: {
      bn: 'গাড়ির বাইরের দুটি অংশ ‘বনেট’ ও ‘বুট’-এর মধ্যে মূল পার্থক্য কী?',
      en: 'What distinguishes the bonnet (hood) from the boot (trunk) on a classic 4-door sedan?',
    },
    options: [
      {
        id: 'u4_m2_diff',
        label: {
          bn: 'বনেট সামনে থাকে (যান্ত্রিক অংশ ঢাকে), আর বুট পেছনে থাকে (লাগেজ রাখার জায়গা)',
          en: 'The bonnet covers the front mechanical bay, while the boot is the rear luggage compartment',
        },
        isCorrect: true,
      },
      {
        id: 'u4_m2_same',
        label: {
          bn: 'দুটোই ছাদের অংশ যা বাতাস চলাচলের জন্য খোলে',
          en: 'Both are roof panels used for ventilation',
        },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'বনেট সামনে এবং বুট পেছনে লাগেজ সংরক্ষণের জন্য ব্যবহৃত হয়।',
      en: 'Front bonnet shields under-hood systems; rear boot safely stores luggage.',
    },
  },
  {
    id: 'u4_m_q3',
    prompt: {
      bn: 'সামনের যাত্রী ড্যাশবোর্ডের ওপর পা না রাখা উচিত কেন?',
      en: 'Why must a front passenger keep feet off the dashboard and down in the footwell?',
    },
    options: [
      {
        id: 'u4_m3_airbag',
        label: {
          bn: 'ভেতরে লুকানো যাত্রী এয়ারব্যাগ থাকতে পারে যা সক্রিয় হলে মারাত্মক আঘাত লাগতে পারে',
          en: 'A concealed passenger airbag sits inside the dashboard and deploys forcefully in crashes',
        },
        isCorrect: true,
      },
      {
        id: 'u4_m3_ac',
        label: {
          bn: 'কারণ এতে গাড়ির পেছনের বুট খুলে যায়',
          en: 'Because resting feet opens the rear boot',
        },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'ড্যাশবোর্ডের সামনে হাঁটু ও পা মেঝেতে রাখলে এয়ারব্যাগের জায়গা নিরাপদ থাকে।',
      en: 'Proper upright seating keeps passenger airbag deployment clear and safe.',
    },
  },
  {
    id: 'u4_m_q4',
    prompt: {
      bn: 'দরজা খোলার আগে যাত্রী হিসেবে সাইড মিরর ও পাশের জানালা ব্যবহার করার সঠিক কারণ কী?',
      en: 'Why should a passenger check the side mirror and look through the side window before exiting?',
    },
    options: [
      {
        id: 'u4_m4_dooring',
        label: {
          bn: 'পেছন থেকে আসা সাইকেল, মোটরসাইকেল, রিকশা বা পথচারীকে খোলা দরজার ধাক্কা থেকে বাঁচাতে',
          en: 'To confirm no cyclist, motorbike, rickshaw, or pedestrian is approaching into the door swing',
        },
        isCorrect: true,
      },
      {
        id: 'u4_m4_wash',
        label: {
          bn: 'দরজা কত পরিষ্কার আছে তা দেখতে',
          en: 'To check how clean the paint is',
        },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'দরজা খোলার আগে পেছন দেখা যাত্রী-সুরক্ষার অন্যতম গুরুত্বপূর্ণ অভ্যাস।',
      en: 'Checking behind before unlatching prevents sudden dooring collisions.',
    },
  },
  {
    id: 'u4_m_q5',
    prompt: {
      bn: 'যাত্রীর আরাম ও দৃশ্যমানতা সম্পর্কিত ‘কেবিন লাইট’ ও ‘এসি ভেন্ট’-এর সঠিক ব্যবহার কোনটি?',
      en: 'Which statement accurately pairs cabin comfort controls with safety?',
    },
    options: [
      {
        id: 'u4_m5_comfort',
        label: {
          bn: 'ভেন্টের ট্যাব দিয়ে নিজের বাতাস দিক-বদল করা এবং রাতে গাড়ি চলার সময় কেবিন লাইট বন্ধ রাখা',
          en: 'Aim personal airflow gently with the louver tab, and keep overhead dome light off while moving at night',
        },
        isCorrect: true,
      },
      {
        id: 'u4_m5_always_on',
        label: {
          bn: 'রাতে সারাক্ষণ ওপরের কেবিন লাইট জ্বালিয়ে রাখা',
          en: 'Leave the overhead cabin light shining continuously at night',
        },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'রাতের বেলা ভেতরের আলো উইন্ডশিল্ডে প্রতিফলন তৈরি করে—থামার পর আলো জ্বালানো নিরাপদ।',
      en: 'Turning off the dome light once seated protects forward night visibility.',
    },
  },
  {
    id: 'u4_m_q6',
    prompt: {
      bn: 'এই কোর্সের পরিধি অনুযায়ী যাত্রী হিসেবে আপনার কোন কাজটি করা উচিত নয়?',
      en: 'Within the boundary of safe passenger education, which action should a passenger NEVER take?',
    },
    options: [
      {
        id: 'u4_m6_boundary',
        label: {
          bn: 'চলন্ত বা পার্ক করা অবস্থায় চালকের স্টিয়ারিং, প্যাডেল, এয়ারব্যাগ কভার বা অপরিচিত যন্ত্রাংশ খোলার চেষ্টা করা',
          en: 'Touching steering/pedals, prying airbag/sensor trims, or trying to repair/operate driver controls',
        },
        isCorrect: true,
      },
      {
        id: 'u4_m6_seatbelt',
        label: {
          bn: 'সামনে বা পেছনে বসার পর সিটবেল্ট বাঁধা',
          en: 'Fastening a seatbelt on the front or rear seats',
        },
        isCorrect: false,
      },
    ],
    explanation: {
      bn: 'যাত্রী শিক্ষা মানে পর্যবেক্ষণ, নিরাপদ বসা, স্টোরেজ ও প্রস্থান—চালনা বা মেরামত নয়।',
      en: 'Passenger awareness respects strict boundaries around driving and technical repairs.',
    },
  },
];

export const U4_S01_ADAPTIVE_SCENARIO: CourseAdaptiveScenario = {
  context: {
    bn: 'অভিযোজিত পরিস্থিতি (বড় পারিবারিক MPV / SUV এবং LHD রাইড): বিদেশ ভ্রমণে পরিবার নিয়ে একটি বড় ৩-সারির বাম-হাতি চালনার (LHD) ফ্যামিলি ভ্যানে উঠছেন। ছাদে অতিরিক্ত এসি ভেন্ট দেখা যাচ্ছে, দ্বিতীয় সারির সিট ভাঁজ করে তৃতীয় সারিতে যাওয়ার ব্যবস্থা আছে, এবং স্টিয়ারিং হুইল সামনের বাম পাশে। চালানো না জেনেও যাত্রী হিসেবে কীভাবে নিরাপদে মানিয়ে নেবেন?',
    en: 'Adaptive Transfer (Unfamiliar 3-Row LHD Family MPV): Abroad with relatives, you board a 3-row Left-Hand Drive (LHD) multi-purpose vehicle. You notice ceiling-mounted rear AC vents, a folding second-row walkthrough to the third row, and the steering wheel on the front-left. Without any driving knowledge, how do you orient yourself safely?',
  },
  options: [
    {
      id: 'u4_ad_mpv_correct',
      label: {
        bn: 'সামনের বামে স্টিয়ারিং দেখে বুঝে নিন ডান পাশ এখন সামনের যাত্রী সিট; পেছনের সারিতে যাওয়ার সময় ছাদের ভেন্ট, সিটবেল্ট ও নিচু হওয়া আসনের হ্যান্ডেল পর্যবেক্ষণ করুন এবং বুটে লাগেজ রাখুন',
        en: 'Recognize the front-left steering wheel marks the driver bay so the front-right and rear rows are for passengers; locate third-row seatbelts, adjust ceiling vents gently, and stow heavy bags behind the rear seatback',
      },
      isCorrect: true,
      feedback: {
        bn: 'চমৎকার অভিযোজন! আপনি সিডানের মূল নীতি (চালক বনাম যাত্রী এলাকা, বুট স্টোরেজ, ভেন্ট ও সিটবেল্ট) সম্পূর্ণ নতুন একটি ৩-সারির LHD গাড়িতেও সঠিকভাবে প্রয়োগ করেছেন।',
        en: 'Outstanding transfer! You applied structural vehicle-anatomy rules cleanly to an unfamiliar LHD 3-row MPV layout.',
      },
    },
    {
      id: 'u4_ad_mpv_wrong',
      label: {
        bn: 'সকল গাড়িতে অংশগুলো হুবহু একই জায়গায় থাকে ধরে নিয়ে সিটবেল্ট ছাড়াই শেষ সারিতে বসে পড়া এবং ব্যাগ পথের মাঝখানে রাখা',
        en: 'Assume every car shares identical parts, leave bags blocking the aisle, and ride the third row without finding the seatbelt',
      },
      isCorrect: false,
      feedback: {
        bn: 'না — গাড়ির ধরন ও দেশ ভেদে আসন, ভেন্ট ও স্টিয়ারিংয়ের অবস্থান বদলায়; তাই ওঠার সময় দেখে নেওয়া ও প্রতিটি সিটে সিটবেল্ট ব্যবহার জরুরি।',
        en: 'No — layouts vary across models and LHD/RHD regions, so orienting visually and buckling every row remains essential.',
      },
    },
  ],
};
