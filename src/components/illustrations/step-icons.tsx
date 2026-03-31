import React from "react";

type IconProps = React.SVGProps<SVGSVGElement>;

/* ─── STEP 1: ASK — Student at laptop with amber screen glow ─── */
export const StepAskIcon: React.FC<IconProps> = (props) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <radialGradient id="ask-screen-glow" cx="50%" cy="40%" r="50%">
        <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ask-screen" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#1a1a28" />
        <stop offset="100%" stopColor="#111118" />
      </linearGradient>
    </defs>

    {/* Ambient glow */}
    <ellipse cx="60" cy="60" rx="55" ry="50" fill="url(#ask-screen-glow)" />

    {/* Desk */}
    <rect x="15" y="85" width="90" height="4" rx="2" fill="#1a1a28" />
    <rect x="15" y="85" width="90" height="1.5" rx="0.75" fill="#D97706" opacity="0.15" />

    {/* Laptop base */}
    <path d="M28 85 L32 78 L88 78 L92 85Z" fill="#1a1a28" stroke="#D97706" strokeWidth="0.8" opacity="0.7" />
    {/* Keyboard dots */}
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
      <rect key={i} x={38 + i * 6} y={80} width="4" height="1.5" rx="0.5" fill="#D97706" opacity="0.2" />
    ))}
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <rect key={`r2-${i}`} x={40 + i * 6} y={83} width="4" height="1" rx="0.5" fill="#D97706" opacity="0.15" />
    ))}

    {/* Laptop screen */}
    <rect x="32" y="38" width="56" height="40" rx="3" fill="url(#ask-screen)" stroke="#D97706" strokeWidth="1" opacity="0.8" />
    {/* Screen content – question mark */}
    <text x="60" y="64" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="20" fontWeight="700" fill="#FBBF24" opacity="0.7">
      ?
    </text>
    {/* Screen lines */}
    <rect x="40" y="48" width="16" height="2" rx="1" fill="#F59E0B" opacity="0.2" />
    <rect x="40" y="53" width="24" height="2" rx="1" fill="#F59E0B" opacity="0.15" />
    <rect x="40" y="68" width="20" height="2" rx="1" fill="#D97706" opacity="0.15" />

    {/* Screen glow on face area */}
    <ellipse cx="60" cy="36" rx="18" ry="8" fill="#FBBF24" opacity="0.08" />

    {/* Person – simplified geometric */}
    {/* Head */}
    <circle cx="60" cy="22" r="8" fill="#D97706" opacity="0.6" />
    {/* Hair */}
    <path d="M52 20 C52 14, 58 10, 60 10 C62 10, 68 14, 68 20" fill="#B45309" opacity="0.6" />
    {/* Eyes */}
    <circle cx="57" cy="22" r="1" fill="#FBBF24" />
    <circle cx="63" cy="22" r="1" fill="#FBBF24" />
    {/* Smile */}
    <path d="M58 25 Q60 27, 62 25" stroke="#FBBF24" strokeWidth="0.8" fill="none" opacity="0.6" />
    {/* Body/shoulders */}
    <path d="M50 32 C50 28, 55 28, 60 30 C65 28, 70 28, 70 32 L70 38 L50 38Z" fill="#D97706" opacity="0.4" />

    {/* Sparkle */}
    <path d="M95 25 L96.5 21 L98 25 L102 26.5 L98 28 L96.5 32 L95 28 L91 26.5Z" fill="#FBBF24" opacity="0.5" />
    <path d="M20 45 L21 42 L22 45 L25 46 L22 47 L21 50 L20 47 L17 46Z" fill="#F59E0B" opacity="0.4" />
  </svg>
);

/* ─── STEP 2: SOLVE — Numbered list with checkmarks ─── */
export const StepSolveIcon: React.FC<IconProps> = (props) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <radialGradient id="solve-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
      </radialGradient>
    </defs>

    <ellipse cx="60" cy="60" rx="55" ry="50" fill="url(#solve-glow)" />

    {/* Card background */}
    <rect x="20" y="16" width="80" height="88" rx="6" fill="#111118" stroke="#D97706" strokeWidth="1" opacity="0.6" />

    {/* Step 1 – completed */}
    <circle cx="36" cy="34" r="8" fill="#D97706" opacity="0.2" />
    <text x="36" y="37.5" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="10" fontWeight="700" fill="#FBBF24" opacity="0.9">1</text>
    <rect x="50" y="30" width="38" height="3" rx="1.5" fill="#F59E0B" opacity="0.3" />
    <rect x="50" y="36" width="28" height="2" rx="1" fill="#D97706" opacity="0.15" />
    {/* Checkmark */}
    <path d="M90 30 L93 33 L98 26" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />

    {/* Divider */}
    <line x1="30" y1="50" x2="90" y2="50" stroke="#D97706" strokeWidth="0.5" opacity="0.15" />

    {/* Step 2 – completed */}
    <circle cx="36" cy="60" r="8" fill="#D97706" opacity="0.2" />
    <text x="36" y="63.5" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="10" fontWeight="700" fill="#FBBF24" opacity="0.9">2</text>
    <rect x="50" y="56" width="34" height="3" rx="1.5" fill="#F59E0B" opacity="0.3" />
    <rect x="50" y="62" width="26" height="2" rx="1" fill="#D97706" opacity="0.15" />
    {/* Checkmark */}
    <path d="M90 56 L93 59 L98 52" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />

    {/* Divider */}
    <line x1="30" y1="76" x2="90" y2="76" stroke="#D97706" strokeWidth="0.5" opacity="0.15" />

    {/* Step 3 – in progress */}
    <circle cx="36" cy="86" r="8" fill="#FBBF24" opacity="0.15" />
    <circle cx="36" cy="86" r="8" stroke="#FBBF24" strokeWidth="1" fill="none" opacity="0.4" />
    <text x="36" y="89.5" textAnchor="middle" fontFamily="system-ui, sans-serif" fontSize="10" fontWeight="700" fill="#FBBF24" opacity="0.9">3</text>
    <rect x="50" y="82" width="30" height="3" rx="1.5" fill="#FBBF24" opacity="0.2" />
    <rect x="50" y="88" width="22" height="2" rx="1" fill="#FBBF24" opacity="0.1" />

    {/* Sparkle accents */}
    <path d="M14 20 L15.5 16 L17 20 L21 21.5 L17 23 L15.5 27 L14 23 L10 21.5Z" fill="#FBBF24" opacity="0.4" />
    <circle cx="105" cy="80" r="1.5" fill="#FBBF24" opacity="0.3" />
    <circle cx="12" cy="70" r="1" fill="#F59E0B" opacity="0.3" />
  </svg>
);

