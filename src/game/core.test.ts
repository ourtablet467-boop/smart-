import assert from 'node:assert/strict';
import test from 'node:test';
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
  STORAGE_KEY_V2,
  getFirebaseStatus,
  migrateAndValidateProfile,
} from '../services/persistence';
import type { SkillLearningProgress } from '../types/domain';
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

// Helper: build completed 10-stage U1-S04 progress
function makeCompletedU1S04Progress(): SkillLearningProgress {
  return {
    skillId: U1_S04_SKILL_ID,
    currentStage: 'adaptive_test',
    completedStages: [...U1_S04_ORDERED_STAGES],
    guidedPracticeAnswers: { g1: 'a', g2: 'b' },
    simulationChoiceId: 'sim_1',
    challengeQuestionId: 'ch_1',
    masteryAnswers: { m1: 'a', m2: 'b', m3: 'c' },
    reflectionText: 'I will ask clarifying follow-ups before jumping to conclusions.',
    adaptiveAnswerId: 'ad_1',
    realMissionNote: 'Asked a polite follow-up at home.',
    realMissionConfirmed: true,
    masteryScore: 90,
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

test('38. completing skill learning path records masteryScore and persists in skillLearningProgress', () => {
  const p = createDefaultGuestProfile();
  const done = makeCompletedU1S04Progress();
  const r1 = completeSkillLearningPath(p, done, U1_S04_XP_REWARD);
  assert.equal(r1.profile.skillLearningProgress[U1_S04_SKILL_ID].masteryScore, 90);
  assert.equal(r1.profile.simulationMastery[U1_S04_SKILL_ID].bestScore, 90);
});
