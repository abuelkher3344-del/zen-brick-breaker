import React, { useEffect, useRef, useState } from 'react';
import { Disc, Gift, PlayCircle, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SPIN_REWARDS, getTodayDateKey } from '../data/gameCatalog';
import { MONETIZATION_CONFIG } from '../monetization-config';
import { soundEngine } from '../services/soundEngine';

export default function DailySpinView() {
  const { save, t, grantSpinReward, claimDailyLoginChest, watchRewardedAd, showToast } = useGame();
  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [lastWon, setLastWon] = useState(null);
  const tickTimersRef = useRef([]);

  useEffect(() => {
    return () => {
      tickTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  const today = getTodayDateKey();
  const maxFreeSpins = save.vip ? 2 : 1;
  const usedFree = save.lastSpinDate === today ? save.spinsUsedToday : 0;
  const hasFreeSpin = usedFree < maxFreeSpins;
  const dailyChestAvailable = save.lastLoginDate !== today;

  const scheduleWheelTicks = () => {
    tickTimersRef.current.forEach(clearTimeout);
    tickTimersRef.current = [];
    // Realistic decelerating peg clicks over the 3.8s spin duration
    const tickDelays = [
      70, 145, 225, 310, 400, 495, 600, 715, 840, 975, 1125,
      1290, 1475, 1680, 1910, 2170, 2460, 2790, 3160, 3550,
    ];
    tickDelays.forEach((ms) => {
      const id = setTimeout(() => soundEngine.playWheelTick(), ms);
      tickTimersRef.current.push(id);
    });
  };

  const triggerWheelSpin = (freeSpin) => {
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

  const handleSpin = () => {
    if (spinning) return;
    if (!hasFreeSpin && save.gems < 15) {
      showToast(isAr ? 'تحتاج 15 جوهرة — أو اضغط شاهد إعلان للفة مجانية!' : 'Need 15 Gems — or Watch Ad for a Free Spin!');
      return;
    }
    triggerWheelSpin(hasFreeSpin);
  };

  const handleAdSpin = () => {
    if (spinning) return;
    watchRewardedAd({
      placement: MONETIZATION_CONFIG.adMob.placements.dailySpinBonus,
      labelAr: 'لفة إضافية مجانية في عجلة الحظ الدائرية!',
      labelEn: 'Free Bonus Spin on the Lucky Wheel!',
      onReward: () => triggerWheelSpin(true),
    });
  };

  const cardClass = isDark ? 'cozy-card-dark text-white' : 'cozy-card-light text-[#182234]';
  const n = SPIN_REWARDS.length;
  const cx = 170;
  const cy = 170;
  const outerR = 152;
  const labelR = 104;
  const spinTransition = spinning ? 'transform 3.8s cubic-bezier(0.14, 0.74, 0.12, 0.99)' : 'none';

  return (
    <div className="cozy-scroll flex-1 w-full px-4 sm:px-6 md:px-8 py-4 md:py-6 space-y-4 md:space-y-5 pb-28 md:pb-32">
      <div className="text-center">
        <h2 className="text-xl md:text-2xl font-black flex items-center justify-center gap-2">
          <Disc className="w-6 h-6 md:w-7 md:h-7 text-[#FFD45C]" />
          {isAr ? 'عجلة الحظ اليومية والصناديق' : 'Daily Lucky Wheel & Chests'}
        </h2>
        <p className="text-sm md:text-base font-bold opacity-80 mt-0.5">
          {isAr
            ? `لفات مجانية متبقية اليوم: ${Math.max(0, maxFreeSpins - usedFree)} / ${maxFreeSpins}`
            : `Free spins left today: ${Math.max(0, maxFreeSpins - usedFree)} / ${maxFreeSpins}`}
        </p>
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 items-start">
      {/* High-Contrast Luxury Readable Circular Lucky Wheel */}
      <div className={`lg:col-span-7 rounded-3xl p-4 sm:p-6 border flex flex-col items-center space-y-4 ${cardClass}`}>
        <div className="relative w-[308px] h-[308px] sm:w-[340px] sm:h-[340px] md:w-[380px] md:h-[380px] flex items-center justify-center">
          {/* Prominent Golden Pointer Arrow at Top */}
          <div className="absolute -top-2.5 z-20 flex flex-col items-center drop-shadow-[0_4px_10px_rgba(0,0,0,0.65)]">
            <svg width="36" height="34" viewBox="0 0 36 34">
              <polygon
                points="18,32 3,4 33,4"
                fill="#FFD45C"
                stroke="#111827"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <circle cx="18" cy="11" r="4" fill="#FFFFFF" />
            </svg>
          </div>

          {/* Outer Ambient Halo */}
          <div className="absolute inset-1 rounded-full bg-gradient-to-tr from-[#FFD45C]/30 via-[#43E6BA]/20 to-[#A88FFF]/30 blur-md pointer-events-none" />

          <svg
            id="lucky-wheel-svg"
            viewBox="0 0 340 340"
            className="w-full h-full drop-shadow-2xl relative z-10"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinTransition,
            }}
          >
            <defs>
              <linearGradient id="wheelGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFE58F" />
                <stop offset="50%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#FDE68A" />
              </linearGradient>
              <radialGradient id="wheelHubGrad" cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#2B3D60" />
                <stop offset="100%" stopColor="#0E1729" />
              </radialGradient>
            </defs>

            {/* Outer Metallic Gold Rim */}
            <circle cx={cx} cy={cy} r="165" fill="url(#wheelGoldRim)" stroke="#111827" strokeWidth="3" />
            <circle cx={cx} cy={cy} r="154" fill="#111827" />

            {/* 16 Alternating Luminous Rim Bulbs */}
            {Array.from({ length: 16 }).map((_, idx) => {
              const ang = (idx * 360) / 16 - 90;
              const rad = (ang * Math.PI) / 180;
              const bx = cx + 159.5 * Math.cos(rad);
              const by = cy + 159.5 * Math.sin(rad);
              return (
                <circle
                  key={idx}
                  cx={bx}
                  cy={by}
                  r={idx % 2 === 0 ? 4.2 : 3.2}
                  fill={idx % 2 === 0 ? '#FFFFFF' : '#43E6BA'}
                  stroke="#0B1220"
                  strokeWidth="1"
                />
              );
            })}

            {/* 8 High-Contrast Slices with Upright, Giant, Crystal-Clear Icons & Bold Numbers */}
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
                  {/* Subtle inner bevel highlight */}
                  <path
                    d={`M${cx},${cy} L${x1},${y1} A${outerR},${outerR} 0 0,1 ${x2},${y2} Z`}
                    fill="none"
                    stroke="rgba(0,0,0,0.22)"
                    strokeWidth="1"
                  />

                  {/* Upright Counter-Rotated High-Contrast Badge (Always Horizontal & Straight!) */}
                  <g
                    style={{
                      transform: `rotate(${-rotation}deg)`,
                      transformOrigin: `${tx}px ${ty}px`,
                      transition: spinTransition,
                    }}
                  >
                    {/* Crisp Large Emoji Icon */}
                    <text
                      x={tx}
                      y={ty - 12}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="24"
                      style={{ filter: 'drop-shadow(0px 2px 3px rgba(0,0,0,0.45))' }}
                    >
                      {seg.icon}
                    </text>

                    {/* High-Contrast Dark Badge Pill behind Text */}
                    <rect
                      x={tx - 29}
                      y={ty + 2}
                      width="58"
                      height="24"
                      rx="12"
                      fill={seg.isJackpot ? '#1C1104' : 'rgba(11, 18, 34, 0.9)'}
                      stroke={seg.isJackpot ? '#FFD45C' : 'rgba(255,255,255,0.65)'}
                      strokeWidth={seg.isJackpot ? '2.2' : '1.5'}
                    />

                    {/* Giant Bold Number / Short Word */}
                    <text
                      x={tx}
                      y={ty + 14.5}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={seg.isJackpot ? '#FFD45C' : '#FFFFFF'}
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

            {/* Center Metallic Hub */}
            <circle cx={cx} cy={cy} r="36" fill="url(#wheelHubGrad)" stroke="#FFD45C" strokeWidth="4.5" />
            <circle cx={cx} cy={cy} r="28" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
            <g
              style={{
                transform: `rotate(${-rotation}deg)`,
                transformOrigin: `${cx}px ${cy}px`,
                transition: spinTransition,
              }}
            >
              <text
                x={cx}
                y={cy + 1}
                textAnchor="middle"
                dominantBaseline="middle"
                fill="#FFD45C"
                fontSize="16"
                fontWeight="900"
                fontFamily='"Plus Jakarta Sans", sans-serif'
              >
                ZEN
              </text>
            </g>
          </svg>
        </div>

        {/* Last Won Highlight Strip */}
        {lastWon && (
          <div className="w-full px-4 py-2.5 rounded-2xl bg-[#FFD45C]/20 border border-[#FFD45C]/60 text-center flex items-center justify-center gap-2 animate-gentle-pop">
            <Sparkles className="w-4 h-4 text-[#FFD45C]" />
            <span className="text-sm font-black">
              {isAr ? `ربحت: ${lastWon.icon} ${lastWon.labelAr}` : `Won: ${lastWon.icon} ${lastWon.labelEn}`}
            </span>
          </div>
        )}

        <div className="w-full space-y-2.5">
          <button
            onClick={handleSpin}
            disabled={spinning}
            className={`w-full py-3.5 rounded-2xl font-black text-base shadow-lg active:scale-95 transition disabled:opacity-60 ${
              hasFreeSpin ? 'bg-[#43E6BA] text-[#0B241D]' : 'bg-[#A88FFF] text-white'
            }`}
          >
            {spinning ? (isAr ? 'جاري اللف...' : 'Spinning...') : hasFreeSpin ? t.spinNow : t.spinWithGems}
          </button>

          <button
            onClick={handleAdSpin}
            disabled={spinning}
            className="w-full py-3 rounded-2xl bg-gradient-to-l from-[#FFD45C] to-[#FFAC63] text-[#261206] font-black text-sm flex items-center justify-center gap-2 shadow-md active:scale-95 transition disabled:opacity-60"
          >
            <PlayCircle className="w-5 h-5" />
            <span>{t.watchAdSpin}</span>
          </button>
        </div>
      </div>

      {/* 7-Day Chest Tracker */}
      <div className={`lg:col-span-5 rounded-3xl p-4 md:p-6 border space-y-4 ${cardClass}`}>
        <div className="flex items-center justify-between">
          <div className="text-base font-black flex items-center gap-2">
            <Gift className="w-5 h-5 text-[#FFD45C]" />
            {t.dailyChest}
          </div>
          <button
            onClick={claimDailyLoginChest}
            disabled={!dailyChestAvailable}
            className={`px-4 py-1.5 rounded-xl text-xs font-black ${
              dailyChestAvailable ? 'bg-[#FFD45C] text-[#2A1B04]' : 'opacity-45 border'
            }`}
          >
            {dailyChestAvailable ? t.claim : t.claimed}
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7].map((day) => {
            const done = day <= save.loginStreak;
            return (
              <div
                key={day}
                className={`py-2.5 rounded-xl text-center border text-xs font-black ${
                  done
                    ? 'bg-[#43E6BA]/25 border-[#43E6BA] text-[#43E6BA]'
                    : isDark
                    ? 'bg-white/10 border-white/15'
                    : 'bg-slate-100 border-slate-200'
                }`}
              >
                <div>D{day}</div>
                <div className="mt-0.5">{done ? '✓' : '🎁'}</div>
              </div>
            );
          })}
        </div>
      </div>
      </div>
    </div>
  );
}
