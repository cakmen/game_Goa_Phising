import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS } from './curriculum';
import {
  clampPlayerToZones,
  countTotalProgressCrystals,
  createInitialProgress,
  evaluateChallengeChoice,
  findNearestUnsolvedChallenge,
  formatDuration,
  getTotalCrystalsForMission,
  isMissionUnlocked,
  isPortalUnlocked,
  recordMissionVictory,
} from './gameLogic';

test('initial progress unlocks only Mission 1 and locks Missions 2-5', () => {
  const progress = createInitialProgress();
  assert.equal(isMissionUnlocked(progress, 1), true);
  assert.equal(isMissionUnlocked(progress, 2), false);
  assert.equal(isMissionUnlocked(progress, 3), false);
  assert.equal(isMissionUnlocked(progress, 4), false);
  assert.equal(isMissionUnlocked(progress, 5), false);
});

test('completing a mission unlocks the next mission sequentially and keeps best stats', () => {
  let progress = createInitialProgress();
  progress = recordMissionVictory(progress, {
    missionId: 1,
    outcome: 'victory',
    score: 550,
    crystalsCollected: 4,
    totalCrystalsInMission: 5,
    challengesSolved: 3,
    totalChallenges: 3,
    heartsRemaining: 3,
    maxHearts: 3,
    elapsedSeconds: 48,
    mistakesMade: 0,
  });

  assert.equal(isMissionUnlocked(progress, 2), true);
  assert.equal(isMissionUnlocked(progress, 3), false);
  assert.equal(progress.missions[1].completed, true);
  assert.equal(progress.missions[1].bestScore, 550);
  assert.equal(progress.missions[1].crystalsEarned, 4);

  const totals = countTotalProgressCrystals(progress);
  assert.equal(totals.earned, 4);
  assert.ok(totals.possible >= 20);
});

test('portal unlocks only after all mission challenges are solved', () => {
  const mission1 = MISSIONS[1];
  const solved = new Set<string>();
  assert.equal(isPortalUnlocked(mission1, solved), false);

  solved.add(mission1.challenges[0].id);
  solved.add(mission1.challenges[1].id);
  assert.equal(isPortalUnlocked(mission1, solved), false);

  solved.add(mission1.challenges[2].id);
  assert.equal(isPortalUnlocked(mission1, solved), true);
});

test('evaluating correct vs wrong answers updates crystals, hearts, and defeat condition', () => {
  const challenge = MISSIONS[1].challenges[0];
  const correctOpt = challenge.options.find((o) => o.isCorrect)!;
  const wrongOpt = challenge.options.find((o) => !o.isCorrect)!;

  const okRes = evaluateChallengeChoice(challenge, correctOpt.id, 3);
  assert.equal(okRes.isCorrect, true);
  assert.equal(okRes.crystalDelta, challenge.crystalReward);
  assert.equal(okRes.heartDelta, 0);
  assert.equal(okRes.triggersDefeat, false);

  const badRes = evaluateChallengeChoice(challenge, wrongOpt.id, 1);
  assert.equal(badRes.isCorrect, false);
  assert.equal(badRes.crystalDelta, 0);
  assert.equal(badRes.remainingHearts, 0);
  assert.equal(badRes.triggersDefeat, true);
});

test('bridge walkable zones prevent walking off the chasm edges while allowing sliding', () => {
  const bridgeZones = MISSIONS[3].walkableZones;
  // Center of bridge is valid
  const valid = clampPlayerToZones(0, 0, 0.5, -1, bridgeZones);
  assert.deepEqual(valid, { x: 0.5, z: -1 });

  // Trying to step off bridge X edge (-3.2) slides along Z only
  const clamped = clampPlayerToZones(2.0, 0, 4.0, -1, bridgeZones);
  assert.equal(clamped.x, 2.0);
  assert.equal(clamped.z, -1);
});

test('nearest interactable skips solved challenges and respects radius', () => {
  const m1 = MISSIONS[1];
  const solved = new Set<string>([m1.challenges[0].id]);
  const ch2 = m1.challenges[1];
  const found = findNearestUnsolvedChallenge(
    ch2.position.x + 1.0,
    ch2.position.z,
    m1.challenges,
    solved,
  );
  assert.equal(found?.id, ch2.id);

  const none = findNearestUnsolvedChallenge(100, 100, m1.challenges, solved);
  assert.equal(none, null);
});

test('total crystals calculation and duration formatting', () => {
  assert.equal(getTotalCrystalsForMission(MISSIONS[5]), 6);
  assert.equal(formatDuration(75), '1:15');
  assert.equal(formatDuration(5), '0:05');
});
