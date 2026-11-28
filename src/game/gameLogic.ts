import { MISSION_ORDER, MISSIONS } from './curriculum';
import type {
  InteractableChallenge,
  MissionDefinition,
  MissionId,
  PlayerProgress,
  RunStats,
  WalkableZone,
} from './types';

export const MAX_HEARTS = 3;
export const INTERACT_RADIUS = 3.8;
export const PICKUP_RADIUS = 1.75;
export const PORTAL_RADIUS = 2.75;

export function createInitialProgress(): PlayerProgress {
  return {
    highestUnlockedMission: 1,
    missions: {
      1: { completed: false, bestScore: 0, crystalsEarned: 0, bestTimeSeconds: null },
      2: { completed: false, bestScore: 0, crystalsEarned: 0, bestTimeSeconds: null },
      3: { completed: false, bestScore: 0, crystalsEarned: 0, bestTimeSeconds: null },
      4: { completed: false, bestScore: 0, crystalsEarned: 0, bestTimeSeconds: null },
      5: { completed: false, bestScore: 0, crystalsEarned: 0, bestTimeSeconds: null },
    },
  };
}

export function isMissionUnlocked(progress: PlayerProgress, missionId: MissionId): boolean {
  return missionId <= progress.highestUnlockedMission;
}

export function recordMissionVictory(
  progress: PlayerProgress,
  stats: RunStats,
): PlayerProgress {
  const prev = progress.missions[stats.missionId];
  const nextHighest: MissionId =
    stats.missionId < 5
      ? (Math.max(progress.highestUnlockedMission, stats.missionId + 1) as MissionId)
      : progress.highestUnlockedMission;

  return {
    highestUnlockedMission: nextHighest,
    missions: {
      ...progress.missions,
      [stats.missionId]: {
        completed: true,
        bestScore: Math.max(prev.bestScore, stats.score),
        crystalsEarned: Math.max(prev.crystalsEarned, stats.crystalsCollected),
        bestTimeSeconds:
          prev.bestTimeSeconds === null
            ? stats.elapsedSeconds
            : Math.min(prev.bestTimeSeconds, stats.elapsedSeconds),
      },
    },
  };
}

export function countTotalProgressCrystals(progress: PlayerProgress): {
  earned: number;
  possible: number;
} {
  let earned = 0;
  let possible = 0;
  for (const id of MISSION_ORDER) {
    earned += progress.missions[id].crystalsEarned;
    possible += getTotalCrystalsForMission(MISSIONS[id]);
  }
  return { earned, possible };
}

export function getTotalCrystalsForMission(mission: MissionDefinition): number {
  const challengeCrystals = mission.challenges.reduce(
    (sum, item) => sum + item.crystalReward,
    0,
  );
  return challengeCrystals + mission.bonusCrystals.length;
}

export function isInsideZone(x: number, z: number, zone: WalkableZone, margin = 0.6): boolean {
  return (
    x >= zone.minX + margin &&
    x <= zone.maxX - margin &&
    z >= zone.minZ + margin &&
    z <= zone.maxZ - margin
  );
}

export function clampPlayerToZones(
  prevX: number,
  prevZ: number,
  nextX: number,
  nextZ: number,
  zones: WalkableZone[],
): { x: number; z: number } {
  const insideBoth = zones.some((zone) => isInsideZone(nextX, nextZ, zone));
  if (insideBoth) {
    return { x: nextX, z: nextZ };
  }

  // Try sliding along X only
  const slideX = zones.some((zone) => isInsideZone(nextX, prevZ, zone));
  if (slideX) {
    return { x: nextX, z: prevZ };
  }

  // Try sliding along Z only
  const slideZ = zones.some((zone) => isInsideZone(prevX, nextZ, zone));
  if (slideZ) {
    return { x: prevX, z: nextZ };
  }

  return { x: prevX, z: prevZ };
}

export function distance2D(ax: number, az: number, bx: number, bz: number): number {
  const dx = ax - bx;
  const dz = az - bz;
  return Math.hypot(dx, dz);
}

export function findNearestUnsolvedChallenge(
  playerX: number,
  playerZ: number,
  challenges: InteractableChallenge[],
  solvedIds: Set<string>,
  maxRadius = INTERACT_RADIUS,
): InteractableChallenge | null {
  let closest: InteractableChallenge | null = null;
  let bestDist = maxRadius;

  for (const ch of challenges) {
    if (solvedIds.has(ch.id)) continue;
    const dist = distance2D(playerX, playerZ, ch.position.x, ch.position.z);
    if (dist <= bestDist) {
      bestDist = dist;
      closest = ch;
    }
  }
  return closest;
}

export function isPortalUnlocked(
  mission: MissionDefinition,
  solvedIds: Set<string>,
): boolean {
  return mission.challenges.every((ch) => solvedIds.has(ch.id));
}

export interface ChallengeEvaluationResult {
  isCorrect: boolean;
  feedback: string;
  crystalDelta: number;
  scoreDelta: number;
  heartDelta: number;
  remainingHearts: number;
  triggersDefeat: boolean;
}

export function evaluateChallengeChoice(
  challenge: InteractableChallenge,
  optionId: string,
  currentHearts: number,
): ChallengeEvaluationResult {
  const option = challenge.options.find((opt) => opt.id === optionId);
  if (!option) {
    return {
      isCorrect: false,
      feedback: 'Pilihan tidak ditemukan.',
      crystalDelta: 0,
      scoreDelta: 0,
      heartDelta: 0,
      remainingHearts: currentHearts,
      triggersDefeat: false,
    };
  }

  if (option.isCorrect) {
    return {
      isCorrect: true,
      feedback: option.feedback,
      crystalDelta: challenge.crystalReward,
      scoreDelta: 150 * challenge.crystalReward,
      heartDelta: 0,
      remainingHearts: currentHearts,
      triggersDefeat: false,
    };
  }

  const nextHearts = Math.max(0, currentHearts - 1);
  return {
    isCorrect: false,
    feedback: option.feedback,
    crystalDelta: 0,
    scoreDelta: 0,
    heartDelta: -1,
    remainingHearts: nextHearts,
    triggersDefeat: nextHearts <= 0,
  };
}

export function formatDuration(seconds: number): string {
  const clamped = Math.max(0, Math.round(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
