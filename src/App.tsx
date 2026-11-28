import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChallengeModal } from './components/ChallengeModal';
import { GameHud } from './components/GameHud';
import { CurriculumModal, GuideModal } from './components/InfoModals';
import { MissionDashboard } from './components/MissionDashboard';
import { OutcomeModal, PauseModal, ReturnHomeHelpModal } from './components/OutcomeModals';
import { TitleScreen } from './components/TitleScreen';
import { CaveEngine } from './game/CaveEngine';
import { MISSIONS } from './game/curriculum';
import {
  MAX_HEARTS,
  createInitialProgress,
  evaluateChallengeChoice,
  getTotalCrystalsForMission,
  isMissionUnlocked,
  recordMissionVictory,
} from './game/gameLogic';
import { navigateToExternalHome, persistHomeParamIfPresent } from './game/navigation';
import { soundEngine } from './game/sound';
import type {
  GameState,
  HudSnapshot,
  InteractableChallenge,
  MissionId,
  PlayerProgress,
  RunStats,
} from './game/types';

const STORAGE_KEY = 'gua_phishing_progress_v1';

function loadSavedProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as PlayerProgress;
    if (parsed && parsed.missions && parsed.highestUnlockedMission) {
      return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return createInitialProgress();
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<CaveEngine | null>(null);

  const [gameState, setGameState] = useState<GameState>(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1' ? 'playing' : 'title';
  });
  const [progress, setProgress] = useState<PlayerProgress>(() => loadSavedProgress());
  const [activeMissionId, setActiveMissionId] = useState<MissionId>(1);
  const [showGuide, setShowGuide] = useState(false);
  const [showCurriculum, setShowCurriculum] = useState(false);
  const [showReturnHelp, setShowReturnHelp] = useState(false);
  const [activeChallenge, setActiveChallenge] = useState<InteractableChallenge | null>(null);
  const [runOutcome, setRunOutcome] = useState<RunStats | null>(null);
  const [muted, setMuted] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [briefingVisible, setBriefingVisible] = useState(false);

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    missionId: 1,
    missionTitle: `${MISSIONS[1].codeName}: ${MISSIONS[1].title}`,
    hearts: MAX_HEARTS,
    maxHearts: MAX_HEARTS,
    crystals: 0,
    totalCrystals: getTotalCrystalsForMission(MISSIONS[1]),
    challengesSolved: 0,
    totalChallenges: MISSIONS[1].challenges.length,
    portalUnlocked: false,
    score: 0,
    elapsedSeconds: 0,
    nearbyPrompt: null,
    nearbyInteractableId: null,
    bossHp: 3,
    bossMaxHp: 3,
    trapWarning: null,
  }));

  const toastTimerRef = useRef<number | null>(null);
  const briefingTimerRef = useRef<number | null>(null);
  const hudHeartsRef = useRef(MAX_HEARTS);
  hudHeartsRef.current = hud.hearts;

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  }, []);

  // Sync body dataset.state for accessibility and testability
  useEffect(() => {
    document.body.dataset.state = gameState;
    engineRef.current?.setGameState(gameState);
  }, [gameState]);

  useEffect(() => {
    engineRef.current?.setChallengeModalOpen(Boolean(activeChallenge));
  }, [activeChallenge]);

  // Persist progress
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage errors
    }
  }, [progress]);

  // Mount Three.js engine once
  useEffect(() => {
    persistHomeParamIfPresent();
    const mount = canvasMountRef.current;
    if (!mount) return;

    const engine = new CaveEngine(mount, {
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
      },
      onOpenChallenge: (challenge) => {
        setActiveChallenge(challenge);
      },
      onMissionEnd: (stats) => {
        setActiveChallenge(null);
        setRunOutcome(stats);
        setGameState('gameover');
        if (stats.outcome === 'victory') {
          setProgress((prev) => recordMissionVictory(prev, stats));
        }
      },
      onCrystalToast: (msg) => {
        showToast(msg);
      },
    });
    engineRef.current = engine;

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startMission(1);
    }

    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (briefingTimerRef.current) window.clearTimeout(briefingTimerRef.current);
      engine.dispose();
      engineRef.current = null;
    };
  }, [showToast]);

  const launchMission = useCallback((missionId: MissionId) => {
    if (!isMissionUnlocked(progress, missionId)) return;
    setActiveMissionId(missionId);
    setRunOutcome(null);
    setActiveChallenge(null);
    setShowGuide(false);
    setShowCurriculum(false);
    setGameState('playing');
    engineRef.current?.startMission(missionId);

    setBriefingVisible(true);
    if (briefingTimerRef.current) window.clearTimeout(briefingTimerRef.current);
    briefingTimerRef.current = window.setTimeout(() => {
      setBriefingVisible(false);
    }, 6500);
  }, [progress]);

  const handleContinueAdventure = useCallback(() => {
    launchMission(progress.highestUnlockedMission);
  }, [launchMission, progress.highestUnlockedMission]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundEngine.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleReturnHome = useCallback(() => {
    const navigated = navigateToExternalHome();
    if (!navigated) {
      setShowReturnHelp(true);
    }
  }, []);

  // Global keyboard shortcuts (Pause Esc/P, Mute M)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyM') {
        handleToggleMute();
        return;
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (activeChallenge) {
          if (e.code === 'Escape') setActiveChallenge(null);
          return;
        }
        if (showGuide) {
          setShowGuide(false);
          return;
        }
        if (showCurriculum) {
          setShowCurriculum(false);
          return;
        }
        if (gameState === 'playing') {
          setGameState('paused');
        } else if (gameState === 'paused') {
          setGameState('playing');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeChallenge, gameState, handleToggleMute, showCurriculum, showGuide]);

  const handleChallengeOption = useCallback(
    (optionId: string) => {
      if (!activeChallenge) {
        return evaluateChallengeChoice(MISSIONS[1].challenges[0], optionId, hudHeartsRef.current);
      }
      const res = evaluateChallengeChoice(activeChallenge, optionId, hudHeartsRef.current);
      engineRef.current?.applyChallengeResult(
        activeChallenge.id,
        res.isCorrect,
        res.crystalDelta,
        res.scoreDelta,
        res.remainingHearts,
        res.triggersDefeat,
      );
      return res;
    },
    [activeChallenge],
  );

  const activeMission = MISSIONS[activeMissionId];

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0b1124]">
      {/* Dedicated WebGL Canvas Container */}
      <div
        ref={canvasMountRef}
        data-testid="game-canvas-container"
        className="fixed inset-0 z-0"
      />

      {/* Title Screen */}
      {gameState === 'title' && (
        <TitleScreen
          onStart={() => setGameState('dashboard')}
          onOpenGuide={() => setShowGuide(true)}
          onOpenCurriculum={() => setShowCurriculum(true)}
          onReturnHome={handleReturnHome}
          hasActiveModal={showGuide || showCurriculum}
        />
      )}

      {/* Journey Map Dashboard */}
      {gameState === 'dashboard' && (
        <MissionDashboard
          progress={progress}
          onSelectMission={launchMission}
          onContinueAdventure={handleContinueAdventure}
          onBackToTitle={() => setGameState('title')}
          onReturnHome={handleReturnHome}
          onOpenCurriculum={() => setShowCurriculum(true)}
        />
      )}

      {/* Playing HUD */}
      {gameState === 'playing' && (
        <>
          <GameHud
            hud={hud}
            muted={muted}
            toastMessage={toastMessage}
            onToggleMute={handleToggleMute}
            onPause={() => setGameState('paused')}
            onOpenMap={() => setGameState('dashboard')}
            onInteract={() => engineRef.current?.triggerInteract()}
            onJump={() => engineRef.current?.triggerJump()}
            onVirtualMove={(dx, dz) => engineRef.current?.setVirtualInput(dx, dz)}
          />

          {briefingVisible && !activeChallenge && (
            <div className="fixed top-20 left-1/2 -translate-x-1/2 z-10 w-[min(560px,92vw)] bg-[#0b1124]/92 border border-sky-400/35 rounded-xl px-5 py-3.5 shadow-xl flex items-start justify-between gap-4">
              <div className="text-xs md:text-sm text-slate-200 leading-relaxed">
                <strong className="text-sky-300 font-display">{activeMission.codeName}: {activeMission.title}</strong>
                <p className="mt-1">{activeMission.briefing}</p>
              </div>
              <button
                type="button"
                onClick={() => setBriefingVisible(false)}
                className="text-xs font-semibold text-sky-300 hover:text-sky-200 shrink-0 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          )}
        </>
      )}

      {/* Interactive Phishing Challenge Modal */}
      {gameState === 'playing' && activeChallenge && (
        <ChallengeModal
          challenge={activeChallenge}
          onSelectOption={handleChallengeOption}
          onClose={() => setActiveChallenge(null)}
        />
      )}

      {/* Pause Modal */}
      {gameState === 'paused' && (
        <PauseModal
          missionTitle={`${activeMission.codeName}: ${activeMission.title}`}
          onResume={() => setGameState('playing')}
          onRestart={() => launchMission(activeMissionId)}
          onOpenDashboard={() => setGameState('dashboard')}
          onBackToTitle={() => setGameState('title')}
          onReturnHome={handleReturnHome}
        />
      )}

      {/* Toast message on Title / Dashboard / Pause if needed */}
      {gameState !== 'playing' && toastMessage && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-40 max-w-md w-[90vw] bg-[#0b1124]/95 border border-sky-400/40 rounded-xl px-4 py-3 text-xs sm:text-sm text-sky-100 text-center shadow-2xl">
          {toastMessage}
        </div>
      )}

      {/* Victory / Game Over Modal */}
      {gameState === 'gameover' && runOutcome && (
        <OutcomeModal
          stats={runOutcome}
          onNextMission={(nextId) => {
            // Directly launch next unlocked mission
            setActiveMissionId(nextId);
            setRunOutcome(null);
            setGameState('playing');
            engineRef.current?.startMission(nextId);
          }}
          onRetry={() => launchMission(activeMissionId)}
          onOpenDashboard={() => {
            setRunOutcome(null);
            setGameState('dashboard');
          }}
          onReturnHome={handleReturnHome}
        />
      )}

      {/* Guide & Curriculum Modals */}
      {showGuide && <GuideModal onClose={() => setShowGuide(false)} />}
      {showCurriculum && <CurriculumModal onClose={() => setShowCurriculum(false)} />}
      {showReturnHelp && <ReturnHomeHelpModal onClose={() => setShowReturnHelp(false)} />}
    </div>
  );
}
