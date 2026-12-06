import React, { useEffect, useRef, useState } from 'react';
import { X, PlayCircle, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SPIN_REWARDS, getTodayDateKey } from '../data/gameCatalog';
import { MONETIZATION_CONFIG } from '../monetization-config';
import { soundEngine } from '../services/soundEngine';

export default function LuckyWheelModal() {
  const { save, activeModal, closeModal, grantSpinReward, watchRewardedAd, showToast } = useGame();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [lastWon, setLastWon] = useState(null);
  const [bulbPhase, setBulbPhase] = useState(0);
  const tickTimersRef = useRef([]);

  useEffect(() => {
    if (activeModal !== 'wheel') return;
    const id = setInterval(() => setBulbPhase((p) => (p + 1) % 2), 450);
    return () => {
      clearInterval(id);
      tickTimersRef.current.forEach(clearTimeout);
    };
  }, [activeModal]);

  if (activeModal !== 'wheel') return null;

  const isAr = save.lang === 'ar';
  const today = getTodayDateKey();
  const maxFreeSpins = save.vip ? 2 : 1;
  const usedFree = save.lastSpinDate === today ? save.spinsUsedToday : 0;
  const hasFreeSpin = usedFree < maxFreeSpins;

  const scheduleWheelTicks = () => {
    tickTimersRef.current.forEach(clearTimeout);
    tickTimersRef.current = [];
    const delays = [
      70, 145, 225, 310, 400, 495, 600, 715, 840, 975, 1125, 1290, 1475, 1680, 1910, 2170, 2460, 2790, 3160, 3550,
    ];
    delays.forEach((ms) => tickTimersRef.current.push(setTimeout(() => soundEngine.playWheelTick(), ms)));
  };

  const triggerSpin = (freeSpin) => {
    const idx = Math.floor(Math.random() * SPIN_REWARDS.length);
    const sliceAngle = 360 / SPIN_REWARDS.length;
    const targetOffset = 360 - (idx * sliceAngle + sliceAngle / 2);
    const extraTurns = 360 * 5;
    const nextRot = rotation - (rotation % 360) + extraTurns + targetOffset;

    soundEngine.ensureContext();
    setLastWon(null);
    setSpinning(true);
    setRotation(nextRot);
    scheduleWheelTicks();

    setTimeout(() => {
      setSpinning(false);
      setLastWon(SPIN_REWARDS[idx]);
      grantSpinReward(SPIN_REWARDS[idx], freeSpin);
    }, 3850);
  };

  const handleCenterSpin = () => {
    if (spinning) return;
    if (!hasFreeSpin && save.gems < 15) {
      showToast(isAr ? 'تحتاج 15 جوهرة — أو اضغط تدوير بإعلان مجاناً!' : 'Need 15 Gems — or Watch AD for a Free Spin!');
      return;
    }
    triggerSpin(hasFreeSpin);
  };

  const handleAdSpin = () => {
    if (spinning) return;
    watchRewardedAd({
      placement: MONETIZATION_CONFIG.adMob.placements.dailySpinBonus,
      labelAr: 'تدوير إضافي مجاني في عجلة الحظ والمكافأة!',
      labelEn: 'Free Bonus Spin on the Lucky Wheel!',
      onReward: () => triggerSpin(true),
    });
  };

  const n = SPIN_REWARDS.length;
  const cx = 175;
  const cy = 175;
  const outerR = 152;
  const labelR = 104;
  const spinTransition = spinning ? 'transform 3.8s cubic-bezier(0.14, 0.74, 0.12, 0.99)' : 'none';

  return (
    <div
      id="lucky-wheel-modal"
      className="fixed inset-0 z-50 bg-black/84 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget && !spinning) closeModal();
      }}
    >
      <div className="w-full max-w-md md:max-w-lg rounded-[30px] arcade-panel overflow-hidden animate-gentle-pop flex flex-col max-h-[94dvh]">
        {/* Top Glossy Ribbon */}
        <div className="arcade-ribbon-red px-5 py-3 flex items-center justify-between gap-2 shrink-0">
          <div>
            <h3 className="text-lg md:text-xl font-black text-white drop-shadow">
              {isAr ? 'عجلة الحظ والمكافأة 🎡' : 'LUCKY BONUS WHEEL 🎡'}
            </h3>
            <p className="text-xs font-extrabold text-[#FFE854]">
              {isAr
                ? `لفات مجانية اليوم: ${Math.max(0, maxFreeSpins - usedFree)} / ${maxFreeSpins}`
                : `Free spins today: ${Math.max(0, maxFreeSpins - usedFree)} / ${maxFreeSpins}`}
            </p>
          </div>
          <button
            disabled={spinning}
            onClick={closeModal}
            className="w-9 h-9 rounded-xl bg-black/35 border border-white/30 text-white flex items-center justify-center disabled:opacity-40"
            aria-label="Close Lucky Wheel"
          >
            <X className="w-5 h-5" strokeWidth={3} />
          </button>
        </div>

        {/* Giant Glowing Wheel + Center Yellow 3D Spin Button */}
        <div className="cozy-scroll p-4 sm:p-5 flex flex-col items-center space-y-4">
          <div className="relative w-[312px] h-[312px] sm:w-[350px] sm:h-[350px] flex items-center justify-center">
            {/* Top Golden Pointer */}
            <div className="absolute -top-3 z-30 drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)]">
              <svg width="40" height="36" viewBox="0 0 40 36">
                <polygon points="20,34 3,4 37,4" fill="#FFE854" stroke="#111827" strokeWidth="3.5" strokeLinejoin="round" />
                <circle cx="20" cy="11" r="4.5" fill="#FFFFFF" />
              </svg>
            </div>

            {/* Ambient Neon Glow Ring */}
            <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#FFE854]/35 via-[#FF4E88]/25 to-[#39FF88]/35 blur-lg pointer-events-none" />

            <svg
              id="lucky-wheel-svg"
              viewBox="0 0 350 350"
              className="w-full h-full drop-shadow-2xl relative z-10"
              style={{ transform: `rotate(${rotation}deg)`, transition: spinTransition }}
            >
              <defs>
                <linearGradient id="wheelGoldRimV2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FFF08A" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#FDE047" />
                </linearGradient>
              </defs>

              <circle cx={cx} cy={cy} r="170" fill="url(#wheelGoldRimV2)" stroke="#0F172A" strokeWidth="3.5" />
              <circle cx={cx} cy={cy} r="154" fill="#0F172A" />

              {/* 20 Chasing Glowing Arcade Bulbs */}
              {Array.from({ length: 20 }).map((_, idx) => {
                const ang = (idx * 360) / 20 - 90;
                const rad = (ang * Math.PI) / 180;
                const bx = cx + 162 * Math.cos(rad);
                const by = cy + 162 * Math.sin(rad);
                const lit = idx % 2 === bulbPhase;
                return (
                  <circle
                    key={idx}
                    cx={bx}
                    cy={by}
                    r={lit ? 5 : 3.6}
                    fill={lit ? '#FFFFFF' : '#39FF88'}
                    stroke="#0F172A"
                    strokeWidth="1"
                  />
                );
              })}

              {/* 8 High-Contrast Upright Slices */}
              {SPIN_REWARDS.map((seg, i) => {
                const startAng = (i * 360) / n - 90;
                const endAng = ((i + 1) * 360) / n - 90;
                const rad1 = (startAng * Math.PI) / 180;
                const rad2 = (endAng * Math.PI) / 180;
                const x1 = cx + outerR * Math.cos(rad1);
                const y1 = cy + outerR * Math.sin(rad1);
                const x2 = cx + outerR * Math.cos(rad2);
                const y2 = cy + outerR * Math.sin(rad2);

                const midAng = (startAng + endAng) / 2;
                const midRad = (midAng * Math.PI) / 180;
                const tx = cx + labelR * Math.cos(midRad);
                const ty = cy + labelR * Math.sin(midRad);
                const shortLabel = isAr ? seg.shortAr : seg.shortEn;

                return (
                  <g key={seg.id}>
                    <path
                      d={`M${cx},${cy} L${x1},${y1} A${outerR},${outerR} 0 0,1 ${x2},${y2} Z`}
                      fill={seg.color}
                      stroke="#FFFFFF"
                      strokeWidth="3"
                    />
                    <g
                      style={{
                        transform: `rotate(${-rotation}deg)`,
                        transformOrigin: `${tx}px ${ty}px`,
                        transition: spinTransition,
                      }}
                    >
                      <text x={tx} y={ty - 13} textAnchor="middle" dominantBaseline="middle" fontSize="24">
                        {seg.icon}
                      </text>
                      <rect
                        x={tx - 29}
                        y={ty + 1}
                        width="58"
                        height="24"
                        rx="12"
                        fill="rgba(10, 16, 30, 0.92)"
                        stroke={seg.isJackpot ? '#FFE854' : 'rgba(255,255,255,0.7)'}
                        strokeWidth={seg.isJackpot ? '2.2' : '1.5'}
                      />
                      <text
                        x={tx}
                        y={ty + 13.5}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill={seg.isJackpot ? '#FFE854' : '#FFFFFF'}
                        fontSize="14.5"
                        fontWeight="900"
                        fontFamily='"Cairo", "Plus Jakarta Sans", sans-serif'
                      >
                        {shortLabel}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>

            {/* Big Glossy Yellow 3D Spin Button Right in the Center! */}
            <button
              onClick={handleCenterSpin}
              disabled={spinning}
              className="absolute z-20 w-24 h-24 sm:w-28 sm:h-28 rounded-full btn-3d btn-3d-gold flex flex-col items-center justify-center font-black shadow-2xl disabled:opacity-80"
            >
              <span className="text-base sm:text-lg leading-tight">
                {spinning ? '...' : isAr ? 'تدوير!' : 'SPIN!'}
              </span>
              <span className="text-[11px] font-extrabold opacity-85 mt-0.5">
                {hasFreeSpin ? (isAr ? 'مجاني' : 'FREE') : '15 💎'}
              </span>
            </button>
          </div>

          {/* Celebration Win Banner */}
          {lastWon && (
            <div className="w-full px-4 py-3 rounded-2xl bg-gradient-to-l from-[#FFE854]/25 to-[#39FF88]/25 border-2 border-[#FFE854] text-center flex items-center justify-center gap-2 animate-gentle-pop">
              <Sparkles className="w-5 h-5 text-[#FFE854]" />
              <span className="text-sm md:text-base font-black text-white">
                {isAr ? `🎉 مبروك! ربحت: ${lastWon.icon} ${lastWon.labelAr}` : `🎉 WON: ${lastWon.icon} ${lastWon.labelEn}`}
              </span>
            </div>
          )}

          {/* Extra Free Ad Spin Button */}
          <button
            onClick={handleAdSpin}
            disabled={spinning}
            className="w-full py-3.5 rounded-2xl btn-3d btn-3d-orange font-black text-sm md:text-base flex items-center justify-center gap-2 disabled:opacity-55"
          >
            <PlayCircle className="w-5 h-5" />
            <span>{isAr ? 'تدوير إضافي مجاني (شاهد إعلان AD)' : 'FREE Bonus Spin (Watch AD)'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
