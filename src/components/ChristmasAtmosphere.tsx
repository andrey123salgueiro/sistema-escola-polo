import React from 'react';
import { AppTheme } from '../types';

interface ChristmasAtmosphereProps {
  theme: AppTheme;
  isDarkBackdrop?: boolean;
}

interface SnowflakeSpec {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  opacity: number;
  isCrystal: boolean;
}

const SNOWFLAKES: SnowflakeSpec[] = Array.from({ length: 40 }, (_, i) => {
  const seed = i + 1;
  return {
    id: i,
    left: ((seed * 37) % 96) + 2,
    size: i % 3 === 0 ? 15 + (i % 5) * 2 : 6 + (i % 4) * 2,
    duration: 10 + ((seed * 7) % 11),
    delay: -((seed * 2.3) % 18),
    sway: (i % 2 === 0 ? 1 : -1) * (16 + ((seed * 5) % 24)),
    opacity: i % 3 === 0 ? 0.92 : 0.72,
    isCrystal: i % 2 === 0,
  };
});

const NIGHT_STARS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: ((i * 53 + 11) % 94) + 3,
  top: ((i * 29 + 7) % 85) + 5,
  size: (i % 3) + 1.5,
  delay: -((i * 1.1) % 4),
}));

const BULB_PALETTE = [
  { fill: '#ef4444', glow: 'rgba(239, 68, 68, 0.85)' },
  { fill: '#fbbf24', glow: 'rgba(251, 191, 36, 0.85)' },
  { fill: '#22c55e', glow: 'rgba(34, 197, 94, 0.85)' },
  { fill: '#38bdf8', glow: 'rgba(56, 189, 248, 0.85)' },
];

const LIGHT_BULBS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  color: BULB_PALETTE[i % BULB_PALETTE.length],
  delay: `${((i % 4) * 0.45).toFixed(2)}s`,
  dropOffset: i % 2 === 0 ? 3 : 6,
}));

