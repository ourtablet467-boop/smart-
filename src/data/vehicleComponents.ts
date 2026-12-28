import type {
  LocalizedText,
  VehicleComponentCategory,
  VehicleComponentId,
  VehicleComponentSpec,
  VehicleComponentZone,
} from '../types/domain';

export const VEHICLE_CATEGORY_LABELS: Record<VehicleComponentCategory, LocalizedText> = {
  exterior: { bn: 'বাহ্যিক বডি ও কাঠামো', en: 'Exterior Body' },
  cabin: { bn: 'কেবিন লেআউট', en: 'Cabin Layout' },
  seating: { bn: 'সিট ও সিটবেল্ট', en: 'Seating & Seatbelts' },
  visibility: { bn: 'দৃশ্যমানতা, কাঁচ ও আয়না', en: 'Visibility & Mirrors' },
  storage: { bn: 'সংরক্ষণ (স্টোরেজ)', en: 'Storage' },
  comfort: { bn: 'যাত্রীর আরাম ও বায়ুচলাচল', en: 'Passenger Comfort' },
};

export const REPRESENTATIVE_VEHICLE_INFO = {
  title: {
    bn: 'প্রতিনিধিত্বমূলক আধুনিক ৪-দরজার সিডান (ডান-হাতি চালনা — RHD)',
    en: 'Representative Modern 4-Door Sedan (Right-Hand Drive — RHD)',
  },
  rhdSummary: {
    bn: 'বাংলাদেশে অধিকাংশ যাত্রীবাহী গাড়ি ডান-হাতি চালনার (RHD): চালকের সিট ও স্টিয়ারিং সামনের ডান পাশে এবং সামনের যাত্রীর সিট বাম পাশে থাকে। আন্তর্জাতিক বা বাম-হাতি চালনার (LHD) গাড়িতে সামনের অবস্থান দুটি ঠিক উল্টো দিকে থাকে।',
    en: 'Most passenger cars in Bangladesh are Right-Hand Drive (RHD): the driver seat and steering wheel sit on the front-right, and the front passenger seat sits on the front-left. In Left-Hand Drive (LHD) countries, those two front positions mirror each other.',
  },
  modelVariationDisclaimer: {
    bn: 'এটি শেখার জন্য তৈরি একটি প্রতিনিধিত্বমূলক সাধারণ গাড়ির মডেল — প্রকৃত গাড়ির নকশা, হ্যান্ডেল, ড্যাশবোর্ড বা স্টোরেজের আকার নির্মাতা, মডেল ও বছর ভেদে ভিন্ন হয়। এটি কেবল যাত্রী শিক্ষার জন্য, গাড়ি চালানোর প্রশিক্ষণ নয়।',
    en: 'This is a representative educational passenger sedan model — real component shapes, switches, and layouts vary across manufacturers, models, and years. Designed strictly for passenger familiarity, not driving instruction.',
  },
};

