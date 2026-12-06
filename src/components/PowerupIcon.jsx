import React from 'react';

/**
 * Bold Solid-Filled Custom SVGs (#9A3400 default) for the 4 Classic Golden-Orange Power-Ups:
 * 1. clearRow    -> Shattered Brick Row + Smash Bolt
 * 2. doubleBalls -> 3 Bold Solid Balls Cluster
 * 3. squareBomb  -> Bold Solid Square Bomb / Explosion Frame
 * 4. crossLaser  -> Bold Solid Sci-Fi Laser Blaster Gun + Beam
 */
export default function PowerupIcon({ type, className = 'w-7 h-7', color = '#9A3400' }) {
  if (type === 'clearRow') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill={color}>
        <rect x="3" y="5" width="12" height="8" rx="2" transform="rotate(-8 9 9)" />
        <rect x="21" y="5" width="12" height="8" rx="2" transform="rotate(8 27 9)" />
        <rect x="2" y="21" width="13" height="9" rx="2.2" />
        <rect x="21" y="21" width="13" height="9" rx="2.2" />
        <path d="M19.8 11 L13.5 20.5 L18 20.5 L15.5 31 L23 18.5 L18.4 18.5 Z" />
      </svg>
    );
  }

  if (type === 'doubleBalls') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill={color}>
        <circle cx="18" cy="10.2" r="6.8" />
        <circle cx="10.2" cy="24.2" r="6.8" />
        <circle cx="25.8" cy="24.2" r="6.8" />
        <circle cx="15.8" cy="8.2" r="1.9" fill="#FFE838" />
        <circle cx="8" cy="22.2" r="1.9" fill="#FFE838" />
        <circle cx="23.6" cy="22.2" r="1.9" fill="#FFE838" />
      </svg>
    );
  }

  if (type === 'squareBomb') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill={color}>
        <path d="M3.5 12 V5.5 A2 2 0 0 1 5.5 3.5 H12 V7.8 H7.8 V12 Z" />
        <path d="M24 3.5 H30.5 A2 2 0 0 1 32.5 5.5 V12 H28.2 V7.8 H24 Z" />
        <path d="M3.5 24 V30.5 A2 2 0 0 0 5.5 32.5 H12 V28.2 H7.8 V24 Z" />
        <path d="M32.5 24 V30.5 A2 2 0 0 1 30.5 32.5 H24 V28.2 H28.2 V24 Z" />
        <polygon points="18,7.2 21.2,13.8 28.2,12.2 23.6,18 28.2,23.8 21.2,22.2 18,28.8 14.8,22.2 7.8,23.8 12.4,18 7.8,12.2 14.8,13.8" />
      </svg>
    );
  }

  // crossLaser -> Bold Solid Sci-Fi Laser Blaster Gun firing sharp beam!
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      {/* Barrel & body */}
      <rect x="3" y="9" width="21" height="10" rx="3.2" />
      {/* Energy core cutout */}
      <rect x="7" y="12" width="9.5" height="3.8" rx="1.6" fill="#FFE838" />
      {/* Grip handle */}
      <path d="M7.5 19 H14.5 L12 30.5 C11.6 32.2 9.8 33 8.2 32.6 L5.8 31.8 C4.6 31.3 4.2 30 4.6 28.6 Z" />
      {/* Muzzle & laser beam */}
      <polygon points="24,11 28,12.5 28,15.5 24,17" />
      <rect x="28.5" y="12.2" width="5.5" height="3.6" rx="1.5" />
    </svg>
  );
}
