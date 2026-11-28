import React, { useState } from 'react';
import { BookOpen, Check, ShieldAlert, Terminal, X } from 'lucide-react';
import { LEARNING_TOPICS } from '../game/curriculum';

export function GuideModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/84 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
        className="w-full max-w-2xl bg-[#0e1733] border border-sky-400/30 rounded-2xl p-6 md:p-7 shadow-2xl my-auto"
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-700/60">
          <h2 id="guide-title" className="font-display text-2xl font-bold text-white">
            Petunjuk Bermain Gua Phishing
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup petunjuk"
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-5 text-sm text-slate-200 leading-relaxed">
          <div>
            <h3 className="font-display font-bold text-sky-300 text-base">1. Tujuan Petualangan</h3>
            <p className="mt-1">
              Jelajahi 5 area gua 3D secara berurutan, hindari jebakan digital berwarna merah-oranye,
              kumpulkan Kristal Keamanan, dan selesaikan setiap tablet atau terminal tantangan untuk
              membuka gerbang menuju sarang Raja Phishing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#090f22] border border-slate-700/60 p-4">
              <h4 className="font-bold text-white">Kontrol Komputer / Laptop</h4>
              <ul className="mt-2 space-y-1.5 text-slate-300">
                <li><strong className="text-sky-300">W A S D / Panah</strong> : Berjalan</li>
                <li><strong className="text-sky-300">Spasi</strong> : Melompati jebakan</li>
                <li><strong className="text-sky-300">E atau Klik</strong> : Periksa pesan / terminal</li>
                <li><strong className="text-sky-300">P atau Esc</strong> : Jeda permainan</li>
              </ul>
            </div>

            <div className="rounded-xl bg-[#090f22] border border-slate-700/60 p-4">
              <h4 className="font-bold text-white">Kontrol Layar Sentuh (HP/Tablet)</h4>
              <ul className="mt-2 space-y-1.5 text-slate-300">
                <li>Gunakan tombol arah di kiri bawah untuk berjalan.</li>
                <li>Ketuk <strong className="text-orange-300">Lompat</strong> di kanan bawah untuk melompat.</li>
                <li>Ketuk <strong className="text-sky-300">Periksa</strong> saat berada di dekat objek.</li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl bg-[#090f22] border border-slate-700/60 p-4">
            <div className="flex items-center gap-2 font-bold text-white">
              <Terminal className="w-4 h-4 text-sky-400" aria-hidden="true" />
              <span>Menjalankan di Server Lokal</span>
            </div>
            <p className="mt-1.5 text-xs md:text-sm text-slate-300">
              Untuk menjalankan game ini secara lokal dari folder proyek, pasang dependensi lalu jalankan server lokal:
              <code className="block mt-2 p-2.5 rounded-lg bg-slate-900 text-sky-300 font-mono-code text-xs">
                npm install &amp;&amp; npm run dev
              </code>
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
          >
            Siap Menjelajah
          </button>
        </div>
      </div>
    </div>
  );
}

export function CurriculumModal({ onClose }: { onClose: () => void }) {
  const [activeId, setActiveId] = useState(1);
  const activeTopic = LEARNING_TOPICS.find((t) => t.id === activeId) ?? LEARNING_TOPICS[0];

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b18]/84 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="curriculum-title"
        className="w-full max-w-4xl bg-[#0e1733] border border-sky-400/30 rounded-2xl p-6 md:p-7 shadow-2xl my-auto"
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-700/60">
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-5 h-5 text-sky-400" aria-hidden="true" />
            <h2 id="curriculum-title" className="font-display text-xl md:text-2xl font-bold text-white">
              Materi Keamanan Digital: Mengenal Phishing
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup materi"
            className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Topic Selector List */}
          <div className="md:col-span-5 flex flex-col gap-1.5">
            {LEARNING_TOPICS.map((topic) => (
              <button
                key={topic.id}
                type="button"
                onClick={() => setActiveId(topic.id)}
                className={`text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  topic.id === activeId
                    ? 'bg-sky-500 text-slate-950'
                    : 'bg-[#131e3d] hover:bg-[#1a2952] text-slate-200'
                }`}
              >
                0{topic.id}. {topic.title}
              </button>
            ))}
          </div>

          {/* Topic Detail */}
          <div className="md:col-span-7 bg-[#090f22] border border-slate-700/60 rounded-xl p-5 flex flex-col justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-bold text-white">
                {activeTopic.title}
              </h3>
              <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                {activeTopic.summary}
              </p>

              <ul className="mt-4 space-y-2 text-sm text-slate-300">
                {activeTopic.keyPoints.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-sky-400 font-bold mt-0.5">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-800">
              <div className="rounded-lg bg-emerald-950/50 border border-emerald-500/30 p-3 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Contoh Aman</span>
                </div>
                <p className="mt-1 text-slate-200 leading-relaxed">{activeTopic.exampleGood}</p>
              </div>

              <div className="rounded-lg bg-orange-950/50 border border-orange-500/30 p-3 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-orange-300">
                  <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Waspada Phishing</span>
                </div>
                <p className="mt-1 text-slate-200 leading-relaxed">{activeTopic.exampleBad}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-display font-bold text-sm cursor-pointer"
          >
            Tutup Materi
          </button>
        </div>
      </div>
    </div>
  );
}
