import React, { useEffect, useRef } from 'react';
import { Sparkles, Check, Crown, ArrowUpCircle, ArrowRight, ArrowLeft } from 'lucide-react';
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
    navigate,
    effectiveBallDamage,
    effectiveStarterBalls,
    buyOrEquipSkin,
    upgradeBallPower,
    upgradeStarterBalls,
  } = useGame();

  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';
  const cardClass = isDark
    ? 'bg-[#1D2842]/92 border-white/18 text-white'
    : 'bg-white/95 border-slate-300 text-[#182234]';
  const powerCost = 250 * save.ballPowerLevel;
  const starterCost = 220 * save.starterBallsLevel;

  return (
    <div className="cozy-scroll flex-1 w-full px-3 sm:px-5 md:px-7 py-3.5 sm:py-5 space-y-4 pb-24 sm:pb-28">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('home')}
            className="px-3.5 py-2 rounded-2xl btn-3d btn-3d-blue text-xs sm:text-sm font-black flex items-center gap-1.5"
          >
            {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isAr ? 'خريطة المراحل' : 'Stage Map'}</span>
          </button>
          <h2 className="text-lg sm:text-2xl font-black flex items-center gap-1.5">
            <Sparkles className="w-6 h-6 text-[#FFE854]" />
            <span>{isAr ? `متجر الكور والترقيات (${BALL_SKINS.length})` : `Balls & Upgrades (${BALL_SKINS.length})`}</span>
          </h2>
        </div>
      </div>

      {/* Ball Power & Starter Balls 3D Glossy Upgrades */}
      <div className="grid grid-cols-2 gap-3 md:gap-4">
        <div className={`p-4 rounded-3xl border-2 space-y-2.5 shadow-lg ${cardClass}`}>
          <div className="flex items-center justify-between text-xs sm:text-sm font-black">
            <span>{t.powerUpgrade}</span>
            <span className="font-mono text-[#4DFF91]">Lv.{save.ballPowerLevel}/15</span>
          </div>
          <div className="text-xs font-bold opacity-85">
            {isAr ? `الضرر الحالي: ${effectiveBallDamage} / ضربة` : `Damage: ${effectiveBallDamage} / hit`}
          </div>
          <button
            onClick={upgradeBallPower}
            disabled={save.ballPowerLevel >= 15}
            className="w-full py-2.5 rounded-2xl btn-3d btn-3d-green font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <ArrowUpCircle className="w-4 h-4" />
            <span>{save.ballPowerLevel >= 15 ? 'MAX' : `${powerCost} 🪙`}</span>
          </button>
        </div>

        <div className={`p-4 rounded-3xl border-2 space-y-2.5 shadow-lg ${cardClass}`}>
          <div className="flex items-center justify-between text-xs sm:text-sm font-black">
            <span>{t.starterUpgrade}</span>
            <span className="font-mono text-[#38BDF8]">Lv.{save.starterBallsLevel}/15</span>
          </div>
          <div className="text-xs font-bold opacity-85">
            {isAr ? `كرات البداية: ${effectiveStarterBalls} كرة` : `Start: ${effectiveStarterBalls} Balls`}
          </div>
          <button
            onClick={upgradeStarterBalls}
            disabled={save.starterBallsLevel >= 15}
            className="w-full py-2.5 rounded-2xl btn-3d btn-3d-blue font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <ArrowUpCircle className="w-4 h-4" />
            <span>{save.starterBallsLevel >= 15 ? 'MAX' : `${starterCost} 🪙`}</span>
          </button>
        </div>
      </div>

      {/* All Ball Skins Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4">
        {BALL_SKINS.map((skin) => {
          const unlocked = save.unlockedSkins.includes(skin.id);
          const equipped = save.equippedSkin === skin.id;

          return (
            <div
              key={skin.id}
              className={`rounded-3xl p-3.5 border-2 text-center space-y-2.5 shadow-lg transition ${
                equipped
                  ? 'border-[#4DFF91] bg-[#16A34A]/20 ring-2 ring-[#4DFF91]/40'
                  : skin.vipOnly
                  ? 'border-[#FFE854]/70 bg-[#F59E0B]/15'
                  : cardClass
              }`}
            >
              <div className="flex items-center justify-between text-xs font-black min-h-[20px]">
                {skin.bonusPower > 0 ? (
                  <span className="px-2 py-0.5 rounded-lg bg-[#A855F7]/35 text-[#E9D5FF]">
                    +{skin.bonusPower} PWR
                  </span>
                ) : (
                  <span />
                )}
                {skin.vipOnly && <Crown className="w-4 h-4 text-[#FFE854] fill-[#FFE854]" />}
              </div>

              <BallPreview skin={skin} />

              <div className="text-xs sm:text-sm font-black truncate">{isAr ? skin.nameAr : skin.nameEn}</div>

              <button
                onClick={() => buyOrEquipSkin(skin)}
                className={`w-full py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 btn-3d ${
                  equipped
                    ? 'btn-3d-green'
                    : unlocked
                    ? 'btn-3d-blue'
                    : skin.vipOnly
                    ? 'btn-3d-gold'
                    : skin.currency === 'gems'
                    ? 'btn-3d-purple'
                    : 'btn-3d-orange'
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
