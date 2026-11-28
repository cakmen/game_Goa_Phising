import React, { useEffect } from 'react';
import { BookOpen, Compass, HelpCircle, Home } from 'lucide-react';
import { TitleEmblemSvg } from './GameIcons';

interface TitleScreenProps {
  onStart: () => void;
  onOpenGuide: () => void;
  onOpenCurriculum: () => void;
  onReturnHome: () => void;
  hasActiveModal: boolean;
}

export function TitleScreen({
  onStart,
  onOpenGuide,
  onOpenCurriculum,
  onReturnHome,
  hasActiveModal,
}: TitleScreenProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (hasActiveModal) return;
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [hasActiveModal, onStart]);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-4 sm:p-6 md:p-12">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 md:gap-6">
        {/* Top-Right Return to Lumi / External Home Button */}
        <div className="order-first md:order-last flex justify-end">
          <button
            type="button"
            onClick={onReturnHome}
            className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0b1124]/90 hover:bg-[#162246] text-slate-100 border border-sky-400/30 font-semibold text-sm shadow-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Home className="w-4 h-4 text-sky-300" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>

        {/* Upper-Left Negative Space Title & Primary Actions */}
        <div className="max-w-xl pointer-events-auto bg-[#0b1124]/82 border border-sky-400/25 rounded-2xl p-5 sm:p-6 md:p-8 shadow-2xl">
          <TitleEmblemSvg />

          <p className="mt-3 text-sm md:text-base text-slate-200 leading-relaxed max-w-md">
            Raja Phishing menyamar di kedalaman gua digital untuk mencuri kata sandi dan kode rahasia.
            Kumpulkan Kristal Keamanan dan buka gerbang penyelamatan!
          </p>

          <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap gap-3">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onStart();
              }}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-base tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <Compass className="w-5 h-5" aria-hidden="true" />
              <span>MULAI PETUALANGAN</span>
            </button>

            <button
              type="button"
              onClick={onOpenGuide}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#162040] hover:bg-[#1e2c56] text-slate-100 border border-slate-600/50 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <HelpCircle className="w-4 h-4 text-orange-400" aria-hidden="true" />
              <span>PETUNJUK</span>
            </button>

            <button
              type="button"
              onClick={onOpenCurriculum}
              className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#162040] hover:bg-[#1e2c56] text-slate-100 border border-slate-600/50 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>MATERI PHISHING</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Safe-Margin Flat Control Hint */}
      <div className="flex justify-center">
        <p className="text-xs md:text-sm text-slate-200/90 hud-stroke tracking-wide text-center">
          WASD / Panah Bergerak · Spasi Lompat · E / Klik Periksa Objek · P / Esc Jeda
        </p>
      </div>
    </div>
  );
}
