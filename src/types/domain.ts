export type Language = 'bn' | 'en';

export type AppSection =
  | 'home'
  | 'world'
  | 'skills'
  | 'ai_training'
  | 'missions'
  | 'profile';

export type IntelligenceDomain = 'practical' | 'social_psychological' | 'intellectual';

export type FeatureStatus = 'available' | 'in_development' | 'planned';

export type LearningModeId =
  | 'explore_3d'
  | 'interactive_simulation'
  | 'ai_roleplay'
  | 'voice_lab'
  | 'real_world_missions'
  | 'intelligence_challenges';

export type LearningStageId =
  | 'introduction'
  | 'visual_learning'
  | 'concepts'
  | 'guided_practice'
  | 'ai_simulation'
  | 'challenge'
  | 'real_mission'
  | 'mastery_test'
  | 'reflection'
  | 'adaptive_test';

export type MasteryStageId =
  | 'observer'
  | 'explorer'
  | 'simulator'
  | 'practitioner'
  | 'adaptive_master';

export type SkillScoreKey =
  | 'practicalIq'
  | 'socialIq'
  | 'situationalIq'
  | 'presentationIq'
  | 'adaptability';

export type LocalizedText = {
  bn: string;
  en: string;
};

export interface LearningMode {
  id: LearningModeId;
  name: LocalizedText;
  description: LocalizedText;
  status: FeatureStatus;
  implementedDetail: LocalizedText;
}

export interface LearningStage {
  order: number;
  id: LearningStageId;
  name: LocalizedText;
  description: LocalizedText;
}

export interface IntelligenceUniverse {
  id: string; // U1..U10
  code: string;
  domain: IntelligenceDomain;
  name: LocalizedText;
  description: LocalizedText;
  status: FeatureStatus;
  availableModes: LearningModeId[];
  accentHex: string;
  specialSystem?: 'patrick_jane_lab' | 'voice_personas';
}

export interface Skill {
  id: string; // U1-S01..U10-S10
  universeId: string; // U1..U10
  domain: IntelligenceDomain;
  name: LocalizedText;
  description: LocalizedText;
  languages: Language[];
  learningModes: LearningModeId[];
  recommendedStages: LearningStageId[];
  status: FeatureStatus;
  missionId?: string;
}

export interface Lesson {
  id: string;
  skillId: string;
  title: LocalizedText;
  stages: LearningStageId[];
  estimatedMinutes: number;
  status: FeatureStatus;
}

export interface NPC {
  id: string;
  name: LocalizedText;
  role: LocalizedText;
  persona: LocalizedText;
  greeting: LocalizedText;
  communicationStyle: LocalizedText;
  knowledgeBase: string[];
  accentHex: string;
}

export interface DialogueChoice {
  id: string;
  label: LocalizedText;
  nextNodeId: string;
  intent:
    | 'greeting'
    | 'availability'
    | 'price'
    | 'follow_up'
    | 'clarification'
    | 'bargain_polite'
    | 'decide_buy'
    | 'decide_compare'
    | 'decide_leave'
    | 'closing';
  eventType?: MissionEventType;
  requires?: {
    hasInspectedProduct?: boolean;
    hasAskedAvailability?: boolean;
    hasAskedPrice?: boolean;
    hasAskedFollowUp?: boolean;
  };
  qualityTag: 'strong' | 'acceptable' | 'missed_opportunity';
}

export interface DialogueNode {
  id: string;
  npcText: LocalizedText;
  coachingNote?: LocalizedText;
  choices: DialogueChoice[];
  isEnd?: boolean;
}

export interface ShopProduct {
  id: string;
  name: LocalizedText;
  brandLabel: string;
  category: LocalizedText;
  priceBdt: number; // Fictional demonstration price in BDT
  netWeight: string;
  expiryLabel: LocalizedText;
  features: LocalizedText;
  isRequestedItem: boolean;
  shelfColorHex: string;
  boxColorHex: string;
  stockStatus: 'in_stock' | 'low_stock';
}

export type MissionState =
  | 'NOT_STARTED'
  | 'ENTER_SHOP'
  | 'EXPLORE_SHOP'
  | 'FIND_PRODUCT'
  | 'SPEAK_TO_SHOPKEEPER'
  | 'ASK_PRICE'
  | 'MAKE_DECISION'
  | 'REFLECTION'
  | 'KNOWLEDGE_CHALLENGE'
  | 'COMPLETED';

export type MissionEventType =
  | 'MISSION_STARTED'
  | 'ENTERED_SHOP'
  | 'EXPLORED_SHELF'
  | 'INSPECTED_PRODUCT'
  | 'SELECTED_PRODUCT'
  | 'GREETED_SHOPKEEPER'
  | 'ASKED_AVAILABILITY'
  | 'ASKED_PRICE'
  | 'ASKED_FOLLOW_UP'
  | 'ASKED_CLARIFICATION'
  | 'USED_POLITE_CLOSING'
  | 'DECISION_BUY'
  | 'DECISION_COMPARE'
  | 'DECISION_LEAVE'
  | 'SUBMITTED_REFLECTION'
  | 'ANSWERED_CHALLENGE'
  | 'INTERACTED_BENCH'
  | 'AI_DIALOGUE_TURN';

