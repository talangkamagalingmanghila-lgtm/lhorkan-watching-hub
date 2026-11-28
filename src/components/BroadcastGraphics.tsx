import React from 'react';

/**
 * Top-left floating 3D-styled neon blue & pink gaming headphones graphic.
 */
export function NeonHeadphonesGraphic() {
  return (
    <div
      aria-hidden="true"
      className="animate-levitate relative flex items-center justify-center"
      style={{
        filter:
          'drop-shadow(0 0 12px rgba(0, 210, 255, 0.55)) drop-shadow(0 0 22px rgba(225, 29, 154, 0.4))',
      }}
    >
      <svg width="92" height="84" viewBox="0 0 110 100" fill="none">
        <defs>
          <linearGradient id="hpBand" x1="12" y1="10" x2="98" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00d2ff" />
            <stop offset="50%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id="hpCupL" x1="12" y1="45" x2="36" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090d16" />
          </linearGradient>
          <linearGradient id="hpGlowL" x1="15" y1="48" x2="32" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00f0ff" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
          <linearGradient id="hpGlowR" x1="78" y1="48" x2="95" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff2e93" />
            <stop offset="100%" stopColor="#ff003c" />
          </linearGradient>
        </defs>

        {/* Outer metallic arch */}
        <path
          d="M20 56 C20 23, 90 23, 90 56"
          stroke="#1e293b"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M20 56 C20 23, 90 23, 90 56"
          stroke="url(#hpBand)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        {/* Inner cushion highlight */}
        <path
          d="M31 44 C37 32, 73 32, 79 44"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* Left Earcup */}
        <rect x="11" y="47" width="21" height="36" rx="9" fill="url(#hpCupL)" stroke="url(#hpGlowL)" strokeWidth="2.5" />
        <rect x="27" y="51" width="9" height="28" rx="4.5" fill="#0f172a" stroke="#00d2ff" strokeWidth="1.5" />
        <path d="M18 56 L24 65 L18 74" stroke="#00f0ff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />

        {/* Right Earcup */}
        <rect x="78" y="47" width="21" height="36" rx="9" fill="url(#hpCupL)" stroke="url(#hpGlowR)" strokeWidth="2.5" />
        <rect x="74" y="51" width="9" height="28" rx="4.5" fill="#0f172a" stroke="#ff2e93" strokeWidth="1.5" />
        <path d="M92 56 L86 65 L92 74" stroke="#ff2e93" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />

        {/* Boom Mic */}
        <path d="M22 81 C28 92, 43 93, 52 90" stroke="#334155" strokeWidth="3.2" strokeLinecap="round" />
        <ellipse cx="55" cy="89" rx="5.5" ry="3.4" fill="#0f172a" stroke="#00d2ff" strokeWidth="1.8" />
        <circle cx="57" cy="89" r="1.4" fill="#ff003c" />
      </svg>
    </div>
  );
}

/**
 * Top-right floating neon movie clapperboard + glowing YouTube badge.
 */
