import React from 'react';
import { Award, Home, Map, Play, RotateCcw, ShieldAlert, Trophy } from 'lucide-react';
import { MISSIONS } from '../game/curriculum';
import { formatDuration } from '../game/gameLogic';
import type { MissionId, RunStats } from '../game/types';

interface PauseModalProps {
  missionTitle: string;
  onResume: () => void;
  onRestart: () => void;
  onOpenDashboard: () => void;
  onBackToTitle: () => void;
  onReturnHome: () => void;
}

export function PauseModal({
  missionTitle,
  onResume,
  onRestart,
  onOpenDashboard,
  onBackToTitle,
  onReturnHome,
}: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/82">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pause-title"
        className="w-full max-w-md bg-[#0e1733] border border-sky-400/30 rounded-2xl p-6 shadow-2xl text-center"
      >
        <h2 id="pause-title" className="font-display text-2xl font-bold text-white">
          Permainan Dijeda
        </h2>
        <p className="mt-1 text-sm text-sky-300">{missionTitle}</p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Lanjutkan</span>
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#162246] hover:bg-[#1e2d59] text-white border border-slate-600/50 font-semibold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Ulangi Misi</span>
          </button>

          <button
            type="button"
            onClick={onOpenDashboard}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#162246] hover:bg-[#1e2d59] text-white border border-slate-600/50 font-semibold text-sm cursor-pointer"
          >
            <Map className="w-4 h-4" aria-hidden="true" />
            <span>Peta Perjalanan</span>
          </button>

          <button
            type="button"
            onClick={onBackToTitle}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0b1124] hover:bg-[#131d3b] text-slate-300 border border-slate-700 font-semibold text-sm cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Menu Utama</span>
          </button>

          <button
            type="button"
            onClick={onReturnHome}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-transparent hover:bg-[#162246] text-sky-300 border border-sky-400/30 font-semibold text-xs cursor-pointer"
          >
            <span>Kembali ke Beranda (Lumi)</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface OutcomeModalProps {
  stats: RunStats;
  onNextMission: (nextId: MissionId) => void;
  onRetry: () => void;
  onOpenDashboard: () => void;
  onReturnHome: () => void;
}

export function OutcomeModal({
  stats,
  onNextMission,
  onRetry,
  onOpenDashboard,
  onReturnHome,
}: OutcomeModalProps) {
  const mission = MISSIONS[stats.missionId];
  const isVictory = stats.outcome === 'victory';
  const isFinalClear = isVictory && stats.missionId === 5;
  const nextId = stats.missionId < 5 ? ((stats.missionId + 1) as MissionId) : null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/86 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="outcome-title"
        className="w-full max-w-lg bg-[#0e1733] border border-sky-400/35 rounded-2xl p-6 md:p-8 shadow-2xl text-center my-auto"
      >
        <div className="mx-auto w-14 h-14 rounded-2xl flex items-center justify-center bg-[#162246] border border-slate-600/50">
          {isFinalClear ? (
            <Trophy className="w-8 h-8 text-amber-400" aria-hidden="true" />
          ) : isVictory ? (
            <Award className="w-8 h-8 text-emerald-400" aria-hidden="true" />
          ) : (
            <ShieldAlert className="w-8 h-8 text-orange-400" aria-hidden="true" />
          )}
        </div>

        <h2 id="outcome-title" className="mt-4 font-display text-2xl md:text-3xl font-bold text-white">
          {isFinalClear
            ? 'Dunia Digital Terselamatkan!'
            : isVictory
              ? `${mission.codeName} Berhasil!`
              : 'Perisai Digital Habis'}
        </h2>

        <p className="mt-2 text-sm text-slate-300 leading-relaxed">
          {isFinalClear
            ? 'Kamu berhasil mengalahkan Raja Phishing dan menguasai seluruh pertahanan keamanan digital!'
            : isVictory
              ? `Kamu menaklukkan ${mission.title} (${mission.learningFocus}).`
              : `Jangan menyerah! Pelajari kembali ciri-ciri phishing di ${mission.title} dan coba lagi.`}
        </p>

        {/* Mastery / Progress Metrics */}
        <div className="mt-6 grid grid-cols-3 gap-3 text-left">
          <div className="rounded-xl bg-[#090f22] border border-slate-700/60 p-3">
            <div className="text-xs text-slate-400">Kristal</div>
            <div className="mt-1 font-display text-xl font-bold text-sky-300 tabular-nums">
              {stats.crystalsCollected}/{stats.totalCrystalsInMission}
            </div>
          </div>

          <div className="rounded-xl bg-[#090f22] border border-slate-700/60 p-3">
            <div className="text-xs text-slate-400">Skor</div>
            <div className="mt-1 font-display text-xl font-bold text-white tabular-nums">
              {stats.score}
            </div>
          </div>

          <div className="rounded-xl bg-[#090f22] border border-slate-700/60 p-3">
            <div className="text-xs text-slate-400">Waktu</div>
            <div className="mt-1 font-display text-xl font-bold text-white tabular-nums">
              {formatDuration(stats.elapsedSeconds)}
            </div>
          </div>
        </div>

        <div className="mt-3 text-xs text-slate-400 tabular-nums">
          Tantangan Selesai: {stats.challengesSolved}/{stats.totalChallenges} · Perisai Tersisa: {stats.heartsRemaining}/{stats.maxHearts}
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          {isVictory && nextId ? (
            <button
              type="button"
              data-start="true"
              onClick={() => onNextMission(nextId)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Lanjut ke Misi {nextId}</span>
            </button>
          ) : (
            <button
              type="button"
              data-start="true"
              onClick={onRetry}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>{isFinalClear ? 'Mainkan Ulang Misi 5' : 'Coba Lagi'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenDashboard}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#162246] hover:bg-[#1e2d59] text-white border border-slate-600/50 font-semibold text-sm cursor-pointer"
          >
            <Map className="w-4 h-4" aria-hidden="true" />
            <span>Peta Perjalanan</span>
          </button>

          <button
            type="button"
            onClick={onReturnHome}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0b1124] hover:bg-[#162246] text-sky-300 border border-sky-400/35 font-semibold text-sm cursor-pointer"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function ReturnHomeHelpModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#070b18]/86">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="return-home-title"
        className="w-full max-w-md bg-[#0e1733] border border-sky-400/35 rounded-2xl p-6 shadow-2xl"
      >
        <h2 id="return-home-title" className="font-display text-xl font-bold text-white">
          Kembali ke Halaman Lumi
        </h2>
        <p className="mt-3 text-sm text-slate-200 leading-relaxed">
          Browser membatasi penutupan tab otomatis karena halaman ini dibuka terpisah. Jika Lumi
          (Stage 3 / Game Map) masih terbuka di tab sebelumnya, cukup{' '}
          <strong className="text-sky-300">tutup tab game ini</strong> atau klik tab Lumi Anda
          untuk langsung kembali ke posisi misi terakhir tanpa mengulang dari awal.
        </p>
        <div className="mt-3 rounded-xl bg-[#090f22] border border-slate-700/60 p-3.5 text-xs text-slate-300 leading-relaxed">
          <strong className="text-white block mb-1">Tips Tautan di Lumi:</strong>
          Atur tautan di Lumi agar dibuka di <strong>tab/jendela baru</strong> (supaya Game Map
          Lumi tetap terbuka), atau tambahkan <code className="text-sky-300">?home=URL_LUMI</code>{' '}
          di akhir tautan.
        </div>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}
