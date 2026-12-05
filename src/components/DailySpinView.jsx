import React, { useState } from 'react';
import { Disc, Gift } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { SPIN_REWARDS, getTodayDateKey } from '../data/gameCatalog';

export default function DailySpinView() {
  const { save, t, grantSpinReward, claimDailyLoginChest, showToast } = useGame();
  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);

  const today = getTodayDateKey();
  const maxFreeSpins = save.vip ? 2 : 1;
  const usedFree = save.lastSpinDate === today ? save.spinsUsedToday : 0;
  const hasFreeSpin = usedFree < maxFreeSpins;
  const dailyChestAvailable = save.lastLoginDate !== today;

  const handleSpin = () => {
    if (spinning) return;
    if (!hasFreeSpin && save.gems < 15) {
      showToast(isAr ? 'تحتاج 15 جوهرة للفة إضافية' : 'Need 15 Gems for extra spin');
      return;
    }

    const idx = Math.floor(Math.random() * SPIN_REWARDS.length);
    const sliceAngle = 360 / SPIN_REWARDS.length;
    // Align target wedge cleanly under top pointer (0 deg)
    const targetOffset = 360 - (idx * sliceAngle + sliceAngle / 2);
    const extraTurns = 360 * 5;
    const nextRot = rotation - (rotation % 360) + extraTurns + targetOffset;

    setSpinning(true);
    setRotation(nextRot);

    setTimeout(() => {
      setSpinning(false);
      grantSpinReward(SPIN_REWARDS[idx], hasFreeSpin);
    }, 3600);
  };

  const cardClass = isDark ? 'cozy-card-dark text-[#F3F1EC]' : 'cozy-card-light text-[#232B3B]';
  const n = SPIN_REWARDS.length;

  return (
    <div className="cozy-scroll flex-1 px-4 py-4 space-y-4 pb-24">
      <div className="text-center">
        <h2 className="text-lg font-black flex items-center justify-center gap-2">
          <Disc className="w-5 h-5 text-[#A99BE8]" />
          {isAr ? 'عجلة الحظ اليومية والصناديق' : 'Daily Spin Wheel & Chests'}
        </h2>
        <p className="text-xs opacity-65 mt-0.5">
          {isAr
            ? `لفات مجانية متبقية اليوم: ${Math.max(0, maxFreeSpins - usedFree)} / ${maxFreeSpins}`
            : `Free spins left today: ${Math.max(0, maxFreeSpins - usedFree)} / ${maxFreeSpins}`}
        </p>
      </div>

      {/* Animated Soft Pastel SVG Wheel */}
      <div className={`rounded-3xl p-5 border flex flex-col items-center space-y-4 ${cardClass}`}>
        <div className="relative w-64 h-64 flex items-center justify-center">
          {/* Top Pointer */}
          <div className="absolute -top-2 z-20 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[18px] border-l-transparent border-r-transparent border-t-[#F6D582] drop-shadow" />

          <svg
            viewBox="0 0 240 240"
            className="w-60 h-60 drop-shadow-xl"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? 'transform 3.5s cubic-bezier(0.15, 0.72, 0.14, 0.99)' : 'none',
            }}
          >
            {SPIN_REWARDS.map((seg, i) => {
              const startAng = (i * 360) / n - 90;
              const endAng = ((i + 1) * 360) / n - 90;
              const rad1 = (startAng * Math.PI) / 180;
              const rad2 = (endAng * Math.PI) / 180;
              const x1 = 120 + 112 * Math.cos(rad1);
              const y1 = 120 + 112 * Math.sin(rad1);
              const x2 = 120 + 112 * Math.cos(rad2);
              const y2 = 120 + 112 * Math.sin(rad2);
              const midAng = (startAng + endAng) / 2;
              const midRad = (midAng * Math.PI) / 180;
              const tx = 120 + 70 * Math.cos(midRad);
              const ty = 120 + 70 * Math.sin(midRad);

              return (
                <g key={seg.id}>
                  <path
                    d={`M120,120 L${x1},${y1} A112,112 0 0,1 ${x2},${y2} Z`}
                    fill={seg.color}
                    stroke="#161B26"
                    strokeWidth="2"
                  />
                  <text
                    x={tx}
                    y={ty}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill="#161B26"
                    fontSize="9.5"
                    fontWeight="800"
                    transform={`rotate(${midAng + 90} ${tx} ${ty})`}
                  >
                    {isAr ? seg.labelAr : seg.labelEn}
                  </text>
                </g>
              );
            })}
            <circle cx="120" cy="120" r="24" fill="#161B26" stroke="#F6D582" strokeWidth="3" />
            <text x="120" y="124" textAnchor="middle" fill="#F6D582" fontSize="12" fontWeight="900">
              ZEN
            </text>
          </svg>
        </div>

        <button
          onClick={handleSpin}
          disabled={spinning}
          className={`w-full py-3.5 rounded-2xl font-black text-sm shadow-md active:scale-95 transition disabled:opacity-60 ${
            hasFreeSpin ? 'bg-[#7CCBB3] text-[#162420]' : 'bg-[#A99BE8] text-[#1C182E]'
          }`}
        >
          {spinning ? (isAr ? 'جاري اللف...' : 'Spinning...') : hasFreeSpin ? t.spinNow : t.spinWithGems}
        </button>
      </div>

      {/* 7-Day Chest Tracker */}
      <div className={`rounded-3xl p-4 border space-y-3 ${cardClass}`}>
        <div className="flex items-center justify-between">
          <div className="text-sm font-black flex items-center gap-1.5">
            <Gift className="w-4 h-4 text-[#F6D582]" />
            {t.dailyChest}
          </div>
          <button
            onClick={claimDailyLoginChest}
            disabled={!dailyChestAvailable}
            className={`px-3 py-1 rounded-xl text-xs font-black ${
              dailyChestAvailable ? 'bg-[#F6D582] text-[#291A12]' : 'opacity-40 border'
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
                className={`py-2 rounded-xl text-center border text-[10px] font-black ${
                  done
                    ? 'bg-[#7CCBB3]/25 border-[#7CCBB3] text-[#7CCBB3]'
                    : isDark
                    ? 'bg-white/5 border-white/10'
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
  );
}
