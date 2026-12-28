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
import {
  STORAGE_KEY_V2,
  getFirebaseStatus,
  migrateAndValidateProfile,
} from '../services/persistence';
import type { SkillLearningProgress } from '../types/domain';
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
  calculateLevel,
  calculateMasteryStage,
  completeLabPrototype,
  completeMissionAndAwardXp,
  completeSkillLearningPath,
  completeSmartRoomAndAwardXp,
  countDistinctCompletedScenarios,
  createDefaultGuestProfile,
} from './progressionEngine';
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

