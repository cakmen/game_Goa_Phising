import React from 'react';

export function HeartSocketIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" aria-hidden="true">
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={filled ? '#f97316' : 'rgba(15, 23, 42, 0.85)'}
        stroke={filled ? '#fed7aa' : '#475569'}
        strokeWidth="1.8"
      />
      {filled && (
        <path
          d="M7.5 5.6c-1.5 0-2.7 1.1-2.8 2.6"
          stroke="#fff7ed"
          strokeWidth="1.4"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </svg>
  );
}

export function CrystalSvgIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <polygon
        points="12,2 19,9 15,22 9,22 5,9"
        fill="#38bdf8"
        stroke="#0c4a6e"
        strokeWidth="1.6"
      />
      <polygon points="12,2 19,9 12,12 5,9" fill="#bae6fd" opacity="0.75" />
      <polygon points="12,12 19,9 15,22 12,22" fill="#0284c7" opacity="0.85" />
    </svg>
  );
}

export function TitleEmblemSvg() {
  return (
    <svg
      viewBox="0 0 540 128"
      className="w-full max-w-[520px] h-auto select-none"
      role="img"
      aria-label="Gua Phishing: Petualangan Menyelamatkan Dunia Digital"
    >
      <defs>
        <linearGradient id="crystalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>

      {/* Left Shield-Crystal Crest */}
      <g transform="translate(8, 12)">
        <path
          d="M46 4 L86 20 L86 58 C86 84 46 102 46 102 C46 102 6 84 6 58 L6 20 Z"
          fill="#0f172a"
          stroke="#38bdf8"
          strokeWidth="3.5"
        />
        <polygon points="46,16 66,42 54,84 38,84 26,42" fill="url(#crystalGrad)" stroke="#e0f2fe" strokeWidth="2" />
        <polygon points="46,16 66,42 46,52 26,42" fill="#e0f2fe" opacity="0.55" />
      </g>

      {/* Display Wordmark */}
      <text
        x="114"
        y="68"
        fill="#f8fafc"
        stroke="#091024"
        strokeWidth="8"
        paintOrder="stroke fill"
        fontFamily="Outfit, system-ui, sans-serif"
        fontWeight="800"
        fontSize="54"
        letterSpacing="1.5"
      >
        GUA PHISHING
      </text>
      <text
        x="116"
        y="104"
        fill="#7dd3fc"
        stroke="#091024"
        strokeWidth="4"
        paintOrder="stroke fill"
        fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        fontWeight="600"
        fontSize="19"
        letterSpacing="0.4"
      >
        Petualangan Menyelamatkan Dunia Digital
      </text>
    </svg>
  );
}