export const ChristmasAtmosphere: React.FC<ChristmasAtmosphereProps> = ({
  theme,
  isDarkBackdrop = false,
}) => {
  if (theme === 'padrao') {
    return null;
  }

  const useBrightSnow = theme === 'natal-noite' || isDarkBackdrop;

  return (
    <>
      {/* 1. Starry Night Layer (Noite de Natal) */}
      {theme === 'natal-noite' && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden print:hidden select-none"
        >
          {NIGHT_STARS.map((star) => (
            <span
              key={star.id}
              className="absolute rounded-full bg-amber-100 animate-christmas-star"
              style={{
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDelay: `${star.delay}s`,
                boxShadow: '0 0 6px rgba(254, 243, 199, 0.75)',
              }}
            />
          ))}
        </div>
      )}

      {/* 2. Falling Snowflakes */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-35 pointer-events-none overflow-hidden print:hidden select-none"
      >
        {SNOWFLAKES.map((flake) => (
          <div
            key={flake.id}
            className="absolute -top-6 animate-christmas-snow"
            style={
              {
                left: `${flake.left}%`,
                '--snow-duration': `${flake.duration}s`,
                '--snow-delay': `${flake.delay}s`,
                '--snow-sway': `${flake.sway}px`,
                '--snow-opacity': flake.opacity,
              } as React.CSSProperties
            }
          >
            {flake.isCrystal ? (
              <svg
                width={flake.size}
                height={flake.size}
                viewBox="0 0 24 24"
                fill="none"
                style={{
                  filter: useBrightSnow
                    ? 'drop-shadow(0 0 4px rgba(186, 230, 253, 0.7))'
                    : 'drop-shadow(0 1px 2px rgba(15, 23, 42, 0.25))',
                }}
              >
                <g
                  stroke={useBrightSnow ? '#ffffff' : '#e0f2fe'}
                  strokeWidth="1.9"
                  strokeLinecap="round"
                >
                  <line x1="12" y1="2" x2="12" y2="22" />
                  <line x1="3.34" y1="7" x2="20.66" y2="17" />
                  <line x1="20.66" y1="7" x2="3.34" y2="17" />
                  <path d="M9.5 4.5L12 7L14.5 4.5" />
                  <path d="M9.5 19.5L12 17L14.5 19.5" />
                  <path d="M4.5 10.5L7.5 9.5L6.5 6.5" />
                  <path d="M17.5 17.5L16.5 14.5L19.5 13.5" />
                  <path d="M19.5 10.5L16.5 9.5L17.5 6.5" />
                  <path d="M6.5 17.5L7.5 14.5L4.5 13.5" />
                </g>
              </svg>
            ) : (
              <span
                className="block rounded-full"
                style={{
                  width: `${flake.size}px`,
                  height: `${flake.size}px`,
                  backgroundColor: useBrightSnow ? '#ffffff' : '#bae6fd',
                  boxShadow: useBrightSnow
                    ? '0 0 6px rgba(224, 242, 254, 0.8)'
                    : '0 1px 3px rgba(14, 116, 144, 0.35)',
                }}
              />
            )}
          </div>
        ))}
      </div>

      {/* 3. Santa's Sleigh Passing Across Screen */}
      <div
        aria-hidden="true"
        className="fixed top-14 sm:top-16 left-0 z-40 pointer-events-none print:hidden select-none animate-christmas-sleigh"
      >
        <svg
          width="260"
          height="72"
          viewBox="0 0 260 72"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            filter: 'drop-shadow(0 4px 8px rgba(15, 23, 42, 0.35))',
          }}
        >
          {/* Stardust magic trail */}
          <circle cx="8" cy="48" r="2" fill="#fde047" opacity="0.55" />
          <circle cx="20" cy="44" r="1.5" fill="#fef08a" opacity="0.7" />
          <circle cx="32" cy="50" r="2.2" fill="#fbbf24" opacity="0.75" />
          <path
            d="M12 46 Q 28 40 44 47"
            stroke="#fde047"
            strokeWidth="1.2"
            strokeDasharray="2 4"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Sleigh Golden Runners */}
          <path
            d="M44 54 C54 57 90 57 104 54 C112 52 117 45 113 41"
            stroke="#fbbf24"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line x1="58" y1="47" x2="56" y2="55" stroke="#d97706" strokeWidth="2.4" />
          <line x1="88" y1="47" x2="90" y2="55" stroke="#d97706" strokeWidth="2.4" />

          {/* Gift Boxes in Sleigh */}
          <rect x="47" y="25" width="12" height="11" rx="1.5" fill="#16a34a" stroke="#dcfce7" strokeWidth="1" />
          <line x1="53" y1="25" x2="53" y2="36" stroke="#fbbf24" strokeWidth="1.8" />
          <rect x="57" y="21" width="11" height="13" rx="1.5" fill="#2563eb" stroke="#dbeafe" strokeWidth="1" />
          <line x1="62.5" y1="21" x2="62.5" y2="34" stroke="#f87171" strokeWidth="1.8" />

          {/* Santa Claus */}
          <circle cx="77" cy="28" r="8.5" fill="#dc2626" />
          {/* Santa waving arm */}
          <path
            d="M72 25 L65 16"
            stroke="#dc2626"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="64.5" cy="15" r="2.2" fill="#ffffff" />
          {/* Santa Head & Beard */}
          <circle cx="79" cy="17" r="5" fill="#fed7aa" />
          <path d="M74.5 18.5 Q79 26 83.5 18.5 Z" fill="#ffffff" />
          {/* Santa Hat */}
          <path d="M74 15 Q79 6 86 12 L84 15 Z" fill="#dc2626" />
          <rect x="73.5" y="13.5" width="11" height="2.6" rx="1.3" fill="#ffffff" />
          <circle cx="86.5" cy="12" r="2" fill="#ffffff" />

          {/* Sleigh Body */}
          <path
            d="M42 33 C42 44 50 49 62 49 L92 49 C100 49 106 43 105 34 L94 34 C91 39 84 40 76 38 L52 33 Z"
            fill="#b91c1c"
            stroke="#fbbf24"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M44 33 L75 37"
            stroke="#fde047"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Golden Reins */}
          <path
            d="M84 28 Q128 38 176 30"
            stroke="#fbbf24"
            strokeWidth="1.3"
            fill="none"
          />
          <path
            d="M84 28 Q155 40 226 28"
            stroke="#fbbf24"
            strokeWidth="1.2"
            fill="none"
            opacity="0.9"
          />

          {/* Reindeer 1 (Back) */}
          <g transform="translate(142, 20)">
            {/* Legs */}
            <path d="M8 22 L2 32 M13 22 L11 33 M23 22 L29 31 M26 21 L34 27" stroke="#78350f" strokeWidth="2.3" strokeLinecap="round" />
            {/* Body */}
            <ellipse cx="18" cy="18" rx="12" ry="6" fill="#92400e" />
            {/* Neck & Head */}
            <path d="M26 16 L32 8 L39 10 L37 14 L29 18 Z" fill="#92400e" />
            {/* Antlers */}
            <path d="M31 8 L28 1 M31 5 L34 2 M33 8 L35 2" stroke="#d97706" strokeWidth="1.4" strokeLinecap="round" />
            {/* Collar */}
            <path d="M25 14 L29 19" stroke="#ef4444" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="29" cy="18.5" r="1.4" fill="#fbbf24" />
          </g>

          {/* Reindeer 2 (Lead - Rudolph) */}
          <g transform="translate(198, 16)">
            {/* Legs */}
            <path d="M8 22 L1 31 M13 22 L10 33 M23 22 L30 29 M26 21 L35 24" stroke="#78350f" strokeWidth="2.3" strokeLinecap="round" />
            {/* Body */}
            <ellipse cx="18" cy="18" rx="12.5" ry="6" fill="#a16207" />
            {/* Tail */}
            <path d="M5 17 L2 14" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" />
            {/* Neck & Head */}
            <path d="M26 16 L33 7 L41 10 L39 14 L29 18 Z" fill="#a16207" />
            {/* Antlers */}
            <path d="M32 7 L29 0 M32 4 L35 1 M34 7 L37 1" stroke="#fbbf24" strokeWidth="1.5" strokeLinecap="round" />
            {/* Collar */}
            <path d="M25 14 L29 19" stroke="#16a34a" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="29" cy="18.5" r="1.5" fill="#fbbf24" />
            {/* Glowing Red Nose */}
            <circle cx="41.5" cy="11.5" r="3.4" fill="#ef4444" opacity="0.45" />
            <circle cx="41.5" cy="11.5" r="2.1" fill="#ef4444" />
          </g>
        </svg>
      </div>

      {/* 4. Top Christmas Lights Garland */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 z-50 pointer-events-none print:hidden select-none overflow-hidden h-8"
      >
        {/* Garland Wire */}
        <svg
          className="w-full h-3.5 block"
          viewBox="0 0 1200 18"
          preserveAspectRatio="none"
        >
          <path
            d="M0 3 Q 50 16, 100 4 T 200 4 T 300 4 T 400 4 T 500 4 T 600 4 T 700 4 T 800 4 T 900 4 T 1000 4 T 1100 4 T 1200 4"
            fill="none"
            stroke="#14532d"
            strokeWidth="2.5"
          />
        </svg>

        {/* Hanging Glowing Bulbs */}
        <div className="flex items-start justify-between px-2 sm:px-4 -mt-2">
          {LIGHT_BULBS.map((bulb) => (
            <div
              key={bulb.id}
              className="flex flex-col items-center animate-christmas-bulb"
              style={{
                animationDelay: bulb.delay,
                marginTop: `${bulb.dropOffset}px`,
              }}
            >
              {/* Brass Socket */}
              <span className="w-2 h-1.5 rounded-t-xs bg-amber-300 border border-amber-700/60 block" />
              {/* Glowing Bulb */}
              <span
                className="w-2.5 h-3.5 rounded-b-full rounded-t-xs block"
                style={{
                  backgroundColor: bulb.color.fill,
                  boxShadow: `0 0 10px 2px ${bulb.color.glow}, inset 0 -2px 3px rgba(255,255,255,0.45)`,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
