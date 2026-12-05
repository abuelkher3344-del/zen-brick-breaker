import React, { useEffect, useRef } from 'react';
import { Sparkles, Check, Crown, ArrowUpCircle } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { BALL_SKINS } from '../data/gameCatalog';
import { drawStyledBall } from '../engine/physicsEngine';

function BallPreview({ skin }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = skin.trail;
    ctx.beginPath();
    ctx.arc(18, 38, 7, 0, Math.PI * 2);
    ctx.arc(26, 31, 9, 0, Math.PI * 2);
    ctx.fill();
    drawStyledBall(ctx, 36, 24, 15, skin);
  }, [skin]);
  return <canvas ref={ref} width={62} height={52} className="mx-auto" />;
}

export default function BallShopView() {
  const {
    save,
    t,
    effectiveBallDamage,
    effectiveStarterBalls,
    buyOrEquipSkin,
    upgradeBallPower,
    upgradeStarterBalls,
  } = useGame();

  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';
  const cardClass = isDark ? 'cozy-card-dark text-white' : 'cozy-card-light text-[#182234]';
  const powerCost = 250 * save.ballPowerLevel;
  const starterCost = 220 * save.starterBallsLevel;

  return (
    <div className="cozy-scroll flex-1 px-4 py-4 space-y-4 pb-24">
      <div>
        <h2 className="text-xl font-black flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-[#FFD45C]" />
          {isAr ? 'متجر الكور والترقيات (16 شكلاً)' : 'Ball Skins & Upgrades (16)'}
        </h2>
        <p className="text-sm font-semibold opacity-80 mt-0.5">
          {isAr ? 'خصّص كرتك بألوان مشرقة وذيول ناعمة ورقّي قوة الضربة!' : 'Unlock vibrant matte balls, trails, and boost hit power!'}
        </p>
      </div>

      {/* Ball Power & Starter Balls Upgrades */}
      <div className="grid grid-cols-2 gap-3">
        <div className={`p-4 rounded-2xl border space-y-2 ${cardClass}`}>
          <div className="flex items-center justify-between text-sm font-black">
            <span>{t.powerUpgrade}</span>
            <span className="font-mono text-[#43E6BA]">Lv.{save.ballPowerLevel}</span>
          </div>
          <div className="text-xs font-bold opacity-80">
            {isAr ? `الضرر الحالي: ${effectiveBallDamage} / ضربة` : `Damage: ${effectiveBallDamage} / hit`}
          </div>
          <button
            onClick={upgradeBallPower}
            disabled={save.ballPowerLevel >= 10}
            className="w-full py-2.5 rounded-xl bg-[#43E6BA] text-[#0B241D] font-black text-sm flex items-center justify-center gap-1.5 active:scale-95 transition disabled:opacity-50"
          >
            <ArrowUpCircle className="w-4 h-4" />
            <span>{save.ballPowerLevel >= 10 ? 'MAX' : `${powerCost} 🪙`}</span>
          </button>
        </div>

        <div className={`p-4 rounded-2xl border space-y-2 ${cardClass}`}>
          <div className="flex items-center justify-between text-sm font-black">
            <span>{t.starterUpgrade}</span>
            <span className="font-mono text-[#58C8FF]">Lv.{save.starterBallsLevel}</span>
          </div>
          <div className="text-xs font-bold opacity-80">
            {isAr ? `كرات البداية: ${effectiveStarterBalls} كرة` : `Start: ${effectiveStarterBalls} Balls`}
          </div>
          <button
            onClick={upgradeStarterBalls}
            disabled={save.starterBallsLevel >= 10}
            className="w-full py-2.5 rounded-xl bg-[#58C8FF] text-[#0A1E33] font-black text-sm flex items-center justify-center gap-1.5 active:scale-95 transition disabled:opacity-50"
          >
            <ArrowUpCircle className="w-4 h-4" />
            <span>{save.starterBallsLevel >= 10 ? 'MAX' : `${starterCost} 🪙`}</span>
          </button>
        </div>
      </div>

      {/* 16 Skins Grid */}
      <div className="grid grid-cols-2 gap-3">
        {BALL_SKINS.map((skin) => {
          const unlocked = save.unlockedSkins.includes(skin.id);
          const equipped = save.equippedSkin === skin.id;

          return (
            <div
              key={skin.id}
              className={`rounded-2xl p-3.5 border-2 text-center space-y-2.5 transition ${
                equipped
                  ? 'border-[#43E6BA] bg-[#43E6BA]/15'
                  : skin.vipOnly
                  ? 'border-[#FFD45C]/60 bg-[#FFD45C]/12'
                  : cardClass
              }`}
            >
              <div className="flex items-center justify-between text-xs font-black">
                {skin.bonusPower > 0 ? (
                  <span className="px-2 py-0.5 rounded-lg bg-[#A88FFF]/30 text-[#D7CAFF]">
                    +{skin.bonusPower} PWR
                  </span>
                ) : (
                  <span />
                )}
                {skin.vipOnly && <Crown className="w-4 h-4 text-[#FFD45C]" />}
              </div>

              <BallPreview skin={skin} />

              <div className="text-sm font-black truncate">{isAr ? skin.nameAr : skin.nameEn}</div>

              <button
                onClick={() => buyOrEquipSkin(skin)}
                className={`w-full py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 active:scale-95 transition ${
                  equipped
                    ? 'bg-[#43E6BA] text-[#0B241D]'
                    : unlocked
                    ? isDark
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-900'
                    : skin.vipOnly
                    ? 'bg-[#FFD45C] text-[#2A1B04]'
                    : skin.currency === 'gems'
                    ? 'bg-[#A88FFF] text-white'
                    : 'bg-[#FFAC63] text-[#261206]'
                }`}
              >
                {equipped ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>{t.equipped}</span>
                  </>
                ) : unlocked ? (
                  <span>{t.equip}</span>
                ) : skin.vipOnly ? (
                  <span>{t.vipExclusive}</span>
                ) : (
                  <span>
                    {skin.price} {skin.currency === 'gems' ? '💎' : '🪙'}
                  </span>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
