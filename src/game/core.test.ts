import assert from 'node:assert/strict';
import test from 'node:test';
import { INTELLIGENCE_UNIVERSES, SKILLS } from '../data/curriculum';
import {
  FIRST_SHOP_MISSION,
  KNOWLEDGE_CHALLENGE_QUESTIONS,
  REFLECTION_QUESTIONS,
} from '../data/shopMission';
import {
  canCompleteMission,
  createInitialMissionAttempt,
  evaluateMissionAttempt,
  recordMissionEvent,
  selectMissionProduct,
  submitChallengeAnswers,
  submitReflectionAnswers,
} from './missionEngine';
import {
  addRealWorldPracticeLog,
  calculateLevel,
  completeLabPrototype,
  completeMissionAndAwardXp,
  createDefaultGuestProfile,
} from './progressionEngine';
import {
  PLAYER_SPAWN,
  findNearestInteractable,
  isInsideShop,
  resolvePlayerPosition,
} from './worldLayout';

test('curriculum contains exactly 10 universes and 100 unique skill IDs', () => {
  assert.equal(INTELLIGENCE_UNIVERSES.length, 10);
  assert.equal(SKILLS.length, 100);
  const uniqueIds = new Set(SKILLS.map((s) => s.id));
  assert.equal(uniqueIds.size, 100);
  for (const universe of INTELLIGENCE_UNIVERSES) {
    const count = SKILLS.filter((s) => s.universeId === universe.id).length;
    assert.equal(count, 10, `Expected 10 skills in ${universe.id}`);
  }
});

test('world spawn is clear and Rahim Store doorway is passable while walls block', () => {
  const spawnCheck = resolvePlayerPosition(PLAYER_SPAWN.x, PLAYER_SPAWN.z);
  assert.equal(spawnCheck.x, PLAYER_SPAWN.x);
  assert.equal(spawnCheck.z, PLAYER_SPAWN.z);
  assert.equal(isInsideShop(PLAYER_SPAWN.x, PLAYER_SPAWN.z), false);

  // Walking straight through doorway at x = -3.8
  const doorway = resolvePlayerPosition(-3.8, -3.2);
  assert.equal(doorway.x, -3.8);
  assert.equal(doorway.z, -3.2);
  assert.equal(isInsideShop(-3.8, -5.0), true);

  // Solid back wall pushes player forward
  const backWall = resolvePlayerPosition(-4.0, -9.8);
  assert.ok(backWall.z > -9.6, 'Player should be blocked by shop back wall');

  // Nearest interactable near entrance
  const nearEntrance = findNearestInteractable(-3.8, -2.0);
  assert.equal(nearEntrance?.id, 'shop_entrance');
});

test('mission cannot complete early and assessment reflects actual choices', () => {
  const attempt = createInitialMissionAttempt(FIRST_SHOP_MISSION.id);
  assert.equal(canCompleteMission(attempt), false);

  // Strong polite journey with follow-up & correct challenge answers
  let strong = recordMissionEvent(attempt, 'ENTERED_SHOP');
  strong = recordMissionEvent(strong, 'EXPLORED_SHELF');
  strong = selectMissionProduct(strong, 'prod_family_pack');
  strong = recordMissionEvent(strong, 'GREETED_SHOPKEEPER');
  strong = recordMissionEvent(strong, 'ASKED_AVAILABILITY');
  strong = recordMissionEvent(strong, 'ASKED_PRICE');
  strong = recordMissionEvent(strong, 'ASKED_FOLLOW_UP');
  strong = recordMissionEvent(strong, 'DECISION_BUY');
  strong = recordMissionEvent(strong, 'USED_POLITE_CLOSING');
  strong = submitReflectionAnswers(strong, {
    [REFLECTION_QUESTIONS[0].id]: 'opt_polite_clear',
    [REFLECTION_QUESTIONS[1].id]: 'opt_compare_value',
  });
  strong = submitChallengeAnswers(strong, {
    [KNOWLEDGE_CHALLENGE_QUESTIONS[0].id]: 'kc_b',
    [KNOWLEDGE_CHALLENGE_QUESTIONS[1].id]: 'kc2_a',
  });

  assert.equal(canCompleteMission(strong), true);
  const strongAssessment = evaluateMissionAttempt(strong);
  assert.ok(strongAssessment.overallScore >= 85);

  // Minimal journey skips greeting, follow-up, and picks wrong math answer
  let minimal = createInitialMissionAttempt(FIRST_SHOP_MISSION.id);
  minimal = recordMissionEvent(minimal, 'ASKED_PRICE');
  minimal = recordMissionEvent(minimal, 'DECISION_BUY');
  minimal = submitReflectionAnswers(minimal, {
    [REFLECTION_QUESTIONS[0].id]: 'opt_silent_guess',
    [REFLECTION_QUESTIONS[1].id]: 'opt_only_color',
  });
  minimal = submitChallengeAnswers(minimal, {
    [KNOWLEDGE_CHALLENGE_QUESTIONS[0].id]: 'kc_a',
    [KNOWLEDGE_CHALLENGE_QUESTIONS[1].id]: 'kc2_b',
  });
  const minimalAssessment = evaluateMissionAttempt(minimal);
  assert.ok(
    strongAssessment.overallScore > minimalAssessment.overallScore,
    'Strong performance must score strictly higher than minimal performance',
  );
});

