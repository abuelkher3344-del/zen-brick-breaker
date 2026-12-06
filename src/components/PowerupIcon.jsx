import React from 'react';

/**
 * Bold Solid-Filled Custom SVGs (#A83800 default) for the 4 In-Game Power-Ups:
 * 1. clearRow    -> Solid Row Smash Bricks + Impact Bolt
 * 2. doubleBalls -> Solid 3-Ball Cluster with Bold x2
 * 3. squareBomb  -> Solid Square Blast Starburst
 * 4. crossLaser  -> Solid Crossing X-Laser Beams & Core
 */
export default function PowerupIcon({ type, className = 'w-6 h-6', color = '#A83800' }) {
  if (type === 'clearRow') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill={color}>
        {/* Top smashed brick row */}
        <rect x="3" y="5" width="12" height="8" rx="2" transform="rotate(-8 9 9)" />
        <rect x="21" y="5" width="12" height="8" rx="2" transform="rotate(8 27 9)" />
        {/* Bottom brick bar being shattered */}
        <rect x="2" y="21" width="13" height="9" rx="2.2" />
        <rect x="21" y="21" width="13" height="9" rx="2.2" />
        {/* Solid center smash lightning wedge */}
        <path d="M19.8 11 L13.5 20.5 L18 20.5 L15.5 31 L23 18.5 L18.4 18.5 Z" />
      </svg>
    );
  }

  if (type === 'doubleBalls') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill={color}>
        {/* 3 bold solid spheres */}
        <circle cx="18" cy="10.5" r="6.8" />
        <circle cx="10.2" cy="24.2" r="6.8" />
        <circle cx="25.8" cy="24.2" r="6.8" />
        {/* Crisp tiny highlight cutouts */}
        <circle cx="15.8" cy="8.4" r="1.8" fill="#FFE033" />
        <circle cx="8" cy="22.1" r="1.8" fill="#FFE033" />
        <circle cx="23.6" cy="22.1" r="1.8" fill="#FFE033" />
      </svg>
    );
  }

  if (type === 'squareBomb') {
    return (
      <svg viewBox="0 0 36 36" className={className} fill={color}>
        {/* Solid thick corner frame brackets */}
        <path d="M4 12 V6 A2 2 0 0 1 6 4 H12 V8 H8 V12 Z" />
        <path d="M24 4 H30 A2 2 0 0 1 32 6 V12 H28 V8 H24 Z" />
        <path d="M4 24 V30 A2 2 0 0 0 6 32 H12 V28 H8 V24 Z" />
        <path d="M32 24 V30 A2 2 0 0 1 30 32 H24 V28 H28 V24 Z" />
        {/* Solid bold center explosion starburst */}
        <polygon points="18,7.5 21,14 28,12.5 23.5,18 28,23.5 21,22 18,28.5 15,22 8,23.5 12.5,18 8,12.5 15,14" />
      </svg>
    );
  }

  // crossLaser -> Solid bold intersecting X-Laser beams + central emitter core
  return (
    <svg viewBox="0 0 36 36" className={className} fill={color}>
      <path
        d="M5.5 5.5 L30.5 30.5 M30.5 5.5 L5.5 30.5"
        stroke={color}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <circle cx="18" cy="18" r="6.2" />
      <circle cx="18" cy="18" r="2.4" fill="#FFE033" />
    </svg>
  );
}