/* ─── STEP 3: TRACK — Upward chart with stars ─── */
export const StepTrackIcon: React.FC<IconProps> = (props) => (
  <svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <radialGradient id="track-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="chart-fill" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.02" />
      </linearGradient>
    </defs>

    <ellipse cx="60" cy="60" rx="55" ry="50" fill="url(#track-glow)" />

    {/* Chart container */}
    <rect x="18" y="20" width="84" height="72" rx="5" fill="#111118" stroke="#D97706" strokeWidth="1" opacity="0.5" />

    {/* Grid lines */}
    <line x1="28" y1="35" x2="92" y2="35" stroke="#D97706" strokeWidth="0.4" opacity="0.1" />
    <line x1="28" y1="50" x2="92" y2="50" stroke="#D97706" strokeWidth="0.4" opacity="0.1" />
    <line x1="28" y1="65" x2="92" y2="65" stroke="#D97706" strokeWidth="0.4" opacity="0.1" />
    <line x1="28" y1="80" x2="92" y2="80" stroke="#D97706" strokeWidth="0.4" opacity="0.1" />

    {/* Axes */}
    <line x1="28" y1="28" x2="28" y2="82" stroke="#D97706" strokeWidth="1" opacity="0.3" />
    <line x1="28" y1="82" x2="94" y2="82" stroke="#D97706" strokeWidth="1" opacity="0.3" />

    {/* Upward trend line area fill */}
    <path d="M32 75 L48 68 L60 55 L72 45 L84 30 L90 28 L90 82 L32 82Z" fill="url(#chart-fill)" />

    {/* Upward trend line */}
    <path
      d="M32 75 L48 68 L60 55 L72 45 L84 30 L90 28"
      stroke="#FBBF24"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Data points */}
    <circle cx="32" cy="75" r="2.5" fill="#D97706" />
    <circle cx="48" cy="68" r="2.5" fill="#D97706" />
    <circle cx="60" cy="55" r="3" fill="#F59E0B" />
    <circle cx="72" cy="45" r="3" fill="#F59E0B" />
    <circle cx="84" cy="30" r="3" fill="#FBBF24" />
    <circle cx="90" cy="28" r="3.5" fill="#FBBF24" />
    <circle cx="90" cy="28" r="6" fill="#FBBF24" opacity="0.15" />

    {/* Stars at the peak */}
    <path d="M92 18 L93.5 14 L95 18 L99 19.5 L95 21 L93.5 25 L92 21 L88 19.5Z" fill="#FBBF24" opacity="0.7" />
    <path d="M78 22 L79 20 L80 22 L82 23 L80 24 L79 26 L78 24 L76 23Z" fill="#F59E0B" opacity="0.5" />

    {/* Bar chart mini indicators at bottom */}
    <rect x="34" y="96" width="8" height="10" rx="1.5" fill="#B45309" opacity="0.3" />
    <rect x="46" y="94" width="8" height="12" rx="1.5" fill="#D97706" opacity="0.3" />
    <rect x="58" y="91" width="8" height="15" rx="1.5" fill="#F59E0B" opacity="0.3" />
    <rect x="70" y="88" width="8" height="18" rx="1.5" fill="#FBBF24" opacity="0.3" />
    <rect x="82" y="86" width="8" height="20" rx="1.5" fill="#FBBF24" opacity="0.4" />

    {/* Additional sparkles */}
    <circle cx="15" cy="40" r="1.5" fill="#FBBF24" opacity="0.3" />
    <circle cx="108" cy="55" r="1" fill="#F59E0B" opacity="0.3" />
  </svg>
);

const StepIcons = { StepAskIcon, StepSolveIcon, StepTrackIcon };
export default StepIcons;
