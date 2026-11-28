import React from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Home, Lock, Play } from 'lucide-react';
import { MISSION_ORDER, MISSIONS } from '../game/curriculum';
import {
  countTotalProgressCrystals,
  formatDuration,
  getTotalCrystalsForMission,
  isMissionUnlocked,
} from '../game/gameLogic';
import type { MissionId, PlayerProgress } from '../game/types';
import { CrystalSvgIcon } from './GameIcons';

interface MissionDashboardProps {
  progress: PlayerProgress;
  onSelectMission: (id: MissionId) => void;
  onContinueAdventure: () => void;
  onBackToTitle: () => void;
  onReturnHome: () => void;
  onOpenCurriculum: () => void;
}

export function MissionDashboard({
  progress,
  onSelectMission,
  onContinueAdventure,
  onBackToTitle,
  onReturnHome,
  onOpenCurriculum,
}: MissionDashboardProps) {
  const completedCount = MISSION_ORDER.filter((id) => progress.missions[id].completed).length;
  const crystalTotals = countTotalProgressCrystals(progress);
  const progressPct = Math.round((completedCount / MISSION_ORDER.length) * 100);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center p-4 md:p-8 bg-[#070b18]/80 overflow-y-auto">
      <main className="w-full max-w-5xl bg-[#0e1630]/96 border border-sky-400/25 rounded-2xl p-6 md:p-8 shadow-2xl my-auto">
        {/* Top Summary Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 border-b border-slate-700/60">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
              Peta Perjalanan Gua Phishing
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-slate-300">
              <span className="tabular-nums">{completedCount} dari 5 Misi Selesai ({progressPct}%)</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 tabular-nums text-sky-300 font-semibold">
                <CrystalSvgIcon className="w-4 h-4" />
                {crystalTotals.earned} / {crystalTotals.possible} Kristal Keamanan
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenCurriculum}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#162244] hover:bg-[#1e2d59] text-slate-100 border border-slate-600/50 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>Materi Phishing</span>
            </button>

            <button
              type="button"
              onClick={onBackToTitle}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#162244] hover:bg-[#1e2d59] text-slate-200 border border-slate-600/50 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>KEMBALI KE MENU UTAMA</span>
            </button>

            <button
              type="button"
              onClick={onReturnHome}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#162244] hover:bg-[#1e2d59] text-sky-200 border border-sky-400/35 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Home className="w-4 h-4 text-sky-300" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </button>
          </div>
        </div>

        {/* Progress Track */}
        <div className="mt-5 mb-6">
          <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-sky-400 transition-all duration-300"
              style={{ width: `${Math.max(8, progressPct)}%` }}
            />
          </div>
        </div>

        {/* 5 Sequential Mission Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MISSION_ORDER.map((id) => {
            const mission = MISSIONS[id];
            const stats = progress.missions[id];
            const unlocked = isMissionUnlocked(progress, id);
            const maxCrystals = getTotalCrystalsForMission(mission);

            return (
              <button
                key={id}
                type="button"
                disabled={!unlocked}
                onClick={() => onSelectMission(id)}
                className={`text-left rounded-xl p-5 border transition-colors flex flex-col justify-between gap-4 ${
                  unlocked
                    ? 'bg-[#131e3d] hover:bg-[#192852] border-sky-400/35 cursor-pointer'
                    : 'bg-[#0b1227] border-slate-800 opacity-65 cursor-not-allowed'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                    <span style={{ color: unlocked ? mission.accentColor : '#64748b' }}>
                      {mission.codeName} · {mission.environmentName}
                    </span>
                    {stats.completed ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Selesai
                      </span>
                    ) : unlocked ? (
                      <span className="text-sky-300">Tersedia</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        Terkunci
                      </span>
                    )}
                  </div>

                  <h2 className="mt-2 font-display text-lg font-bold text-white">
                    {mission.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-300 leading-snug">
                    Fokus: {mission.learningFocus}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-700/50 flex items-center justify-between text-xs text-slate-300 tabular-nums">
                  <span>
                    Kristal: {stats.crystalsEarned}/{maxCrystals}
                  </span>
                  <span>
                    {stats.bestTimeSeconds !== null
                      ? `Tercepat ${formatDuration(stats.bestTimeSeconds)}`
                      : unlocked
                        ? 'Klik untuk Mulai'
                        : `Selesaikan Misi ${id - 1}`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Primary Continue Action */}
        <div className="mt-6 pt-5 border-t border-slate-700/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-slate-300">
            Misi berikutnya terbuka secara berurutan setelah kamu menyelesaikan misi sebelumnya.
          </p>
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onContinueAdventure();
            }}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-display font-bold text-sm md:text-base tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-5 h-5 fill-current" aria-hidden="true" />
            <span>LANJUTKAN PETUALANGAN</span>
          </button>
        </div>
      </main>
    </div>
  );
}