export function NeonClapperboardGraphic() {
  return (
    <div
      aria-hidden="true"
      className="animate-levitate-alt relative flex items-center gap-2.5"
      style={{
        filter:
          'drop-shadow(0 0 12px rgba(255, 0, 60, 0.5)) drop-shadow(0 0 18px rgba(0, 210, 255, 0.35))',
      }}
    >
      {/* Neon Movie Clapperboard */}
      <svg width="78" height="72" viewBox="0 0 92 84" fill="none">
        <defs>
          <linearGradient id="clapBody" x1="10" y1="30" x2="82" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1a243d" />
            <stop offset="100%" stopColor="#090d16" />
          </linearGradient>
          <linearGradient id="clapNeon" x1="10" y1="16" x2="82" y2="76" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#00d2ff" />
            <stop offset="100%" stopColor="#ff003c" />
          </linearGradient>
        </defs>
        {/* Tilted top clapper arm */}
        <g transform="rotate(-14 14 34)">
          <rect x="12" y="18" width="66" height="14" rx="3" fill="#0f172a" stroke="#00d2ff" strokeWidth="2.2" />
          <path d="M22 18 L16 32 M36 18 L30 32 M50 18 L44 32 M64 18 L58 32" stroke="#00d2ff" strokeWidth="4.5" />
        </g>
        {/* Main slate */}
        <rect x="12" y="34" width="68" height="42" rx="6" fill="url(#clapBody)" stroke="url(#clapNeon)" strokeWidth="2.4" />
        <line x1="14" y1="45" x2="78" y2="45" stroke="rgba(0,210,255,0.4)" strokeWidth="1.5" />
        {/* Center play glyph */}
        <polygon points="41,51 56,60 41,69" fill="#ff003c" stroke="#ffffff" strokeWidth="1.2" />
      </svg>

      {/* Glowing YouTube Badge */}
      <div
        className="flex h-10 w-14 items-center justify-center rounded-xl border border-[#ff4d79]/80 bg-gradient-to-br from-[#ff003c] via-[#d90429] to-[#88001f]"
        style={{
          boxShadow: '0 0 18px rgba(255, 0, 60, 0.78), inset 0 1px 0 rgba(255,255,255,0.45)',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
          <polygon points="8,5 19,12 8,19" />
        </svg>
      </div>
    </div>
  );
}

interface EqualizerBarsProps {
  levels: number[];
  variant: 'cyan' | 'crimson' | 'spectrum';
  count?: number;
  height?: number;
  barWidth?: number;
  gap?: number;
  mirror?: boolean;
  className?: string;
}

/**
 * Reusable GPU-composited audio spectrum equalizer bars.
 */
export function EqualizerBars({
  levels,
  variant,
  count = 10,
  height = 36,
  barWidth = 5,
  gap = 4,
  mirror = false,
  className = '',
}: EqualizerBarsProps) {
  const indices = Array.from({ length: count }, (_, idx) => {
    const mapped = Math.floor((idx / count) * levels.length);
    return mirror ? levels.length - 1 - mapped : mapped;
  });

  const getBarStyle = (idx: number): React.CSSProperties => {
    if (variant === 'cyan') {
      return {
        background: 'linear-gradient(180deg, #a5f3fc 0%, #00d2ff 48%, #2563eb 100%)',
        boxShadow: '0 0 8px rgba(0, 210, 255, 0.65)',
      };
    }
    if (variant === 'crimson') {
      return {
        background: 'linear-gradient(180deg, #fda4af 0%, #ff003c 50%, #9f1239 100%)',
        boxShadow: '0 0 8px rgba(255, 0, 60, 0.7)',
      };
    }
    // Spectrum: pink/magenta-to-blue gradient sweep across corners
    const ratio = idx / Math.max(1, count - 1);
    return {
      background:
        ratio < 0.5
          ? 'linear-gradient(180deg, #f472b6 0%, #e11d9a 45%, #7c3aed 100%)'
          : 'linear-gradient(180deg, #67e8f9 0%, #00d2ff 48%, #6366f1 100%)',
      boxShadow:
        ratio < 0.5
          ? '0 0 10px rgba(225, 29, 154, 0.6)'
          : '0 0 10px rgba(0, 210, 255, 0.6)',
    };
  };

  return (
    <div
      aria-hidden="true"
      className={`flex items-end ${className}`}
      style={{ height: `${height}px`, gap: `${gap}px` }}
    >
      {indices.map((levelIdx, idx) => {
        const val = levels[levelIdx] ?? 0.25;
        // Center-weighted taper for header/nameplate, stepped stair curve for corners
        const centerShape =
          variant === 'spectrum'
            ? mirror
              ? 0.45 + (idx / Math.max(1, count - 1)) * 0.55
              : 1 - (idx / Math.max(1, count - 1)) * 0.55
            : 0.65 + 0.35 * Math.sin(((idx + 0.5) / count) * Math.PI);
        const scaleY = Math.max(0.14, Math.min(1, val * centerShape));
        return (
          <div
            key={idx}
            className="rounded-t-sm transition-transform duration-75 ease-out will-change-transform"
            style={{
              width: `${barWidth}px`,
              height: '100%',
              transformOrigin: 'bottom center',
              transform: `scaleY(${scaleY.toFixed(3)})`,
              ...getBarStyle(idx),
            }}
          />
        );
      })}
    </div>
  );
}

/**
 * Fallback neon gamer silhouette SVG used if the generated avatar image fails to load.
 */
export function DefaultGamerSvgFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#160813] via-[#090d16] to-[#061826]">
      <svg viewBox="0 0 320 180" className="h-full w-full" fill="none">
        <defs>
          <radialGradient id="silGlow" cx="50%" cy="46%" r="52%">
            <stop offset="0%" stopColor="rgba(0,210,255,0.22)" />
            <stop offset="60%" stopColor="rgba(255,0,60,0.14)" />
            <stop offset="100%" stopColor="transparent" />
          </radialGradient>
        </defs>
        <rect width="320" height="180" fill="url(#silGlow)" />
        {/* Gamer silhouette */}
        <path
          d="M95 180 C102 135, 128 124, 160 124 C192 124, 218 135, 225 180 Z"
          fill="#0c1220"
          stroke="#ff003c"
          strokeWidth="2.5"
        />
        <circle cx="160" cy="78" r="34" fill="#0c1220" stroke="#00d2ff" strokeWidth="2.5" />
        {/* Headphones */}
        <path d="M122 80 C122 36, 198 36, 198 80" stroke="#00d2ff" strokeWidth="6" strokeLinecap="round" />
        <rect x="115" y="68" width="13" height="26" rx="6" fill="#ff003c" />
        <rect x="192" y="68" width="13" height="26" rx="6" fill="#00d2ff" />
      </svg>
    </div>
  );
}
