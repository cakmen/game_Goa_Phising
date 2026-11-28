export type GameState = 'title' | 'dashboard' | 'playing' | 'paused' | 'gameover';

export type MissionId = 1 | 2 | 3 | 4 | 5;

export interface ChallengeOption {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface InteractableChallenge {
  id: string;
  missionId: MissionId;
  title: string;
  category: 'message' | 'link' | 'secret' | 'verify' | 'boss';
  sender: string;
  previewText: string;
  question: string;
  options: ChallengeOption[];
  position: { x: number; z: number };
  crystalReward: number;
  hint: string;
}

export interface WorldCrystal {
  id: string;
  position: { x: number; z: number };
}

export interface WorldTrap {
  id: string;
  position: { x: number; z: number };
  radius: number;
  patrolAxis?: 'x' | 'z';
  patrolRange?: number;
  speed?: number;
  label: string;
}

export interface WalkableZone {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface MissionDefinition {
  id: MissionId;
  codeName: string;
  title: string;
  environmentName: string;
  learningFocus: string;
  briefing: string;
  accentColor: string;
  fogColor: string;
  spawnPosition: { x: number; z: number };
  portalPosition: { x: number; z: number };
  walkableZones: WalkableZone[];
  challenges: InteractableChallenge[];
  bonusCrystals: WorldCrystal[];
  traps: WorldTrap[];
  hasBoss?: boolean;
  bossPosition?: { x: number; z: number };
}

export interface LearningTopic {
  id: number;
  title: string;
  summary: string;
  keyPoints: string[];
  exampleGood: string;
  exampleBad: string;
}

export interface MissionProgress {
  completed: boolean;
  bestScore: number;
  crystalsEarned: number;
  bestTimeSeconds: number | null;
}

export interface PlayerProgress {
  highestUnlockedMission: MissionId;
  missions: Record<MissionId, MissionProgress>;
}

export interface RunStats {
  missionId: MissionId;
  outcome: 'victory' | 'defeat';
  score: number;
  crystalsCollected: number;
  totalCrystalsInMission: number;
  challengesSolved: number;
  totalChallenges: number;
  heartsRemaining: number;
  maxHearts: number;
  elapsedSeconds: number;
  mistakesMade: number;
}

export interface HudSnapshot {
  missionId: MissionId;
  missionTitle: string;
  hearts: number;
  maxHearts: number;
  crystals: number;
  totalCrystals: number;
  challengesSolved: number;
  totalChallenges: number;
  portalUnlocked: boolean;
  score: number;
  elapsedSeconds: number;
  nearbyPrompt: string | null;
  nearbyInteractableId: string | null;
  bossHp: number;
  bossMaxHp: number;
  trapWarning: string | null;
}
