import assert from 'node:assert/strict';
import test from 'node:test';
import { COURSE_REGISTRY, getCourseDefinition, getRegisteredCourses } from '../data/courseRegistry';
import { INTELLIGENCE_UNIVERSES, SKILLS } from '../data/curriculum';
import {
  FIRST_SHOP_MISSION,
  KNOWLEDGE_CHALLENGE_QUESTIONS,
  REFLECTION_QUESTIONS,
  SHOP_DIALOGUE_TREE,
} from '../data/shopMission';
import {
  SMART_ROOM_SEMINAR_ID,
  SMART_ROOM_SEMINAR_META,
} from '../data/smartRoomScenario';
import {
  U1_S04_ORDERED_STAGES,
  U1_S04_SKILL_ID,
  U1_S04_XP_REWARD,
} from '../data/u1s04LearningContent';
import {
  TAP_COMPONENTS,
  TAP_MODELS,
  TAP_MODEL_ORDER,
  U5_S01_ORDERED_STAGES,
  U5_S01_SKILL_ID,
  U5_S01_XP_REWARD,
} from '../data/u5s01LearningContent';
import * as THREE from 'three';
import {
  U3_S06_MIN_RECORDING_SEC,
  U3_S06_ORDERED_STAGES,
  U3_S06_SKILL_ID,
  U3_S06_XP_REWARD,
} from '../data/u3s06LearningContent';
import {
  U4_S01_ADAPTIVE_SCENARIO,
  U4_S01_CHALLENGE,
  U4_S01_GUIDED_EXERCISES,
  U4_S01_MASTERY_QUESTIONS,
  U4_S01_ORDERED_STAGES,
  U4_S01_SKILL_ID,
  U4_S01_XP_REWARD,
} from '../data/u4s01LearningContent';
import {
  EXTERIOR_COMPONENT_IDS,
  INTERIOR_COMPONENT_IDS,
  REPRESENTATIVE_VEHICLE_INFO,
  VEHICLE_CATEGORY_LABELS,
  VEHICLE_COMPONENTS,
  getVehicleComponentById,
  getVehicleComponentsByCategory,
  getVehicleComponentsByZone,
} from '../data/vehicleComponents';
import { VOICE_PERSONA_CONFIGS, VOICE_PERSONA_ORDER } from '../data/voiceLabData';
import { VOICE_PERSONAS } from '../data/futureSystems';
import {
  STORAGE_KEY_V2,
  getFirebaseStatus,
  migrateAndValidateProfile,
} from '../services/persistence';
import type { CarExplorationEvidence, SkillLearningProgress } from '../types/domain';
import { buildProceduralPassengerSedan } from '../world/carModels';
import { disposeSceneResources } from '../world/sceneUtils';
import {
  applyCarCutawayVisibility,
  cleanupTrackedResources,
  computeCarCameraPreset,
  createInitialCarExplorationEvidence,
  recordCarCameraAction,
  recordCarComponentInspection,
  recordCarViewMode,
  resolveCarViewportRenderMode,
  sanitizeCarExplorationEvidence,
  validateCarExplorationEvidence,
} from './carLabEngine';
import {
  computeCourseMasteryScore,
  countValidCompletedStages,
  getMaxReachableStageIndex,
  sanitizeSkillLearningProgress,
  validateCourseCompletion,
} from './skillCourseEngine';
import {
  applyValidatedDialogueChoice,
  canCompleteMission,
  createInitialMissionAttempt,
  evaluateMissionAttempt,
  getMissingMissionRequirements,
  hasEvent,
  recordMissionEvent,
  selectMissionProduct,
  submitChallengeAnswers,
  submitReflectionAnswers,
} from './missionEngine';
import {
  CURRENT_SCHEMA_VERSION,
  addRealWorldPracticeLog,
  addVoicePracticeRecord,
  calculateLevel,
  calculateMasteryStage,
  completeLabPrototype,
  completeMissionAndAwardXp,
  completeSkillLearningPath,
  completeSmartRoomAndAwardXp,
  countDistinctCompletedScenarios,
  createDefaultGuestProfile,
  deleteVoicePracticeRecord,
  recomputeSkillScores,
} from './progressionEngine';
import {
  analyzeAmplitudeSamples,
  buildDeterministicVoiceFeedback,
  createGeminiTranscriptPayload,
  estimateSpeakingRate,
  findForbiddenAudioField,
  getSupportedAudioMimeType,
  sanitizeVoicePracticeRecord,
  stopMediaStreamTracks,
  validateVoiceRecordingEvidence,
} from './voiceLabEngine';
import {
  appendSmartRoomAiTurn,
  askSmartRoomDeterministicQuestion,
  canCompleteSmartRoom,
  createInitialSmartRoomAttempt,
  enterSmartRoom,
  evaluateSmartRoomAttempt,
  selectAndObserveNpc,
  submitCounterpointResponse,
  submitPerspectiveSynthesis,
  submitSeminarArgumentChecks,
  submitSmartRoomArgument,
  submitSmartRoomReflections,
} from './smartRoomEngine';
import {
  PLAYER_SPAWN,
  findNearestInteractable,
  isInsideShop,
  resolvePlayerPosition,
} from './worldLayout';

// Helper: build a fully valid completed-ready First Shop Visit attempt
function makeValidShopAttempt(options?: {
  greet?: boolean;
  askAvailability?: boolean;
  followUp?: boolean;
  clarify?: boolean;
  politeClose?: boolean;
  strongAnswers?: boolean;
}) {
  const opts = {
    greet: true,
    askAvailability: true,
    followUp: true,
    clarify: true,
    politeClose: true,
    strongAnswers: true,
    ...options,
  };
  let a = createInitialMissionAttempt(FIRST_SHOP_MISSION.id);
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  a = recordMissionEvent(a, 'EXPLORED_SHELF');
  a = selectMissionProduct(a, 'prod_family_pack');
  if (opts.greet) a = recordMissionEvent(a, 'GREETED_SHOPKEEPER');
  if (opts.askAvailability) a = recordMissionEvent(a, 'ASKED_AVAILABILITY');
  a = recordMissionEvent(a, 'ASKED_PRICE');
  if (opts.followUp) a = recordMissionEvent(a, 'ASKED_FOLLOW_UP');
  if (opts.clarify) a = recordMissionEvent(a, 'ASKED_CLARIFICATION');
  a = recordMissionEvent(a, 'DECISION_BUY');
  if (opts.politeClose) a = recordMissionEvent(a, 'USED_POLITE_CLOSING');
  a = submitReflectionAnswers(a, {
    [REFLECTION_QUESTIONS[0].id]: opts.strongAnswers ? 'opt_polite_clear' : 'opt_silent_guess',
    [REFLECTION_QUESTIONS[1].id]: opts.strongAnswers ? 'opt_compare_value' : 'opt_only_color',
  });
  a = submitChallengeAnswers(a, {
    [KNOWLEDGE_CHALLENGE_QUESTIONS[0].id]: opts.strongAnswers ? 'kc_b' : 'kc_a',
    [KNOWLEDGE_CHALLENGE_QUESTIONS[1].id]: opts.strongAnswers ? 'kc2_a' : 'kc2_b',
  });
  return a;
}

// Helper: build a fully valid Smart Room seminar attempt
function makeValidSmartRoomAttempt(options?: {
  strong?: boolean;
  secondQuestion?: boolean;
  addAiTurn?: boolean;
}) {
  const opts = { strong: true, secondQuestion: true, addAiTurn: false, ...options };
  let sr = createInitialSmartRoomAttempt(SMART_ROOM_SEMINAR_ID);
  sr = enterSmartRoom(sr);
  sr = selectAndObserveNpc(sr, 'moderator', 'en');
  sr = selectAndObserveNpc(sr, 'participant_a', 'en');
  sr = selectAndObserveNpc(sr, 'participant_b', 'en');
  sr = submitSeminarArgumentChecks(sr, {
    arg_a_main: opts.strong ? 'opt_a1' : 'opt_a2',
    arg_b_main: opts.strong ? 'opt_b1' : 'opt_b2',
    arg_fact_vs_claim: opts.strong ? 'opt_fc1' : 'opt_fc2',
    arg_missing_info: opts.strong ? 'opt_m1' : 'opt_m2',
  });
  sr = askSmartRoomDeterministicQuestion(sr, 'participant_a', 'pa_q_evidence', 'en');
  if (opts.secondQuestion) {
    sr = askSmartRoomDeterministicQuestion(sr, 'participant_b', 'pb_q_consequences', 'en');
  }
  if (opts.addAiTurn) {
    sr = appendSmartRoomAiTurn(sr, 'moderator', 'Any survey budget?', 'We can run a free poll.');
  }
  sr = submitSmartRoomArgument(sr, {
    mainPoint: 'We should run a focused two-zone pilot.',
    supportingReason: 'Both quiet focus and evening access help distinct learners.',
    exampleOrEvidence: 'Test with 3 evenings/week and track occupancy for 1 month.',
    conclusion: 'Reassess funding after gathering real survey data.',
  });
  sr = submitCounterpointResponse(sr, opts.strong ? 'cp_revise_pilot' : 'cp_dismiss');
  sr = submitPerspectiveSynthesis(
    sr,
    opts.strong ? 'syn_phased_hybrid' : 'syn_quiet_only',
    opts.strong ? 'Balanced pilot protects both quiet study and digital access.' : '',
  );
  sr = submitSmartRoomReflections(sr, {
    sr_ref_listening: opts.strong ? 'sr_r1_both' : 'sr_r1_ignore',
    sr_ref_next: opts.strong ? 'sr_r2_evidence' : 'sr_r2_interrupt',
  });
  return sr;
}

// Helper: build completed 10-stage U1-S04 progress with genuine registered answer IDs
function makeCompletedU1S04Progress(): SkillLearningProgress {
  return {
    skillId: U1_S04_SKILL_ID,
    currentStage: 'adaptive_test',
    completedStages: [...U1_S04_ORDERED_STAGES],
    guidedPracticeAnswers: { gp_1: 'gp1_a', gp_2: 'gp2_a' },
    simulationChoiceId: 'sim_ask_reason',
    challengeQuestionId: 'ch_verify_source',
    masteryAnswers: { m_q1: 'm1_a', m_q2: 'm2_a', m_q3: 'm3_a' },
    reflectionText: 'I will ask clarifying follow-ups before jumping to conclusions.',
    adaptiveAnswerId: 'ad_best',
    realMissionNote: 'Asked a polite follow-up at home.',
    realMissionConfirmed: true,
    masteryScore: 100,
    xpAwarded: 0,
    updatedAt: new Date().toISOString(),
  };
}

