import React, { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Map, Pause, ShieldAlert, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { HudSnapshot } from '../game/types';
import { CrystalSvgIcon, HeartSocketIcon } from './GameIcons';

interface GameHudProps {
  hud: HudSnapshot;
  muted: boolean;
  toastMessage: string | null;
  onToggleMute: () => void;
  onPause: () => void;
  onOpenMap: () => void;
  onInteract: () => void;
  onJump: () => void;
  onVirtualMove: (dx: number, dz: number) => void;
}

export function GameHud({
  hud,
  muted,
  toastMessage,
  onToggleMute,
  onPause,
  onOpenMap,
  onInteract,
  onJump,
  onVirtualMove,
}: GameHudProps) {
  const [showTouchPad, setShowTouchPad] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 900 || 'ontouchstart' in window : false,
  );

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-3 md:p-5">
      {/* Top Row: Compact Left Vitals + Optional Boss Bar + Right Utility Icons */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left World-Matched Cluster */}
        <div className="pointer-events-auto bg-[#0b1124]/88 border border-sky-400/25 rounded-xl px-4 py-3 shadow-lg max-w-xs sm:max-w-sm">
          <div className="text-xs font-semibold text-sky-300 tracking-wide truncate">
            {hud.missionTitle}
          </div>

          <div className="mt-2 flex items-center gap-4">
            {/* Vitality Hearts */}
            <div className="flex items-center gap-1" aria-label={`Perisai digital ${hud.hearts} dari ${hud.maxHearts}`}>
              {Array.from({ length: hud.maxHearts }).map((_, idx) => (
                <HeartSocketIcon key={idx} filled={idx < hud.hearts} />
              ))}
            </div>

            {/* Crystal Counter */}
            <div className="flex items-center gap-1.5 tabular-nums text-white font-display font-bold text-lg hud-stroke">
              <CrystalSvgIcon className="w-5 h-5" />
              <span>
                {hud.crystals}/{hud.totalCrystals}
              </span>
            </div>

            {/* Score */}
            <div className="text-xs text-slate-300 tabular-nums">
              <span className="text-slate-400">SKOR </span>
              <span className="font-bold text-white">{hud.score}</span>
            </div>
          </div>

          <div className="mt-2 text-xs text-slate-200">
            {hud.portalUnlocked ? (
              <span className="text-emerald-300 font-semibold">
                Portal Terbuka! Masuki gerbang cahaya di ujung gua.
              </span>
            ) : (
              <span className="tabular-nums">
                Tantangan Selesai: {hud.challengesSolved} / {hud.totalChallenges}
              </span>
            )}
          </div>
        </div>

        {/* Mission 5 Boss Status Bar (Top Center) */}
        {hud.missionId === 5 && (
          <div className="hidden md:flex flex-col items-center bg-[#1b0f2c]/90 border border-orange-400/40 rounded-xl px-5 py-2.5 min-w-[260px]">
            <div className="flex items-center justify-between w-full text-xs font-bold text-orange-300">
              <span>RAJA PHISHING</span>
              <span className="tabular-nums">Perisai {hud.bossHp}/{hud.bossMaxHp}</span>
            </div>
            <div className="mt-1.5 h-2.5 w-full rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-orange-500 transition-all duration-300"
                style={{ width: `${(hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Top-Right Compact Utility Icon Buttons */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              setShowTouchPad((v) => !v);
            }}
            aria-label="Tampilkan atau sembunyikan kontrol sentuh"
            title="Kontrol Sentuh"
            className="px-2.5 h-10 rounded-lg bg-[#0b1124]/88 hover:bg-[#162040] border border-slate-600/50 text-slate-200 text-xs font-semibold cursor-pointer hidden sm:inline-flex items-center"
          >
            Sentuh
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
            title="Suara [M]"
            className="w-10 h-10 rounded-lg bg-[#0b1124]/88 hover:bg-[#162040] border border-slate-600/50 text-slate-100 flex items-center justify-center cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-sky-300" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenMap();
            }}
            aria-label="Buka peta perjalanan misi"
            title="Peta Misi"
            className="w-10 h-10 rounded-lg bg-[#0b1124]/88 hover:bg-[#162040] border border-slate-600/50 text-slate-100 flex items-center justify-center cursor-pointer"
          >
            <Map className="w-4 h-4 text-sky-300" />
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onPause();
            }}
            aria-label="Jeda permainan"
            title="Jeda [P]"
            className="w-10 h-10 rounded-lg bg-[#0b1124]/88 hover:bg-[#162040] border border-slate-600/50 text-slate-100 flex items-center justify-center cursor-pointer"
          >
            <Pause className="w-4 h-4 text-orange-300" />
          </button>
        </div>
      </div>

      {/* Bottom Area: Contextual Prompt, Toasts, & Mobile Touch Pad */}
      <div className="flex flex-col gap-3">
        {/* Fleeting Crystal / Trap Warning Toast */}
        {(toastMessage || hud.trapWarning) && (
          <div className="flex justify-center">
            <div className="bg-[#0b1124]/92 border border-orange-400/40 rounded-xl px-4 py-2 text-xs md:text-sm font-semibold text-orange-200 flex items-center gap-2 shadow-lg">
              {hud.trapWarning ? (
                <>
                  <ShieldAlert className="w-4 h-4 text-orange-400 shrink-0" aria-hidden="true" />
                  <span>Awas {hud.trapWarning}!</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-sky-300 shrink-0" aria-hidden="true" />
                  <span>{toastMessage}</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Proximity Interaction Prompt */}
        {hud.nearbyPrompt && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onInteract();
              }}
              className="pointer-events-auto inline-flex items-center gap-2.5 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm shadow-xl cursor-pointer transition-colors"
            >
              <span className="px-2 py-0.5 rounded bg-slate-950/20 font-mono-code text-xs">E</span>
              <span>Periksa: {hud.nearbyPrompt}</span>
            </button>
          </div>
        )}

        {/* Touch Controls (shown on touch/mobile or when toggled) */}
        {showTouchPad && (
          <div className="flex items-end justify-between gap-4 pt-1">
            {/* Virtual D-Pad */}
            <div className="pointer-events-auto grid grid-cols-3 gap-1.5 w-36">
              <div />
              <button
                type="button"
                aria-label="Maju"
                onPointerDown={() => onVirtualMove(0, -1)}
                onPointerUp={() => onVirtualMove(0, 0)}
                onPointerLeave={() => onVirtualMove(0, 0)}
                className="h-11 rounded-lg bg-[#0e1733]/90 border border-sky-400/30 text-white flex items-center justify-center active:bg-sky-500/40"
              >
                <ArrowUp className="w-5 h-5" />
              </button>
              <div />
              <button
                type="button"
                aria-label="Kiri"
                onPointerDown={() => onVirtualMove(-1, 0)}
                onPointerUp={() => onVirtualMove(0, 0)}
                onPointerLeave={() => onVirtualMove(0, 0)}
                className="h-11 rounded-lg bg-[#0e1733]/90 border border-sky-400/30 text-white flex items-center justify-center active:bg-sky-500/40"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Mundur"
                onPointerDown={() => onVirtualMove(0, 1)}
                onPointerUp={() => onVirtualMove(0, 0)}
                onPointerLeave={() => onVirtualMove(0, 0)}
                className="h-11 rounded-lg bg-[#0e1733]/90 border border-sky-400/30 text-white flex items-center justify-center active:bg-sky-500/40"
              >
                <ArrowDown className="w-5 h-5" />
              </button>
              <button
                type="button"
                aria-label="Kanan"
                onPointerDown={() => onVirtualMove(1, 0)}
                onPointerUp={() => onVirtualMove(0, 0)}
                onPointerLeave={() => onVirtualMove(0, 0)}
                className="h-11 rounded-lg bg-[#0e1733]/90 border border-sky-400/30 text-white flex items-center justify-center active:bg-sky-500/40"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="pointer-events-auto flex items-center gap-2.5">
              {hud.nearbyPrompt && (
                <button
                  type="button"
                  onClick={onInteract}
                  className="h-12 px-4 rounded-xl bg-sky-500 text-slate-950 font-display font-bold text-sm"
                >
                  Periksa
                </button>
              )}
              <button
                type="button"
                onPointerDown={onJump}
                className="h-12 px-5 rounded-xl bg-orange-500 text-slate-950 font-display font-bold text-sm"
              >
                Lompat
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