export interface MissionEvent {
  type: MissionEventType;
  timestamp: string;
  detail?: string;
}

export interface Scenario {
  id: string;
  missionId: string;
  title: LocalizedText;
  setting: LocalizedText;
  npcs: NPC[];
  objectives: LocalizedText[];
  status: FeatureStatus;
}

export interface Mission {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  skillIds: string[];
  universeIds: string[];
  xpReward: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  status: FeatureStatus;
  locationName: LocalizedText;
  estimatedMinutes: number;
  isDemoPricing: boolean;
}

export interface AssessmentDimension {
  key: 'communication' | 'questioning' | 'situational_awareness' | 'decision_making';
  label: LocalizedText;
  score: number; // 0-100 rule-based educational score
  levelLabel: LocalizedText;
  reason: LocalizedText;
}

export interface Assessment {
  missionId: string;
  overallScore: number;
  dimensions: AssessmentDimension[];
  strengths: LocalizedText[];
  improvements: LocalizedText[];
  recommendedNext: LocalizedText;
  methodNote: LocalizedText;
}

export interface ReflectionQuestion {
  id: string;
  prompt: LocalizedText;
  options: Array<{
    id: string;
    label: LocalizedText;
    insight: LocalizedText;
    isThoughtful: boolean;
  }>;
}

export interface KnowledgeChallengeQuestion {
  id: string;
  prompt: LocalizedText;
  options: Array<{
    id: string;
    label: LocalizedText;
    isCorrect: boolean;
    explanation: LocalizedText;
  }>;
}

export interface MissionAttempt {
  attemptId: string;
  missionId: string;
  state: MissionState;
  startedAt: string;
  completedAt?: string;
  selectedProductId?: string;
  events: MissionEvent[];
  reflectionAnswers: Record<string, string>;
  challengeAnswers: Record<string, string>;
  assessment?: Assessment;
  xpAwarded: number;
  dialogueModeUsed: 'deterministic' | 'hybrid_gemini';
}

export interface XPTransaction {
  id: string; // e.g., mission:first_shop_visit
  sourceType: 'mission' | 'lab_prototype' | 'achievement';
  sourceId: string;
  amount: number;
  timestamp: string;
  note: string;
}

export interface Achievement {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  unlockedAt?: string;
  criteriaNote: LocalizedText;
}

export interface SkillScore {
  key: SkillScoreKey;
  label: LocalizedText;
  description: LocalizedText;
  value: number | null; // null = honestly Not Assessed
  assessedFrom: string[];
  disclaimer: LocalizedText;
}

export interface SimulationMastery {
  skillId: string;
  attemptsCount: number;
  bestScore: number | null;
  completedMissions: string[];
  lastPractisedAt?: string;
  stageReached: 'none' | 'observer' | 'explorer' | 'simulator' | 'adaptive_master';
}

export interface RealWorldPractice {
  id: string;
  skillId: string;
  title: LocalizedText;
  notes: string;
  completedAt: string;
  supervisionConfirmed: boolean;
  selfReflection: string;
}

export interface SmartRoomSession {
  id: string;
  scenarioType:
    | 'corporate_meeting'
    | 'university_seminar'
    | 'business_discussion'
    | 'formal_dinner'
    | 'social_gathering'
    | 'hotel_reception'
    | 'interview_room';
  title: LocalizedText;
  description: LocalizedText;
  status: FeatureStatus;
  npcRoles: LocalizedText[];
  objectives: LocalizedText[];
  targetSkills: string[];
}

export interface ObservationChallengeItem {
  id: string;
  statement: LocalizedText;
  correctCategory: 'FACT' | 'OBSERVATION' | 'INFERENCE' | 'HYPOTHESIS';
  explanation: LocalizedText;
  uncertaintyNote: LocalizedText;
}

export interface VoicePersona {
  id: 'presenter' | 'educator' | 'speaker';
  title: LocalizedText;
  subtitle: LocalizedText;
  focusAreas: LocalizedText[];
  samplePrompt: LocalizedText;
  status: FeatureStatus;
}

export interface UserProfile {
  displayName: string;
  mode: 'guest' | 'cloud';
  language: Language;
  xp: number;
  level: number;
  masteryStage: MasteryStageId;
  xpTransactions: XPTransaction[];
  missionHistory: MissionAttempt[];
  simulationMastery: Record<string, SimulationMastery>;
  realWorldPractice: RealWorldPractice[];
  unlockedAchievementIds: string[];
  skillScores: Record<SkillScoreKey, number | null>;
  completedLabChallengeIds: string[];
  recentlyPractisedSkillIds: string[];
  updatedAt: string;
}

export type WorldInteractableId =
  | 'shop_entrance'
  | 'product_shelf'
  | 'soap_product'
  | 'shop_counter'
  | 'shopkeeper_npc'
  | 'public_bench';

export interface WorldInteractable {
  id: WorldInteractableId;
  label: LocalizedText;
  actionHint: LocalizedText;
  x: number;
  z: number;
  radius: number;
  zone: 'outdoor' | 'shop_interior';
}

export interface WorldObstacle {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}