// Helper: build completed 10-stage U5-S01 progress with genuine registered answer IDs
function makeCompletedU5S01Progress(): SkillLearningProgress {
  return {
    skillId: U5_S01_SKILL_ID,
    currentStage: 'adaptive_test',
    completedStages: [...U5_S01_ORDERED_STAGES],
    guidedPracticeAnswers: {
      u5_gp_1: 'u5_gp1_sensor',
      u5_gp_2: 'u5_gp2_aerator',
      u5_gp_3: 'u5_gp3_report',
    },
    simulationChoiceId: 'u5_sim_cold_check',
    challengeQuestionId: 'u5_ch_mixer',
    masteryAnswers: {
      u5_m_q1: 'u5_m1_sensor',
      u5_m_q2: 'u5_m2_temp',
      u5_m_q3: 'u5_m3_diff',
      u5_m_q4: 'u5_m4_leak',
    },
    reflectionText: 'Now I can tell lever mixers and sensor windows apart safely.',
    adaptiveAnswerId: 'u5_ad_sensor_correct',
    realMissionNote: 'Observed our kitchen twist tap visually.',
    realMissionConfirmed: true,
    labInteractions: ['tap:twist_tap', 'tap:lever_mixer', 'tap:sensor_tap', 'comp:sensor_tap:sensor_window'],
    masteryScore: 100,
    xpAwarded: 0,
    updatedAt: new Date().toISOString(),
  };
}

// ---- Curriculum & World Layout Baseline ----

test('curriculum contains 10 universes, 100 unique skills, and honest U7-S06 attribution', () => {
  assert.equal(INTELLIGENCE_UNIVERSES.length, 10);
  assert.equal(SKILLS.length, 100);
  assert.equal(new Set(SKILLS.map((s) => s.id)).size, 100);
  assert.ok(!FIRST_SHOP_MISSION.skillIds.includes('U7-S06'));
  const u7s06 = SKILLS.find((s) => s.id === 'U7-S06');
  assert.equal(u7s06?.status, 'in_development');
});

test('world spawn is clear and Rahim Store doorway is passable while walls block', () => {
  const spawnCheck = resolvePlayerPosition(PLAYER_SPAWN.x, PLAYER_SPAWN.z);
  assert.equal(spawnCheck.x, PLAYER_SPAWN.x);
  assert.equal(spawnCheck.z, PLAYER_SPAWN.z);
  assert.equal(isInsideShop(PLAYER_SPAWN.x, PLAYER_SPAWN.z), false);
  assert.equal(resolvePlayerPosition(-3.8, -3.2).z, -3.2);
  assert.equal(isInsideShop(-3.8, -5.0), true);
  assert.ok(resolvePlayerPosition(-4.0, -9.8).z > -9.6);
  assert.equal(findNearestInteractable(-3.8, -2.0)?.id, 'shop_entrance');
});

// ---- 1-15: Mission Integrity ----

test('01. cannot complete mission without entering shop', () => {
  const a = createInitialMissionAttempt();
  assert.equal(canCompleteMission(a), false);
  assert.ok(getMissingMissionRequirements(a).includes('ENTERED_SHOP'));
});

test('02. cannot complete mission without exploring shelf', () => {
  let a = createInitialMissionAttempt();
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  assert.equal(canCompleteMission(a), false);
  assert.ok(getMissingMissionRequirements(a).includes('EXPLORED_SHELF'));
});

test('03. cannot complete mission without valid selected product', () => {
  let a = createInitialMissionAttempt();
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  a = recordMissionEvent(a, 'EXPLORED_SHELF');
  assert.equal(canCompleteMission(a), false);
  assert.ok(getMissingMissionRequirements(a).includes('SELECTED_PRODUCT'));
});

test('04. invalid product ID is rejected', () => {
  let a = createInitialMissionAttempt();
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  a = recordMissionEvent(a, 'EXPLORED_SHELF');
  const next = selectMissionProduct(a, 'prod_fake_nonexistent');
  assert.equal(next.selectedProductId, undefined);
  assert.equal(hasEvent(next, 'SELECTED_PRODUCT'), false);
});

test('05. cannot complete mission without speaking to shopkeeper', () => {
  let a = createInitialMissionAttempt();
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  a = selectMissionProduct(a, 'prod_family_pack');
  assert.ok(getMissingMissionRequirements(a).includes('SPEAK_TO_SHOPKEEPER'));
  assert.equal(canCompleteMission(a), false);
});

test('06. cannot complete mission without asking price', () => {
  let a = createInitialMissionAttempt();
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  a = selectMissionProduct(a, 'prod_family_pack');
  a = recordMissionEvent(a, 'GREETED_SHOPKEEPER');
  assert.ok(getMissingMissionRequirements(a).includes('ASKED_PRICE'));
  assert.equal(canCompleteMission(a), false);
});

test('07. cannot record decision before asking price and selecting valid product', () => {
  let a = createInitialMissionAttempt();
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  a = selectMissionProduct(a, 'prod_family_pack');
  const blocked = recordMissionEvent(a, 'DECISION_BUY');
  assert.equal(hasEvent(blocked, 'DECISION_BUY'), false);
});

test('08. cannot complete mission with missing reflection answers', () => {
  let a = makeValidShopAttempt();
  a = { ...a, reflectionAnswers: {} };
  assert.equal(canCompleteMission(a), false);
  assert.ok(getMissingMissionRequirements(a).includes('REFLECTION'));
});

test('09. invalid reflection question/option IDs are rejected', () => {
  let a = createInitialMissionAttempt();
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  a = selectMissionProduct(a, 'prod_family_pack');
  a = recordMissionEvent(a, 'ASKED_PRICE');
  a = recordMissionEvent(a, 'DECISION_BUY');
  const submitted = submitReflectionAnswers(a, {
    fake_q: 'fake_opt',
    [REFLECTION_QUESTIONS[0].id]: 'not_a_real_option',
  });
  assert.deepEqual(submitted.reflectionAnswers, {});
  assert.equal(hasEvent(submitted, 'SUBMITTED_REFLECTION'), false);
});

test('10. cannot complete mission with missing or invalid challenge answers', () => {
  let a = makeValidShopAttempt();
  a = { ...a, challengeAnswers: { [KNOWLEDGE_CHALLENGE_QUESTIONS[0].id]: 'invalid' } };
  assert.equal(canCompleteMission(a), false);
  assert.ok(getMissingMissionRequirements(a).includes('CHALLENGE'));
});

test('11. dialogue choice belonging to wrong node is rejected', () => {
  const a = createInitialMissionAttempt();
  const res = applyValidatedDialogueChoice(a, 'root', 'nonexistent_choice_from_other_node');
  assert.equal(res.accepted, false);
  assert.equal(res.nextNodeId, 'root');
});

test('12. valid dialogue choice advances node and records event', () => {
  let a = createInitialMissionAttempt();
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  const firstChoice = SHOP_DIALOGUE_TREE.root.choices[0];
  const res = applyValidatedDialogueChoice(a, 'root', firstChoice.id);
  assert.equal(res.accepted, true);
  assert.equal(res.nextNodeId, firstChoice.nextNodeId);
});

test('13. state machine progresses monotonically and never moves backward', () => {
  let a = createInitialMissionAttempt();
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  assert.equal(a.state, 'EXPLORE_SHOP');
  a = selectMissionProduct(a, 'prod_sandal_soap');
  assert.equal(a.state, 'SPEAK_TO_SHOPKEEPER');
  a = recordMissionEvent(a, 'INTERACTED_BENCH');
  assert.equal(a.state, 'SPEAK_TO_SHOPKEEPER');
});

test('14. duplicate singleton events are deduplicated', () => {
  let a = createInitialMissionAttempt();
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  a = recordMissionEvent(a, 'ENTERED_SHOP');
  assert.equal(a.events.filter((e) => e.type === 'ENTERED_SHOP').length, 1);
});

test('15. completeMissionAndAwardXp throws when called with incomplete attempt', () => {
  const profile = createDefaultGuestProfile();
  const incomplete = createInitialMissionAttempt();
  assert.throws(() => completeMissionAndAwardXp(profile, incomplete, 150, FIRST_SHOP_MISSION.skillIds));
});

// ---- 16-20: Progression Engine ----

test('16. mission XP is strictly idempotent on replay', () => {
  const start = createDefaultGuestProfile();
  const ready = makeValidShopAttempt();
  const r1 = completeMissionAndAwardXp(start, ready, 150, FIRST_SHOP_MISSION.skillIds);
  assert.equal(r1.xpNewlyAwarded, 150);
  const r2 = completeMissionAndAwardXp(r1.profile, ready, 150, FIRST_SHOP_MISSION.skillIds);
  assert.equal(r2.xpNewlyAwarded, 0);
  assert.equal(r2.profile.xp, 150);
  assert.equal(r2.profile.level, calculateLevel(150));
});

test('17. replaying same mission twice does not count as 2 distinct scenarios', () => {
  const start = createDefaultGuestProfile();
  const ready = makeValidShopAttempt();
  const r1 = completeMissionAndAwardXp(start, ready, 150, FIRST_SHOP_MISSION.skillIds);
  const r2 = completeMissionAndAwardXp(r1.profile, ready, 150, FIRST_SHOP_MISSION.skillIds);
  assert.equal(countDistinctCompletedScenarios(r2.profile), 1);
  assert.equal(r2.profile.masteryStage, 'simulator');
});

test('18. lab prototype rejects accuracy < 50% and awards XP idempotently when >= 50%', () => {
  const start = createDefaultGuestProfile();
  const failed = completeLabPrototype(start, 'patrick_jane_shop_proto_1', 40, 0.33);
  assert.equal(failed.qualified, false);
  assert.equal(failed.xpNewlyAwarded, 0);
  assert.equal(failed.profile.xp, 0);

  const passed = completeLabPrototype(start, 'patrick_jane_shop_proto_1', 40, 0.8);
  assert.equal(passed.qualified, true);
  assert.equal(passed.xpNewlyAwarded, 40);
  const replay = completeLabPrototype(passed.profile, 'patrick_jane_shop_proto_1', 40, 1);
  assert.equal(replay.xpNewlyAwarded, 0);
});

test('19. real-world practice entries are tagged strictly as self_reported', () => {
  const start = createDefaultGuestProfile();
  const updated = addRealWorldPracticeLog(start, {
    skillId: 'U1-S01',
    title: { bn: 'অনুশীলন', en: 'Practice' },
    notes: 'n',
    selfReflection: 'r',
    supervisionConfirmed: true,
  });
  assert.equal(updated.realWorldPractice[0].verificationStatus, 'self_reported');
});

test('20. adaptive_master requires >=2 distinct scenarios, >=2 real-world logs, lab done, and avgBest >= 80', () => {
  let p = createDefaultGuestProfile();
  p = completeMissionAndAwardXp(p, makeValidShopAttempt(), 150, FIRST_SHOP_MISSION.skillIds).profile;
  p = completeLabPrototype(p, 'patrick_jane_shop_proto_1', 40, 1).profile;
  p = addRealWorldPracticeLog(p, {
    skillId: 'U1-S01',
    title: { bn: '১', en: 'Log 1' },
    notes: '',
    selfReflection: '',
    supervisionConfirmed: true,
  });
  p = addRealWorldPracticeLog(p, {
    skillId: 'U1-S04',
    title: { bn: '২', en: 'Log 2' },
    notes: '',
    selfReflection: '',
    supervisionConfirmed: true,
  });
  // Still only 1 distinct scenario -> practitioner, NOT adaptive_master
  assert.equal(calculateMasteryStage(p), 'practitioner');

  // Add second distinct scenario (Smart Room seminar)
  let sr = makeValidSmartRoomAttempt({ strong: true });
  sr = { ...sr, state: 'COMPLETED', assessment: evaluateSmartRoomAttempt(sr) };
  p = completeSmartRoomAndAwardXp(p, sr, 180, SMART_ROOM_SEMINAR_META.skillIds).profile;
  assert.equal(countDistinctCompletedScenarios(p), 2);
  assert.equal(p.masteryStage, 'adaptive_master');
});

