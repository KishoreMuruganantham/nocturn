import React from "react";

const OwlMascot: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 200 200"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Nocturn owl mascot"
    {...props}
  >
    <defs>
      {/* Ambient glow behind the owl */}
      <radialGradient id="owl-glow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
      </radialGradient>

      {/* Body gradient */}
      <linearGradient id="owl-body" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>

      {/* Head gradient */}
      <linearGradient id="owl-head" x1="50%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>

      {/* Glasses lens reflection */}
      <linearGradient id="lens-shine" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.3" />
        <stop offset="100%" stopColor="#FBBF24" stopOpacity="0.05" />
      </linearGradient>
    </defs>

    {/* Background glow */}
    <circle cx="100" cy="100" r="95" fill="url(#owl-glow)" />

    {/* ---- BODY ---- */}
    {/* Main body – rounded triangle / egg shape, slightly tilted */}
    <g transform="rotate(-6 100 120)">
      {/* Body */}
      <path
        d="M100 75 C130 80, 148 110, 145 145 C143 165, 125 178, 100 180 C75 178, 57 165, 55 145 C52 110, 70 80, 100 75Z"
        fill="url(#owl-body)"
      />
      {/* Belly patch */}
      <ellipse cx="100" cy="145" rx="28" ry="26" fill="#FBBF24" opacity="0.25" />
      {/* Chest feather lines */}
      <path d="M85 125 Q100 132, 115 125" stroke="#FBBF24" strokeWidth="1" fill="none" opacity="0.4" />
      <path d="M82 135 Q100 143, 118 135" stroke="#FBBF24" strokeWidth="1" fill="none" opacity="0.35" />
      <path d="M84 145 Q100 153, 116 145" stroke="#FBBF24" strokeWidth="1" fill="none" opacity="0.3" />
      <path d="M87 155 Q100 162, 113 155" stroke="#FBBF24" strokeWidth="1" fill="none" opacity="0.25" />
    </g>

    {/* ---- FEET ---- */}
    <g transform="rotate(-6 100 120)">
      <ellipse cx="85" cy="180" rx="10" ry="4" fill="#B45309" />
      <ellipse cx="115" cy="180" rx="10" ry="4" fill="#B45309" />
      {/* Toes */}
      <circle cx="77" cy="182" r="2.5" fill="#D97706" />
      <circle cx="85" cy="183" r="2.5" fill="#D97706" />
      <circle cx="93" cy="182" r="2.5" fill="#D97706" />
      <circle cx="107" cy="182" r="2.5" fill="#D97706" />
      <circle cx="115" cy="183" r="2.5" fill="#D97706" />
      <circle cx="123" cy="182" r="2.5" fill="#D97706" />
    </g>

    {/* ---- WINGS ---- */}
    <g transform="rotate(-6 100 120)">
      {/* Left wing */}
      <path
        d="M58 105 C42 115, 38 140, 48 160 C52 148, 55 130, 58 115Z"
        fill="#B45309"
        opacity="0.8"
      />
      {/* Right wing */}
      <path
        d="M142 105 C158 115, 162 140, 152 160 C148 148, 145 130, 142 115Z"
        fill="#B45309"
        opacity="0.8"
      />
    </g>

    {/* ---- HEAD ---- */}
    <g transform="rotate(-6 100 80)">
      {/* Head shape */}
      <ellipse cx="100" cy="65" rx="40" ry="35" fill="url(#owl-head)" />

      {/* Ear tufts */}
      <path d="M68 42 L60 18 L78 38Z" fill="#D97706" />
      <path d="M132 42 L140 18 L122 38Z" fill="#D97706" />
      {/* Inner ear tuft highlights */}
      <path d="M70 40 L64 22 L76 38Z" fill="#FBBF24" opacity="0.4" />
      <path d="M130 40 L136 22 L124 38Z" fill="#FBBF24" opacity="0.4" />

      {/* Facial disc – heart/owl shape */}
      <path
        d="M100 48 C80 44, 65 54, 68 70 C70 82, 85 90, 100 88 C115 90, 130 82, 132 70 C135 54, 120 44, 100 48Z"
        fill="#FBBF24"
        opacity="0.2"
      />

      {/* ---- GLASSES ---- */}
      {/* Left lens */}
      <circle cx="84" cy="64" r="15" fill="#0A0A0F" opacity="0.7" />
      <circle cx="84" cy="64" r="15" fill="url(#lens-shine)" />
      <circle cx="84" cy="64" r="15" stroke="#FBBF24" strokeWidth="2.5" fill="none" />
      {/* Right lens */}
      <circle cx="116" cy="64" r="15" fill="#0A0A0F" opacity="0.7" />
      <circle cx="116" cy="64" r="15" fill="url(#lens-shine)" />
      <circle cx="116" cy="64" r="15" stroke="#FBBF24" strokeWidth="2.5" fill="none" />
      {/* Bridge */}
      <path d="M99 64 Q100 58, 101 64" stroke="#FBBF24" strokeWidth="2.5" fill="none" />
      {/* Temple arms */}
      <path d="M69 62 L60 56" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
      <path d="M131 62 L140 56" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />

      {/* ---- EYES inside glasses ---- */}
      {/* Left eye */}
      <circle cx="84" cy="64" r="7" fill="#FBBF24" />
      <circle cx="84" cy="64" r="4.5" fill="#0A0A0F" />
      <circle cx="82" cy="61" r="2" fill="white" opacity="0.85" />
      {/* Right eye */}
      <circle cx="116" cy="64" r="7" fill="#FBBF24" />
      <circle cx="116" cy="64" r="4.5" fill="#0A0A0F" />
      <circle cx="114" cy="61" r="2" fill="white" opacity="0.85" />

      {/* Beak */}
      <path d="M96 76 L100 84 L104 76Z" fill="#D97706" />
      <path d="M97 76 L100 82 L103 76Z" fill="#FBBF24" opacity="0.5" />

      {/* Blush spots */}
      <ellipse cx="72" cy="74" rx="5" ry="3" fill="#F59E0B" opacity="0.2" />
      <ellipse cx="128" cy="74" rx="5" ry="3" fill="#F59E0B" opacity="0.2" />
    </g>

    {/* Small sparkle accents */}
    <g opacity="0.6">
      <path d="M38 30 L40 26 L42 30 L46 32 L42 34 L40 38 L38 34 L34 32Z" fill="#FBBF24" />
      <path d="M160 42 L161.5 39 L163 42 L166 43.5 L163 45 L161.5 48 L160 45 L157 43.5Z" fill="#FBBF24" />
      <path d="M24 80 L25 78 L26 80 L28 81 L26 82 L25 84 L24 82 L22 81Z" fill="#F59E0B" />
    </g>
  </svg>
);

export default OwlMascot;
