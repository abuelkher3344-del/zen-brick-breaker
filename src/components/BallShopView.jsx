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
    // Soft trail dot preview
    ctx.fillStyle = skin.trail;
    ctx.beginPath();
    ctx.arc(16, 34, 6, 0, Math.PI * 2);
    ctx.arc(23, 28, 8, 0, Math.PI * 2);
    ctx.fill();
    drawStyledBall(ctx, 32, 22, 13, skin);
  }, [skin]);
  return <canvas ref={ref} width={54} height={46} className="mx-auto" />;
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
  const cardClass = isDark ? 'cozy-card-dark text-[#F3F1EC]' : 'cozy-card-light text-[#232B3B]';
  const powerCost = 250 * save.ballPowerLevel;
  const starterCost = 220 * save.starterBallsLevel;

  return (
    <div className="cozy-scroll flex-1 px-4 py-4 space-y-4 pb-24">
      <div>
        <h2 className="text-lg font-black flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#F6D582]" />
          {isAr ? 'متجر الكور والذيول والترقيات (16 شكلاً)' : 'Ball Skins, Trails & Upgrades (16)'}
        </h2>
        <p className="text-xs opacity-65">
          {isAr ? 'خصّص كرتك بألوان هادئة وذيول ناعمة ورقّي قوة الضربة!' : 'Customize cozy matte balls, trails, and boost hit power!'}
        </p>
      </div>

      {/* Ball Power & Starter Balls Upgrades */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className={`p-3.5 rounded-2xl border space-y-2 ${cardClass}`}>
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span>{t.powerUpgrade}</span>
            <span className="font-mono text-[#7CCBB3]">Lv.{save.ballPowerLevel}</span>
          </div>
          <div className="text-[11px] opacity-70">
            {isAr ? `الضرر الحالي: ${effectiveBallDamage} / ضربة` : `Damage: ${effectiveBallDamage} / hit`}
          </div>
          <button
            onClick={upgradeBallPower}
            disabled={save.ballPowerLevel >= 10}
            className="w-full py-2 rounded-xl bg-[#7CCBB3] text-[#162420] font-black text-xs flex items-center justify-center gap-1 active:scale-95 transition disabled:opacity-50"
          >
            <ArrowUpCircle className="w-3.5 h-3.5" />
            <span>{save.ballPowerLevel >= 10 ? 'MAX' : `${powerCost} 🪙`}</span>
          </button>
        </div>

        <div className={`p-3.5 rounded-2xl border space-y-2 ${cardClass}`}>
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span>{t.starterUpgrade}</span>
            <span className="font-mono text-[#7FB7E5]">Lv.{save.starterBallsLevel}</span>
          </div>
          <div className="text-[11px] opacity-70">
            {isAr ? `كرات البداية: ${effectiveStarterBalls} كرة` : `Start: ${effectiveStarterBalls} Balls`}
          </div>
          <button
            onClick={upgradeStarterBalls}
            disabled={save.starterBallsLevel >= 10}
            className="w-full py-2 rounded-xl bg-[#7FB7E5] text-[#14202E] font-black text-xs flex items-center justify-center gap-1 active:scale-95 transition disabled:opacity-50"
          >
            <ArrowUpCircle className="w-3.5 h-3.5" />
            <span>{save.starterBallsLevel >= 10 ? 'MAX' : `${starterCost} 🪙`}</span>
          </button>
        </div>
      </div>

      {/* 16 Skins Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {BALL_SKINS.map((skin) => {
          const unlocked = save.unlockedSkins.includes(skin.id);
          const equipped = save.equippedSkin === skin.id;

          return (
            <div
              key={skin.id}
              className={`rounded-2xl p-3 border text-center space-y-2 transition ${
                equipped
                  ? 'border-[#7CCBB3] bg-[#7CCBB3]/15'
                  : skin.vipOnly
                  ? 'border-[#F6D582]/45 bg-[#F6D582]/10'
                  : cardClass
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-bold">
                {skin.bonusPower > 0 ? (
                  <span className="px-1.5 py-0.5 rounded-md bg-[#A99BE8]/25 text-[#A99BE8]">
                    +{skin.bonusPower} PWR
                  </span>
                ) : (
                  <span />
                )}
                {skin.vipOnly && <Crown className="w-3.5 h-3.5 text-[#F6D582]" />}
              </div>

              <BallPreview skin={skin} />

              <div className="text-xs font-extrabold truncate">{isAr ? skin.nameAr : skin.nameEn}</div>

              <button
                onClick={() => buyOrEquipSkin(skin)}
                className={`w-full py-1.5 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 active:scale-95 transition ${
                  equipped
                    ? 'bg-[#7CCBB3] text-[#162420]'
                    : unlocked
                    ? isDark
                      ? 'bg-white/15 text-white'
                      : 'bg-slate-200 text-slate-800'
                    : skin.vipOnly
                    ? 'bg-[#F6D582] text-[#291A12]'
                    : skin.currency === 'gems'
                    ? 'bg-[#A99BE8] text-[#1C182E]'
                    : 'bg-[#F2B28C] text-[#291A12]'
                }`}
              >
                {equipped ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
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