// ---- 21-24: Honest Assessment ----

test('21. AI_DIALOGUE_TURN adds zero bonus to questioning score', () => {
  const withoutAi = evaluateMissionAttempt(makeValidShopAttempt({ followUp: false, clarify: false }));
  let withAiAttempt = makeValidShopAttempt({ followUp: false, clarify: false });
  withAiAttempt = {
    ...withAiAttempt,
    events: [...withAiAttempt.events, { type: 'AI_DIALOGUE_TURN', timestamp: new Date().toISOString() }],
  };
  const withAi = evaluateMissionAttempt(withAiAttempt);
  const q1 = withoutAi.dimensions.find((d) => d.key === 'questioning')?.score;
  const q2 = withAi.dimensions.find((d) => d.key === 'questioning')?.score;
  assert.equal(q1, q2);
});

test('22. INTERACTED_BENCH adds zero bonus to situational awareness score', () => {
  const withoutBench = evaluateMissionAttempt(makeValidShopAttempt());
  let withBenchAttempt = makeValidShopAttempt();
  withBenchAttempt = {
    ...withBenchAttempt,
    events: [...withBenchAttempt.events, { type: 'INTERACTED_BENCH', timestamp: new Date().toISOString() }],
  };
  const withBench = evaluateMissionAttempt(withBenchAttempt);
  const s1 = withoutBench.dimensions.find((d) => d.key === 'situational_awareness')?.score;
  const s2 = withBench.dimensions.find((d) => d.key === 'situational_awareness')?.score;
  assert.equal(s1, s2);
});

test('23. strong mission performance strictly outscores weak performance with zero free baseline', () => {
  const strong = evaluateMissionAttempt(makeValidShopAttempt({ strongAnswers: true }));
  const weak = evaluateMissionAttempt(
    makeValidShopAttempt({
      greet: false,
      askAvailability: false,
      followUp: false,
      clarify: false,
      politeClose: false,
      strongAnswers: false,
    }),
  );
  assert.ok(strong.overallScore >= 90);
  assert.ok(weak.overallScore < 50);
  assert.equal(weak.dimensions.find((d) => d.key === 'communication')?.score, 0);
});

test('24. skill score evidence starts not_assessed, moves to provisional after 1 scenario, assessed after 2', () => {
  let p = createDefaultGuestProfile();
  assert.equal(p.skillScoreEvidence.socialIq, 'not_assessed');
  assert.equal(p.skillScores.presentationIq, null);

  p = completeMissionAndAwardXp(p, makeValidShopAttempt(), 150, FIRST_SHOP_MISSION.skillIds).profile;
  assert.equal(p.skillScoreEvidence.socialIq, 'provisional');
  assert.equal(p.skillScoreEvidence.practicalIq, 'provisional');
  assert.equal(p.skillScores.adaptability, null);

  let sr = makeValidSmartRoomAttempt({ strong: true });
  sr = { ...sr, state: 'COMPLETED', assessment: evaluateSmartRoomAttempt(sr) };
  p = completeSmartRoomAndAwardXp(p, sr, 180, SMART_ROOM_SEMINAR_META.skillIds).profile;
  assert.equal(p.skillScoreEvidence.socialIq, 'assessed');
  assert.ok(p.skillScores.adaptability !== null);
  assert.equal(p.skillScores.presentationIq, null);
});

// ---- 25-28: Persistence & Migration ----

