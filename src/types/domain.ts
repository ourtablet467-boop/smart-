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
  id: string; // e.g., mission:first_shop_visit, smart_room:sr_university_seminar, skill:U1-S04
  sourceType: 'mission' | 'lab_prototype' | 'achievement' | 'smart_room' | 'skill_path';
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

export type SkillScoreEvidenceStatus = 'not_assessed' | 'provisional' | 'assessed';

export interface SkillScore {
  key: SkillScoreKey;
  label: LocalizedText;
  description: LocalizedText;
  value: number | null; // null = honestly Not Assessed
  evidenceStatus: SkillScoreEvidenceStatus;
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
  verificationStatus: 'self_reported';
}

export interface ChatMessageEntry {
  role: 'npc' | 'user';
  npcId?: string;
  text: string;
  source?: 'deterministic' | 'gemini_live';
  note?: string;
}

export interface ActiveShopSession {
  attempt: MissionAttempt;
  currentNodeId: string;
  chatLog: ChatMessageEntry[];
  reflectionDraft: Record<string, string>;
  challengeDraft: Record<string, string>;
  updatedAt: string;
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

export type SmartRoomNpcId = 'moderator' | 'participant_a' | 'participant_b';

export type SmartRoomState =
  | 'NOT_STARTED'
  | 'ENTER_ROOM'
  | 'OBSERVE_DISCUSSION'
  | 'IDENTIFY_ARGUMENTS'
  | 'QUESTION_PARTICIPANT'
  | 'PRESENT_ARGUMENT'
  | 'RESPOND_TO_COUNTERPOINT'
  | 'CONNECT_PERSPECTIVES'
  | 'REFLECTION'
  | 'COMPLETED';

export type SmartRoomEventType =
  | 'SCENARIO_STARTED'
  | 'ENTERED_ROOM'
  | 'OBSERVED_MODERATOR'
  | 'OBSERVED_PARTICIPANT_A'
  | 'OBSERVED_PARTICIPANT_B'
  | 'IDENTIFIED_ARGUMENTS'
  | 'ASKED_PARTICIPANT_QUESTION'
  | 'SWITCHED_SPEAKER'
  | 'PRESENTED_ARGUMENT'
  | 'RESPONDED_COUNTERPOINT'
  | 'CONNECTED_PERSPECTIVES'
  | 'SUBMITTED_REFLECTION'
  | 'AI_ROLEPLAY_TURN';

export interface SmartRoomEvent {
  type: SmartRoomEventType;
  timestamp: string;
  npcId?: SmartRoomNpcId;
  detail?: string;
}

export interface SmartRoomNpc {
  id: SmartRoomNpcId;
  name: LocalizedText;
  role: LocalizedText;
  positionSummary: LocalizedText;
  communicationStyle: LocalizedText;
  knowledgeBase: string[];
  accentHex: string;
  shirtHex: number;
  seatPosition: { x: number; z: number; yaw: number };
  openingStatement: LocalizedText;
  followUpResponses: Array<{
    id: string;
    intent: 'evidence' | 'clarification' | 'consequences' | 'limitations' | 'connect';
    questionLabel: LocalizedText;
    reply: LocalizedText;
    coachingNote: LocalizedText;
    qualityTag: 'strong' | 'acceptable';
  }>;
}

export interface SmartRoomArgumentDraft {
  mainPoint: string;
  supportingReason: string;
  exampleOrEvidence: string;
  conclusion: string;
}

export interface SmartRoomDimension {
  key:
    | 'active_listening'
    | 'question_quality'
    | 'idea_connection'
    | 'reasoning_clarity'
    | 'respectful_disagreement'
    | 'adaptability';
  label: LocalizedText;
  score: number | null;
  evidenceStatus: SkillScoreEvidenceStatus;
  reason: LocalizedText;
  relevantAction: LocalizedText;
  improvement: LocalizedText;
}

export interface SmartRoomAssessment {
  scenarioId: string;
  overallScore: number;
  dimensions: SmartRoomDimension[];
  strengths: LocalizedText[];
  improvements: LocalizedText[];
  aiQualitativeFeedback?: string;
  methodNote: LocalizedText;
}

export interface SmartRoomAttempt {
  attemptId: string;
  scenarioId: string;
  state: SmartRoomState;
  startedAt: string;
  completedAt?: string;
  activeNpcId: SmartRoomNpcId;
  visitedNpcIds: SmartRoomNpcId[];
  events: SmartRoomEvent[];
  chatHistory: ChatMessageEntry[];
  argumentChecks: Record<string, string>;
  askedQuestionIds: string[];
  argumentDraft: SmartRoomArgumentDraft;
  counterpointChoiceId?: string;
  synthesisChoiceId?: string;
  synthesisNote: string;
  reflectionAnswers: Record<string, string>;
  aiFeedbackText?: string;
  assessment?: SmartRoomAssessment;
  xpAwarded: number;
  dialogueModeUsed: 'deterministic' | 'hybrid_gemini';
}

export interface SkillLearningProgress {
  skillId: string;
  currentStage: LearningStageId;
  completedStages: LearningStageId[];
  guidedPracticeAnswers: Record<string, string>;
  simulationChoiceId?: string;
  challengeQuestionId?: string;
  masteryAnswers: Record<string, string>;
  reflectionText: string;
  adaptiveAnswerId?: string;
  realMissionNote: string;
  realMissionConfirmed: boolean;
  labInteractions?: string[];
  voicePracticeEvidence?: VoicePracticeEvidence;
  carExplorationEvidence?: CarExplorationEvidence;
  masteryScore: number | null;
  completedAt?: string;
  xpAwarded: number;
  updatedAt: string;
}

export type CompletionAwardStatus = 'first_completion' | 'already_awarded' | 'failed';

export interface CompletionAwardResult {
  xpNewlyAwarded: number;
  status: CompletionAwardStatus;
  recomputedMasteryScore?: number;
  error?: string;
}

export type TapTypeId = 'twist_tap' | 'lever_mixer' | 'sensor_tap';

export type TapComponentId =
  | 'spout'
  | 'handle'
  | 'lever'
  | 'base'
  | 'aerator'
  | 'hot_cold_mark'
  | 'sensor_window';

export type VehicleViewMode = 'exterior' | 'interior' | 'cutaway';

export type VehicleComponentCategory =
  | 'exterior'
  | 'cabin'
  | 'seating'
  | 'visibility'
  | 'storage'
  | 'comfort';

export type VehicleComponentZone = 'exterior' | 'interior';

export type VehicleComponentId =
  | 'body_shell'
  | 'roof'
  | 'bonnet'
  | 'boot'
  | 'front_bumper'
  | 'rear_bumper'
  | 'front_grille'
  | 'headlights'
  | 'tail_lights'
  | 'front_windshield'
  | 'rear_windshield'
  | 'side_windows'
  | 'side_mirrors'
  | 'passenger_doors'
  | 'exterior_door_handles'
  | 'wheels_tyres'
  | 'dashboard'
  | 'steering_wheel'
  | 'driver_seat'
  | 'front_passenger_seat'
  | 'rear_bench'
  | 'seatbelts'
  | 'door_panels'
  | 'rearview_mirror'
  | 'air_vents'
  | 'center_console'
  | 'passenger_inner_handle'
  | 'glove_compartment'
  | 'cabin_light';

export interface VehicleComponentQuickQuestion {
  prompt: LocalizedText;
  options: Array<{
    id: string;
    label: LocalizedText;
    isCorrect: boolean;
    explanation: LocalizedText;
  }>;
}

export interface VehicleComponentSpec {
  id: VehicleComponentId;
  name: LocalizedText;
  description: LocalizedText;
  category: VehicleComponentCategory;
  zone: VehicleComponentZone;
  preferredViewMode: VehicleViewMode;
  positionReference: LocalizedText;
  purpose: LocalizedText;
  passengerTip: LocalizedText;
  variationNote: LocalizedText;
  relatedSkillId: string;
  quickQuestion: VehicleComponentQuickQuestion;
}

export interface CarExplorationEvidence {
  viewedModes: VehicleViewMode[];
  inspectedExteriorIds: VehicleComponentId[];
  inspectedInteriorIds: VehicleComponentId[];
  cameraActions: string[];
  completedAt: string;
}

export interface CourseVisualNode {
  id: string;
  step: number;
  label: LocalizedText;
  example: LocalizedText;
}

export interface CourseConcept {
  id: string;
  name: LocalizedText;
  definition: LocalizedText;
  example: LocalizedText;
}

export interface CourseGuidedExercise {
  id: string;
  scenario: LocalizedText;
  options: Array<{
    id: string;
    label: LocalizedText;
    isBest: boolean;
    feedback: LocalizedText;
  }>;
}

export interface CourseSimulationOption {
  id: string;
  label: LocalizedText;
  npcReply: LocalizedText;
  insight: LocalizedText;
}

export interface CourseChallenge {
  context: LocalizedText;
  options: Array<{
    id: string;
    label: LocalizedText;
    isBest: boolean;
    result: LocalizedText;
  }>;
}

export interface CourseMasteryQuestion {
  id: string;
  prompt: LocalizedText;
  options: Array<{
    id: string;
    label: LocalizedText;
    isCorrect: boolean;
  }>;
  explanation: LocalizedText;
}

export interface CourseAdaptiveScenario {
  context: LocalizedText;
  options: Array<{
    id: string;
    label: LocalizedText;
    isCorrect: boolean;
    feedback: LocalizedText;
  }>;
}

export interface CourseDefinition {
  skillId: string;
  universeId: string;
  domain: IntelligenceDomain;
  title: LocalizedText;
  subtitle: LocalizedText;
  shortDescription: LocalizedText;
  status: FeatureStatus;
  xpReward: number;
  achievementId: string;
  orderedStages: LearningStageId[];
  minReflectionLength: number;
  minRecordingDurationSec?: number;
  visualType: 'flow_map' | 'tap_3d_lab' | 'presentation_map' | 'car_anatomy_map';
  simulationType: 'shop_dialogue' | 'tap_3d_sim' | 'voice_lab_sim' | 'car_3d_sim';
  introPoints: Array<{ title: LocalizedText; body: LocalizedText }>;
  visualNodes: CourseVisualNode[];
  concepts: CourseConcept[];
  guidedExercises: CourseGuidedExercise[];
  simulationPrompt: LocalizedText;
  simulationOptions: CourseSimulationOption[];
  challenge: CourseChallenge;
  realMission: {
    heading: LocalizedText;
    description: LocalizedText;
    notePlaceholder: LocalizedText;
    safetyNotice: LocalizedText;
    confirmLabel: LocalizedText;
  };
  masteryQuestions: CourseMasteryQuestion[];
  reflectionPrompt: LocalizedText;
  reflectionPlaceholder: LocalizedText;
  adaptiveScenario: CourseAdaptiveScenario;
  bridgeToSmartRoom?: boolean;
}

export interface ObservationChallengeItem {
  id: string;
  statement: LocalizedText;
  correctCategory: 'FACT' | 'OBSERVATION' | 'INFERENCE' | 'HYPOTHESIS';
  explanation: LocalizedText;
  uncertaintyNote: LocalizedText;
}

export interface ObservationScenario {
  id: string;
  title: LocalizedText;
  sceneContext: LocalizedText;
  items: ObservationChallengeItem[];
  relevantDetails: Array<{
    id: string;
    label: LocalizedText;
    isRelevant: boolean;
    reason: LocalizedText;
  }>;
  followUpQuestions: Array<{
    id: string;
    label: LocalizedText;
    isEffective: boolean;
    explanation: LocalizedText;
  }>;
  alternativeExplanations: LocalizedText[];
  uncertaintySummary: LocalizedText;
  ethicsReminder: LocalizedText;
}

export type VoicePersonaId = 'presenter' | 'educator' | 'speaker';

export interface VoicePersona {
  id: VoicePersonaId;
  title: LocalizedText;
  subtitle: LocalizedText;
  focusAreas: LocalizedText[];
  samplePrompt: LocalizedText;
  status: FeatureStatus;
}

export interface VoicePracticePrompt {
  id: string;
  personaId: VoicePersonaId;
  title: LocalizedText;
  instruction: LocalizedText;
  suggestedSeconds: number;
  structureHint: LocalizedText;
}

export interface VoicePersonaConfig {
  id: VoicePersonaId;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  objectives: LocalizedText[];
  exampleStructure: Array<{
    step: number;
    label: LocalizedText;
    tip: LocalizedText;
  }>;
  rubric: Array<{
    id: string;
    label: LocalizedText;
    description: LocalizedText;
  }>;
  prompts: VoicePracticePrompt[];
  accentHex: string;
}

export interface VoiceAudioMetrics {
  durationSec: number;
  avgRelativeAmplitude: number;
  peakRelativeAmplitude: number;
  silenceThresholdUsed: number;
  approximatePauseCount: number;
  approximatePauseDurationSec: number;
  approximatePausePercent: number;
  samplesAnalyzed: number;
  hasValidAudioData: boolean;
  limitationNote: LocalizedText;
}

export interface VoiceSpeakingRateEstimate {
  tokenCountEstimate: number;
  estimatedWpm: number | null;
  isApproximate: true;
  note: LocalizedText;
}

export interface VoicePracticeEvidence {
  sessionId: string;
  personaId: VoicePersonaId;
  promptId: string;
  durationSec: number;
  mimeType: string;
  metrics: VoiceAudioMetrics;
  transcript: string;
  speakingRate: VoiceSpeakingRateEstimate;
  selfReviewChecks: string[];
  selfReviewNote: string;
  completedAt: string;
}

export interface VoicePracticeRecord {
  id: string;
  personaId: VoicePersonaId;
  promptId: string;
  promptTitle: LocalizedText;
  durationSec: number;
  approximatePauseCount: number;
  approximatePausePercent: number;
  approximateWpm: number | null;
  transcript?: string;
  selfReviewNote: string;
  deterministicFeedback: string;
  aiFeedback?: string;
  savedRecordingId?: string;
  createdAt: string;
}

export interface SavedAudioMetadata {
  id: string;
  personaId: VoicePersonaId;
  promptId: string;
  promptTitle: string;
  mimeType: string;
  durationSec: number;
  sizeBytes: number;
  createdAt: string;
}

export interface UserProfile {
  schemaVersion: number;
  displayName: string;
  mode: 'guest' | 'cloud';
  language: Language;
  xp: number;
  level: number;
  masteryStage: MasteryStageId;
  xpTransactions: XPTransaction[];
  missionHistory: MissionAttempt[];
  smartRoomHistory: SmartRoomAttempt[];
  voicePracticeHistory: VoicePracticeRecord[];
  simulationMastery: Record<string, SimulationMastery>;
  realWorldPractice: RealWorldPractice[];
  unlockedAchievementIds: string[];
  skillScores: Record<SkillScoreKey, number | null>;
  skillScoreEvidence: Record<SkillScoreKey, SkillScoreEvidenceStatus>;
  completedLabChallengeIds: string[];
  recentlyPractisedSkillIds: string[];
  activeShopSession: ActiveShopSession | null;
  activeSmartRoomAttempt: SmartRoomAttempt | null;
  skillLearningProgress: Record<string, SkillLearningProgress>;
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
