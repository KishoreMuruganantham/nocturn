import React from "react";

/**
 * Animated loading owl indicator.
 * Blinking eyes + pulsing amber glow, pure CSS animation.
 */
const LoadingOwl: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 80 80"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Loading"
    {...props}
  >
    <defs>
      <radialGradient id="lo-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
      </radialGradient>

      <linearGradient id="lo-body" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>

      <linearGradient id="lo-head" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#FBBF24" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>

      <style>{`
        @keyframes lo-blink {
          0%, 42%, 58%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(0.08); }
        }
        @keyframes lo-pulse {
          0%, 100% { opacity: 0.2;  r: 36; }
          50%      { opacity: 0.35; r: 40; }
        }
        @keyframes lo-bob {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-2px); }
        }
        .lo-left-eye  { animation: lo-blink 3s ease-in-out infinite;      transform-origin: 33px 33px; }
        .lo-right-eye  { animation: lo-blink 3s ease-in-out infinite;     transform-origin: 47px 33px; }
        .lo-glow-ring  { animation: lo-pulse 2s ease-in-out infinite; }
        .lo-owl-body   { animation: lo-bob 2s ease-in-out infinite; }
      `}</style>
    </defs>

    {/* Pulsing glow ring */}
    <circle className="lo-glow-ring" cx="40" cy="40" r="36" fill="url(#lo-glow)" />

    <g className="lo-owl-body">
      {/* ---- BODY ---- */}
      <path
        d="M40 40 C52 42, 58 52, 56 62 C54 68, 48 72, 40 72 C32 72, 26 68, 24 62 C22 52, 28 42, 40 40Z"
        fill="url(#lo-body)"
      />
      {/* Belly */}
      <ellipse cx="40" cy="60" rx="10" ry="9" fill="#FBBF24" opacity="0.2" />
      {/* Chest feathers */}
      <path d="M34 54 Q40 57, 46 54" stroke="#FBBF24" strokeWidth="0.6" fill="none" opacity="0.3" />
      <path d="M33 58 Q40 61, 47 58" stroke="#FBBF24" strokeWidth="0.6" fill="none" opacity="0.25" />
      <path d="M34 62 Q40 65, 46 62" stroke="#FBBF24" strokeWidth="0.6" fill="none" opacity="0.2" />

      {/* Feet */}
      <ellipse cx="35" cy="72" rx="5" ry="2" fill="#B45309" />
      <ellipse cx="45" cy="72" rx="5" ry="2" fill="#B45309" />
      <circle cx="31" cy="73" r="1.2" fill="#D97706" />
      <circle cx="35" cy="73.5" r="1.2" fill="#D97706" />
      <circle cx="39" cy="73" r="1.2" fill="#D97706" />
      <circle cx="41" cy="73" r="1.2" fill="#D97706" />
      <circle cx="45" cy="73.5" r="1.2" fill="#D97706" />
      <circle cx="49" cy="73" r="1.2" fill="#D97706" />

      {/* Wings */}
      <path d="M25 48 C20 52, 18 60, 22 66 C23 60, 24 52, 25 50Z" fill="#B45309" opacity="0.7" />
      <path d="M55 48 C60 52, 62 60, 58 66 C57 60, 56 52, 55 50Z" fill="#B45309" opacity="0.7" />

      {/* ---- HEAD ---- */}
      <ellipse cx="40" cy="32" rx="18" ry="15" fill="url(#lo-head)" />

      {/* Ear tufts */}
      <path d="M26 22 L22 10 L32 20Z" fill="#D97706" />
      <path d="M54 22 L58 10 L48 20Z" fill="#D97706" />
      <path d="M27 21 L24 12 L31 20Z" fill="#FBBF24" opacity="0.3" />
      <path d="M53 21 L56 12 L49 20Z" fill="#FBBF24" opacity="0.3" />

      {/* Facial disc */}
      <path
        d="M40 26 C34 24, 26 28, 27 36 C28 40, 34 44, 40 43 C46 44, 52 40, 53 36 C54 28, 46 24, 40 26Z"
        fill="#FBBF24"
        opacity="0.15"
      />

      {/* Glasses */}
      <circle cx="33" cy="33" r="8" fill="#0A0A0F" opacity="0.6" />
      <circle cx="33" cy="33" r="8" stroke="#FBBF24" strokeWidth="1.5" fill="none" />
      <circle cx="47" cy="33" r="8" fill="#0A0A0F" opacity="0.6" />
      <circle cx="47" cy="33" r="8" stroke="#FBBF24" strokeWidth="1.5" fill="none" />
      {/* Bridge */}
      <path d="M41 33 Q40 30, 39 33" stroke="#FBBF24" strokeWidth="1.5" fill="none" />

      {/* Eyes — these blink */}
      <g className="lo-left-eye">
        <circle cx="33" cy="33" r="4" fill="#FBBF24" />
        <circle cx="33" cy="33" r="2.5" fill="#0A0A0F" />
        <circle cx="32" cy="31.5" r="1.2" fill="white" opacity="0.8" />
      </g>
      <g className="lo-right-eye">
        <circle cx="47" cy="33" r="4" fill="#FBBF24" />
        <circle cx="47" cy="33" r="2.5" fill="#0A0A0F" />
        <circle cx="46" cy="31.5" r="1.2" fill="white" opacity="0.8" />
      </g>

      {/* Beak */}
      <path d="M38 39 L40 43 L42 39Z" fill="#D97706" />
      <path d="M38.5 39 L40 42 L41.5 39Z" fill="#FBBF24" opacity="0.4" />

      {/* Blush */}
      <ellipse cx="26" cy="37" rx="3" ry="1.5" fill="#F59E0B" opacity="0.15" />
      <ellipse cx="54" cy="37" rx="3" ry="1.5" fill="#F59E0B" opacity="0.15" />
    </g>
  </svg>
);

export default LoadingOwl;