test('25. persistence migrates v1 JSON to schema v2 cleanly', () => {
  const v1 = JSON.stringify({
    displayName: 'Guest Learner',
    language: 'en',
    xp: 150,
    xpTransactions: [{ id: 'mission:first_shop_visit', sourceType: 'mission', sourceId: 'first_shop_visit', amount: 150, timestamp: '2026-01-01', note: 'test' }],
    missionHistory: [],
    realWorldPractice: [{ id: 'rw_1', skillId: 'U1-S01', title: { bn: 'a', en: 'b' }, notes: '', completedAt: '2026-01-01', supervisionConfirmed: true, selfReflection: '' }],
    unlockedAchievementIds: ['first_shop_complete'],
  });
  const res = migrateAndValidateProfile(v1);
  assert.equal(res.migratedFromV1, true);
  assert.equal(res.warning, null);
  assert.equal(res.profile.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.equal(res.profile.xp, 150);
  assert.equal(res.profile.realWorldPractice[0].verificationStatus, 'self_reported');
  assert.ok(STORAGE_KEY_V2.includes('v2'));
});

test('26. malformed JSON returns warning and safe default profile', () => {
  const res = migrateAndValidateProfile('{not valid json');
  assert.ok(res.warning !== null);
  assert.equal(res.profile.xp, 0);
  assert.equal(res.profile.schemaVersion, CURRENT_SCHEMA_VERSION);
});

test('27. invalid nested fields are sanitized during load', () => {
  const weird = JSON.stringify({
    schemaVersion: 2,
    xp: -50,
    smartRoomHistory: ['bad', null, { incomplete: true }],
    skillLearningProgress: { bad: 123 },
    activeShopSession: { missingAttempt: true },
  });
  const res = migrateAndValidateProfile(weird);
  assert.equal(res.profile.xp, 0);
  assert.deepEqual(res.profile.smartRoomHistory, []);
  assert.deepEqual(res.profile.skillLearningProgress, {});
  assert.equal(res.profile.activeShopSession, null);
});

test('28. getFirebaseStatus honestly reports implemented: false and configured: false', () => {
  const fb = getFirebaseStatus();
  assert.equal(fb.implemented, false);
  assert.equal(fb.configured, false);
  assert.ok(fb.message.toLowerCase().includes('not yet implemented'));
});

// ---- 29-34: Smart Room Alpha ----

test('29. cannot complete Smart Room before observing all 3 NPCs', () => {
  let sr = createInitialSmartRoomAttempt();
  sr = enterSmartRoom(sr);
  sr = selectAndObserveNpc(sr, 'moderator', 'en');
  assert.equal(canCompleteSmartRoom(sr), false);
});

test('30. Smart Room requires valid argument draft (main point & reason >= 8 chars)', () => {
  let sr = createInitialSmartRoomAttempt();
  sr = enterSmartRoom(sr);
  sr = selectAndObserveNpc(sr, 'moderator', 'en');
  sr = selectAndObserveNpc(sr, 'participant_a', 'en');
  sr = selectAndObserveNpc(sr, 'participant_b', 'en');
  const rejected = submitSmartRoomArgument(sr, {
    mainPoint: 'too',
    supportingReason: 'short',
    exampleOrEvidence: '',
    conclusion: '',
  });
  assert.equal(rejected.argumentDraft.mainPoint, '');
});

test('31. Smart Room completes cleanly with all 9 stages and 6 scored dimensions', () => {
  const sr = makeValidSmartRoomAttempt({ strong: true });
  assert.equal(canCompleteSmartRoom(sr), true);
  assert.equal(sr.state, 'COMPLETED');
  const assessment = evaluateSmartRoomAttempt(sr);
  assert.equal(assessment.dimensions.length, 6);
  assert.ok(assessment.overallScore >= 85);
});

test('32. Smart Room scoring does not inflate for AI turns', () => {
  const noAi = evaluateSmartRoomAttempt(makeValidSmartRoomAttempt({ addAiTurn: false }));
  const withAi = evaluateSmartRoomAttempt(makeValidSmartRoomAttempt({ addAiTurn: true }));
  assert.equal(noAi.overallScore, withAi.overallScore);
});

test('33. Smart Room strong reasoning/synthesis strictly outscores weak responses', () => {
  const strong = evaluateSmartRoomAttempt(makeValidSmartRoomAttempt({ strong: true }));
  const weak = evaluateSmartRoomAttempt(makeValidSmartRoomAttempt({ strong: false, secondQuestion: false }));
  assert.ok(strong.overallScore > weak.overallScore);
});

test('34. Smart Room XP award is idempotent and clears activeSmartRoomAttempt', () => {
  let p = createDefaultGuestProfile();
  let sr = makeValidSmartRoomAttempt();
  sr = { ...sr, state: 'COMPLETED', assessment: evaluateSmartRoomAttempt(sr) };
  p = { ...p, activeSmartRoomAttempt: sr };
  const r1 = completeSmartRoomAndAwardXp(p, sr, 180, SMART_ROOM_SEMINAR_META.skillIds);
  assert.equal(r1.xpNewlyAwarded, 180);
  assert.equal(r1.profile.activeSmartRoomAttempt, null);
  const r2 = completeSmartRoomAndAwardXp(r1.profile, sr, 180, SMART_ROOM_SEMINAR_META.skillIds);
  assert.equal(r2.xpNewlyAwarded, 0);
  assert.equal(r2.profile.xp, 180);
});

// ---- 35-38: 10-Stage U1-S04 Skill Learning Player ----

test('35. U1-S04 defines all 10 ordered stages', () => {
  assert.equal(U1_S04_ORDERED_STAGES.length, 10);
  assert.equal(new Set(U1_S04_ORDERED_STAGES).size, 10);
});

test('36. completeSkillLearningPath rejects incomplete stage lists (<10 stages)', () => {
  const p = createDefaultGuestProfile();
  const partial = makeCompletedU1S04Progress();
  partial.completedStages = partial.completedStages.slice(0, 7);
  assert.throws(() => completeSkillLearningPath(p, partial, U1_S04_XP_REWARD));
});

test('37. completeSkillLearningPath awards XP idempotently and unlocks achievement', () => {
  const p = createDefaultGuestProfile();
  const done = makeCompletedU1S04Progress();
  const r1 = completeSkillLearningPath(p, done, U1_S04_XP_REWARD);
  assert.equal(r1.xpNewlyAwarded, U1_S04_XP_REWARD);
  assert.ok(r1.profile.unlockedAchievementIds.includes('skill_u1_s04_master'));
  const r2 = completeSkillLearningPath(r1.profile, done, U1_S04_XP_REWARD);
  assert.equal(r2.xpNewlyAwarded, 0);
  assert.equal(r2.profile.xp, U1_S04_XP_REWARD);
});

test('38. completing skill learning path records recomputed masteryScore and persists in skillLearningProgress', () => {
  const p = createDefaultGuestProfile();
  const done = { ...makeCompletedU1S04Progress(), masteryScore: 12 }; // fake caller score must be ignored
  const r1 = completeSkillLearningPath(p, done, U1_S04_XP_REWARD);
  assert.equal(r1.recomputedMasteryScore, 100);
  assert.equal(r1.profile.skillLearningProgress[U1_S04_SKILL_ID].masteryScore, 100);
  assert.equal(r1.profile.simulationMastery[U1_S04_SKILL_ID].bestScore, 100);
});

// ---- Milestone 03 Regression Tests (M3-01 to M3-27) ----

test('M3-01. rejects U1-S04 completion when any earlier stage is missing', () => {
  const partial = makeCompletedU1S04Progress();
  partial.completedStages = partial.completedStages.filter((s) => s !== 'concepts');
  assert.equal(validateCourseCompletion(partial).valid, false);
  assert.throws(() => completeSkillLearningPath(createDefaultGuestProfile(), partial));
});

test('M3-02. rejects duplicate stage entries masquerading as 10 stages', () => {
  const dup = makeCompletedU1S04Progress();
  dup.completedStages = [
    'introduction',
    'introduction',
    'introduction',
    'visual_learning',
    'concepts',
    'guided_practice',
    'ai_simulation',
    'challenge',
    'real_mission',
    'adaptive_test',
  ];
  assert.equal(countValidCompletedStages(dup), 8);
  assert.equal(validateCourseCompletion(dup).valid, false);
});

test('M3-03. rejects unknown stage IDs inside completedStages', () => {
  const bad = makeCompletedU1S04Progress();
  bad.completedStages = [
    ...U1_S04_ORDERED_STAGES.slice(0, 9),
    'fake_bonus_stage' as SkillLearningProgress['currentStage'],
  ];
  assert.equal(validateCourseCompletion(bad).valid, false);
});

test('M3-04. rejects unregistered skill ID on completion', () => {
  const bad = { ...makeCompletedU1S04Progress(), skillId: 'U9-S99' };
  assert.equal(validateCourseCompletion(bad).valid, false);
  assert.throws(() => completeSkillLearningPath(createDefaultGuestProfile(), bad));
});

test('M3-05. rejects invalid guided practice option IDs', () => {
  const bad = makeCompletedU1S04Progress();
  bad.guidedPracticeAnswers = { gp_1: 'forged_opt', gp_2: 'gp2_a' };
  assert.equal(validateCourseCompletion(bad).valid, false);
});

test('M3-06. rejects too-short reflection text', () => {
  const bad = { ...makeCompletedU1S04Progress(), reflectionText: 'ok' };
  assert.equal(validateCourseCompletion(bad).valid, false);
});

test('M3-07. rejects missing or invalid mastery answer IDs', () => {
  const bad = makeCompletedU1S04Progress();
  bad.masteryAnswers = { m_q1: 'm1_a', m_q2: 'bogus', m_q3: 'm3_a' };
  assert.equal(validateCourseCompletion(bad).valid, false);
});

test('M3-08. recomputes mastery score from actual answers (mixed correct/wrong)', () => {
  const mixed = makeCompletedU1S04Progress();
  mixed.masteryAnswers = { m_q1: 'm1_a', m_q2: 'm2_b', m_q3: 'm3_b' }; // 1 of 3 correct
  mixed.adaptiveAnswerId = 'ad_best'; // +1 correct => 2 / 4 = 50%
  mixed.masteryScore = 99; // forged
  const course = getCourseDefinition(U1_S04_SKILL_ID)!;
  assert.equal(computeCourseMasteryScore(course, mixed), 50);
  const res = completeSkillLearningPath(createDefaultGuestProfile(), mixed);
  assert.equal(res.recomputedMasteryScore, 50);
  assert.equal(res.profile.skillLearningProgress[U1_S04_SKILL_ID].masteryScore, 50);
});

test('M3-09. getMaxReachableStageIndex locks future stages sequentially', () => {
  const course = getCourseDefinition(U1_S04_SKILL_ID)!;
  assert.equal(getMaxReachableStageIndex(course, []), 0);
  assert.equal(getMaxReachableStageIndex(course, ['introduction']), 1);
  assert.equal(getMaxReachableStageIndex(course, ['introduction', 'concepts']), 1); // gap blocks jump
  assert.equal(
    getMaxReachableStageIndex(course, ['introduction', 'visual_learning', 'concepts']),
    3,
  );
});

test('M3-10. countValidCompletedStages deduplicates and ignores unknown IDs', () => {
  const raw = {
    skillId: U1_S04_SKILL_ID,
    completedStages: [
      'introduction',
      'introduction',
      'not_a_real_stage',
      'visual_learning',
    ] as SkillLearningProgress['completedStages'],
  };
  assert.equal(countValidCompletedStages(raw), 2);
});

test('M3-11. Smart Room rejects observing NPC before ENTERED_ROOM', () => {
  const sr = createInitialSmartRoomAttempt();
  const after = selectAndObserveNpc(sr, 'moderator', 'en');
  assert.equal(after.visitedNpcIds.length, 0);
  assert.equal(after.state, 'ENTER_ROOM');
});

test('M3-12. Smart Room duplicate NPC observations do not satisfy 3-NPC requirement', () => {
  let sr = enterSmartRoom(createInitialSmartRoomAttempt());
  sr = selectAndObserveNpc(sr, 'moderator', 'en');
  sr = selectAndObserveNpc(sr, 'moderator', 'en');
  sr = selectAndObserveNpc(sr, 'moderator', 'en');
  assert.equal(sr.visitedNpcIds.length, 1);
  assert.equal(sr.state, 'OBSERVE_DISCUSSION');
  assert.equal(canCompleteSmartRoom(sr), false);
});

test('M3-13. Smart Room ignores questions for unobserved NPCs or invalid question IDs', () => {
  let sr = enterSmartRoom(createInitialSmartRoomAttempt());
  sr = selectAndObserveNpc(sr, 'moderator', 'en');
  sr = selectAndObserveNpc(sr, 'participant_a', 'en');
  const beforeLen = sr.askedQuestionIds.length;
  // participant_b not observed yet and wrong argument check precondition
  sr = askSmartRoomDeterministicQuestion(sr, 'participant_b', 'pb_q_consequences', 'en');
  assert.equal(sr.askedQuestionIds.length, beforeLen);
  sr = selectAndObserveNpc(sr, 'participant_b', 'en');
  sr = submitSeminarArgumentChecks(sr, {
    arg_a_main: 'opt_a1',
    arg_b_main: 'opt_b1',
    arg_fact_vs_claim: 'opt_fc1',
    arg_missing_info: 'opt_m1',
  });
  const afterInvalid = askSmartRoomDeterministicQuestion(sr, 'participant_a', 'nonexistent_q', 'en');
  assert.equal(afterInvalid.askedQuestionIds.length, beforeLen);
});

test('M3-14. Smart Room enforces sequential preconditions on counterpoint, synthesis, and reflection', () => {
  let sr = enterSmartRoom(createInitialSmartRoomAttempt());
  sr = submitCounterpointResponse(sr, 'cp_revise_pilot');
  assert.equal(sr.counterpointChoiceId, undefined);
  sr = submitPerspectiveSynthesis(sr, 'syn_phased_hybrid', 'trying to skip ahead');
  assert.equal(sr.synthesisChoiceId, undefined);
  sr = submitSmartRoomReflections(sr, {
    sr_ref_listening: 'sr_r1_both',
    sr_ref_next: 'sr_r2_evidence',
  });
  assert.equal(Object.keys(sr.reflectionAnswers).length, 0);
});

test('M3-15. completeSmartRoomAndAwardXp rejects wrong scenario ID and ignores forged assessment', () => {
  const p = createDefaultGuestProfile();
  const wrong = { ...makeValidSmartRoomAttempt(), scenarioId: 'fake_room' };
  assert.throws(() =>
    completeSmartRoomAndAwardXp(p, wrong, 180, SMART_ROOM_SEMINAR_META.skillIds),
  );

  const valid = makeValidSmartRoomAttempt({ strong: false, secondQuestion: false });
  const forged = {
    ...valid,
    assessment: {
      scenarioId: SMART_ROOM_SEMINAR_ID,
      overallScore: 100,
      dimensions: [],
      strengths: [],
      improvements: [],
      methodNote: { bn: '', en: '' },
    },
  };
  const res = completeSmartRoomAndAwardXp(p, forged, 180, SMART_ROOM_SEMINAR_META.skillIds);
  assert.ok(res.assessment && res.assessment.overallScore < 100);
});

test('M3-16. completeSmartRoomAndAwardXp returns explicit first_completion then already_awarded status', () => {
  const p = createDefaultGuestProfile();
  const sr = makeValidSmartRoomAttempt({ strong: true });
  const r1 = completeSmartRoomAndAwardXp(p, sr, 180, SMART_ROOM_SEMINAR_META.skillIds);
  assert.equal(r1.status, 'first_completion');
  assert.equal(r1.xpNewlyAwarded, 180);

  const r2 = completeSmartRoomAndAwardXp(r1.profile, sr, 180, SMART_ROOM_SEMINAR_META.skillIds);
  assert.equal(r2.status, 'already_awarded');
  assert.equal(r2.xpNewlyAwarded, 0);
});

test('M3-17. completeSkillLearningPath returns explicit first_completion then already_awarded status', () => {
  const p = createDefaultGuestProfile();
  const done = makeCompletedU1S04Progress();
  const r1 = completeSkillLearningPath(p, done);
  assert.equal(r1.status, 'first_completion');
  assert.equal(r1.xpNewlyAwarded, U1_S04_XP_REWARD);

  const r2 = completeSkillLearningPath(r1.profile, done);
  assert.equal(r2.status, 'already_awarded');
  assert.equal(r2.xpNewlyAwarded, 0);
});

test('M3-18. rejected completion throws and never mutates input profile', () => {
  const p = createDefaultGuestProfile();
  const snapXp = p.xp;
  const incomplete = makeCompletedU5S01Progress();
  incomplete.completedStages = ['introduction', 'visual_learning'];
  assert.throws(() => completeSkillLearningPath(p, incomplete));
  assert.equal(p.xp, snapXp);
  assert.equal(p.xpTransactions.length, 0);
});

test('M3-19. COURSE_REGISTRY registers both U1-S04 and U5-S01 cleanly', () => {
  const courses = getRegisteredCourses();
  assert.ok(courses.length >= 2);
  assert.ok(COURSE_REGISTRY[U1_S04_SKILL_ID]);
  assert.ok(COURSE_REGISTRY[U5_S01_SKILL_ID]);
  assert.equal(COURSE_REGISTRY[U1_S04_SKILL_ID].visualType, 'flow_map');
  assert.equal(COURSE_REGISTRY[U5_S01_SKILL_ID].visualType, 'tap_3d_lab');
});

test('M3-20. U5-S01 defines 3 distinct taps and all 7 safe awareness components', () => {
  assert.deepEqual(TAP_MODEL_ORDER, ['twist_tap', 'lever_mixer', 'sensor_tap']);
  for (const id of TAP_MODEL_ORDER) {
    assert.ok(TAP_MODELS[id].components.length >= 4);
  }
  for (const part of [
    'base',
    'spout',
    'handle',
    'lever',
    'aerator',
    'hot_cold_mark',
    'sensor_window',
  ] as const) {
    assert.ok(TAP_COMPONENTS[part].safetyTip.en.length > 10);
  }
});

test('M3-21. U5-S01 curriculum status is available and U5 universe is in_development', () => {
  const u5 = INTELLIGENCE_UNIVERSES.find((u) => u.id === 'U5');
  const u5s01 = SKILLS.find((s) => s.id === U5_S01_SKILL_ID);
  assert.equal(u5?.status, 'in_development');
  assert.equal(u5s01?.status, 'available');
  assert.equal(u5s01?.recommendedStages.length, 10);
});

test('M3-22. U5-S01 validates all 10 stages, awards 130 XP once, and unlocks skill_u5_s01_master', () => {
  const p = createDefaultGuestProfile();
  const done = makeCompletedU5S01Progress();
  const r1 = completeSkillLearningPath(p, done);
  assert.equal(r1.status, 'first_completion');
  assert.equal(r1.xpNewlyAwarded, U5_S01_XP_REWARD);
  assert.equal(r1.recomputedMasteryScore, 100);
  assert.ok(r1.profile.unlockedAchievementIds.includes('skill_u5_s01_master'));

  const r2 = completeSkillLearningPath(r1.profile, done);
  assert.equal(r2.status, 'already_awarded');
  assert.equal(r2.xpNewlyAwarded, 0);
  assert.equal(r2.profile.xp, U5_S01_XP_REWARD);
});

test('M3-23. U5-S01 rejects forged partial completion missing lab/adaptive answers', () => {
  const partial = makeCompletedU5S01Progress();
  partial.adaptiveAnswerId = undefined;
  assert.equal(validateCourseCompletion(partial).valid, false);
  assert.throws(() => completeSkillLearningPath(createDefaultGuestProfile(), partial));
});

test('M3-24. persistence sanitizes malformed activeShopSession product, node, and events', () => {
  const raw = JSON.stringify({
    schemaVersion: 2,
    activeShopSession: {
      attempt: {
        attemptId: 's_1',
        missionId: FIRST_SHOP_MISSION.id,
        state: 'INVALID_STATE',
        selectedProductId: 'fake_product',
        events: [
          { type: 'ENTERED_SHOP', timestamp: '2026-01-01' },
          { type: 'HACKED_EVENT', timestamp: '2026-01-01' },
        ],
        reflectionAnswers: { bad_q: 'x' },
        challengeAnswers: {},
      },
      currentNodeId: 'nonexistent_node',
      chatLog: [],
    },
  });
  const res = migrateAndValidateProfile(raw);
  assert.equal(res.profile.activeShopSession?.attempt.selectedProductId, undefined);
  assert.equal(res.profile.activeShopSession?.currentNodeId, 'root');
  assert.equal(res.profile.activeShopSession?.attempt.events.length, 1);
  assert.equal(res.profile.activeShopSession?.attempt.state, 'ENTER_SHOP');
});

test('M3-25. persistence clamps tampered Smart Room attempt with duplicate NPCs and fake COMPLETED state', () => {
  const raw = JSON.stringify({
    schemaVersion: 2,
    activeSmartRoomAttempt: {
      attemptId: 'sr_tampered',
      scenarioId: SMART_ROOM_SEMINAR_ID,
      state: 'COMPLETED',
      activeNpcId: 'moderator',
      visitedNpcIds: ['moderator', 'moderator', 'ghost_npc'],
      events: [{ type: 'ENTERED_ROOM', timestamp: '2026-01-01' }],
      askedQuestionIds: ['pa_q_evidence'],
      chatHistory: [],
      argumentChecks: {},
      argumentDraft: { mainPoint: '', supportingReason: '', exampleOrEvidence: '', conclusion: '' },
      reflectionAnswers: {},
    },
  });
  const res = migrateAndValidateProfile(raw);
  const clamped = res.profile.activeSmartRoomAttempt;
  assert.ok(clamped !== null);
  assert.deepEqual(clamped.visitedNpcIds, ['moderator']);
  assert.deepEqual(clamped.askedQuestionIds, []);
  assert.equal(clamped.state, 'OBSERVE_DISCUSSION');
  assert.equal(clamped.completedAt, undefined);
});

test('M3-26. persistence sanitizes malformed skillLearningProgress with duplicates and unknown stages', () => {
  const sanitized = sanitizeSkillLearningProgress(U5_S01_SKILL_ID, {
    skillId: U5_S01_SKILL_ID,
    currentStage: 'adaptive_test',
    completedStages: ['introduction', 'introduction', 'fake_stage', 'concepts'],
    guidedPracticeAnswers: { u5_gp_1: 'forged' },
    masteryAnswers: { u5_m_q1: 'u5_m1_sensor', u5_m_q2: 'bogus' },
    masteryScore: 100,
  });
  assert.ok(sanitized !== null);
  // Strict sequential sanitizer drops out-of-order 'concepts' when 'visual_learning' is missing
  assert.deepEqual(sanitized.completedStages, ['introduction']);
  assert.equal(sanitized.currentStage, 'visual_learning');
  assert.deepEqual(sanitized.guidedPracticeAnswers, {});
  assert.deepEqual(sanitized.masteryAnswers, { u5_m_q1: 'u5_m1_sensor' });
  assert.equal(sanitized.masteryScore, null);
});

test('M3-27. valid completed U1-S04 and U5-S01 courses round-trip through persistence cleanly', () => {
  let p = createDefaultGuestProfile();
  p = completeSkillLearningPath(p, makeCompletedU1S04Progress()).profile;
  p = completeSkillLearningPath(p, makeCompletedU5S01Progress()).profile;
  const reloaded = migrateAndValidateProfile(JSON.stringify(p));
  assert.equal(reloaded.warning, null);
  assert.equal(countValidCompletedStages(reloaded.profile.skillLearningProgress[U1_S04_SKILL_ID]), 10);
  assert.equal(countValidCompletedStages(reloaded.profile.skillLearningProgress[U5_S01_SKILL_ID]), 10);
  assert.equal(reloaded.profile.xp, U1_S04_XP_REWARD + U5_S01_XP_REWARD);
});

// =========================================================================
// MILESTONE 04 TESTS — VOICE & INTELLECTUAL PRESENCE LAB + U3-S06 (22 tests)
// =========================================================================

function makeValidVoiceEvidence(overrides?: Partial<NonNullable<SkillLearningProgress['voicePracticeEvidence']>>) {
  const metrics = analyzeAmplitudeSamples(
    [0.01, 0.01, 0.01, 0.01, 0.01, 0.4, 0.5, 0.45, 0.01, 0.01, 0.01, 0.01, 0.01, 0.35, 0.42],
    5.5,
    100,
  );
  return {
    sessionId: 'voice_test_001',
    personaId: 'presenter' as const,
    promptId: VOICE_PERSONA_CONFIGS.presenter.prompts[0].id,
    durationSec: 5.5,
    mimeType: 'audio/webm;codecs=opus',
    metrics,
    transcript: 'আগামীকাল সকাল আটটা থেকে দুপুর বারোটা পর্যন্ত পানি বন্ধ থাকবে।',
    speakingRate: estimateSpeakingRate(
      'আগামীকাল সকাল আটটা থেকে দুপুর বারোটা পর্যন্ত পানি বন্ধ থাকবে।',
      5.5,
      'bn',
    ),
    selfReviewChecks: ['main_point_clear', 'clear_ending'],
    selfReviewNote: 'Pause before time range.',
    completedAt: '2026-12-27T12:00:00.000Z',
    ...overrides,
  };
}

function makeCompletedU3S06Progress(
  overrides?: Partial<SkillLearningProgress>,
): SkillLearningProgress {
  return {
    skillId: U3_S06_SKILL_ID,
    currentStage: 'adaptive_test',
    completedStages: [...U3_S06_ORDERED_STAGES],
    guidedPracticeAnswers: {
      u3_gp_1: 'u3_gp1_clear',
      u3_gp_2: 'u3_gp2_key',
      u3_gp_3: 'u3_gp3_concise',
      u3_gp_4: 'u3_gp4_fact',
    },
    simulationChoiceId: 'u3_sim_presenter',
    challengeQuestionId: 'u3_ch_structured',
    masteryAnswers: {
      u3_m_q1: 'u3_m1_order',
      u3_m_q2: 'u3_m2_clarity',
      u3_m_q3: 'u3_m3_slow',
      u3_m_q4: 'u3_m4_separate',
    },
    reflectionText: 'আমি সংক্ষিপ্ত বিরতি ও স্পষ্ট সমাপ্তি অনুশীলন করেছি।',
    adaptiveAnswerId: 'u3_ad_transfer',
    realMissionNote: 'Practised calm notice briefing at home.',
    realMissionConfirmed: true,
    voicePracticeEvidence: makeValidVoiceEvidence(),
    masteryScore: null,
    xpAwarded: 0,
    updatedAt: '2026-12-27T12:05:00.000Z',
    ...overrides,
  };
}

test('M4-01. COURSE_REGISTRY registers U3-S06 alongside U1-S04 and U5-S01', () => {
  const courses = getRegisteredCourses();
  assert.ok(courses.length >= 3);
  const u3 = COURSE_REGISTRY[U3_S06_SKILL_ID];
  assert.ok(u3);
  assert.equal(u3.visualType, 'presentation_map');
  assert.equal(u3.simulationType, 'voice_lab_sim');
  assert.equal(u3.orderedStages.length, 10);
});

test('M4-02. U3 curriculum is in_development, U3-S06 is available, and other 9 U3 skills stay planned', () => {
  const u3 = INTELLIGENCE_UNIVERSES.find((u) => u.id === 'U3');
  assert.equal(u3?.status, 'in_development');
  const u3Skills = SKILLS.filter((s) => s.universeId === 'U3');
  assert.equal(u3Skills.length, 10);
  const u3s06 = u3Skills.find((s) => s.id === U3_S06_SKILL_ID);
  assert.equal(u3s06?.status, 'available');
  assert.equal(u3s06?.recommendedStages.length, 10);
  const plannedCount = u3Skills.filter((s) => s.id !== U3_S06_SKILL_ID && s.status === 'planned').length;
  assert.equal(plannedCount, 9);
});

test('M4-03. All three voice personas are available and each has 5 bilingual prompts', () => {
  assert.deepEqual(VOICE_PERSONA_ORDER, ['presenter', 'educator', 'speaker']);
  assert.equal(VOICE_PERSONAS.every((p) => p.status === 'available'), true);
  for (const pid of VOICE_PERSONA_ORDER) {
    const cfg = VOICE_PERSONA_CONFIGS[pid];
    assert.equal(cfg.prompts.length, 5);
    assert.ok(cfg.objectives.length >= 3);
    assert.ok(cfg.exampleStructure.length === 4);
    assert.ok(cfg.rubric.length >= 3);
    for (const pr of cfg.prompts) {
      assert.ok(pr.title.bn.length > 0 && pr.title.en.length > 0);
      assert.ok(pr.instruction.bn.length > 10 && pr.instruction.en.length > 10);
    }
  }
});

test('M4-04. U3-S06 rejects duplicate or unknown stages', () => {
  const bad = makeCompletedU3S06Progress({
    completedStages: [...U3_S06_ORDERED_STAGES, 'fake_voice_stage' as never],
  });
  assert.equal(validateCourseCompletion(bad).valid, false);
  assert.throws(() => completeSkillLearningPath(createDefaultGuestProfile(), bad));
});

test('M4-05. U3-S06 rejects invalid mastery or adaptive answers', () => {
  const badMastery = makeCompletedU3S06Progress({
    masteryAnswers: { u3_m_q1: 'forged_answer' },
  });
  assert.equal(validateCourseCompletion(badMastery).valid, false);

  const badAdaptive = makeCompletedU3S06Progress({
    adaptiveAnswerId: 'nonexistent_adaptive',
  });
  assert.equal(validateCourseCompletion(badAdaptive).valid, false);
});

test('M4-06. U3-S06 rejects missing, empty, or too-short recording evidence', () => {
  const missing = makeCompletedU3S06Progress({ voicePracticeEvidence: undefined });
  assert.equal(validateCourseCompletion(missing).valid, false);

  const tooShort = makeCompletedU3S06Progress({
    voicePracticeEvidence: makeValidVoiceEvidence({ durationSec: 1.2 }),
  });
  assert.equal(validateCourseCompletion(tooShort).valid, false);
  assert.throws(() => completeSkillLearningPath(createDefaultGuestProfile(), tooShort));
});

test('M4-07. validateVoiceRecordingEvidence rejects invalid persona, prompt, or NaN duration', () => {
  assert.equal(
    validateVoiceRecordingEvidence(
      makeValidVoiceEvidence({ personaId: 'celebrity_clone' as never }),
      U3_S06_MIN_RECORDING_SEC,
    ).valid,
    false,
  );
  assert.equal(
    validateVoiceRecordingEvidence(
      makeValidVoiceEvidence({ promptId: 'nonexistent_prompt' }),
      U3_S06_MIN_RECORDING_SEC,
    ).valid,
    false,
  );
  assert.equal(
    validateVoiceRecordingEvidence(
      makeValidVoiceEvidence({ durationSec: Number.NaN }),
      U3_S06_MIN_RECORDING_SEC,
    ).valid,
    false,
  );
});

test('M4-08. U3-S06 awards 150 XP exactly once, unlocks skill_u3_s06_master, and replay is idempotent', () => {
  const p = createDefaultGuestProfile();
  const done = makeCompletedU3S06Progress();
  const r1 = completeSkillLearningPath(p, done);
  assert.equal(r1.status, 'first_completion');
  assert.equal(r1.xpNewlyAwarded, U3_S06_XP_REWARD);
  assert.equal(r1.recomputedMasteryScore, 100);
  assert.ok(r1.profile.unlockedAchievementIds.includes('skill_u3_s06_master'));

  const r2 = completeSkillLearningPath(r1.profile, done);
  assert.equal(r2.status, 'already_awarded');
  assert.equal(r2.xpNewlyAwarded, 0);
  assert.equal(r2.profile.xp, U3_S06_XP_REWARD);
});

test('M4-09. Presentation IQ stays null with zero assessed evidence even after voice practice records are added', () => {
  let p = createDefaultGuestProfile();
  assert.equal(p.skillScores.presentationIq, null);
  assert.equal(p.skillScoreEvidence.presentationIq, 'not_assessed');

  p = addVoicePracticeRecord(p, {
    id: 'rec_practice_1',
    personaId: 'presenter',
    promptId: VOICE_PERSONA_CONFIGS.presenter.prompts[0].id,
    promptTitle: { bn: 'পরীক্ষা', en: 'Test' },
    durationSec: 45,
    approximatePauseCount: 4,
    approximatePausePercent: 18,
    approximateWpm: 120,
    selfReviewNote: 'Long recording only',
    deterministicFeedback: 'Good practice.',
    createdAt: '2026-12-27T12:00:00.000Z',
  });
  const recomputed = recomputeSkillScores(p);
  assert.equal(recomputed.scores.presentationIq, null);
  assert.equal(recomputed.evidence.presentationIq, 'not_assessed');
  assert.equal(p.xp, 0);
});

test('M4-10. Presentation IQ becomes provisional after U3-S06 and assessed when combined with Smart Room seminar', () => {
  let p = createDefaultGuestProfile();
  p = completeSkillLearningPath(p, makeCompletedU3S06Progress()).profile;
  assert.equal(p.skillScores.presentationIq, 100);
  assert.equal(p.skillScoreEvidence.presentationIq, 'provisional');

  const srRes = completeSmartRoomAndAwardXp(
    p,
    makeValidSmartRoomAttempt({ strong: true }),
    SMART_ROOM_SEMINAR_META.xpReward,
    SMART_ROOM_SEMINAR_META.skillIds,
  );
  assert.equal(srRes.profile.skillScores.presentationIq, 100);
  assert.equal(srRes.profile.skillScoreEvidence.presentationIq, 'assessed');
});

test('M4-11. estimateSpeakingRate explicitly marks estimates approximate for Bengali and English', () => {
  const bn = estimateSpeakingRate('আজ সকাল দশটায় সবাই সময়মতো আসবেন। ধন্যবাদ সবাইকে।', 6, 'bn');
  assert.equal(bn.isApproximate, true);
  assert.ok(bn.tokenCountEstimate >= 6);
  assert.ok(bn.estimatedWpm !== null && bn.estimatedWpm > 0);
  assert.ok(bn.note.bn.includes('আনুমানিক'));

  const empty = estimateSpeakingRate('   ', 10, 'en');
  assert.equal(empty.isApproximate, true);
  assert.equal(empty.estimatedWpm, null);
});

test('M4-12. analyzeAmplitudeSamples handles empty, NaN, and negative inputs safely', () => {
  const empty = analyzeAmplitudeSamples([], 0, 100);
  assert.equal(empty.hasValidAudioData, false);
  assert.equal(empty.approximatePauseCount, 0);
  assert.equal(empty.approximatePausePercent, 0);

  const messy = analyzeAmplitudeSamples([Number.NaN, -0.5, 0, 0, 0, 0, 0, 0.5, 0.6, 99], 4, 100);
  assert.equal(Number.isFinite(messy.avgRelativeAmplitude), true);
  assert.equal(messy.peakRelativeAmplitude, 1);
  assert.equal(messy.hasValidAudioData, true);
  assert.ok(messy.approximatePauseCount >= 1);
});

test('M4-13. analyzeAmplitudeSamples detects pauses accurately on clear silent runs >= 400ms', () => {
  const samples = [
    0.5, 0.5, 0.45,
    0.01, 0.01, 0.01, 0.01, 0.01, // 500ms pause
    0.45, 0.5, 0.4,
    0.0, 0.0, 0.0, 0.0, 0.0, 0.0, // 600ms pause
    0.5,
  ];
  const m = analyzeAmplitudeSamples(samples, 1.8, 100);
  assert.equal(m.approximatePauseCount, 2);
  assert.ok(m.approximatePausePercent > 50);
});

test('M4-14. getSupportedAudioMimeType falls back gracefully when MediaRecorder is absent or rejects all MIME types', () => {
  assert.equal(getSupportedAudioMimeType(null), null);
  assert.equal(
    getSupportedAudioMimeType({ isTypeSupported: () => false }),
    null,
  );
  assert.equal(
    getSupportedAudioMimeType({ isTypeSupported: (mime) => mime === 'audio/mp4' }),
    'audio/mp4',
  );
});

test('M4-15. stopMediaStreamTracks stops every track safely and ignores missing/null streams', () => {
  let stoppedCount = 0;
  const mockStream = {
    getTracks: () => [
      { stop: () => { stoppedCount += 1; } },
      { stop: () => { stoppedCount += 1; } },
    ],
  };
  assert.equal(stopMediaStreamTracks(mockStream), 2);
  assert.equal(stoppedCount, 2);
  assert.equal(stopMediaStreamTracks(null), 0);
  assert.equal(stopMediaStreamTracks(undefined), 0);
});

test('M4-16. buildDeterministicVoiceFeedback delivers honest coaching without fake scores', () => {
  const ev = makeValidVoiceEvidence({ durationSec: 7.5 });
  const feedbackEn = buildDeterministicVoiceFeedback(ev, 'en');
  const feedbackBn = buildDeterministicVoiceFeedback(ev, 'bn');
  assert.ok(feedbackEn.length > 30);
  assert.ok(feedbackBn.length > 30);
  assert.equal(/\d+\/100/.test(feedbackEn), false);
});

test('M4-17. createGeminiTranscriptPayload requires userConfirmed === true and excludes raw audio fields', () => {
  assert.throws(() =>
    createGeminiTranscriptPayload({
      personaId: 'presenter',
      promptId: VOICE_PERSONA_CONFIGS.presenter.prompts[0].id,
      transcript: 'A clean test briefing.',
      durationSec: 12,
      language: 'en',
      userConfirmed: false,
    }),
  );

  const payload = createGeminiTranscriptPayload({
    personaId: 'presenter',
    promptId: VOICE_PERSONA_CONFIGS.presenter.prompts[0].id,
    transcript: 'Water maintenance tomorrow 8 AM to 12 PM.',
    durationSec: 12,
    language: 'en',
    userConfirmed: true,
  });
  assert.equal(payload.userConfirmed, true);
  assert.equal(findForbiddenAudioField(payload), null);
});

test('M4-18. findForbiddenAudioField detects raw audio keys explicitly', () => {
  assert.equal(findForbiddenAudioField({ audioBase64: 'data:audio/webm;base64,...' }), 'audioBase64');
  assert.equal(findForbiddenAudioField({ audioBlob: {} }), 'audioBlob');
  assert.equal(findForbiddenAudioField({ dataUrl: 'data:audio/ogg;...' }), 'dataUrl');
  assert.equal(findForbiddenAudioField({ transcript: 'text only', userConfirmed: true }), null);
});

test('M4-19. addVoicePracticeRecord & deleteVoicePracticeRecord manage history cleanly', () => {
  let p = createDefaultGuestProfile();
  p = addVoicePracticeRecord(p, {
    id: 'vp_1',
    personaId: 'educator',
    promptId: VOICE_PERSONA_CONFIGS.educator.prompts[0].id,
    promptTitle: { bn: 'পানির চাপ', en: 'Water pressure' },
    durationSec: 18,
    approximatePauseCount: 2,
    approximatePausePercent: 14,
    approximateWpm: 110,
    selfReviewNote: 'Good analogy',
    deterministicFeedback: 'Clear length.',
    createdAt: '2026-12-27T12:10:00.000Z',
  });
  assert.equal(p.voicePracticeHistory.length, 1);
  p = deleteVoicePracticeRecord(p, 'vp_1');
  assert.equal(p.voicePracticeHistory.length, 0);
});

test('M4-20. sanitizeVoicePracticeRecord strips stray audio/base64 fields before persistence', () => {
  const sanitized = sanitizeVoicePracticeRecord({
    id: 'vp_strip',
    personaId: 'speaker',
    promptId: VOICE_PERSONA_CONFIGS.speaker.prompts[0].id,
    durationSec: 20,
    audioBase64: 'SHOULD_BE_REMOVED',
    audioBlob: { size: 9999 },
    dataUrl: 'data:audio/webm;base64,ABC',
    deterministicFeedback: 'Safe text.',
  }) as unknown as Record<string, unknown>;
  assert.ok(sanitized);
  assert.equal('audioBase64' in sanitized, false);
  assert.equal('audioBlob' in sanitized, false);
  assert.equal('dataUrl' in sanitized, false);
});

test('M4-21. persistence migrates v1 profile cleanly with empty voicePracticeHistory and round-trips U3-S06', () => {
  const v1 = migrateAndValidateProfile(JSON.stringify({ schemaVersion: 1, xp: 50, language: 'bn' }));
  assert.equal(v1.migratedFromV1, true);
  assert.deepEqual(v1.profile.voicePracticeHistory, []);

  let p = createDefaultGuestProfile();
  p = completeSkillLearningPath(p, makeCompletedU3S06Progress()).profile;
  const reloaded = migrateAndValidateProfile(JSON.stringify(p));
  assert.equal(countValidCompletedStages(reloaded.profile.skillLearningProgress[U3_S06_SKILL_ID]), 10);
  assert.equal(reloaded.profile.skillScores.presentationIq, 100);
});

test('M4-22. persistence sanitizes malformed U3-S06 progress when voicePracticeEvidence is invalid', () => {
  const sanitized = sanitizeSkillLearningProgress(U3_S06_SKILL_ID, {
    skillId: U3_S06_SKILL_ID,
    currentStage: 'challenge',
    completedStages: [
      'introduction',
      'visual_learning',
      'concepts',
      'guided_practice',
      'ai_simulation',
    ],
    guidedPracticeAnswers: {
      u3_gp_1: 'u3_gp1_clear',
      u3_gp_2: 'u3_gp2_key',
      u3_gp_3: 'u3_gp3_concise',
      u3_gp_4: 'u3_gp4_fact',
    },
    simulationChoiceId: 'u3_sim_presenter',
    voicePracticeEvidence: {
      sessionId: 'short',
      personaId: 'presenter',
      promptId: VOICE_PERSONA_CONFIGS.presenter.prompts[0].id,
      durationSec: 1.0, // too short!
    },
  });
  assert.ok(sanitized !== null);
  assert.equal(sanitized.completedStages.includes('ai_simulation'), false);
  assert.equal(sanitized.currentStage, 'ai_simulation');
});

// =========================================================================
// MILESTONE 05 TESTS: U4-S01 3D Car Anatomy & Passenger Intelligence Lab
// =========================================================================

function makeValidCarExplorationEvidence(): CarExplorationEvidence {
  let ev = createInitialCarExplorationEvidence();
  ev = recordCarViewMode(ev, 'interior');
  ev = recordCarViewMode(ev, 'cutaway');
  ev = recordCarComponentInspection(ev, 'bonnet');
  ev = recordCarComponentInspection(ev, 'side_mirrors');
  ev = recordCarComponentInspection(ev, 'wheels_tyres');
  ev = recordCarComponentInspection(ev, 'driver_seat');
  ev = recordCarComponentInspection(ev, 'steering_wheel');
  ev = recordCarComponentInspection(ev, 'glove_compartment');
  ev = recordCarCameraAction(ev, 'rotate_right');
  return ev;
}

function makeCompletedU4S01Progress(options?: {
  allMasteryCorrect?: boolean;
  adaptiveCorrect?: boolean;
  omitCarEvidence?: boolean;
  partialStages?: number;
}): SkillLearningProgress {
  const opts = {
    allMasteryCorrect: true,
    adaptiveCorrect: true,
    omitCarEvidence: false,
    partialStages: 10,
    ...options,
  };
  const stages = U4_S01_ORDERED_STAGES.slice(0, opts.partialStages);
  return {
    skillId: U4_S01_SKILL_ID,
    currentStage: stages[stages.length - 1],
    completedStages: stages,
    guidedPracticeAnswers: {
      u4_gp_1: 'u4_gp1_glovebox',
      u4_gp_2: 'u4_gp2_mirror_win',
      u4_gp_3: 'u4_gp3_boot_console',
      u4_gp_4: 'u4_gp4_belt_inside',
    },
    simulationChoiceId: 'u4_sim_rhd_scan',
    challengeQuestionId: 'u4_ch_lhd_adapt',
    masteryAnswers: {
      u4_m_q1: opts.allMasteryCorrect ? 'u4_m1_pass' : 'u4_m1_drv',
      u4_m_q2: opts.allMasteryCorrect ? 'u4_m2_diff' : 'u4_m2_same',
      u4_m_q3: opts.allMasteryCorrect ? 'u4_m3_airbag' : 'u4_m3_ac',
      u4_m_q4: 'u4_m4_dooring',
      u4_m_q5: 'u4_m5_comfort',
      u4_m_q6: 'u4_m6_boundary',
    },
    adaptiveAnswerId: opts.adaptiveCorrect ? 'u4_ad_mpv_correct' : 'u4_ad_mpv_wrong',
    reflectionText: 'Practiced exterior walk-around, RHD cabin seats, and passenger safety.',
    realMissionNote: 'Observed parked family sedan beside adult.',
    realMissionConfirmed: true,
    carExplorationEvidence: opts.omitCarEvidence ? undefined : makeValidCarExplorationEvidence(),
    xpAwarded: 0,
    masteryScore: null,
    updatedAt: '2026-12-27T14:00:00.000Z',
  };
}

test('M5-01. COURSE_REGISTRY registers U4-S01 Car Anatomy alongside existing courses', () => {
  const courses = getRegisteredCourses();
  assert.equal(courses.length, 4);
  const u4 = getCourseDefinition(U4_S01_SKILL_ID);
  assert.ok(u4);
  assert.equal(u4.visualType, 'car_anatomy_map');
  assert.equal(u4.simulationType, 'car_3d_sim');
  assert.equal(u4.xpReward, U4_S01_XP_REWARD);
  assert.equal(u4.orderedStages.length, 10);
  assert.ok(COURSE_REGISTRY['U1-S04']);
  assert.ok(COURSE_REGISTRY['U5-S01']);
  assert.ok(COURSE_REGISTRY['U3-S06']);
});

test('M5-02. U4 universe is in_development, U4-S01 is available, and 100 curriculum skills stay intact', () => {
  const u4Universe = INTELLIGENCE_UNIVERSES.find((u) => u.id === 'U4');
  assert.ok(u4Universe);
  assert.equal(u4Universe.status, 'in_development');
  const u4s01 = SKILLS.find((s) => s.id === U4_S01_SKILL_ID);
  assert.ok(u4s01);
  assert.equal(u4s01.status, 'available');
  assert.equal(u4s01.recommendedStages.length, 10);
  const plannedU4 = SKILLS.filter((s) => s.universeId === 'U4' && s.id !== U4_S01_SKILL_ID);
  assert.equal(plannedU4.length, 9);
  assert.ok(plannedU4.every((s) => s.status === 'planned'));
  assert.equal(SKILLS.length, 100);
});

test('M5-03. vehicle component catalog covers all 29 exterior & interior parts with bilingual specs and quizzes', () => {
  assert.equal(VEHICLE_COMPONENTS.length, 29);
  assert.equal(EXTERIOR_COMPONENT_IDS.length, 16);
  assert.equal(INTERIOR_COMPONENT_IDS.length, 13);
  const ids = new Set(VEHICLE_COMPONENTS.map((c) => c.id));
  assert.equal(ids.size, 29);

  for (const cat of ['exterior', 'cabin', 'seating', 'visibility', 'storage', 'comfort'] as const) {
    assert.ok(VEHICLE_CATEGORY_LABELS[cat].bn.length > 0);
    assert.ok(VEHICLE_CATEGORY_LABELS[cat].en.length > 0);
    assert.ok(getVehicleComponentsByCategory(cat).length >= 2);
  }

  for (const comp of VEHICLE_COMPONENTS) {
    assert.ok(comp.name.bn.length > 2 && comp.name.en.length > 2);
    assert.ok(comp.description.bn.length > 5 && comp.description.en.length > 5);
    assert.ok(comp.purpose.bn.length > 5 && comp.purpose.en.length > 5);
    assert.ok(comp.passengerTip.bn.length > 5 && comp.passengerTip.en.length > 5);
    assert.match(comp.relatedSkillId, /^U4-S(0[1-9]|10)$/);
    assert.ok(comp.quickQuestion.options.some((o) => o.isCorrect));
    assert.ok(comp.quickQuestion.options.some((o) => !o.isCorrect));
  }
});

test('M5-04. U4-S01 rejects missing or duplicate stages on completion validation', () => {
  const missingStage = makeCompletedU4S01Progress({ partialStages: 8 });
  const resMissing = validateCourseCompletion(missingStage);
  assert.equal(resMissing.valid, false);
  assert.ok(resMissing.errors.length > 0);

  const dupStage = makeCompletedU4S01Progress({ partialStages: 9 });
  dupStage.completedStages = [...dupStage.completedStages, 'introduction'];
  const resDup = validateCourseCompletion(dupStage);
  assert.equal(resDup.valid, false);
});

test('M5-05. U4-S01 rejects unknown stage IDs or invalid skill IDs', () => {
  const badStage = makeCompletedU4S01Progress();
  badStage.completedStages = [
    ...badStage.completedStages.slice(0, 9),
    'bogus_stage' as SkillLearningProgress['currentStage'],
  ];
  assert.equal(validateCourseCompletion(badStage).valid, false);

  const wrongSkill = makeCompletedU4S01Progress();
  wrongSkill.skillId = 'U4-S99';
  assert.equal(validateCourseCompletion(wrongSkill).valid, false);
});

test('M5-06. U4-S01 rejects invalid guided practice or challenge option IDs', () => {
  const badGp = makeCompletedU4S01Progress();
  badGp.guidedPracticeAnswers.u4_gp_1 = 'fake_option';
  assert.equal(validateCourseCompletion(badGp).valid, false);

  const badChallenge = makeCompletedU4S01Progress();
  badChallenge.challengeQuestionId = 'fake_challenge_opt';
  assert.equal(validateCourseCompletion(badChallenge).valid, false);
});

test('M5-07. U4-S01 rejects incomplete mastery answers or invalid adaptive test IDs', () => {
  const incompleteMastery = makeCompletedU4S01Progress();
  delete incompleteMastery.masteryAnswers.u4_m_q6;
  assert.equal(validateCourseCompletion(incompleteMastery).valid, false);

  const badAdaptive = makeCompletedU4S01Progress();
  badAdaptive.adaptiveAnswerId = 'not_an_adaptive_option';
  assert.equal(validateCourseCompletion(badAdaptive).valid, false);
});

test('M5-08. U4-S01 rejects completion when carExplorationEvidence is missing', () => {
  const noCarEv = makeCompletedU4S01Progress({ omitCarEvidence: true });
  const res = validateCourseCompletion(noCarEv);
  assert.equal(res.valid, false);
  assert.ok(res.errors.some((e) => e.toLowerCase().includes('3d vehicle')));
});

test('M5-09. duplicate clicks on the same component do NOT satisfy 3 distinct exterior or 3 distinct interior parts', () => {
  let ev = createInitialCarExplorationEvidence();
  ev = recordCarViewMode(ev, 'interior');
  ev = recordCarViewMode(ev, 'cutaway');
  ev = recordCarCameraAction(ev, 'zoom_in');
  for (let i = 0; i < 6; i += 1) {
    ev = recordCarComponentInspection(ev, 'bonnet');
    ev = recordCarComponentInspection(ev, 'driver_seat');
  }
  const check = validateCarExplorationEvidence(ev);
  assert.equal(check.valid, false);
  assert.equal(check.exteriorCount, 1);
  assert.equal(check.interiorCount, 1);
});

test('M5-10. visiting only exterior and interior without cutaway fails validation', () => {
  let ev = makeValidCarExplorationEvidence();
  ev = { ...ev, viewedModes: ['exterior', 'interior'] };
  const check = validateCarExplorationEvidence(ev);
  assert.equal(check.valid, false);
  assert.ok(check.errors.some((e) => e.includes('cutaway')));
});

test('M5-11. missing camera control actions fails validation', () => {
  let ev = makeValidCarExplorationEvidence();
  ev = { ...ev, cameraActions: [] };
  const check = validateCarExplorationEvidence(ev);
  assert.equal(check.valid, false);
  assert.equal(check.hasCameraAction, false);
});

test('M5-12. invalid component IDs and invalid view modes are safely ignored by trackers', () => {
  let ev = createInitialCarExplorationEvidence();
  ev = recordCarComponentInspection(ev, 'flux_capacitor');
  ev = recordCarViewMode(ev, 'x_ray_hack' as 'exterior');
  ev = recordCarCameraAction(ev, 'teleport_moon');
  assert.equal(ev.inspectedExteriorIds.length, 0);
  assert.equal(ev.inspectedInteriorIds.length, 0);
  assert.deepEqual(ev.viewedModes, ['exterior']);
  assert.deepEqual(ev.cameraActions, []);
});

test('M5-13. valid U4-S01 completion awards 160 XP once, unlocks achievement, computes mastery score, and replay is idempotent', () => {
  const p = createDefaultGuestProfile();
  const completed = makeCompletedU4S01Progress();
  const first = completeSkillLearningPath(p, completed);
  assert.equal(first.status, 'first_completion');
  assert.equal(first.xpNewlyAwarded, U4_S01_XP_REWARD);
  assert.equal(first.profile.xp, U4_S01_XP_REWARD);
  assert.equal(first.recomputedMasteryScore, 100);
  assert.ok(first.profile.unlockedAchievementIds.includes('skill_u4_s01_master'));
  assert.equal(first.profile.skillScores.practicalIq, 100);

  const replay = completeSkillLearningPath(first.profile, first.profile.skillLearningProgress[U4_S01_SKILL_ID]);
  assert.equal(replay.status, 'already_awarded');
  assert.equal(replay.xpNewlyAwarded, 0);
  assert.equal(replay.profile.xp, U4_S01_XP_REWARD);

  // Mixed mastery check
  const course = getCourseDefinition(U4_S01_SKILL_ID)!;
  const mixed = makeCompletedU4S01Progress({ allMasteryCorrect: false, adaptiveCorrect: false });
  assert.equal(computeCourseMasteryScore(course, mixed), 43);
});

test('M5-14. persistence round-trips completed U4-S01 and carExplorationEvidence through migrateAndValidateProfile', () => {
  const p = createDefaultGuestProfile();
  const done = completeSkillLearningPath(p, makeCompletedU4S01Progress()).profile;
  const reloaded = migrateAndValidateProfile(JSON.stringify(done));
  const savedU4 = reloaded.profile.skillLearningProgress[U4_S01_SKILL_ID];
  assert.ok(savedU4);
  assert.equal(countValidCompletedStages(savedU4), 10);
  assert.ok(savedU4.carExplorationEvidence);
  assert.equal(validateCarExplorationEvidence(savedU4.carExplorationEvidence).valid, true);
  assert.equal(reloaded.profile.xp, U4_S01_XP_REWARD);
});

test('M5-15. sanitizeSkillLearningProgress strips invalid carExplorationEvidence fields and blocks unverified Stage 5->6 jump', () => {
  const course = getCourseDefinition(U4_S01_SKILL_ID)!;
  const sanitized = sanitizeSkillLearningProgress(U4_S01_SKILL_ID, {
    skillId: U4_S01_SKILL_ID,
    currentStage: 'challenge',
    completedStages: [
      'introduction',
      'visual_learning',
      'concepts',
      'guided_practice',
      'ai_simulation',
    ],
    guidedPracticeAnswers: {
      u4_gp_1: 'u4_gp1_glovebox',
      u4_gp_2: 'u4_gp2_mirror_win',
      u4_gp_3: 'u4_gp3_boot_console',
      u4_gp_4: 'u4_gp4_belt_inside',
    },
    simulationChoiceId: 'u4_sim_rhd_scan',
    carExplorationEvidence: {
      viewedModes: ['exterior', 'invalid_mode'],
      inspectedExteriorIds: ['bonnet', 'bonnet', 'steering_wheel'], // duplicate + wrong zone
      inspectedInteriorIds: ['driver_seat', 'not_a_part'],
      cameraActions: ['hack_cam'],
    },
  });
  assert.ok(sanitized !== null);
  assert.ok(sanitized.carExplorationEvidence);
  assert.deepEqual(sanitized.carExplorationEvidence.viewedModes, ['exterior']);
  assert.deepEqual(sanitized.carExplorationEvidence.inspectedExteriorIds, ['bonnet']);
  assert.deepEqual(sanitized.carExplorationEvidence.inspectedInteriorIds, ['driver_seat']);
  assert.deepEqual(sanitized.carExplorationEvidence.cameraActions, []);
  assert.equal(sanitized.completedStages.includes('ai_simulation'), false);
  assert.equal(getMaxReachableStageIndex(course, sanitized.completedStages), 4);
  assert.equal(sanitized.currentStage, 'ai_simulation');
});

test('M5-16. computeCarCameraPreset returns valid finite camera framing for desktop and mobile across all 3 view modes', () => {
  for (const mode of ['exterior', 'interior', 'cutaway'] as const) {
    for (const aspect of [1.6, 0.55]) {
      const preset = computeCarCameraPreset(mode, aspect);
      assert.ok(Number.isFinite(preset.theta));
      assert.ok(Number.isFinite(preset.phi) && preset.phi > 0);
      assert.ok(Number.isFinite(preset.distance) && preset.distance >= preset.minDistance && preset.distance <= preset.maxDistance);
      assert.ok(preset.target.every((n) => Number.isFinite(n)));
      assert.ok(preset.fov >= 35 && preset.fov <= 75);
    }
  }
});

test('M5-17. applyCarCutawayVisibility hides roof, pillars, outer doors, and side glass in cutaway while keeping cabin visible', () => {
  const rig = buildProceduralPassengerSedan();
  applyCarCutawayVisibility(rig.visibilityGroups, 'exterior');
  assert.equal(rig.visibilityGroups.roofAndPillars.visible, true);
  assert.equal(rig.visibilityGroups.outerDoorSkins.visible, true);
  assert.equal(rig.visibilityGroups.sideWindowGlass.visible, true);
  assert.equal(rig.visibilityGroups.interiorCabin.visible, true);

  applyCarCutawayVisibility(rig.visibilityGroups, 'cutaway');
  assert.equal(rig.visibilityGroups.roofAndPillars.visible, false);
  assert.equal(rig.visibilityGroups.outerDoorSkins.visible, false);
  assert.equal(rig.visibilityGroups.sideWindowGlass.visible, false);
  assert.equal(rig.visibilityGroups.interiorCabin.visible, true);
  assert.equal(rig.visibilityGroups.exteriorShell.visible, true);

  applyCarCutawayVisibility(rig.visibilityGroups, 'interior');
  assert.equal(rig.visibilityGroups.roofAndPillars.visible, true);
  assert.equal(rig.visibilityGroups.interiorCabin.visible, true);

  const scene = new THREE.Scene();
  scene.add(rig.root);
  disposeSceneResources(scene);
  rig.disposeHelpers();
});

test('M5-18. safety boundaries enforce passenger-only education without driving lessons, mechanical repairs, or unsafe missions', () => {
  const course = getCourseDefinition(U4_S01_SKILL_ID)!;
  assert.ok(REPRESENTATIVE_VEHICLE_INFO.modelVariationDisclaimer.en.toLowerCase().includes('not driving instruction'));
  assert.ok(course.realMission.description.en.toLowerCase().includes('parked car'));
  assert.ok(course.realMission.safetyNotice.en.toLowerCase().includes('never enter unfamiliar vehicles'));
  assert.ok(course.realMission.safetyNotice.en.toLowerCase().includes('touch driver controls'));
  assert.equal(U4_S01_GUIDED_EXERCISES.length, 4);
  assert.equal(U4_S01_MASTERY_QUESTIONS.length, 6);
  assert.ok(U4_S01_CHALLENGE.options.some((o) => o.isBest));
  assert.ok(U4_S01_ADAPTIVE_SCENARIO.options.some((o) => o.isCorrect));
});

test('M5-19. vehicle lookup helpers resolve valid/invalid IDs, zones, and categories accurately', () => {
  assert.equal(getVehicleComponentById('steering_wheel')?.zone, 'interior');
  assert.equal(getVehicleComponentById('front_grille')?.zone, 'exterior');
  assert.equal(getVehicleComponentById(null), null);
  assert.equal(getVehicleComponentById('nonexistent'), null);
  assert.equal(getVehicleComponentsByZone('exterior').length, 16);
  assert.equal(getVehicleComponentsByZone('interior').length, 13);
  assert.ok(getVehicleComponentsByCategory('seating').some((c) => c.id === 'driver_seat'));
  assert.ok(getVehicleComponentsByCategory('storage').some((c) => c.id === 'glove_compartment'));
});

test('M5-20. 3D procedural sedan model exposes selectable meshes for every catalog component and RHD coordinates match spec', () => {
  const rig = buildProceduralPassengerSedan();
  assert.ok(rig.interactables.length >= 29);

  for (const spec of VEHICLE_COMPONENTS) {
    const meshes = rig.meshesByComponent.get(spec.id);
    assert.ok(meshes && meshes.length > 0, `Missing 3D mesh for component ${spec.id}`);
    for (const mesh of meshes) {
      assert.equal(mesh.userData.componentId, spec.id);
    }
  }

  // Verify RHD spatial accuracy: steering wheel & driver seat on +X (right), glovebox & front passenger seat on -X (left)
  const steeringMeshes = rig.meshesByComponent.get('steering_wheel')!;
  const gloveMeshes = rig.meshesByComponent.get('glove_compartment')!;
  assert.ok(steeringMeshes.every((m) => m.position.x > 0.2), 'RHD steering wheel should sit on +X right side');
  assert.ok(gloveMeshes.every((m) => m.position.x < -0.2), 'RHD glovebox should sit on -X left passenger side');

  const scene = new THREE.Scene();
  scene.add(rig.root);
  disposeSceneResources(scene);
  rig.disposeHelpers();
});

test('M5-21. resolveCarViewportRenderMode selects accessible 2D fallback cleanly when WebGL is unavailable', () => {
  assert.equal(resolveCarViewportRenderMode(true), 'webgl');
  assert.equal(resolveCarViewportRenderMode(false), 'fallback_2d');
});

test('M5-22. scene cleanup and resource disposal helpers invoke all disposables and listener removers cleanly', () => {
  let disposed = 0;
  let removed = 0;
  const mockDisposable = { dispose: () => { disposed += 1; } };
  const mockRemover = () => { removed += 1; };

  const stats = cleanupTrackedResources(
    [mockDisposable, mockDisposable, mockDisposable],
    [mockRemover, mockRemover],
  );
  assert.equal(stats.disposedCount, 3);
  assert.equal(stats.listenersRemoved, 2);
  assert.equal(disposed, 3);
  assert.equal(removed, 2);
});



