import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Lightbulb, ShieldCheck, X } from 'lucide-react';
import type { ChallengeEvaluationResult } from '../game/gameLogic';
import type { InteractableChallenge } from '../game/types';

interface ChallengeModalProps {
  challenge: InteractableChallenge;
  onSelectOption: (optionId: string) => ChallengeEvaluationResult;
  onClose: () => void;
}

export function ChallengeModal({
  challenge,
  onSelectOption,
  onClose,
}: ChallengeModalProps) {
  const [showHint, setShowHint] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [result, setResult] = useState<ChallengeEvaluationResult | null>(null);

  const handlePick = (optId: string) => {
    if (result?.isCorrect) return;
    setSelectedId(optId);
    const res = onSelectOption(optId);
    setResult(res);
  };

  const categoryLabel: Record<InteractableChallenge['category'], string> = {
    message: 'Analisis Pesan Digital',
    link: 'Pemeriksaan Tautan & Domain',
    secret: 'Perlindungan Sandi & OTP',
    verify: 'Verifikasi & Pemulihan Akun',
    boss: 'Pertarungan Raja Phishing',
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/82 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="challenge-title"
        className="w-full max-w-2xl bg-[#0e1733] border border-sky-400/35 rounded-2xl p-6 md:p-7 shadow-2xl my-auto"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-sky-300">
              {categoryLabel[challenge.category]} · +{challenge.crystalReward} Kristal Keamanan
            </div>
            <h2 id="challenge-title" className="mt-1 font-display text-xl md:text-2xl font-bold text-white">
              {challenge.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup tantangan"
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Digital Message / URL Preview Box */}
        <div className="mt-4 rounded-xl bg-[#090f22] border border-slate-700/70 p-4">
          <div className="text-xs text-slate-400">
            Pengirim: <span className="text-slate-200 font-semibold">{challenge.sender}</span>
          </div>
          <p className="mt-2 text-sm md:text-base text-slate-100 leading-relaxed whitespace-pre-line font-mono-code">
            {challenge.previewText}
          </p>
        </div>

        {/* Question + Hint */}
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <p className="text-sm md:text-base font-semibold text-white">
            {challenge.question}
          </p>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200 cursor-pointer shrink-0"
          >
            <Lightbulb className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{showHint ? 'Sembunyikan Petunjuk' : 'Lihat Petunjuk'}</span>
          </button>
        </div>

        {showHint && (
          <div className="mt-2 rounded-lg bg-amber-500/12 border border-amber-400/30 px-3.5 py-2.5 text-xs md:text-sm text-amber-200">
            Petunjuk: {challenge.hint}
          </div>
        )}

        {/* Answer Options */}
        <div className="mt-4 flex flex-col gap-2.5">
          {challenge.options.map((opt) => {
            const isPicked = selectedId === opt.id;
            let stateClasses = 'bg-[#162246] hover:bg-[#1e2e5c] border-slate-600/60 text-slate-100';
            if (result && isPicked) {
              stateClasses = result.isCorrect
                ? 'bg-emerald-950/80 border-emerald-400 text-emerald-100'
                : 'bg-orange-950/80 border-orange-400 text-orange-100';
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(result?.isCorrect)}
                onClick={() => handlePick(opt.id)}
                className={`text-left rounded-xl border p-3.5 text-sm md:text-base transition-colors cursor-pointer ${stateClasses}`}
              >
                <span className="font-bold uppercase mr-2 text-sky-300">{opt.id}.</span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Educational Feedback */}
        {result && (
          <div
            className={`mt-4 rounded-xl border p-4 ${
              result.isCorrect
                ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-100'
                : 'bg-orange-950/60 border-orange-400/50 text-orange-100'
            }`}
          >
            <div className="flex items-start gap-3">
              {result.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="text-sm leading-relaxed">
                <div className="font-bold">
                  {result.isCorrect
                    ? `Jawaban Benar! +${result.crystalDelta} Kristal Keamanan`
                    : 'Kurang Tepat! -1 Perisai Digital'}
                </div>
                <p className="mt-1 text-slate-200">{result.feedback}</p>
              </div>
            </div>

            <div className="mt-3 flex justify-end">
              {result.isCorrect ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Lanjutkan Petualangan</span>
                </button>
              ) : !result.triggersDefeat ? (
                <span className="text-xs text-orange-200">
                  Pilih jawaban yang tepat di atas untuk melanjutkan.
                </span>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
