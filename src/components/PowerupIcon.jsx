import React from 'react';

// Custom Vector Glossy Arcade Icons for the 4 In-Game Power-Ups:
// 1. clearRow    -> Shattered Bricks Row (تكسير الطوب / الصف السفلي)
// 2. doubleBalls -> 3 Glossy Glowing Balls (مضاعفة الكور)
// 3. squareBomb  -> Glowing Exploding Square Bomb (القنبلة / التدمير المربع)
// 4. crossLaser  -> Sci-Fi Laser Cannon Blaster (مدفع الليزر)
export default function PowerupIcon({ type, className = 'w-7 h-7' }) {
  if (type === 'clearRow') {
    // Broken bricks with golden lightning smash!
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <rect x="4" y="22" width="16" height="12" rx="3.5" fill="#FFE08A" stroke="#7C2D12" strokeWidth="2.5" transform="rotate(-12 12 28)" />
        <rect x="28" y="23" width="16" height="12" rx="3.5" fill="#FF922B" stroke="#7C2D12" strokeWidth="2.5" transform="rotate(14 36 29)" />
        <rect x="16" y="10" width="16" height="11" rx="3" fill="#FFF066" stroke="#9A3412" strokeWidth="2.4" />
        {/* Crack & Spark */}
        <path d="M25 6 L20 20 L27 20 L21 38" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="11" cy="12" r="2.6" fill="#FFFFFF" />
        <circle cx="38" cy="14" r="2.2" fill="#FFE854" />
      </svg>
    );
  }

  if (type === 'doubleBalls') {
    // 3 Glossy Glowing Arcade Balls cluster!
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <defs>
          <radialGradient id="puBallG" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="45%" stopColor="#9CFCE0" />
            <stop offset="100%" stopColor="#059669" />
          </radialGradient>
        </defs>
        <circle cx="24" cy="14" r="9.5" fill="url(#puBallG)" stroke="#052E16" strokeWidth="2.4" />
        <circle cx="14" cy="31" r="9.5" fill="url(#puBallG)" stroke="#052E16" strokeWidth="2.4" />
        <circle cx="34" cy="31" r="9.5" fill="url(#puBallG)" stroke="#052E16" strokeWidth="2.4" />
        <circle cx="21" cy="11" r="2.6" fill="#FFFFFF" />
        <circle cx="11" cy="28" r="2.6" fill="#FFFFFF" />
        <circle cx="31" cy="28" r="2.6" fill="#FFFFFF" />
      </svg>
    );
  }

  if (type === 'squareBomb') {
    // Luminous Glowing Square Blast Frame + Explosion Starburst!
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        <rect
          x="6"
          y="6"
          width="36"
          height="36"
          rx="9"
          fill="rgba(255, 232, 84, 0.22)"
          stroke="#FFE854"
          strokeWidth="3.5"
          strokeDasharray="8 4"
        />
        <polygon
          points="24,10 28,18 37,16 31,24 37,32 28,30 24,38 20,30 11,32 17,24 11,16 20,18"
          fill="#FFE854"
          stroke="#9D174D"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="24" cy="24" r="5.5" fill="#FFFFFF" />
      </svg>
    );
  }

  // crossLaser -> Sci-Fi Laser Cannon Blaster Gun!
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      {/* Laser Beam */}
      <path d="M33 17 L46 17" stroke="#38F9FF" strokeWidth="5" strokeLinecap="round" />
      <path d="M33 17 L46 17" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
      <circle cx="35" cy="17" r="4.5" fill="#FFE854" />
      {/* Blaster Body */}
      <rect x="6" y="11" width="27" height="12" rx="4.5" fill="#E9D5FF" stroke="#3B0764" strokeWidth="2.5" />
      <rect x="11" y="14" width="13" height="5" rx="2.5" fill="#38F9FF" />
      {/* Grip Handle */}
      <path d="M12 23 L19 23 L16 37 C15.6 39 13.5 40 11.5 39.5 L8.5 38.5 C7 38 6.5 36.2 7 34.5 Z" fill="#FFE854" stroke="#3B0764" strokeWidth="2.4" strokeLinejoin="round" />
      {/* Trigger guard */}
      <path d="M18 23 Q23 23 22 29 L17 29" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