export const VEHICLE_COMPONENTS: VehicleComponentSpec[] = [
  // === EXTERIOR COMPONENTS (16) ===
  {
    id: 'body_shell',
    name: { bn: 'মূল বডি শেল (Main Body Shell)', en: 'Main Body Shell' },
    description: {
      bn: 'গাড়ির মূল ধাতব কাঠামো যা কেবিনকে ঘিরে রাখে এবং দরজা, ফেন্ডার ও প্যানেলগুলোকে ধারণ করে।',
      en: 'The structural outer shell surrounding the cabin, supporting doors, fenders, and side panels.',
    },
    category: 'exterior',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'চারপাশের মূল বাইরের অংশ', en: 'Outer perimeter & lower side panels' },
    purpose: {
      bn: 'যাত্রীদের আবহাওয়া, ধুলাবালি ও বাইরের আঘাত থেকে নিরাপদ ঘেরাওয়ে রাখে।',
      en: 'Encloses and shields passengers from weather, dust, and road debris.',
    },
    passengerTip: {
      bn: 'গাড়ির কাছে দাঁড়ানোর সময় নিরাপদ দূরত্ব রাখুন এবং প্যানেল গরম বা ভেজা আছে কি না খেয়াল করুন।',
      en: 'Stand clear beside parked body panels until the vehicle is fully stationary before boarding.',
    },
    variationNote: {
      bn: 'সিডান, হ্যাচব্যাক ও এসইউভিতে বডির উচ্চতা ও পেছনের ঢাল ভিন্ন হয়।',
      en: 'Sedans, hatchbacks, and SUVs differ in body height and rear silhouette.',
    },
    relatedSkillId: 'U4-S01',
    quickQuestion: {
      prompt: {
        bn: 'গাড়ির মূল বডি শেলের প্রধান ভূমিকা কী?',
        en: 'What is the main purpose of the vehicle body shell?',
      },
      options: [
        {
          id: 'shell_q_ok',
          label: {
            bn: 'যাত্রী কেবিনকে নিরাপদ ঘেরাও দেওয়া ও সব বাহ্যিক প্যানেল ধরে রাখা',
            en: 'Enclosing the passenger cabin and supporting exterior panels safely',
          },
          isCorrect: true,
          explanation: {
            bn: 'সঠিক! বডি শেল যাত্রীদের সুরক্ষা ও গাড়ির মূল কাঠামো গঠন করে।',
            en: 'Correct! The body shell forms the protective outer enclosure around passengers.',
          },
        },
        {
          id: 'shell_q_no',
          label: {
            bn: 'শুধু গাড়ির ভেতরের বাতাস ঠান্ডা করা',
            en: 'Only cooling the air inside the cabin',
          },
          isCorrect: false,
          explanation: {
            bn: 'বাতাস চলাচল ও ঠান্ডা রাখার কাজ এসি ভেন্টের, বডি শেলের নয়।',
            en: 'Air vents handle airflow; the body shell provides structural enclosure.',
          },
        },
      ],
    },
  },
  {
    id: 'roof',
    name: { bn: 'ছাদ (Roof)', en: 'Roof Panel' },
    description: {
      bn: 'গাড়ির কেবিনের ওপরের আচ্ছাদন অংশ যা সামনের ও পেছনের উইন্ডশিল্ডের সাথে যুক্ত।',
      en: 'The upper enclosure panel spanning over the passenger cabin above the pillars.',
    },
    category: 'exterior',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'গাড়ির সবচেয়ে ওপরের অংশ', en: 'Topmost cabin enclosure' },
    purpose: {
      bn: 'রোদ, বৃষ্টি ও ওপর থেকে পড়া বস্তু থেকে যাত্রীদের সুরক্ষা দেয় এবং কাঠামোগত দৃঢ়তা বাড়ায়।',
      en: 'Protects occupants from sun and rain while reinforcing cabin structure.',
    },
    passengerTip: {
      bn: 'গাড়িতে ওঠার সময় দরজার ওপরের ছাদের কিনারায় মাথা যেন না লাগে সেদিকে খেয়াল রাখুন।',
      en: 'Mind your head height along the roof edge when stepping into lower sedans.',
    },
    variationNote: {
      bn: 'কিছু গাড়িতে ছাদে সানরুফ বা লাগেজ রেল থাকতে পারে।',
      en: 'Some trims include sunroof glass or roof rails for cargo racks.',
    },
    relatedSkillId: 'U4-S01',
    quickQuestion: {
      prompt: {
        bn: 'গাড়িতে ওঠার সময় ছাদের কিনারার ব্যাপারে যাত্রী হিসেবে কী খেয়াল রাখা ভালো?',
        en: 'What should a passenger watch for near the roof edge when boarding a sedan?',
      },
      options: [
        {
          id: 'roof_q_ok',
          label: {
            bn: 'মাথা নিচু করে ধীরে ওঠা যেন ছাদের ফ্রেমে ধাক্কা না লাগে',
            en: 'Duck slightly while stepping in so your head clears the roof frame',
          },
          isCorrect: true,
          explanation: {
            bn: 'সঠিক! নিচু ছাদের গাড়িতে মাথা বাঁচিয়ে ওঠা সাধারণ ও নিরাপদ অভ্যাস।',
            en: 'Correct! Clearing the upper door frame avoids accidental bumps.',
          },
        },
        {
          id: 'roof_q_no',
          label: {
            bn: 'দরজার ওপরের ফ্রেম ধরে ঝুলে ওঠা',
            en: 'Hanging your weight onto the roof edge while jumping in',
          },
          isCorrect: false,
          explanation: {
            bn: 'ছাদের কিনারা বা দরজার সিলিকন রাবার ধরে ঝোলা উচিত নয়।',
            en: 'Avoid pulling down on roof trims or weatherstripping seals.',
          },
        },
      ],
    },
  },
  {
    id: 'bonnet',
    name: { bn: 'বনেট / হুড (Bonnet / Hood)', en: 'Bonnet (Hood)' },
    description: {
      bn: 'গাড়ির সামনের ঢাকনা অংশ যা ইঞ্জিন বা সামনের যান্ত্রিক কম্পার্টমেন্ট ঢেকে রাখে।',
      en: 'The hinged front cover panel shielding the front mechanical bay.',
    },
    category: 'exterior',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'সামনের উইন্ডশিল্ডের সামনে', en: 'Front section ahead of windshield' },
    purpose: {
      bn: 'ইঞ্জিন ও যন্ত্রাংশকে আবহাওয়া থেকে সুরক্ষা দেয় এবং বায়ুপ্রবাহ মসৃণ করে।',
      en: 'Protects under-hood components from weather and shapes front airflow.',
    },
    passengerTip: {
      bn: 'যাত্রা শেষ হওয়ার পর বনেট খুব গরম থাকতে পারে; যাত্রী হিসেবে অনুমতি বা প্রয়োজন ছাড়া হাত দেবেন না ও খুলবেন না।',
      en: 'Never lean on or attempt to open a hot bonnet — only drivers or mechanics service under-hood areas.',
    },
    variationNote: {
      bn: 'বৈদ্যুতিক গাড়িতে সামনের বনেটের নিচে ছোট লাগেজ স্থান ("frunk") থাকতে পারে।',
      en: 'Electric vehicles may have front cargo space under the bonnet instead of a fuel engine.',
    },
    relatedSkillId: 'U4-S01',
    quickQuestion: {
      prompt: {
        bn: 'গাড়ি থামার পর বনেট (Bonnet) সম্পর্কে যাত্রীর নিরাপদ আচরণ কোনটি?',
        en: 'What is safe passenger awareness regarding the front bonnet after a trip?',
      },
      options: [
        {
          id: 'bonnet_q_ok',
          label: {
            bn: 'এটি গরম থাকতে পারে—তাই স্পর্শ না করা ও নিজে না খোলা',
            en: 'Remember it can stay hot; do not lean on it or try opening it',
          },
          isCorrect: true,
          explanation: {
            bn: 'সঠিক! গাড়ি চলার পর বনেট গরম থাকে এবং ভেতরের অংশ মেরামত যাত্রীর কাজ নয়।',
            en: 'Correct! Under-hood heat and moving parts require trained adult attention.',
          },
        },
        {
          id: 'bonnet_q_no',
          label: {
            bn: 'যাত্রা শেষে বনেটের ওপর বসে বিশ্রাম নেওয়া',
            en: 'Sitting on top of the bonnet to rest',
          },
          isCorrect: false,
          explanation: {
            bn: 'বনেটে বসলে প্যানেল বেঁকে যেতে পারে এবং তাপে ক্ষতি হতে পারে।',
            en: 'Sitting on the bonnet can dent the metal or burn clothing/skin.',
          },
        },
      ],
    },
  },
  {
    id: 'boot',
    name: { bn: 'বুট / ট্রাঙ্ক (Boot / Luggage Compartment)', en: 'Boot / Trunk (Luggage Area)' },
    description: {
      bn: 'গাড়ির পেছনের ঢাকনাযুক্ত জায়গা যেখানে ব্যাগ ও লাগেজ নিরাপদে রাখা হয়।',
      en: 'The enclosed rear cargo compartment designed for storing luggage and bags.',
    },
    category: 'storage',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'পেছনের উইন্ডশিল্ডের পেছনে', en: 'Rear deck behind rear windshield' },
    purpose: {
      bn: 'যাত্রী কেবিন ফাঁকা রেখে ভারী ব্যাগ ও মালপত্র নিরাপদভাবে বহন করা।',
      en: 'Stores bags securely outside the seating cabin so loose items do not shift near passengers.',
    },
    passengerTip: {
      bn: 'বুট খোলার আগে পেছনে পর্যাপ্ত জায়গা আছে কি না দেখে নিন এবং সবসময় চালকের অনুমতি নিয়ে লাগেজ তুলুন।',
      en: 'Check clearance behind the car before lifting the boot lid, and confirm with the driver before loading.',
    },
    variationNote: {
      bn: 'হ্যাচব্যাক বা এসইউভিতে বুট ঢাকনাটি পেছনের কাঁচসহ একসাথে ওপরের দিকে খোলে (টেলগেট)।',
      en: 'In hatchbacks and SUVs, the rear hatch lifts together with the rear window.',
    },
    relatedSkillId: 'U4-S07',
    quickQuestion: {
      prompt: {
        bn: 'ভারী ব্যাগ সিটের বদলে বুটে (Boot) রাখা নিরাপদ কেন?',
        en: 'Why is it safer to place heavy luggage inside the rear boot instead of loose on cabin seats?',
      },
      options: [
        {
          id: 'boot_q_ok',
          label: {
            bn: 'যাতে গাড়ি থামলে বা বাঁক নিলে ভারী ব্যাগ যাত্রীর গায়ে এসে না পড়ে',
            en: 'So heavy bags cannot slide or fly forward during sudden stops',
          },
          isCorrect: true,
          explanation: {
            bn: 'সঠিক! বুটে লাগেজ রাখলে কেবিন নিরাপদ ও আরামদায়ক থাকে।',
            en: 'Correct! Keeping heavy cargo in the boot protects passengers inside the cabin.',
          },
        },
        {
          id: 'boot_q_no',
          label: {
            bn: 'গাড়ির ওজন সামনে বাড়ানোর জন্য',
            en: 'To move all weight onto the bonnet',
          },
          isCorrect: false,
          explanation: {
            bn: 'বুট পেছনের লাগেজ অংশ—এর আসল লক্ষ্য নিরাপদ সংরক্ষণ ও কেবিনের জায়গা খালি রাখা।',
            en: 'The boot is at the rear to stow luggage cleanly away from passengers.',
          },
        },
      ],
    },
  },
  {
    id: 'front_bumper',
    name: { bn: 'সামনের বাম্পার (Front Bumper)', en: 'Front Bumper' },
    description: {
      bn: 'গাড়ির সামনের নিচের অংশে থাকা প্রতিরক্ষামূলক কভার।',
      en: 'The lower front protective fascia absorbing minor low-speed bumps.',
    },
    category: 'exterior',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'গাড়ির সামনের সবচেয়ে নিচের অংশ', en: 'Lowest front edge' },
    purpose: {
      bn: 'সামান্য ধাক্কা থেকে মূল কাঠামো রক্ষা করা এবং নম্বর প্লেট ও বায়ুপ্রবাহ পথ ধারণ করা।',
      en: 'Shields front trim in minor impacts and houses front airflow intakes.',
    },
    passengerTip: {
      bn: 'পার্ক করা গাড়ির একদম সামনে দিয়ে যাওয়ার সময় বাম্পারের সামনে পর্যাপ্ত ফাঁকা জায়গা রাখুন।',
      en: 'Leave comfortable walking room around the front bumper rather than squeezing close to a parked car.',
    },
    variationNote: {
      bn: 'আধুনিক গাড়িতে বাম্পারে পার্কিং সেন্সর বা ফগ লাইট থাকতে পারে।',
      en: 'Modern bumpers often house small circular parking sensor dots or fog lamps.',
    },
    relatedSkillId: 'U4-S01',
    quickQuestion: {
      prompt: {
        bn: 'সামনের বাম্পারে থাকা ছোট গোল ডটগুলো অনেক আধুনিক গাড়িতে কী কাজে ব্যবহৃত হয়?',
        en: 'What are the small circular dots sometimes visible on modern front or rear bumpers?',
      },
      options: [
        {
          id: 'fbump_q_ok',
          label: { bn: 'পার্কিংয়ের দূরত্ব বোঝার সেন্সর', en: 'Proximity sensors that assist with parking clearance' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! এগুলো নিকটবর্তী বস্তুর দূরত্ব মাপতে সাহায্য করে।', en: 'Correct! Ultrasonic parking sensors sit flush in the bumper.' },
        },
        {
          id: 'fbump_q_no',
          label: { bn: 'জ্বালানি ভরার ঢাকনা', en: 'Fuel filler caps' },
          isCorrect: false,
          explanation: { bn: 'জ্বালানি ঢাকনা পেছনের দিকের পাশের প্যানেলে থাকে, বাম্পারে নয়।', en: 'Fuel or charging ports sit on rear quarter or front fender panels, not bumpers.' },
        },
      ],
    },
  },
  {
    id: 'rear_bumper',
    name: { bn: 'পেছনের বাম্পার (Rear Bumper)', en: 'Rear Bumper' },
    description: {
      bn: 'গাড়ির পেছনের নিচের অংশে থাকা প্রতিরক্ষামূলক কাঠামো ও রিফ্লেক্টর অংশ।',
      en: 'The lower rear protective fascia, often carrying red safety reflectors.',
    },
    category: 'exterior',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'গাড়ির পেছনের সবচেয়ে নিচের অংশ', en: 'Lowest rear edge below boot' },
    purpose: {
      bn: 'পেছনের হালকা ধাক্কা শোষণ করা এবং নিচের লাল রিফ্লেক্টরের মাধ্যমে রাতে গাড়ির অবস্থান দেখানো।',
      en: 'Cushions minor rear contacts and improves rear visibility with reflectors.',
    },
    passengerTip: {
      bn: 'মালামাল নামানোর পর গাড়ির পেছনে দাঁড়িয়ে থাকবেন না—পাশে সরে আসুন।',
      en: 'Step aside to the footpath after unloading from the boot rather than standing behind the rear bumper.',
    },
    variationNote: {
      bn: 'রিফ্লেক্টরের অবস্থান ও এক্সহস্ট পাইপের সংখ্যা গাড়ির ধরন অনুযায়ী বদলায়।',
      en: 'Reflector styling and exhaust cut-outs differ by model and powertrain.',
    },
    relatedSkillId: 'U4-S01',
    quickQuestion: {
      prompt: {
        bn: 'বুটের জিনিসপত্র নামানোর পর নিরাপদ অভ্যাস কোনটি?',
        en: 'What is the safest habit right after retrieving bags from the rear boot?',
      },
      options: [
        {
          id: 'rbump_q_ok',
          label: { bn: 'গাড়ির পেছনে না দাঁড়িয়ে নিরাপদ পাশে সরে যাওয়া', en: 'Step safely off to the curb side instead of standing behind the bumper' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! পার্কিং এলাকায় গাড়ির পেছনে দাঁড়ানো ঝুঁকিপূর্ণ হতে পারে।', en: 'Correct! Moving clear of the rear zone avoids blind spots.' },
        },
        {
          id: 'rbump_q_no',
          label: { bn: 'বাম্পারের ওপর পা রেখে জুতা বাঁধা', en: 'Standing on the bumper edge' },
          isCorrect: false,
          explanation: { bn: 'বাম্পারের ওপর দাঁড়ানো নিরাপদ নয়।', en: 'Never step or stand on bumper covers.' },
        },
      ],
    },
  },
  {
    id: 'front_grille',
    name: { bn: 'সামনের গ্রিল (Front Grille)', en: 'Front Grille' },
    description: {
      bn: 'দুই হেডলাইটের মাঝখানে থাকা খাঁজকাটা অংশ যা বাতাস ভেতরে প্রবেশ করায়।',
      en: 'The slatted front opening between the headlights allowing cooling airflow.',
    },
    category: 'exterior',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'দুই হেডলাইটের মাঝামাঝি সামনে', en: 'Center front between headlights' },
    purpose: {
      bn: 'ইঞ্জিন ও এসি রেডিয়েটরের জন্য ভেতরে ঠান্ডা বাতাস চলাচলে সহায়তা করে।',
      en: 'Channels cool outside air toward the radiator and AC condenser.',
    },
    passengerTip: {
      bn: 'গ্রিলের ভেতরে আঙুল বা কোনো বস্তু ঢোকাবেন না—পেছনে ঘূর্ণায়মান ফ্যান থাকতে পারে।',
      en: 'Keep fingers and objects away from the grille slats because cooling fans sit behind it.',
    },
    variationNote: {
      bn: 'অনেক বৈদ্যুতিক গাড়িতে খোলা গ্রিলের বদলে বন্ধ অ্যারোডাইনামিক প্যানেল থাকে।',
      en: 'Many electric sedans replace the open grille with a smooth closed nose panel.',
    },
    relatedSkillId: 'U4-S01',
    quickQuestion: {
      prompt: {
        bn: 'গাড়ির সামনের গ্রিলের (Front Grille) মূল কাজ কী?',
        en: 'Why do fuel-powered sedans have an open front grille between the headlights?',
      },
      options: [
        {
          id: 'grille_q_ok',
          label: { bn: 'রেডিয়েটর ও ইঞ্জিন ঠান্ডা রাখতে বাতাস প্রবেশ করানো', en: 'To let cooling air flow over the radiator and engine bay' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! রেডিয়েটরের তাপ কমানোর জন্য বাতাসের প্রবাহ দরকার।', en: 'Correct! Airflow through the grille keeps cooling systems working efficiently.' },
        },
        {
          id: 'grille_q_no',
          label: { bn: 'যাত্রীদের লাগেজ ভেতরে ঢোকানো', en: 'To slide passenger bags through' },
          isCorrect: false,
          explanation: { bn: 'লাগেজ পেছনের বুটে রাখা হয়, সামনের গ্রিলে নয়।', en: 'Luggage goes into the rear boot, never the front grille.' },
        },
      ],
    },
  },
  {
    id: 'headlights',
    name: { bn: 'হেডলাইট (Headlights)', en: 'Headlights' },
    description: {
      bn: 'গাড়ির সামনের দুই পাশে থাকা প্রধান আলোর ল্যাম্প ও ইন্ডিকেটর।',
      en: 'The front twin lamp assemblies lighting the path ahead and signaling turns.',
    },
    category: 'visibility',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'সামনের বাম ও ডান কোণায়', en: 'Left and right front corners' },
    purpose: {
      bn: 'রাত বা কুয়াশায় সামনের পথ দেখানো এবং অন্যদের কাছে গাড়ির উপস্থিতি ও বাঁক নেওয়ার সংকেত দেওয়া।',
      en: 'Illuminates the road ahead in darkness/rain and signals vehicle width and turns.',
    },
    passengerTip: {
      bn: 'রাস্তার পাশে অপেক্ষা করার সময় হেডলাইটের আলো গাড়ি চালু বা এগিয়ে আসার ইঙ্গিত দেয়।',
      en: 'Notice whether headlights or amber turn signals are lit before approaching a pickup vehicle.',
    },
    variationNote: {
      bn: 'গাড়ি ভেদে হ্যালোজেন, প্রজেক্টর বা এলইডি (LED) স্ট্রিপের নকশা ভিন্ন হয়।',
      en: 'Headlight clusters vary between halogen reflectors, projectors, and LED daytime strips.',
    },
    relatedSkillId: 'U4-S09',
    quickQuestion: {
      prompt: {
        bn: 'সন্ধ্যায় গাড়িতে ওঠার আগে হেডলাইটের আলো পরিষ্কার দেখা জরুরি কেন?',
        en: 'Why are headlights essential even at dusk or in heavy rain?',
      },
      options: [
        {
          id: 'head_q_ok',
          label: { bn: 'গাড়ির অবস্থান অন্য পথচারী ও গাড়িগুলোকে স্পষ্টভাবে দেখাতে', en: 'To help others see the vehicle clearly as light fades' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! হেডলাইট শুধু দেখার জন্য নয়, অন্যের চোখে গাড়িকে দৃশ্যমান রাখার জন্যও দরকার।', en: 'Correct! Headlights make the vehicle visible to others as well as lighting ahead.' },
        },
        {
          id: 'head_q_no',
          label: { bn: 'শুধুমাত্র সিটের তাপমাত্রা বাড়াতে', en: 'Only to warm the cabin seats' },
          isCorrect: false,
          explanation: { bn: 'হেডলাইটের কাজ দৃশ্যমানতা বাড়ানো, তাপ নিয়ন্ত্রণ নয়।', en: 'Headlights serve exterior visibility and signaling.' },
        },
      ],
    },
  },
  {
    id: 'tail_lights',
    name: { bn: 'টেল লাইট (Tail Lights)', en: 'Tail Lights' },
    description: {
      bn: 'গাড়ির পেছনের দুই কোণায় থাকা লাল, কমলা ও সাদা আলোর ক্লাস্টার।',
      en: 'The rear light clusters with red tail/brake lamps, amber turn signals, and white reverse lamps.',
    },
    category: 'visibility',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'পেছনের বাম ও ডান কোণায়', en: 'Rear left and right corners' },
    purpose: {
      bn: 'পেছনের মানুষ ও গাড়িকে জানায় গাড়িটি ব্রেক করছে, থেমে আছে, ঘুরছে বা পেছনে আসছে।',
      en: 'Signals braking (bright red), turns (amber), hazard warnings, and reversing (white).',
    },
    passengerTip: {
      bn: 'গাড়ির পেছনে সাদা রিভার্স লাইট জ্বললে বুঝবেন গাড়ি পেছনে আসতে পারে—তাই নিরাপদ পাশে সরে দাঁড়ান।',
      en: 'If white reverse lights glow on the rear cluster, stay clear of the back path of the vehicle.',
    },
    variationNote: {
      bn: 'কিছু গাড়িতে ব্রেক লাইটের তৃতীয় একটি বাতি পেছনের কাঁচের ওপর বা নিচেও থাকে।',
      en: 'Many sedans also place a center high-mount brake light along the rear glass.',
    },
    relatedSkillId: 'U4-S09',
    quickQuestion: {
      prompt: {
        bn: 'পার্কিংয়ে গাড়ির টেল লাইটে দুই পাশেই একসাথে কমলা বাতি জ্বলতে-নিভতে দেখলে কী বোঝায়?',
        en: 'What do both rear (and front) amber corner lights flashing together indicate?',
      },
      options: [
        {
          id: 'tail_q_ok',
          label: { bn: 'হ্যাজার্ড সতর্কীকরণ বাতি (গাড়ি থেমে আছে বা বিশেষ সতর্কতা)', en: 'Hazard warning lights (stationary stop or caution)' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! হ্যাজার্ড বাতি সব দিক থেকে সতর্কতা জানায়।', en: 'Correct! Simultaneous amber flashing signals hazard caution.' },
        },
        {
          id: 'tail_q_no',
          label: { bn: 'এসি বন্ধ হয়ে গেছে', en: 'The air conditioning is off' },
          isCorrect: false,
          explanation: { bn: 'বাইরের আলোর সাথে কেবিনের এসির সংকেতের সম্পর্ক নেই।', en: 'Exterior hazard lamps indicate roadside/parking caution, not AC status.' },
        },
      ],
    },
  },
  {
    id: 'front_windshield',
    name: { bn: 'সামনের উইন্ডশিল্ড (Front Windshield)', en: 'Front Windshield' },
    description: {
      bn: 'সামনের বড় বাঁকানো নিরাপত্তা কাঁচ, যা বিশেষ ল্যামিনেটেড গ্লাস দিয়ে তৈরি।',
      en: 'The large curved laminated front safety glass framing the forward view.',
    },
    category: 'visibility',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'বনেট ও ছাদের মাঝখানে সামনে', en: 'Sloped front glass between bonnet and roof' },
    purpose: {
      bn: 'সামনের স্পষ্ট দৃশ্যমানতা বজায় রাখা এবং বাতাস ও ধুলা থেকে কেবিন রক্ষা করা।',
      en: 'Provides unobstructed forward visibility while blocking wind and debris.',
    },
    passengerTip: {
      bn: 'উইন্ডশিল্ডের নিচে ড্যাশবোর্ডের ওপর কাগজ, বাক্স বা মোবাইল রাখবেন না—এতে চালকের দৃশ্য বা প্রতিফলনে বাধা হয়।',
      en: 'Avoid placing papers, boxes, or shiny items on the dash top where they reflect onto the windshield.',
    },
    variationNote: {
      bn: 'ল্যামিনেটেড গ্লাসে আঘাত লাগলেও কাঁচ টুকরো হয়ে ছড়িয়ে পড়ে না।',
      en: 'Modern windshields use dual-layer laminated glass with an inner plastic bond.',
    },
    relatedSkillId: 'U4-S02',
    quickQuestion: {
      prompt: {
        bn: 'যাত্রী হিসেবে সামনের ড্যাশবোর্ডের ওপর বড় কোনো ব্যাগ বা সাদা কাগজ রাখা ঠিক নয় কেন?',
        en: 'Why should passengers keep tall bags or white papers off the dashboard under the windshield?',
      },
      options: [
        {
          id: 'wind_q_ok',
          label: { bn: 'কাঁচে প্রতিফলন তৈরি করে ও চালকের সামনের দৃষ্টিতে বাধা দেয়', en: 'They create glare reflections on the glass and block forward sightlines' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! পরিষ্কার কাঁচ ও প্রতিফলনমুক্ত ড্যাশবোর্ড সবার নিরাপত্তার জন্য জরুরি।', en: 'Correct! Glare or clutter near the windshield reduces forward visibility.' },
        },
        {
          id: 'wind_q_no',
          label: { bn: 'এতে গাড়ির দরজা খোলা বন্ধ হয়ে যায়', en: 'It locks the rear doors automatically' },
          isCorrect: false,
          explanation: { bn: 'এটি দরজার লক নয়, মূলত দৃশ্যমানতা ও প্রতিফলনের সমস্যা তৈরি করে।', en: 'The issue is windshield glare and visibility obstruction.' },
        },
      ],
    },
  },
  {
    id: 'rear_windshield',
    name: { bn: 'পেছনের উইন্ডশিল্ড (Rear Windshield)', en: 'Rear Windshield' },
    description: {
      bn: 'পেছনের যাত্রী সিটের পেছনে থাকা প্রশস্ত কাঁচ যেখানে প্রায়ই পাতলা ডিফগার লাইন দেখা যায়।',
      en: 'The wide rear glass behind the back bench, often showing thin horizontal defogger lines.',
    },
    category: 'visibility',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'ছাদ ও বুটের মাঝখানে পেছনে', en: 'Sloped rear glass above boot lid' },
    purpose: {
      bn: 'কেবিনের ভেতরের রিয়ার-ভিউ আয়না দিয়ে পেছনের দৃশ্য দেখার সুযোগ তৈরি করা।',
      en: 'Allows rearward sightlines from the cabin rear-view mirror.',
    },
    passengerTip: {
      bn: 'পেছনের সিটের পেছনের পার্সেল শেলফে উঁচু ব্যাগ বা পুতুল রাখবেন না যেন পেছনের কাঁচ ঢেকে না যায়।',
      en: 'Keep the rear shelf beneath the rear windshield clear so rear sightlines remain open.',
    },
    variationNote: {
      bn: 'পেছনের কাঁচে থাকা পাতলা লাইনগুলো কুয়াশা বা বাষ্প কাটানোর ডিফগার।',
      en: 'Thin horizontal grid lines on the rear glass are gentle electric defogger elements.',
    },
    relatedSkillId: 'U4-S02',
    quickQuestion: {
      prompt: {
        bn: 'পেছনের সিটের পেছনের শেলফে (Rear Parcel Shelf) উঁচু জিনিস না রাখা ভালো কেন?',
        en: 'Why should the shelf right beneath the rear windshield stay clear of tall objects?',
      },
      options: [
        {
          id: 'rwind_q_ok',
          label: { bn: 'ভেতরের আয়না দিয়ে পেছনের দৃশ্য স্পষ্ট রাখার জন্য এবং হঠাৎ থামলে ছিটকে পড়া এড়াতে', en: 'To keep rearward mirror visibility clear and prevent loose items sliding forward' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! দুই দিক থেকেই এটি নিরাপদ যাত্রী অভ্যাস।', en: 'Correct! Clear rear sightlines and secure storage work together.' },
        },
        {
          id: 'rwind_q_no',
          label: { bn: 'কারণ সেখান দিয়ে বৃষ্টি ভেতরে ঢোকে', en: 'Because rain always flows through that glass' },
          isCorrect: false,
          explanation: { bn: 'কাঁচ সিল করা থাকে—আসল কারণ দৃশ্যমানতা ও কেবিন নিরাপত্তা।', en: 'The rear windshield is sealed; visibility and loose-item safety are the reasons.' },
        },
      ],
    },
  },
  {
    id: 'side_windows',
    name: { bn: 'পাশের জানালা (Side Windows)', en: 'Side Windows' },
    description: {
      bn: 'চারটি দরজা ও পেছনের পিলারের পাশে থাকা কাঁচ যা কেবিনে আলো ও প্রাকৃতিক দৃশ্য আনে।',
      en: 'Side door glass panes providing outward view and optional ventilation when lowered.',
    },
    category: 'visibility',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'বাম ও ডান দিকের দরজার ওপরের অংশ', en: 'Upper portion of left & right doors' },
    purpose: {
      bn: 'যাত্রীদের পাশের পরিবেশ দেখতে দেওয়া এবং প্রয়োজনে বাতাস নেওয়ার সুযোগ দেওয়া।',
      en: 'Lets occupants observe side surroundings and adjust fresh air when parked or safe.',
    },
    passengerTip: {
      bn: 'গাড়ি চলার সময় জানালা দিয়ে হাত, মাথা বা কোনো বস্তু কখনোই বাইরে বের করবেন না।',
      en: 'Never lean arms, head, or objects outside an open side window while the car is in motion.',
    },
    variationNote: {
      bn: 'পিছনের দরজার জানালা অনেক গাড়িতে নিরাপত্তার জন্য পুরোপুরি নিচে নামে না।',
      en: 'Rear door windows often stop slightly short of the sill due to wheel-arch shape.',
    },
    relatedSkillId: 'U4-S02',
    quickQuestion: {
      prompt: {
        bn: 'গাড়ি থেকে নামার আগে পাশের জানালা (Side Window) দিয়ে কোন বিষয়টি দেখা নিরাপদ?',
        en: 'Before opening a car door to step out, what can you safely check through the side window and mirror?',
      },
      options: [
        {
          id: 'swin_q_ok',
          label: { bn: 'পাশ দিয়ে সাইকেল, রিকশা বা পথচারী আসছে কি না', en: 'Whether cyclists, rickshaws, pedestrians, or traffic are approaching' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! দরজা খোলার আগে পাশের অবস্থা দেখা "ডাচ রিচ" বা নিরাপদ প্রস্থানের অংশ।', en: 'Correct! Checking beside the car before opening a door prevents dooring accidents.' },
        },
        {
          id: 'swin_q_no',
          label: { bn: 'জানালা দিয়ে হাত বের করে গাড়ি থামানো', en: 'Hanging your arm outside to wave down traffic' },
          isCorrect: false,
          explanation: { bn: 'হাত বা মাথা জানালার বাইরে বের করা বিপজ্জনক।', en: 'Keep hands and arms inside the window opening.' },
        },
      ],
    },
  },
  {
    id: 'side_mirrors',
    name: { bn: 'সাইড মিরর (Side Mirrors / Wing Mirrors)', en: 'Side Mirrors (Wing Mirrors)' },
    description: {
      bn: 'সামনের দুই দরজার সামনের কোণায় লাগানো ভাঁজযোগ্য আয়না।',
      en: 'Exterior foldable mirrors mounted near the front corners of the two front doors.',
    },
    category: 'visibility',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'সামনের দরজার সামনের প্রান্তে বাইরে', en: 'Front outer corner of left and right front doors' },
    purpose: {
      bn: 'গাড়ির বাম ও ডান পাশের পেছনের অংশ দেখাতে সাহায্য করে—যাত্রী নামার আগে পাশ দেখাও সহজ হয়।',
      en: 'Reveals vehicles, cyclists, and pedestrians approaching along both flanks.',
    },
    passengerTip: {
      bn: 'সামনের যাত্রী বাম দিকের দরজা খোলার আগে বাম সাইড মিররে একবার দেখে নিলে পেছন থেকে আসা সাইকেল বা রিকশা সহজে চোখে পড়ে।',
      en: 'As a front-left passenger in an RHD car, glance in the left side mirror and over your shoulder before opening your door.',
    },
    variationNote: {
      bn: 'অনেক গাড়িতে সাইড মিররে টার্ন ইন্ডিকেটর বাতি থাকে এবং পার্কিংয়ে এগুলো ভেতরে ভাঁজ করা যায়।',
      en: 'Many modern side mirrors fold inward when parked and carry slim turn-signal strips.',
    },
    relatedSkillId: 'U4-S02',
    quickQuestion: {
      prompt: {
        bn: 'গাড়ি পার্ক করার পর অনেক সময় সাইড মিরর ভেতরের দিকে ভাঁজ করা হয় কেন?',
        en: 'Why are exterior side mirrors often folded inward after parking?',
      },
      options: [
        {
          id: 'smir_q_ok',
          label: { bn: 'পাশ দিয়ে হাঁটা মানুষ বা অন্য গাড়ির ধাক্কায় আয়না ভেঙে যাওয়া ঠেকাতে', en: 'To protect them from bumps in narrow streets or parking bays' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! ভাঁজ করা থাকলে পাশের সরু জায়গায় ধাক্কা লাগার ঝুঁকি কমে।', en: 'Correct! Folding mirrors reduces accidental scrapes when parked.' },
        },
        {
          id: 'smir_q_no',
          label: { bn: 'জ্বালানি ভরার জন্য', en: 'To unlock the fuel cap' },
          isCorrect: false,
          explanation: { bn: 'এটি পার্কিংয়ে আয়না সুরক্ষিত রাখার জন্য করা হয়।', en: 'Mirror folding protects the mirror housing from tight-space bumps.' },
        },
      ],
    },
  },
  {
    id: 'passenger_doors',
    name: { bn: 'যাত্রী দরজা (Passenger Doors)', en: 'Passenger Doors (4-Door Layout)' },
    description: {
      bn: 'গাড়ির বাম ও ডান পাশে সামনের এবং পেছনের চারটি প্রধান প্রবেশ-প্রস্থান দরজা।',
      en: 'The four hinged side entry/exit doors serving front and rear cabin rows.',
    },
    category: 'exterior',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'গাড়ির দুই পাশে সামনে ও পেছনে', en: 'Left & right sides — front and rear bays' },
    purpose: {
      bn: 'যাত্রীদের নিরাপদে গাড়িতে ওঠানামা করা এবং চলার সময় কেবিন সুরক্ষিত রাখা।',
      en: 'Provides entry/exit openings and seals the passenger compartment during travel.',
    },
    passengerTip: {
      bn: 'সবসময় রাস্তার নিরাপদ ফুটপাতের দিকের দরজা দিয়ে নামা-ওঠা অগ্রাধিকার দিন এবং দরজা বন্ধের সময় আঙুল কিনারা থেকে দূরে রাখুন।',
      en: 'Board and exit on the safer curbside whenever possible, and keep fingers clear of door jambs before closing.',
    },
    variationNote: {
      bn: 'হ্যাচব্যাক বা কুপে গাড়িতে ২টি বা ৪টি দরজা ও পেছনের হ্যাচ থাকতে পারে।',
      en: '2-door coupes differ from 4-door sedans; minivans often use sliding rear doors.',
    },
    relatedSkillId: 'U4-S03',
    quickQuestion: {
      prompt: {
        bn: 'গাড়ির দরজা খোলার আগে দুটি নিরাপদ অভ্যাস কী?',
        en: 'Which two checks make exiting through a passenger door safest?',
      },
      options: [
        {
          id: 'door_q_ok',
          label: { bn: 'গাড়ি পুরো থেমেছে কি না দেখা এবং পেছন থেকে কেউ আসছে কি না তাকিয়ে নেওয়া', en: 'Confirm the car is fully stopped and check behind for cyclists or traffic' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! আগে থামা নিশ্চিত করা ও পেছনে দেখা দুর্ঘটনা কমায়।', en: 'Correct! Wait for a full stop and check behind before unlatching.' },
        },
        {
          id: 'door_q_no',
          label: { bn: 'গাড়ি ধীরে চলার সময়ই দ্রুত দরজা ধাক্কা দিয়ে খোলা', en: 'Push the door open quickly while the car is still rolling' },
          isCorrect: false,
          explanation: { bn: 'চলন্ত অবস্থায় কখনোই দরজা খোলা উচিত নয়।', en: 'Never open a door while the vehicle is moving.' },
        },
      ],
    },
  },
  {
    id: 'exterior_door_handles',
    name: { bn: 'বাইরের দরজার হ্যান্ডেল (Exterior Door Handles)', en: 'Exterior Door Handles' },
    description: {
      bn: 'প্রতিটি দরজার বাইরে থাকা টানার হ্যান্ডেল যা দরজার ল্যাচ খোলে।',
      en: 'Outer pull latches mounted on each door for opening from outside.',
    },
    category: 'exterior',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'প্রতিটি দরজার জানালার নিচের প্রান্তে', en: 'Outer mid-edge of each door panel' },
    purpose: {
      bn: 'দরজা আনলক থাকলে বাইরে থেকে মসৃণভাবে দরজা খোলার সুযোগ দেওয়া।',
      en: 'Releases the door latch smoothly when the door is unlocked.',
    },
    passengerTip: {
      bn: 'দরজা লক থাকলে হ্যান্ডেল জোর করে টানবেন না—ভেতরের চালকের আনলক করার অপেক্ষা করুন।',
      en: 'Never yank hard on a locked handle; wait calmly for the driver to unlock the central lock.',
    },
    variationNote: {
      bn: 'কিছু আধুনিক গাড়িতে ফ্লাশ (ভেতরে ঢোকানো) হ্যান্ডেল বা সি-পিলারে লুকানো পেছনের হ্যান্ডেল থাকে।',
      en: 'Some modern cars use flush pop-out handles or rear handles tucked near the C-pillar window corner.',
    },
    relatedSkillId: 'U4-S03',
    quickQuestion: {
      prompt: {
        bn: 'দরজা লক থাকলে বাইরের হ্যান্ডেলে কী করা উচিত?',
        en: 'What should a passenger do if pulling the outer door handle meets lock resistance?',
      },
      options: [
        {
          id: 'ehand_q_ok',
          label: { bn: 'জোর না করে থামুন এবং চালককে আনলক করতে বলুন', en: 'Stop pulling and ask the driver to release the central lock' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! জোর করে টানলে হ্যান্ডেলের ভেতরের সংযোগ ক্ষতিগ্রস্ত হতে পারে।', en: 'Correct! Forcing a locked handle can strain the latch mechanism.' },
        },
        {
          id: 'ehand_q_no',
          label: { bn: 'দুই হাতে জোরে টেনে খোলার চেষ্টা করা', en: 'Pull harder with both hands until it pops open' },
          isCorrect: false,
          explanation: { bn: 'এতে হ্যান্ডেল ভেঙে যেতে পারে।', en: 'Never force a locked handle.' },
        },
      ],
    },
  },
  {
    id: 'wheels_tyres',
    name: { bn: 'চাকা ও টায়ার (Wheels & Tyres)', en: 'Wheels & Tyres' },
    description: {
      bn: 'গাড়ির চার কোণায় থাকা ধাতব রিম (Wheel Rim) ও রাবারের টায়ার।',
      en: 'Four alloy wheel rims wrapped in rubber tyres that carry the vehicle on the ground.',
    },
    category: 'exterior',
    zone: 'exterior',
    preferredViewMode: 'exterior',
    positionReference: { bn: 'গাড়ির নিচের চার কোণায়', en: 'Four lower wheel arches' },
    purpose: {
      bn: 'পুরো গাড়ির ওজন বহন করা, রাস্তা আঁকড়ে ধরা এবং ঝাঁকুনি কিছুটা কমানো।',
      en: 'Supports vehicle weight, provides road grip, and cushions minor surface bumps.',
    },
    passengerTip: {
      bn: 'দরজার কাছে দাঁড়ালে পা যেন টায়ার বা চাকার কিনারায় না থাকে—সুরক্ষিত দূরত্বে দাঁড়িয়ে উঠুন।',
      en: 'Keep feet clear of tyre sidewalls when standing beside a parked vehicle about to move.',
    },
    variationNote: {
      bn: 'গাড়ির আকার অনুযায়ী চাকার ব্যাস ও রিমের নকশা ভিন্ন হয়।',
      en: 'Rim spoke designs and tyre profiles vary across city cars, sedans, and SUVs.',
    },
    relatedSkillId: 'U4-S01',
    quickQuestion: {
      prompt: {
        bn: 'যাত্রা শুরুর আগে যাত্রী হিসেবে টায়ারের দিকে চোখে পড়লে কোনটি লক্ষণীয় সতর্কতা?',
        en: 'Which visual sign on a tyre is useful for passenger awareness before boarding?',
      },
      options: [
        {
          id: 'wheel_q_ok',
          label: { bn: 'টায়ারটি অস্বাভাবিকভাবে চ্যাপ্টা বা হাওয়া কম মনে হলে চালককে ভদ্রভাবে জানানো', en: 'Calmly mention it to the driver if a tyre looks visibly flat or bulging' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! দৃশ্যমান কোনো সমস্যা দেখলে বসার আগে জানালে চালক পরীক্ষা করতে পারেন।', en: 'Correct! Spotting an obviously flat tyre lets the driver check before moving.' },
        },
        {
          id: 'wheel_q_no',
          label: { bn: 'নিজেই টায়ারের ভালভ খুলে পরীক্ষা করা', en: 'Unscrewing the tyre valve yourself' },
          isCorrect: false,
          explanation: { bn: 'টায়ারের ভালভ বা যান্ত্রিক পরীক্ষা চালক বা সার্ভিস টেকনিশিয়ানের কাজ।', en: 'Passengers should observe and inform, not adjust tyre valves.' },
        },
      ],
    },
  },

  // === INTERIOR CABIN COMPONENTS (13) ===
  {
    id: 'dashboard',
    name: { bn: 'ড্যাশবোর্ড এলাকা (Dashboard Area)', en: 'Dashboard (Visual Area)' },
    description: {
      bn: 'সামনের উইন্ডশিল্ডের নিচে কেবিনের সামনের প্যানেল যেখানে চালকের মিটার ও যাত্রীর পাশের স্টোরেজ থাকে।',
      en: 'The front cabin panel below the windshield housing gauges on the driver side and vents/storage across the front.',
    },
    category: 'cabin',
    zone: 'interior',
    preferredViewMode: 'interior',
    positionReference: { bn: 'সামনের দুই সিটের সামনে প্রশস্ত অংশ', en: 'Full width ahead of front seats' },
    purpose: {
      bn: 'বায়ুচলাচল, মিটার প্রদর্শন, বিনোদন স্ক্রিন ও সামনের স্টোরেজকে সুশৃঙ্খলভাবে ধারণ করে।',
      en: 'Organizes instruments, center display, air vents, and passenger-side storage cleanly.',
    },
    passengerTip: {
      bn: 'ড্যাশবোর্ডের ওপর পা তোলা বা ভারী জিনিস রাখা বিপজ্জনক—কারণ অনেক গাড়িতে যাত্রীর দিকের ড্যাশবোর্ডে ভেতরে এয়ারব্যাগ ইউনিট থাকে।',
      en: 'Never rest feet or hard objects on the passenger dashboard—airbag units sit concealed inside.',
    },
    variationNote: {
      bn: 'ডিজিটাল বা অ্যানালগ মিটারের ধরন ও কেন্দ্রের স্ক্রিনের আকার গাড়ি ভেদে আলাদা হয়।',
      en: 'Instrument cluster style and center screen layout vary significantly by model year.',
    },
    relatedSkillId: 'U4-S05',
    quickQuestion: {
      prompt: {
        bn: 'সামনের যাত্রীর ড্যাশবোর্ডের ওপর পা রাখা বা শক্ত জিনিস রাখা উচিত নয় কেন?',
        en: 'Why should a front passenger NEVER put feet or hard items onto the dashboard?',
      },
      options: [
        {
          id: 'dash_q_ok',
          label: { bn: 'ভেতরে যাত্রী-সুরক্ষা এয়ারব্যাগ থাকতে পারে যা জরুরি অবস্থায় হঠাৎ খুলে যায়', en: 'A concealed passenger airbag sits inside and could injure someone if blocked' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! ড্যাশবোর্ড অংশ পরিষ্কার ও বাধামুক্ত রাখা জরুরি।', en: 'Correct! Keeping feet down in the footwell preserves airbag clearance.' },
        },
        {
          id: 'dash_q_no',
          label: { bn: 'ড্যাশবোর্ডের রং উঠে যায় বলে', en: 'Only because shoes scratch paint' },
          isCorrect: false,
          explanation: { bn: 'মূল কারণ হলো ভেতরের যাত্রী-সুরক্ষা এয়ারব্যাগ ও দৃশ্যমানতার নিরাপত্তা।', en: 'The primary safety reason is concealed airbag clearance and sightlines.' },
        },
      ],
    },
  },
  {
    id: 'steering_wheel',
    name: { bn: 'স্টিয়ারিং হুইল (শুধু চেনার জন্য — ডান পাশ)', en: 'Steering Wheel (Visual Recognition — Right Side)' },
    description: {
      bn: 'বাংলাদেশের ডান-হাতি চালনার (RHD) গাড়িতে সামনের ডান পাশে থাকা চালকের নিয়ন্ত্রণ অংশ। এটি শুধু চেনার জন্য—এটি ড্রাইভিং সিমুলেটর নয়।',
      en: 'Located on the front-right in Bangladesh RHD vehicles. Shown solely to distinguish driver zone vs passenger zone—not for driving practice.',
    },
    category: 'cabin',
    zone: 'interior',
    preferredViewMode: 'interior',
    positionReference: { bn: 'কেবিনের সামনের ডান পাশে (RHD)', en: 'Front-right driver bay (RHD layout)' },
    purpose: {
      bn: 'যাত্রী হিসেবে সহজেই বুঝতে সাহায্য করে কোন পাশ চালকের অংশ এবং কোন পাশ যাত্রীর।',
      en: 'Helps learners visually recognize which front side is the driver seat in an RHD vs LHD car.',
    },
    passengerTip: {
      bn: 'যাত্রী হিসেবে কখনোই চালকের স্টিয়ারিং অংশ বা সামনের দিকের চালক-নিয়ন্ত্রণে হাত বাড়াবেন না।',
      en: 'Passengers never reach across toward the steering wheel or driver-side controls.',
    },
    variationNote: {
      bn: 'বাম-হাতি চালনার (LHD) দেশে স্টিয়ারিং হুইলটি সামনের বাম পাশে থাকে।',
      en: 'In LHD regions (like North America or continental Europe), the steering wheel sits on the front-left.',
    },
    relatedSkillId: 'U4-S01',
    quickQuestion: {
      prompt: {
        bn: 'বাংলাদেশের একটি RHD গাড়িতে স্টিয়ারিং হুইল কোন পাশে থাকে?',
        en: 'In an RHD passenger car common in Bangladesh, which front side holds the steering wheel?',
      },
      options: [
        {
          id: 'steer_q_ok',
          label: { bn: 'সামনের ডান পাশে (যাত্রী সিটের ডানে)', en: 'Front-right side' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! তাই বাংলাদেশের গাড়িতে সামনের বাম পাশটি যাত্রী সিট।', en: 'Correct! In RHD cars, the front-right is the driver zone and front-left is the passenger seat.' },
        },
        {
          id: 'steer_q_no',
          label: { bn: 'মাঝখানের আর্মরেস্টের পেছনে', en: 'Behind the rear bench' },
          isCorrect: false,
          explanation: { bn: 'স্টিয়ারিং সামনের ড্যাশবোর্ডের সামনে—RHD গাড়িতে ডান দিকে।', en: 'It is mounted at the front dash—on the right side in RHD vehicles.' },
        },
      ],
    },
  },
  {
    id: 'driver_seat',
    name: { bn: 'সামনের চালকের সিট (RHD ডান পাশ)', en: 'Front Driver Seat (RHD Front-Right)' },
    description: {
      bn: 'বাংলাদেশের ডান-হাতি চালনার গাড়িতে সামনের ডান দিকের আসন যা চালকের জন্য নির্ধারিত।',
      en: 'The front-right seat behind the steering wheel in an RHD vehicle—reserved for the driver.',
    },
    category: 'seating',
    zone: 'interior',
    preferredViewMode: 'cutaway',
    positionReference: { bn: 'সামনের সারি, ডান পাশ (RHD)', en: 'Front row, right side (RHD)' },
    purpose: {
      bn: 'যাত্রী হিসেবে এটি চিনতে পারা যেন গাড়িতে ওঠার সময় ভুল করে চালকের পাশে যাওয়া না হয়।',
      en: 'Recognizing this zone ensures passengers naturally board the passenger seats.',
    },
    passengerTip: {
      bn: 'ট্যাক্সি বা রাইডশেয়ারে ওঠার সময় সামনের ডান সিটের দিকে নয়, বাম সামনের যাত্রী সিট বা পেছনের সিটের দিকে যান।',
      en: 'When boarding a ride-share in Bangladesh, head toward the rear seats or front-left passenger seat—never the front-right driver bay.',
    },
    variationNote: {
      bn: 'ভিন্ন দেশে LHD গাড়িতে চালকের সিট সামনের বাম পাশে থাকে।',
      en: 'In LHD cars abroad, the driver seat sits on the front-left.',
    },
    relatedSkillId: 'U4-S04',
    quickQuestion: {
      prompt: {
        bn: 'ঢাকায় একটি রাইডশেয়ার সিডানে উঠতে গেলে কোন দিকের সামনের দরজাটি চালকের জন্য?',
        en: 'When approaching a parked RHD sedan in Dhaka, which front door leads to the driver seat?',
      },
      options: [
        {
          id: 'drv_q_ok',
          label: { bn: 'গাড়ির সামনের ডান পাশের দরজা', en: 'The front-right door' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! বাংলাদেশে RHD গাড়িতে সামনের ডান পাশে চালক বসেন।', en: 'Correct! Front-right houses the driver in RHD sedans.' },
        },
        {
          id: 'drv_q_no',
          label: { bn: 'গাড়ির পেছনের বাম পাশের দরজা', en: 'The rear-left door' },
          isCorrect: false,
          explanation: { bn: 'পেছনের সিট সবসময় যাত্রীদের জন্য।', en: 'Rear doors always serve passenger seating.' },
        },
      ],
    },
  },
  {
    id: 'front_passenger_seat',
    name: { bn: 'সামনের যাত্রী সিট (RHD বাম পাশ)', en: 'Front Passenger Seat (RHD Front-Left)' },
    description: {
      bn: 'ডান-হাতি চালনার গাড়িতে সামনের বাম পাশের আসন—এর ঠিক সামনে গ্লাভ কম্পার্টমেন্ট থাকে।',
      en: 'The front-left seat in an RHD vehicle, facing the glove compartment rather than a steering wheel.',
    },
    category: 'seating',
    zone: 'interior',
    preferredViewMode: 'cutaway',
    positionReference: { bn: 'সামনের সারি, বাম পাশ (RHD)', en: 'Front row, left side (RHD)' },
    purpose: {
      bn: 'ফুটপাতমুখী বাম পাশ দিয়ে সহজে ও নিরাপদে সামনে বসা যাত্রীর আসন।',
      en: 'Provides safe curbside front passenger seating away from the steering zone.',
    },
    passengerTip: {
      bn: 'বসার পরপরই সিটবেল্ট বাঁধুন এবং ড্যাশবোর্ডের সামনে হাঁটু-ফাঁকা দূরত্ব বজায় রাখুন।',
      en: 'Fasten your seatbelt immediately and keep adequate space between your knees and the glovebox.',
    },
    variationNote: {
      bn: 'কিছু গাড়িতে পাশের কিনারায় ম্যানুয়াল বা বৈদ্যুতিক সিট হেলানোর (recline) লিভার থাকে।',
      en: 'Seat back recline and fore/aft levers sit along the outer cushion edge.',
    },
    relatedSkillId: 'U4-S04',
    quickQuestion: {
      prompt: {
        bn: 'RHD গাড়িতে সামনের বাম পাশে বসা যাত্রীর সামনে সাধারণত কী থাকে?',
        en: 'What sits directly ahead of the front-left passenger seat in an RHD sedan?',
      },
      options: [
        {
          id: 'fps_q_ok',
          label: { bn: 'গ্লাভ কম্পার্টমেন্ট ও যাত্রী-পাশের এসি ভেন্ট', en: 'The glove compartment and passenger-side air vents' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! সেখানে কোনো স্টিয়ারিং হুইল থাকে না।', en: 'Correct! There is no steering wheel in front of the passenger seat.' },
        },
        {
          id: 'fps_q_no',
          label: { bn: 'স্পিডোমিটার ও চালকের প্যাডেল', en: 'The driver instrument cluster and pedals' },
          isCorrect: false,
          explanation: { bn: 'চালকের মিটার ও স্টিয়ারিং RHD গাড়িতে সামনের ডান পাশে থাকে।', en: 'Driver instruments sit on the right side in an RHD sedan.' },
        },
      ],
    },
  },
  {
    id: 'rear_bench',
    name: { bn: 'পেছনের যাত্রী সিট (Rear Passenger Bench)', en: 'Rear Passenger Bench' },
    description: {
      bn: 'পিছনের সারিতে সাধারণত দুই থেকে তিনজন যাত্রীর বসার সিট ও হেডরেস্ট।',
      en: 'The second-row passenger seat with contoured cushions and head restraints.',
    },
    category: 'seating',
    zone: 'interior',
    preferredViewMode: 'cutaway',
    positionReference: { bn: 'কেবিনের পেছনের সারি', en: 'Second row behind front seats' },
    purpose: {
      bn: 'পরিবার বা সহযাত্রীদের আরামদায়ক ও সুরক্ষিত আসন প্রদান।',
      en: 'Seats rear passengers comfortably with head restraint support.',
    },
    passengerTip: {
      bn: 'পিছনের সিটে বসলেও অবশ্যই সিটবেল্ট ব্যবহার করুন এবং সামনের সিটের পেছনের পকেটে ভারী জিনিস গুঁজে রাখবেন না।',
      en: 'Wear your seatbelt in the rear seats too, and keep knees/feet from pushing against the front seatbacks.',
    },
    variationNote: {
      bn: 'বড় এসইউভি বা এমপিভিতে পেছনে তৃতীয় সারির সিটও থাকতে পারে।',
      en: 'MPVs and 7-seat SUVs add a third passenger row behind the second row.',
    },
    relatedSkillId: 'U4-S04',
    quickQuestion: {
      prompt: {
        bn: 'মাথার পেছনে থাকা হেডরেস্ট (Headrest) সিটের কোন কাজে সাহায্য করে?',
        en: 'Why do passenger seats include cushioned headrests behind the head?',
      },
      options: [
        {
          id: 'rear_q_ok',
          label: { bn: 'আকস্মিক ধাক্কা বা ঝাঁকুনিতে ঘাড় ও মাথাকে পেছনের দিকে সুরক্ষা দিতে', en: 'To support the head and reduce neck strain during sudden impacts' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! হেডরেস্ট ঘাড়ের সুরক্ষার একটি গুরুত্বপূর্ণ অংশ।', en: 'Correct! Head restraints protect neck alignment in rear/sudden jolts.' },
        },
        {
          id: 'rear_q_no',
          label: { bn: 'গাড়ির গতি বাড়াতে', en: 'To increase vehicle speed' },
          isCorrect: false,
          explanation: { bn: 'হেডরেস্ট যাত্রী-সুরক্ষা ও আরামের অংশ।', en: 'Headrests exist strictly for occupant protection and comfort.' },
        },
      ],
    },
  },
  {
    id: 'seatbelts',
    name: { bn: 'সিটবেল্ট ব্যবস্থা (Seatbelts)', en: 'Seatbelts & Buckles' },
    description: {
      bn: 'সামনে ও পেছনের সব সিটে থাকা ৩-পয়েন্ট সুরক্ষা বেল্ট ও লাল রিলিজ বাকল।',
      en: '3-point shoulder-and-lap restraint straps with side latch buckles.',
    },
    category: 'seating',
    zone: 'interior',
    preferredViewMode: 'cutaway',
    positionReference: { bn: 'প্রতিটি সিটের পাশের পিলার ও সিট কুশন জুড়ে', en: 'Along door pillars and seat edges' },
    purpose: {
      bn: 'হঠাৎ ব্রেক বা ধাক্কা লাগলে যাত্রীকে সিটের মধ্যে সুরক্ষিতভাবে ধরে রাখা।',
      en: 'Secures every occupant across pelvis and collarbone during sudden stops.',
    },
    passengerTip: {
      bn: 'বসার সাথে সাথে সিটবেল্টটি কাঁধ ও কোমরের ওপর দিয়ে টেনে বাকলে "ক্লিক" করে আটকে নিন—বগলের নিচে রাখবেন না।',
      en: 'Pull the belt cleanly across your collarbone and hips until it clicks—never tuck the shoulder strap under your arm.',
    },
    variationNote: {
      bn: 'মাঝখানের পেছনের সিটের বেল্ট ছাদের কিনারা বা সিটের পেছনের দিক থেকে আসতে পারে।',
      en: 'Center rear seatbelts sometimes descend from a ceiling anchor instead of a side pillar.',
    },
    relatedSkillId: 'U4-S04',
    quickQuestion: {
      prompt: {
        bn: 'সঠিকভাবে সিটবেল্ট পরার নিয়ম কোনটি?',
        en: 'Which way is the safest way to wear a passenger seatbelt?',
      },
      options: [
        {
          id: 'belt_q_ok',
          label: { bn: 'কাঁধ ও কোমরের ওপর দিয়ে সমতলভাবে রেখে বাকলে ক্লিক করা', en: 'Flat across collarbone and hips, clicked securely into the buckle' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! কাঁধ ও নিতম্বের শক্ত হাড়ের ওপর দিয়ে বেল্ট থাকলে সুরক্ষা সর্বোচ্চ হয়।', en: 'Correct! Proper routing spreads force safely across bone structure.' },
        },
        {
          id: 'belt_q_no',
          label: { bn: 'বেল্টটি শুধু হাতের নিচে রেখে পেছনে আটকে রাখা', en: 'Tucking the shoulder strap behind your back' },
          isCorrect: false,
          explanation: { bn: 'বেল্ট পেছনে বা বগলের নিচে রাখলে শরীরের ওপরের অংশ সুরক্ষা পায় না।', en: 'Behind-the-back routing defeats upper-body restraint.' },
        },
      ],
    },
  },
  {
    id: 'door_panels',
    name: { bn: 'ভেতরের দরজার প্যানেল (Door Panels & Armrest)', en: 'Interior Door Panels' },
    description: {
      bn: 'দরজার ভেতরের আচ্ছাদন যেখানে হাত রাখার আর্মরেস্ট, পানির বোতল রাখার পকেট ও জানালার সুইচ থাকে।',
      en: 'The upholstered inside door trim housing armrests, storage pockets, and window buttons.',
    },
    category: 'cabin',
    zone: 'interior',
    preferredViewMode: 'interior',
    positionReference: { bn: 'প্রতিটি দরজার ভেতরের অংশ', en: 'Inner lining of all 4 doors' },
    purpose: {
      bn: 'যাত্রীর হাত রাখার আরাম দেওয়া, দরজার ভেতরের অংশ ঢাকা এবং জানালা/বোতলের জায়গা দেওয়া।',
      en: 'Shields inner door mechanisms and holds armrests, map pockets, and window controls.',
    },
    passengerTip: {
      bn: 'দরজার বোতল পকেটে খোলা পানির গ্লাস বা গরম পানীয় রাখবেন না—দরজা খোলার সময় পড়ে যেতে পারে।',
      en: 'Use sealed bottles in door pockets rather than open cups so nothing spills when doors swing.',
    },
    variationNote: {
      bn: 'সুইচ ও পকেটের আকার গাড়ির মডেল অনুযায়ী ভিন্ন হয়।',
      en: 'Armrest contours and switch cluster shapes vary across car trims.',
    },
    relatedSkillId: 'U4-S03',
    quickQuestion: {
      prompt: {
        bn: 'দরজার ভেতরের প্যানেলে সাধারণত যাত্রীর জন্য কোন দুটি সুবিধা থাকে?',
        en: 'Which two helpful features are typically built into passenger interior door panels?',
      },
      options: [
        {
          id: 'dpan_q_ok',
          label: { bn: 'হাত রাখার আর্মরেস্ট ও বোতল/ছোট জিনিস রাখার পকেট', en: 'Armrest support and bottle/storage pocket' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! পাশে জানালা ওঠানো-নামানোর সুইচও এখানেই থাকে।', en: 'Correct! Armrests, door pockets, and window switches sit on the inner door panel.' },
        },
        {
          id: 'dpan_q_no',
          label: { bn: 'ইঞ্জিন রেডিয়েটর ও টায়ার', en: 'Engine radiator and spare tyre' },
          isCorrect: false,
          explanation: { bn: 'ওগুলো বনেট ও বুটে থাকে, দরজার প্যানেলে নয়।', en: 'Those reside under the bonnet and boot, never inside door cards.' },
        },
      ],
    },
  },
  {
    id: 'rearview_mirror',
    name: { bn: 'ভেতরের রিয়ার-ভিউ আয়না (Interior Rear-View Mirror)', en: 'Interior Rear-View Mirror' },
    description: {
      bn: 'সামনের উইন্ডশিল্ডের ওপরের মাঝখানে লাগানো ছোট আয়না।',
      en: 'The center upper cabin mirror mounted near the top of the front windshield.',
    },
    category: 'visibility',
    zone: 'interior',
    preferredViewMode: 'interior',
    positionReference: { bn: 'সামনের কাঁচের ওপরের মাঝামাঝি', en: 'Top-center of front windshield' },
    purpose: {
      bn: 'পেছনের উইন্ডশিল্ড দিয়ে পেছনের পরিস্থিতি দেখার জন্য চালককে সাহায্য করে।',
      en: 'Lets the driver monitor traffic directly behind through the rear windshield.',
    },
    passengerTip: {
      bn: 'যাত্রী হিসেবে কখনোই রিয়ার-ভিউ আয়না হাত দিয়ে ঘোরাবেন না বা তাতে কোনো ভারী ঝুলন্ত জিনিস ঝোলাবেন না।',
      en: 'Never adjust the driver’s rear-view mirror or hang bulky ornaments that swing across the windshield.',
    },
    variationNote: {
      bn: 'আধুনিক গাড়িতে রাতের আলো কমানোর অটো-ডিমিং বা টগল লিভার থাকে।',
      en: 'Many mirrors include a small anti-glare tilt tab or auto-dimming sensor.',
    },
    relatedSkillId: 'U4-S02',
    quickQuestion: {
      prompt: {
        bn: 'রিয়ার-ভিউ আয়নায় বড় ঝুলন্ত সাজসজ্জা ঝোলানো নিরুৎসাহিত করা হয় কেন?',
        en: 'Why should bulky ornaments NOT hang from the interior rear-view mirror?',
      },
      options: [
        {
          id: 'rvm_q_ok',
          label: { bn: 'এগুলো সামনের দৃশ্যমানতায় বাধা দেয় ও চোখকে বিভ্রান্ত করে', en: 'They block forward sightlines and distract vision near the windshield' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! কাঁচের সামনের অংশ পরিষ্কার ও বাধামুক্ত থাকা উচিত।', en: 'Correct! Unobstructed sightlines keep everyone safer.' },
        },
        {
          id: 'rvm_q_no',
          label: { bn: 'কারণ এতে সানগ্লাস হোল্ডার আটকে যায়', en: 'Only because it warms the dash' },
          isCorrect: false,
          explanation: { bn: 'প্রধান কারণ হলো সামনের দৃশ্যপথ পরিষ্কার রাখা।', en: 'Clear forward sightlines are the core safety concern.' },
        },
      ],
    },
  },
  {
    id: 'air_vents',
    name: { bn: 'এসি ও বায়ু ভেন্ট (Air Vents)', en: 'Air Vents & Louvers' },
    description: {
      bn: 'ড্যাশবোর্ডের সামনে ও মাঝখানে থাকা ঘোরানো বা দিক-পরিবর্তনযোগ্য বাতাসের ফোকর।',
      en: 'Directional louver vents along the dashboard (and often rear console) directing cabin airflow.',
    },
    category: 'comfort',
    zone: 'interior',
    preferredViewMode: 'interior',
    positionReference: { bn: 'ড্যাশবোর্ডের কেন্দ্র ও দুই কোণায়', en: 'Center and outer ends of the dashboard' },
    purpose: {
      bn: 'যাত্রীদের আরামের জন্য ঠান্ডা বা তাজা বাতাস প্রয়োজনমতো দিকে পাঠানো।',
      en: 'Directs conditioned or fresh air comfortably toward or away from passengers.',
    },
    passengerTip: {
      bn: 'সামনের যাত্রীর পাশে থাকা ভেন্টের বাতাস আপনার নিজের পছন্দমতো ধীরে ঘুরিয়ে নিতে পারেন; ভেন্টের ভেতরে আঙুল বা কলম দেবেন না।',
      en: 'Use the small thumb tab gently to aim airflow on your side; never poke pens or objects into vent slats.',
    },
    variationNote: {
      bn: 'অনেক গাড়িতে পেছনের যাত্রীদের জন্য সেন্টার কনসোলের পেছনেও এসি ভেন্ট থাকে।',
      en: 'Many sedans also place rear passenger vents on the back of the center console.',
    },
    relatedSkillId: 'U4-S06',
    quickQuestion: {
      prompt: {
        bn: 'যাত্রীর পাশের এসি ভেন্ট থেকে বাতাস খুব জোরে চোখে লাগলে কীভাবে ঠিক করা নিরাপদ?',
        en: 'If cool air blows directly into your eyes from a passenger-side air vent, what should you do?',
      },
      options: [
        {
          id: 'vent_q_ok',
          label: { bn: 'ভেন্টের ছোট ট্যাবটি আলতো করে ঘুরিয়ে বাতাসের দিক পাশের দিকে সরানো', en: 'Slide the small center tab gently to angle airflow away from your face' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! দিক-নিয়ন্ত্রণ ট্যাব বা পাশে থাকা চাকা ঘুরিয়ে বাতাস নিয়ন্ত্রণ করা যায়।', en: 'Correct! Louver tabs adjust direction without altering the whole cabin.' },
        },
        {
          id: 'vent_q_no',
          label: { bn: 'কাগজ বা রুমাল ভেন্টের ভেতরে চেপে ঢুকিয়ে দেওয়া', en: 'Stuff tissues tightly deep inside the louvers' },
          isCorrect: false,
          explanation: { bn: 'ভেন্টের ভেতরে কাগজ ঢোকালে ফ্যান বা লুভার ক্ষতিগ্রস্ত হতে পারে।', en: 'Never wedge paper inside louvers; simply angle or close the thumb dial.' },
        },
      ],
    },
  },
  {
    id: 'center_console',
    name: { bn: 'সেন্টার কনসোল (Center Console & Storage)', en: 'Center Console' },
    description: {
      bn: 'সামনের দুই সিটের মাঝখানে থাকা সংযোগ অংশ যেখানে কাপ হোল্ডার, কনসোল ঢাকনা ও আর্মরেস্ট থাকে।',
      en: 'The dividing console between the two front seats with armrest storage and cup holders.',
    },
    category: 'storage',
    zone: 'interior',
    preferredViewMode: 'interior',
    positionReference: { bn: 'সামনের বাম ও ডান সিটের মাঝখানে', en: 'Between front-left and front-right seats' },
    purpose: {
      bn: 'বোতল বা ছোট জিনিস গুছিয়ে রাখা এবং সামনে বসা দুজনের জন্য মাঝখানের হাত রাখার জায়গা তৈরি করা।',
      en: 'Holds drinks/small personal items neatly and separates front cabin space.',
    },
    passengerTip: {
      bn: 'গ্লাস বা বোতল কনসোলের কাপ হোল্ডারে রাখুন এবং চালকের কনুই নড়াচড়ায় বাধা দেবেন না।',
      en: 'Place sealed drinks in designated cup holders and avoid cluttering the center console near the driver.',
    },
    variationNote: {
      bn: 'গাড়ি ভেদে সেন্টার কনসোলে চার্জিং পোর্ট বা পেছনের এসি ভেন্ট থাকতে পারে।',
      en: 'Often houses USB charging ports or rear-facing climate vents.',
    },
    relatedSkillId: 'U4-S01',
    quickQuestion: {
      prompt: {
        bn: 'পানির বোতল হাতের ওপর না ধরে সেন্টার কনসোল বা দরজার কাপ-হোল্ডারে রাখা ভালো কেন?',
        en: 'Why is keeping a water bottle in the console cup holder better than holding it loose or leaving it on the floor?',
      },
      options: [
        {
          id: 'con_q_ok',
          label: { bn: 'যাতে গড়িয়ে মেঝেতে না পড়ে বা হঠাৎ ব্রেক করলে ছিটকে না যায়', en: 'So it cannot roll around the floor or spill during turns and stops' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! বিশেষ করে সামনের মেঝেতে বোতল গড়ালে নিরাপত্তা ঝুঁকি তৈরি হতে পারে।', en: 'Correct! Loose bottles rolling on the cabin floor are a distraction and hazard.' },
        },
        {
          id: 'con_q_no',
          label: { bn: 'কারণ এতে গাড়ির আলো বাড়ে', en: 'Because it powers the cabin lights' },
          isCorrect: false,
          explanation: { bn: 'কাপ হোল্ডার স্থির সংরক্ষণের জন্য।', en: 'Cup holders are purely for secure drink storage.' },
        },
      ],
    },
  },
  {
    id: 'passenger_inner_handle',
    name: { bn: 'ভেতরের দরজার হ্যান্ডেল (Passenger Inner Handle)', en: 'Passenger Inner Door Handle' },
    description: {
      bn: 'দরজার ভেতরে থাকা ক্রোম/ধূসর রিলিজ লিভার যা টানলে ভেতর থেকে দরজা খোলে।',
      en: 'The inside door-release lever allowing unlocked doors to open from within the cabin.',
    },
    category: 'cabin',
    zone: 'interior',
    preferredViewMode: 'interior',
    positionReference: { bn: 'যাত্রীর পাশের দরজার সামনের ভেতরের দিকে', en: 'Upper-front inner surface of passenger door' },
    purpose: {
      bn: 'গাড়ি পুরো থামার পর এবং দরজা আনলক থাকলে ভেতর থেকে দরজা খোলা।',
      en: 'Releases the door latch safely from inside once parked and unlocked.',
    },
    passengerTip: {
      bn: 'গাড়ি পুরোপুরি থামার আগে হাত হ্যান্ডেলে দেবেন না। পেছনের দরজায় চাইল্ড-সেফটি লক চালু থাকলে কেবল বাইরে থেকেই খোলা যায়।',
      en: 'Never pull an inner handle while moving. If rear child-safety locks are active, wait for an adult outside.',
    },
    variationNote: {
      bn: 'কিছু গাড়িতে হ্যান্ডেলের ঠিক পাশেই লক টগল বা বোতাম থাকে।',
      en: 'Often paired beside an individual lock tab or electric unlock switch.',
    },
    relatedSkillId: 'U4-S03',
    quickQuestion: {
      prompt: {
        bn: 'পেছনের সিটে থাকা দরজার ভেতরের হ্যান্ডেল টানার পরও দরজা না খুললে—যদিও বাইরে থেকে খোলে—এর কারণ কী হতে পারে?',
        en: 'If a rear inner door handle will not open the door even when unlocked, yet opens easily from outside, what is likely active?',
      },
      options: [
        {
          id: 'pih_q_ok',
          label: { bn: 'দরজার চাইল্ড-সেফটি লক (Child-Safety Lock) চালু আছে', en: 'The rear child-safety lock is engaged' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! চাইল্ড-সেফটি লক চালু থাকলে ভেতরের হ্যান্ডেল নিষ্ক্রিয় থাকে ও বাইরে থেকে নিরাপদে খোলা যায়।', en: 'Correct! Child locks disable rear interior latches to protect young passengers.' },
        },
        {
          id: 'pih_q_no',
          label: { bn: 'গাড়ির বনেট খোলা রয়েছে', en: 'The front bonnet is open' },
          isCorrect: false,
          explanation: { bn: 'বনেটের সাথে পেছনের দরজার ভেতরের হ্যান্ডেলের কোনো সম্পর্ক নেই।', en: 'Child-safety switches on the rear door edge control interior release.' },
        },
      ],
    },
  },
  {
    id: 'glove_compartment',
    name: { bn: 'গ্লাভ কম্পার্টমেন্ট (Glove Compartment)', en: 'Glove Compartment (Glovebox)' },
    description: {
      bn: 'সামনের যাত্রীর হাঁটুর সামনে ড্যাশবোর্ডের নিচে থাকা ঢাকনাযুক্ত ছোট সংরক্ষণ বক্স।',
      en: 'The latched storage compartment integrated into the lower passenger-side dashboard.',
    },
    category: 'storage',
    zone: 'interior',
    preferredViewMode: 'interior',
    positionReference: { bn: 'RHD বাম-সামনের যাত্রীর ঠিক সামনে ড্যাশবোর্ডের নিচে', en: 'Lower left-front dashboard ahead of front passenger' },
    purpose: {
      bn: 'গাড়ির জরুরি কাগজপত্র, টিস্যু বা ছোট দরকারি জিনিস নিরাপদে গুছিয়ে রাখা।',
      en: 'Stores vehicle documents, manuals, tissues, or small items securely out of sight.',
    },
    passengerTip: {
      bn: 'বসার পর গ্লাভ কম্পার্টমেন্টের ঢাকনা সবসময় বন্ধ রাখুন যেন হাঁটুতে আঘাত না লাগে; চালকের অনুমতি ছাড়া কাগজপত্র ঘাঁটবেন না।',
      en: 'Keep the glovebox latched while riding so the open door does not strike your knees, and ask before opening.',
    },
    variationNote: {
      bn: 'LHD গাড়িতে গ্লাভ কম্পার্টমেন্ট থাকে ডান পাশে (সেখানে সামনের যাত্রী ডানে বসেন বলে)।',
      en: 'In LHD cars, the glovebox moves to the front-right to stay ahead of the front passenger.',
    },
    relatedSkillId: 'U4-S01',
    quickQuestion: {
      prompt: {
        bn: 'গাড়ি চলার সময় গ্লাভ কম্পার্টমেন্ট বন্ধ রাখা জরুরি কেন?',
        en: 'Why should the glove compartment stay closed while the vehicle is moving?',
      },
      options: [
        {
          id: 'glv_q_ok',
          label: { bn: 'যাতে হঠাৎ ঝাঁকুনি বা ব্রেক করলে সামনের যাত্রীর হাঁটুতে আঘাত না লাগে', en: 'So the open lid does not injure the passenger’s knees during bumps or stops' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! খোলা ঢাকনা যাত্রী কেবিনে আঘাতের ঝুঁকি বাড়ায়।', en: 'Correct! Keeping interior latches shut prevents knee bumps.' },
        },
        {
          id: 'glv_q_no',
          label: { bn: 'যাতে হেডলাইট বন্ধ না হয়ে যায়', en: 'Because leaving it open turns off headlights' },
          isCorrect: false,
          explanation: { bn: 'এটি যাত্রী-পাশের আরাম ও হাঁটুর নিরাপত্তার জন্য বন্ধ রাখা হয়।', en: 'Closing the lid prevents accidental knee contact and spilled items.' },
        },
      ],
    },
  },
  {
    id: 'cabin_light',
    name: { bn: 'ওপরের কেবিন লাইট (Overhead Cabin Light)', en: 'Overhead Cabin Dome Light' },
    description: {
      bn: 'ছাদের ভেতরের মাঝখানে থাকা ছোট আলোর ল্যাম্প যা রাতে ওঠানামার সময় জ্বালানো যায়।',
      en: 'Ceiling-mounted interior courtesy light illuminating seats during evening entry or reading.',
    },
    category: 'comfort',
    zone: 'interior',
    preferredViewMode: 'cutaway',
    positionReference: { bn: 'ছাদের ভেতরের মাঝামাঝি অংশে', en: 'Center ceiling roof liner above seats' },
    purpose: {
      bn: 'অন্ধকারে সিটবেল্ট বাঁধা, ব্যাগ গোছানো বা নামার আগে জিনিস খুঁজে পেতে সাহায্য করে।',
      en: 'Helps passengers locate belongings and fasten seatbelts at night.',
    },
    passengerTip: {
      bn: 'গাড়ি রাতে চলার সময় দীর্ঘক্ষণ কেবিন লাইট জ্বালিয়ে রাখবেন না—কারণ এতে উইন্ডশিল্ডে ভেতরের প্রতিফলন পড়ে; শুধু থামার পর ব্যবহার করুন।',
      en: 'Keep the dome light off while driving at night so cabin glare does not reflect on the windshield; use it when parked or briefly.',
    },
    variationNote: {
      bn: 'অনেক গাড়িতে দরজা খুললে অটো-অন (DOOR) মোড এবং ব্যক্তিগত রিডিং ল্যাম্প থাকে।',
      en: 'Often features OFF / DOOR / ON positions or twin map-reading buttons.',
    },
    relatedSkillId: 'U4-S01',
    quickQuestion: {
      prompt: {
        bn: 'রাতে চলন্ত গাড়িতে দীর্ঘক্ষণ ওপরের কেবিন লাইট না জ্বালানো ভালো কেন?',
        en: 'Why is it considerate to keep the overhead cabin light off while the car moves at night?',
      },
      options: [
        {
          id: 'cab_q_ok',
          label: { bn: 'কেবিন উজ্জ্বল হলে উইন্ডশিল্ড ও আয়নায় প্রতিফলন পড়ে চালকের দৃষ্টিতে অসুবিধা হয়', en: 'Interior glare reflects across the windshield and mirrors at night' },
          isCorrect: true,
          explanation: { bn: 'সঠিক! গাড়ি থামলে বা দরজা খুললে কেবিন লাইট ব্যবহার করা সবচেয়ে উপযোগী।', en: 'Correct! Keeping the cabin dark helps outward night visibility.' },
        },
        {
          id: 'cab_q_no',
          label: { bn: 'কারণ এতে জানালা নিজে থেকে খুলে যায়', en: 'Because it lowers the side windows' },
          isCorrect: false,
          explanation: { bn: 'আসল কারণ হলো কাঁচের প্রতিফলন কমানো ও চালকের দৃশ্যমানতা রক্ষা করা।', en: 'Preventing glass glare at night is the real reason.' },
        },
      ],
    },
  },
];

export const VEHICLE_COMPONENT_MAP: Record<VehicleComponentId, VehicleComponentSpec> =
  VEHICLE_COMPONENTS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<VehicleComponentId, VehicleComponentSpec>,
  );

export const EXTERIOR_COMPONENT_IDS: VehicleComponentId[] = VEHICLE_COMPONENTS.filter(
  (c) => c.zone === 'exterior',
).map((c) => c.id);

export const INTERIOR_COMPONENT_IDS: VehicleComponentId[] = VEHICLE_COMPONENTS.filter(
  (c) => c.zone === 'interior',
).map((c) => c.id);

export function getVehicleComponentById(id: string | null | undefined): VehicleComponentSpec | null {
  if (!id || typeof id !== 'string') return null;
  return Object.prototype.hasOwnProperty.call(VEHICLE_COMPONENT_MAP, id)
    ? VEHICLE_COMPONENT_MAP[id as VehicleComponentId]
    : null;
}

export function getVehicleComponentsByZone(zone: VehicleComponentZone): VehicleComponentSpec[] {
  return VEHICLE_COMPONENTS.filter((c) => c.zone === zone);
}

export function getVehicleComponentsByCategory(
  category: VehicleComponentCategory,
): VehicleComponentSpec[] {
  return VEHICLE_COMPONENTS.filter((c) => c.category === category);
}