test('progression awards XP only once per mission, separates real-world logs, and leaves unassessed scores null', () => {
  const start = createDefaultGuestProfile();
  assert.equal(start.xp, 0);
  assert.equal(start.masteryStage, 'observer');
  assert.equal(start.skillScores.practicalIq, null);
  assert.equal(start.skillScores.presentationIq, null);
  assert.equal(start.skillScores.adaptability, null);

  let ready = createInitialMissionAttempt(FIRST_SHOP_MISSION.id);
  ready = recordMissionEvent(ready, 'ENTERED_SHOP');
  ready = selectMissionProduct(ready, 'prod_sandal_soap');
  ready = recordMissionEvent(ready, 'GREETED_SHOPKEEPER');
  ready = recordMissionEvent(ready, 'ASKED_PRICE');
  ready = recordMissionEvent(ready, 'DECISION_BUY');
  ready = submitReflectionAnswers(ready, {
    [REFLECTION_QUESTIONS[0].id]: 'opt_polite_clear',
    [REFLECTION_QUESTIONS[1].id]: 'opt_compare_value',
  });
  ready = submitChallengeAnswers(ready, {
    [KNOWLEDGE_CHALLENGE_QUESTIONS[0].id]: 'kc_b',
    [KNOWLEDGE_CHALLENGE_QUESTIONS[1].id]: 'kc2_a',
  });

  // First completion awards 150 XP
  const run1 = completeMissionAndAwardXp(start, ready, 150, FIRST_SHOP_MISSION.skillIds);
  assert.equal(run1.xpNewlyAwarded, 150);
  assert.equal(run1.profile.xp, 150);
  assert.equal(run1.profile.level, calculateLevel(150));
  assert.equal(run1.profile.masteryStage, 'simulator');
  assert.ok(run1.profile.skillScores.practicalIq !== null);
  assert.equal(run1.profile.skillScores.presentationIq, null);
  assert.equal(run1.profile.skillScores.adaptability, null);

  // Replaying same mission awards 0 duplicate XP
  const run2 = completeMissionAndAwardXp(run1.profile, ready, 150, FIRST_SHOP_MISSION.skillIds);
  assert.equal(run2.xpNewlyAwarded, 0);
  assert.equal(run2.profile.xp, 150);

  // Completing lab prototype awards once & does not fake Practitioner stage
  const lab1 = completeLabPrototype(run2.profile, 'pj_proto_1', 40);
  assert.equal(lab1.xpNewlyAwarded, 40);
  assert.equal(lab1.profile.xp, 190);
  assert.equal(lab1.profile.masteryStage, 'simulator');
  const lab2 = completeLabPrototype(lab1.profile, 'pj_proto_1', 40);
  assert.equal(lab2.xpNewlyAwarded, 0);

  // Logging separate real-world practice advances to Practitioner
  const withRealWorld = addRealWorldPracticeLog(lab2.profile, {
    skillId: 'U1-S01',
    title: { bn: 'পরিবারে অনুশীলন', en: 'Family practice' },
    notes: 'Practised polite follow-up questions',
    selfReflection: 'Felt calm and clear',
    supervisionConfirmed: true,
  });
  assert.equal(withRealWorld.realWorldPractice.length, 1);
  assert.equal(withRealWorld.masteryStage, 'practitioner');
});
