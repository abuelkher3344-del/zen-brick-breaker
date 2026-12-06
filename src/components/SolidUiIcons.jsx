import React from 'react';

/**
 * Bold Solid-Filled Custom SVGs (#A83800 default) for Crisp Glossy Golden-Orange UI Buttons.
 * Zero thin outline strokes, zero blur, razor-sharp at 52px & 54px!
 */
export function SolidSettingsIcon({ className = 'w-6 h-6', color = '#A83800' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      <path d="M14.7 3.2h6.6l1 4.1c1 .3 1.9.7 2.8 1.2l3.6-2.1 4.7 4.7-2.1 3.6c.5.9.9 1.8 1.2 2.8l4.1 1v6.6l-4.1 1c-.3 1-.7 1.9-1.2 2.8l2.1 3.6-4.7 4.7-3.6-2.1c-.9.5-1.8.9-2.8 1.2l-1 4.1h-6.6l-1-4.1c-1-.3-1.9-.7-2.8-1.2l-3.6 2.1-4.7-4.7 2.1-3.6c-.5-.9-.9-1.8-1.2-2.8l-4.1-1v-6.6l4.1-1c.3-1 .7-1.9 1.2-2.8L2.6 11.1l4.7-4.7 3.6 2.1c.9-.5 1.8-.9 2.8-1.2l1-4.1z" transform="scale(0.86) translate(3, 3)" />
      <circle cx="18" cy="18" r="5.5" fill="#FFA200" />
    </svg>
  );
}

export function SolidBallShopIcon({ className = 'w-6 h-6', color = '#A83800' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      <circle cx="18" cy="18" r="13.5" />
      <path d="M6.5 13.5 Q18 19 29.5 13.5" stroke="#FFE033" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      <path d="M6.5 22.5 Q18 17 29.5 22.5" stroke="#FFE033" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      <circle cx="13.5" cy="11.5" r="2.6" fill="#FFE033" />
    </svg>
  );
}

export function SolidLightningIcon({ className = 'w-7 h-7', color = '#FFFFFF' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      <path d="M21.2 3 L7.8 20.2 H16.8 L14.4 33 L28.2 15.6 H19.2 Z" />
    </svg>
  );
}

export function SolidPauseIcon({ className = 'w-5 h-5', color = '#FFFFFF' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill={color}>
      <rect x="6" y="5" width="7.5" height="22" rx="2.5" />
      <rect x="18.5" y="5" width="7.5" height="22" rx="2.5" />
    </svg>
  );
}

export function SolidStoreIcon({ className = 'w-6 h-6', color = '#A83800' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      <path d="M6 14 L30 14 L28 31 A2.5 2.5 0 0 1 25.5 33 H10.5 A2.5 2.5 0 0 1 8 31 Z" />
      <path d="M12.5 14 V10.5 A5.5 5.5 0 0 1 23.5 10.5 V14" fill="none" stroke={color} strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="18" cy="23" r="3.4" fill="#FFE033" />
    </svg>
  );
}

export function SolidRescueIcon({ className = 'w-6 h-6', color = '#A83800' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      <path d="M18 3 L31 8.5 V17.5 C31 25.5 25.4 30.8 18 33.5 C10.6 30.8 5 25.5 5 17.5 V8.5 Z" />
      <rect x="16" y="10.5" width="4" height="10" rx="2" fill="#FFE033" />
      <circle cx="18" cy="24.5" r="2.3" fill="#FFE033" />
    </svg>
  );
}

export function SolidInfinityIcon({ className = 'w-6 h-6', color = '#A83800' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" stroke={color} strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 12.5 C6.5 12.5 4.5 15.2 4.5 18 C4.5 20.8 6.5 23.5 11 23.5 C15.2 23.5 20.8 12.5 25 12.5 C29.5 12.5 31.5 15.2 31.5 18 C31.5 20.8 29.5 23.5 25 23.5 C20.8 23.5 15.2 12.5 11 12.5 Z" />
    </svg>
  );
}

export function SolidShareIcon({ className = 'w-6 h-6', color = '#A83800' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      <line x1="11" y1="18" x2="25" y2="10" stroke={color} strokeWidth="3.6" strokeLinecap="round" />
      <line x1="11" y1="18" x2="25" y2="26" stroke={color} strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="10" cy="18" r="5" />
      <circle cx="26" cy="9.5" r="5" />
      <circle cx="26" cy="26.5" r="5" />
    </svg>
  );
}

export function SolidMoreGridIcon({ className = 'w-6 h-6', color = '#A83800' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      <rect x="5" y="5" width="11" height="11" rx="3" />
      <rect x="20" y="5" width="11" height="11" rx="3" />
      <rect x="5" y="20" width="11" height="11" rx="3" />
      <rect x="20" y="20" width="11" height="11" rx="3" />
    </svg>
  );
}

export function SolidWheelIcon({ className = 'w-6 h-6', color = '#A83800' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      <circle cx="18" cy="18" r="14" />
      <path d="M18 4 V32 M4 18 H32 M8 8 L28 28 M28 8 L8 28" stroke="#FFE033" strokeWidth="2.4" />
      <circle cx="18" cy="18" r="4.5" fill="#FFE033" />
    </svg>
  );
}

export function SolidGiftIcon({ className = 'w-6 h-6', color = '#A83800' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      <rect x="4" y="12" width="28" height="6.5" rx="2" />
      <rect x="6.5" y="19.5" width="23" height="12.5" rx="2.5" />
      <rect x="15.8" y="12" width="4.4" height="20" fill="#FFE033" />
      <path d="M18 12 C13 6 7 8 9.5 12 Z M18 12 C23 6 29 8 26.5 12 Z" />
    </svg>
  );
}

export function SolidCrownIcon({ className = 'w-6 h-6', color = '#A83800' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      <path d="M4 26 L7 11 L14 18 L18 8 L22 18 L29 11 L32 26 Z" />
      <rect x="5" y="27.5" width="26" height="4" rx="2" />
    </svg>
  );
}

export function SolidDownRecallIcon({ className = 'w-4 h-4', color = '#9A3400' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={color}>
      <path d="M4 6 L12 19 L20 6 Z" />
    </svg>
  );
}

export function SolidHammerIcon({ className = 'w-16 h-16' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      {/* Wooden/Green Handle */}
      <rect x="28" y="28" width="10" height="30" rx="4" fill="#16A34A" stroke="#052E16" strokeWidth="3" transform="rotate(-35 33 43)" />
      {/* Heavy Chunky Emerald Hammer Head */}
      <rect x="11" y="10" width="34" height="17" rx="5" fill="#4DFF91" stroke="#052E16" strokeWidth="3.2" transform="rotate(-35 28 19)" />
      {/* Specular shine on hammer head */}
      <rect x="16" y="13" width="22" height="4.5" rx="2" fill="#DCFFE8" transform="rotate(-35 28 19)" />
      {/* Impact stars */}
      <circle cx="51" cy="14" r="3.2" fill="#FFE838" />
      <circle cx="55" cy="24" r="2.2" fill="#FFE838" />
    </svg>
  );
}
