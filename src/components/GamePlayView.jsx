import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  FastForward,
  Home,
  RotateCcw,
  Star,
  Crown,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  PlayCircle,
  Settings,
  Pause,
  Play,
  Loader2,
  ShieldAlert,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ZenPhysicsEngine } from '../engine/physicsEngine';
import {
  POWERUPS_CATALOG,
  PAUSE_QUICK_OFFERS,
  RESCUE_STEPS,
  TOTAL_STAGES,
} from '../data/gameCatalog';
import { purchaseStorePack } from '../services/billingService';
import PowerupIcon from './PowerupIcon';
import {
  SolidBallShopIcon,
  SolidDownRecallIcon,
  SolidLightningIcon,
  SolidPauseIcon,
  SolidHammerIcon,
} from './SolidUiIcons';

export default function GamePlayView() {
  const {
    save,
    t,
    playConfig,
    navigate,
    openModal,
    openStoreModal,
    storeModalTab,
    startGame,
    startRescueGame,
    activeSkin,
    effectiveBallDamage,
    effectiveStarterBalls,
    incrementMission,
    addCurrency,
    completeStage,
    recordEndlessScore,
    consumeBooster,
    addBooster,
    buyPowerupPackWithGold,
    buySinglePowerupWithGold,
    watchRewardedAd,
    spendGemsForRevive,
    applyStoreReward,
    toggleSound,
    settingsOpen,
    setSettingsOpen,
    adModal,
    showToast,
  } = useGame();

  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';

  const [hud, setHud] = useState({
    phase: 'aiming',
    score: 0,
    totalBalls: effectiveStarterBalls,
    doubleActive: false,
    fastForward: false,
    progressPct: 0,
    bossHp: 0,
    bossMaxHp: 0,
    wave: 1,
    combo: 0,
    isAiming: false,
  });
  const [paused, setPaused] = useState(false);
  const [quickRefillPu, setQuickRefillPu] = useState(null);
  const [busyOfferSku, setBusyOfferSku] = useState('');
  const [bossBannerVisible, setBossBannerVisible] = useState(false);
  const [victoryInfo, setVictoryInfo] = useState(null);
  const [adDoubledVictory, setAdDoubledVictory] = useState(false);
  const [gameOverInfo, setGameOverInfo] = useState(null);

  useEffect(() => {
    setVictoryInfo(null);
    setAdDoubledVictory(false);
    setGameOverInfo(null);
    setPaused(false);
    setQuickRefillPu(null);
    if (!canvasRef.current) return;

    const engine = new ZenPhysicsEngine(canvasRef.current, {
      mode: playConfig.mode,
      stageNum: playConfig.stageNum,
      rescueStep: playConfig.rescueStep || 0,
      theme: save.theme,
      lang: save.lang,
      skin: activeSkin,
      ballDamage: effectiveBallDamage,
      starterBalls: effectiveStarterBalls,
      aimSensitivity: save.aimSensitivity || 'precise',
      aimControlMode: save.aimControlMode || 'hybrid',
      graphicsQuality: save.graphicsQuality || 'high',
      onHudUpdate: (next) => setHud(next),
      onBrickDestroyed: (count) => incrementMission('m_bricks', count),
      onCoinsPicked: (amt) => addCurrency(amt, 0),
      onStageWin: (info) => {
        completeStage(info);
        setVictoryInfo(info);
      },
      onGameOver: (info) => {
        if (playConfig.mode === 'endless') recordEndlessScore(info.score);
        setGameOverInfo(info);
      },
    });

    engineRef.current = engine;
    const isBoss = playConfig.mode === 'stage' && playConfig.stageNum % 10 === 0;
    let bossTimer = null;
    if (isBoss) {
      setBossBannerVisible(true);
      bossTimer = setTimeout(() => setBossBannerVisible(false), 2300);
    } else {
      setBossBannerVisible(false);
    }

    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);

    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      ro = new ResizeObserver(() => engine.resize());
      ro.observe(containerRef.current);
    }

    return () => {
      if (bossTimer) clearTimeout(bossTimer);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playConfig.runId, playConfig.mode, playConfig.stageNum]);

  useEffect(() => {
    engineRef.current?.updateExternalConfig({
      theme: save.theme,
      lang: save.lang,
      skin: activeSkin,
      ballDamage: effectiveBallDamage,
      aimSensitivity: save.aimSensitivity || 'precise',
      aimControlMode: save.aimControlMode || 'hybrid',
      graphicsQuality: save.graphicsQuality || 'high',
    });
  }, [
    save.theme,
    save.lang,
    activeSkin,
    effectiveBallDamage,
    save.aimSensitivity,
    save.aimControlMode,
    save.graphicsQuality,
  ]);

  // Freeze physics whenever Pause, Quick-Buy, Store, Settings, or Rewarded Ad is open
  useEffect(() => {
    engineRef.current?.setPaused(
      paused || Boolean(quickRefillPu) || Boolean(storeModalTab) || settingsOpen || Boolean(adModal)
    );
  }, [paused, quickRefillPu, storeModalTab, settingsOpen, adModal]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !victoryInfo && !gameOverInfo) {
        if (quickRefillPu) setQuickRefillPu(null);
        else setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [victoryInfo, gameOverInfo, quickRefillPu]);

  const executePowerupEffect = (key) => {
    const engine = engineRef.current;
    if (!engine) return false;
    if (key === 'clearRow') return engine.clearBottomRow();
    if (key === 'doubleBalls') return engine.activateDoubleBalls();
    if (key === 'squareBomb') return engine.detonateSquareBomb();
    if (key === 'crossLaser') return engine.fireCrossLasers();
    return false;
  };

  const handlePowerupTap = (pu) => {
    const engine = engineRef.current;
    if (!engine || paused || hud.phase === 'victory' || hud.phase === 'gameover') return;
    const qty = save.boosters[pu.key] || 0;

    // Out of this Power-up -> Open In-Stage Quick Refill (Buy with Gold OR Watch AD without leaving stage!)
    if (qty <= 0) {
      setQuickRefillPu(pu);
      return;
    }

    const ok = executePowerupEffect(pu.key);
    if (ok) consumeBooster(pu.key);
  };

  const handleQuickBuySingleAndUse = (pu) => {
    if (!buySinglePowerupWithGold(pu)) return;
    setQuickRefillPu(null);
    setTimeout(() => {
      const ok = executePowerupEffect(pu.key);
      if (ok) consumeBooster(pu.key);
    }, 60);
  };

  const handleQuickBuyThreePack = (pu) => {
    if (buyPowerupPackWithGold(pu)) {
      setQuickRefillPu(null);
    }
  };

  const handleQuickRefillAd = (pu) => {
    setQuickRefillPu(null);
    watchRewardedAd({
      placement: `booster_${pu.key}`,
      labelAr: `احصل على +2 (${pu.nameAr}) مجاناً داخل المرحلة!`,
      labelEn: `Get +2 Free (${pu.nameEn}) right in this stage!`,
      onReward: () => {
        addBooster(pu.key, 2);
        showToast(isAr ? `تمت إضافة +2 (${pu.nameAr}) مجاناً! ⚡` : `+2 Free (${pu.nameEn}) added! ⚡`);
      },
    });
  };

  const handlePauseQuickOffer = async (offer) => {
    if (busyOfferSku) return;
    setBusyOfferSku(offer.sku);
    try {
      const res = await purchaseStorePack(offer);
      if (res.ok) {
        applyStoreReward(
          offer.reward,
          isAr ? `تم تفعيل ${offer.titleAr} بنجاح! 🎉` : `${offer.titleEn} Activated! 🎉`
        );
      } else if (!res.cancelled) {
        showToast(isAr ? 'العرض متاح عبر Google Play Billing.' : 'Offer available via Google Play Billing.');
      }
    } finally {
      setBusyOfferSku('');
    }
  };

  const handleQuickAssist = () => {
    const engine = engineRef.current;
    if (!engine || paused) return;
    if ((save.coins || 0) < 200) {
      showToast(isAr ? 'تحتاج 200 ذهب للمساعدة السريعة' : 'Need 200 gold for Quick Assist');
      return;
    }
    if (engine.detonateSquareBomb()) addCurrency(-200, 0);
  };

  const handleReviveWithGems = () => {
    if (!spendGemsForRevive()) {
      showToast(isAr ? 'تحتاج 15 جوهرة — أو اضغط شاهد إعلان للاستمرار مجاناً!' : 'Need 15 Gems — or Watch Ad for Free Revive!');
      return;
    }
    setGameOverInfo(null);
    engineRef.current?.reviveClearRows(3, 0);
  };

  const handleReviveWithAd = () => {
    watchRewardedAd({
      placement: 'gameover_revive',
      labelAr: 'مسح 3 صفوف + 5 كرات إضافية مجاناً!',
      labelEn: 'Clear 3 Rows + 5 Bonus Balls Free!',
      onReward: () => {
        setGameOverInfo(null);
        engineRef.current?.reviveClearRows(3, 5);
        showToast(isAr ? 'تم مسح 3 صفوف وإضافة +5 كرات مجاناً!' : '3 Rows Cleared + 5 Extra Balls!');
      },
    });
  };

  const handleDoubleVictoryCoinsAd = () => {
    if (!victoryInfo || adDoubledVictory) return;
    const baseCoins = victoryBaseCoins;
    watchRewardedAd({
      placement: 'victory_double_coins',
      labelAr: `مضاعفة مكافأة المرحلة (+${baseCoins} عملة إضافية)!`,
      labelEn: `Double Stage Coins (+${baseCoins} Extra Coins)!`,
      onReward: () => {
        addCurrency(baseCoins, 0);
        setAdDoubledVictory(true);
        showToast(isAr ? `مبروك! تمت مضاعفة العملات +${baseCoins} 🪙` : `Awesome! +${baseCoins} Bonus Coins 🪙`);
      },
    });
  };

  const modeTitle =
    playConfig.mode === 'rescue'
      ? `${t.rescueStage} ${playConfig.rescueStep || 1}/5`
      : playConfig.mode === 'daily'
      ? t.daily
      : playConfig.mode === 'endless'
      ? `${t.endless} • W${hud.wave}`
      : hud.bossMaxHp > 0
      ? `${t.bossStage} ${playConfig.stageNum}`
      : `${t.stageLabel} ${playConfig.stageNum}`;

  const rescueStepSpec = victoryInfo?.isRescue
    ? RESCUE_STEPS.find((s) => s.step === victoryInfo.rescueStep)
    : null;

  const victoryBaseCoins = victoryInfo
    ? victoryInfo.isRescue
      ? (rescueStepSpec?.reward?.coins || 200) * (save.vip ? 2 : 1)
      : (victoryInfo.isDaily ? 250 : victoryInfo.isBoss ? 320 : 80 + victoryInfo.stars * 30) * (save.vip ? 2 : 1)
    : 0;
  const victoryBaseGems = victoryInfo
    ? victoryInfo.isRescue
      ? (rescueStepSpec?.reward?.gems || 0) * (save.vip ? 2 : 1)
      : (victoryInfo.isDaily ? 18 : victoryInfo.isBoss ? 15 : victoryInfo.stars === 3 ? 4 : 2) * (save.vip ? 2 : 1)
    : 0;

  const puClearRow = POWERUPS_CATALOG[0];
  const puDoubleBalls = POWERUPS_CATALOG[1];
  const puSquareBomb = POWERUPS_CATALOG[2];
  const puCrossLaser = POWERUPS_CATALOG[3];

  const barPct =
    hud.bossMaxHp > 0
      ? Math.max(0, Math.min(100, Math.round((hud.bossHp / hud.bossMaxHp) * 100)))
      : Math.max(4, Math.min(100, hud.progressPct));

  const renderGoldenPowerupBtn = (pu) => {
    const qty = save.boosters[pu.key] || 0;
    const isActiveDouble = pu.key === 'doubleBalls' && hud.doubleActive;
    return (
      <button
        key={pu.key}
        id={`powerup-btn-${pu.key}`}
        onClick={() => handlePowerupTap(pu)}
        className={`relative w-[60px] h-[60px] btn-golden-square flex flex-col items-center justify-center gap-0.5 shrink-0 ${
          isActiveDouble ? 'ring-2 ring-[#FFFFFF]' : ''
        }`}
        title={isAr ? pu.nameAr : pu.nameEn}
        aria-label={isAr ? pu.nameAr : pu.nameEn}
      >
        <PowerupIcon type={pu.key} className="w-[28px] h-[28px]" color="#9A3400" />
        <span className="text-[14px] font-black font-mono leading-none text-[#9A3400]">
          {qty > 0 ? qty : '+'}
        </span>
      </button>
    );
  };

  const inFlight = hud.phase === 'firing' || hud.phase === 'recalling';
  const turboLevel = hud.speedLevel || 1;
  const turboBtn = (
    <button
      id="hud-fast2x-btn"
      onClick={() => engineRef.current?.toggleFastForward()}
      className={`relative w-[66px] h-[66px] btn-turbo-bolt flex flex-col items-center justify-center shrink-0 ${
        turboLevel > 1 ? 'btn-turbo-bolt-active' : ''
      }`}
      aria-label={t.fast2x}
      title={t.fast2x}
    >
      <SolidLightningIcon className="w-8 h-8" color={turboLevel > 1 ? '#FFE033' : '#FFFFFF'} />
      {turboLevel > 1 && (
        <span className="absolute -top-2 px-1.5 py-0.5 rounded-full bg-[#FFE033] text-[#26140C] text-[10px] font-black leading-none">
          {turboLevel}×
        </span>
      )}
    </button>
  );

  return (
    <div className="flex flex-col h-full w-full relative">
      {/* =====================================================================
          COMPACT 48px BRICK-WALL TOP BAR
          Left: Golden-Orange Ball Store | Center: Stage, Score & 3-Star Bar | Right: Glossy Pink/Red Pause
         ===================================================================== */}
      <div
        dir="ltr"
        className="w-full h-[52px] px-2.5 sm:px-4 brick-bar-strip border-b-2 border-[#FF8800]/55 shrink-0 flex items-center justify-between gap-2.5"
      >
        {/* Left: Glossy Golden-Orange Ball Shop Button */}
        <button
          id="hud-ball-shop-btn"
          onClick={() => openStoreModal('balls')}
          className="w-[40px] h-[40px] btn-golden-square !rounded-[12px] flex items-center justify-center shrink-0"
          aria-label={isAr ? 'متجر الكور' : 'Ball Shop'}
          title={isAr ? 'متجر الكور' : 'Ball Shop'}
        >
          <SolidBallShopIcon className="w-6 h-6" color="#9A3400" />
        </button>

        {/* Center: Stage Number, Score & 3-Star Progress Bar */}
        <div className="flex-1 min-w-0 max-w-[340px] flex flex-col justify-center">
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-black leading-none text-white">
            {playConfig.mode === 'rescue' && <ShieldAlert className="w-3.5 h-3.5 text-[#00D4FF] shrink-0" />}
            {hud.bossMaxHp > 0 && <Crown className="w-3.5 h-3.5 text-[#FFE033] shrink-0" />}
            <span className="truncate">{modeTitle}</span>
            <span className="opacity-45">•</span>
            <span className="font-mono text-[#FFE033]">{hud.score.toLocaleString()}</span>
          </div>

          {playConfig.mode !== 'endless' && (
            <div className="relative mt-1.5 h-2.5 w-full rounded-full bg-[#0E1320] border border-[#FF8800]/45 overflow-visible">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${barPct}%`,
                  background:
                    hud.bossMaxHp > 0
                      ? 'linear-gradient(90deg, #FF3B8D, #FFE033)'
                      : 'linear-gradient(90deg, #FFE033, #FF7700)',
                }}
              />
              {/* 3 Crisp Star Markers along progress track */}
              {[33, 66, 98].map((mark, idx) => {
                const lit = hud.bossMaxHp > 0 ? 100 - barPct >= mark - 10 : barPct >= mark;
                return (
                  <span
                    key={idx}
                    style={{ left: `${mark}%` }}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        lit ? 'text-[#FFE033] fill-[#FFE033]' : 'text-slate-500 fill-[#1E293B]'
                      }`}
                    />
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Glossy Pink/Red Pause Button */}
        <button
          id="pause-game-btn"
          onClick={() => setPaused(true)}
          className="w-[40px] h-[40px] btn-pause-pink flex items-center justify-center shrink-0"
          aria-label="Pause"
          title={isAr ? 'إيقاف مؤقت' : 'Pause'}
        >
          <SolidPauseIcon className="w-4 h-4" color="#FFFFFF" />
        </button>
      </div>

      {/* 60 FPS Full-Bleed Dynamic Canvas Arena */}
      <div ref={containerRef} className="flex-1 w-full min-h-0 relative overflow-hidden">
        <canvas
          ref={canvasRef}
          className="game-canvas w-full h-full cursor-crosshair"
          onPointerDown={(e) => {
            try {
              e.currentTarget.setPointerCapture?.(e.pointerId);
            } catch {}
            engineRef.current?.handlePointerDown(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => engineRef.current?.handlePointerMove(e.clientX, e.clientY)}
          onPointerUp={() => engineRef.current?.handlePointerUp()}
          onPointerCancel={() => engineRef.current?.handlePointerUp()}
        />

        {/* Boss Entrance Warning Banner */}
        {bossBannerVisible && (
          <div className="pointer-events-none absolute top-3 inset-x-4 z-20 flex justify-center animate-gentle-pop">
            <div className="px-4 py-2 rounded-2xl arcade-ribbon-red text-white font-black text-sm flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#FFE033]" />
              <span>{isAr ? `⚠️ تحدي الزعيم — المرحلة ${playConfig.stageNum}` : `⚠️ BOSS BATTLE — STAGE ${playConfig.stageNum}`}</span>
            </div>
          </div>
        )}

      </div>

      {/* =====================================================================
          COMPACT 68px SINGLE-ROW BRICK-WALL BOTTOM BAR (5 Aligned Buttons!)
          Left 2: Clear Row + Double Balls | Center: Dark #26140C Glowing ⚡ | Right 2: Square Bomb + Laser
         ===================================================================== */}
      <div
        id="gameplay-powerups-bar"
        dir="ltr"
        className="w-full h-[86px] px-2 sm:px-4 brick-bar-strip brick-stone-ledge shrink-0 flex items-center justify-center"
      >
        {inFlight ? (
          <div className="w-full max-w-md flex items-center justify-between gap-2">
            <button
              id="quick-assist-btn"
              onClick={handleQuickAssist}
              className="w-[96px] h-[60px] btn-golden-square flex flex-col items-center justify-center shrink-0"
              aria-label="Quick Assist"
            >
              <span className="text-[20px] font-black font-mono leading-none text-[#9A3400]">200</span>
              <span className="text-[12px] leading-none mt-0.5">🪙</span>
            </button>
            {turboBtn}
            <button
              id="recall-balls-btn"
              onClick={() => engineRef.current?.recallBalls()}
              className="w-[96px] h-[60px] btn-golden-square flex flex-col items-center justify-center shrink-0"
              aria-label="Recall"
            >
              <SolidDownRecallIcon className="w-6 h-6" color="#9A3400" />
              <span className="text-[11px] font-black leading-none text-[#9A3400] mt-0.5">{isAr ? 'مجاناً' : 'FREE'}</span>
            </button>
          </div>
        ) : (
          <div className="w-full max-w-md flex items-center justify-between gap-2">
            {renderGoldenPowerupBtn(puClearRow)}
            {renderGoldenPowerupBtn(puDoubleBalls)}
            {turboBtn}
            {renderGoldenPowerupBtn(puSquareBomb)}
            {renderGoldenPowerupBtn(puCrossLaser)}
          </div>
        )}
      </div>

      {/* =====================================================================
          IN-STAGE QUICK REFILL MODAL (Buy with Gold OR Watch AD without leaving!)
         ===================================================================== */}
      {quickRefillPu && (
        <div
          id="quick-refill-powerup-modal"
          className="absolute inset-0 z-40 bg-[#0A0D18]/86 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setQuickRefillPu(null);
          }}
        >
          <div className="w-full max-w-sm rounded-[30px] arcade-panel border-[#FFE854] overflow-hidden animate-gentle-pop text-white">
            <div className="arcade-ribbon-red px-4 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PowerupIcon type={quickRefillPu.key} className="w-7 h-7" />
                <h3 className="text-base sm:text-lg font-black">
                  {isAr ? quickRefillPu.nameAr : quickRefillPu.nameEn}
                </h3>
              </div>
              <button
                onClick={() => setQuickRefillPu(null)}
                className="w-8 h-8 rounded-xl bg-black/35 border border-white/30 flex items-center justify-center"
                aria-label="Close Quick Refill"
              >
                <X className="w-4 h-4" strokeWidth={3} />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-3.5 text-center">
              <div className="flex items-center justify-between px-3.5 py-2 rounded-2xl bg-black/40 border border-[#FFE854]/40 text-xs font-black">
                <span className="text-slate-300">{isAr ? 'رصيدك من الذهب:' : 'Your Gold:'}</span>
                <span className="font-mono text-base text-[#FFE854]">🪙 {save.coins.toLocaleString()}</span>
              </div>

              <p className="text-xs font-bold text-slate-200 leading-relaxed">
                {isAr
                  ? 'نفدت هذه الأداة! اشترِها فوراً بالذهب أو احصل عليها مجاناً بإعلان دون مغادرة المرحلة:'
                  : 'Out of this power-up! Buy immediately with Gold or get 2× free via AD without leaving:'}
              </p>

              {/* Option 1: Buy 1× & Use Immediately with Gold */}
              <button
                id="quick-buy-single-gold-btn"
                onClick={() => handleQuickBuySingleAndUse(quickRefillPu)}
                className="w-full py-3.5 rounded-2xl btn-3d btn-3d-orange font-black text-sm flex items-center justify-center gap-2"
              >
                <span>
                  {isAr
                    ? `شراء 1× وتفعيلها الآن — ${quickRefillPu.singlePriceGold} 🪙`
                    : `Buy 1× & Use Now — ${quickRefillPu.singlePriceGold} 🪙`}
                </span>
              </button>

              {/* Option 2: Buy 3-Pack with Gold */}
              <button
                id="quick-buy-pack-gold-btn"
                onClick={() => handleQuickBuyThreePack(quickRefillPu)}
                className="w-full py-3 rounded-2xl btn-3d btn-3d-gold font-black text-sm flex items-center justify-center gap-2"
              >
                <span>
                  {isAr
                    ? `حزمة 3× قطع — ${quickRefillPu.packPriceGold} 🪙`
                    : `3× Pack Deal — ${quickRefillPu.packPriceGold} 🪙`}
                </span>
              </button>

              {/* Option 3: Watch Rewarded AD for +2 Free */}
              <button
                id="quick-refill-ad-btn"
                onClick={() => handleQuickRefillAd(quickRefillPu)}
                className="w-full py-3.5 rounded-2xl btn-3d btn-3d-green font-black text-sm flex items-center justify-center gap-2"
              >
                <PlayCircle className="w-5 h-5" />
                <span>{isAr ? 'احصل على +2 مجاناً (شاهد إعلان AD)' : 'Get +2 FREE (Watch AD)'}</span>
              </button>

              {/* Option 4: Open Full 5-Tab Store on Gold/Items Tab */}
              <button
                onClick={() => {
                  setQuickRefillPu(null);
                  openStoreModal('items');
                }}
                className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-extrabold text-slate-200 flex items-center justify-center gap-1.5"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#FFE854]" />
                <span>{isAr ? 'فتح المتجر الشامل (دون فقدان المرحلة)' : 'Open Full Store (Stage Preserved)'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          NEON-FRAMED IN-GAME PAUSE MODAL (2 Quick Offers + Sound + 3 Big 3D CTAs)
         ===================================================================== */}
      {paused && !victoryInfo && !gameOverInfo && (
        <div
          id="gameplay-pause-modal"
          className="absolute inset-0 z-40 bg-[#0A0D18]/88 flex items-center justify-center p-3 sm:p-5"
        >
          <div className="w-full max-w-md rounded-[30px] arcade-panel border-[#39FF88] overflow-hidden animate-gentle-pop">
            <div className="arcade-ribbon-red px-5 py-3.5 text-center relative">
              <h3 className="text-xl sm:text-2xl font-black text-white drop-shadow flex items-center justify-center gap-2">
                <Pause className="w-6 h-6 text-[#FFE854] fill-[#FFE854]" />
                <span>{isAr ? 'إيقاف مؤقت' : 'GAME PAUSED'}</span>
              </h3>
              <p className="text-xs font-extrabold text-[#FFE854] mt-0.5">{modeTitle}</p>
            </div>

            <div className="p-4 sm:p-5 space-y-4 text-white">
              {/* 2 Quick Offers */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                {PAUSE_QUICK_OFFERS.map((offer, idx) => {
                  const isBusy = busyOfferSku === offer.sku;
                  return (
                    <div
                      key={offer.sku}
                      className={`relative rounded-2xl p-3 pt-4 border-2 bg-gradient-to-b ${offer.accent} border-[#FFE854]/80 flex flex-col justify-between gap-2 text-center shadow-lg`}
                    >
                      <span
                        className={`absolute -top-2.5 inset-x-3 py-0.5 rounded-full text-[10px] font-black shadow border border-[#FFE854] ${
                          idx === 0 ? 'bg-[#F97316] text-white' : 'bg-[#DC2626] text-white'
                        }`}
                      >
                        {isAr ? offer.badgeAr : offer.badgeEn}
                      </span>

                      <div>
                        <div className="text-xs sm:text-sm font-black drop-shadow-sm">
                          {isAr ? offer.titleAr : offer.titleEn}
                        </div>
                        <div className="text-[11px] font-extrabold text-[#FEF9C3] mt-1 leading-snug">
                          {isAr ? offer.descAr : offer.descEn}
                        </div>
                      </div>

                      <button
                        onClick={() => handlePauseQuickOffer(offer)}
                        disabled={Boolean(busyOfferSku)}
                        className="w-full py-2 rounded-xl btn-3d btn-3d-gold font-black text-xs flex items-center justify-center gap-1"
                      >
                        {isBusy ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <span>{isAr ? offer.priceAr : offer.priceDisplay}</span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Sound Toggle + Settings + Store Shortcut */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={toggleSound}
                  className={`py-2.5 px-2 rounded-2xl btn-3d font-black text-xs flex items-center justify-center gap-1.5 ${
                    save.soundEnabled && (save.sfxVolume ?? 0.85) > 0 ? 'btn-3d-blue' : 'btn-3d-red'
                  }`}
                >
                  {save.soundEnabled && (save.sfxVolume ?? 0.85) > 0 ? (
                    <Volume2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <VolumeX className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate">{isAr ? 'الصوت' : 'Sound'}</span>
                </button>

                <button
                  onClick={() => setSettingsOpen(true)}
                  className="py-2.5 px-2 rounded-2xl btn-3d btn-3d-purple font-black text-xs flex items-center justify-center gap-1.5"
                >
                  <Settings className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.settings}</span>
                </button>

                <button
                  onClick={() => openStoreModal('items')}
                  className="py-2.5 px-2 rounded-2xl btn-3d btn-3d-gold font-black text-xs flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.store}</span>
                </button>
              </div>

              {/* 3 Big Colorful 3D Action Buttons */}
              <div className="space-y-2.5 pt-1">
                <button
                  id="pause-resume-btn"
                  onClick={() => setPaused(false)}
                  className="w-full py-3.5 rounded-2xl btn-3d btn-3d-green font-black text-lg flex items-center justify-center gap-2"
                >
                  <Play className="w-6 h-6 fill-current" />
                  <span>{t.resume}</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => {
                      setPaused(false);
                      startGame(playConfig.mode, playConfig.stageNum, { rescueStep: playConfig.rescueStep });
                    }}
                    className="py-3 rounded-2xl btn-3d btn-3d-orange font-black text-sm flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-5 h-5" />
                    <span>{t.replay}</span>
                  </button>

                  <button
                    onClick={() => {
                      setPaused(false);
                      navigate('home');
                    }}
                    className="py-3 rounded-2xl btn-3d btn-3d-red font-black text-sm flex items-center justify-center gap-1.5"
                  >
                    <Home className="w-5 h-5" />
                    <span>{t.home}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          STAGE VICTORY MODAL
         ===================================================================== */}
      {victoryInfo && (
        <div className="absolute inset-0 z-40 bg-[#0A0D18]/88 flex items-center justify-center p-4">
          <div className="w-full max-w-sm md:max-w-md rounded-[30px] arcade-panel border-[#FFE854] p-6 text-white text-center space-y-4  animate-gentle-pop">
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((st) => (
                <Star
                  key={st}
                  className={`w-11 h-11 ${
                    st <= victoryInfo.stars
                      ? 'text-[#FFE854] fill-[#FFE854] drop-shadow-[0_0_10px_rgba(255,232,84,0.85)]'
                      : 'text-slate-600'
                  }`}
                />
              ))}
            </div>
            <div>
              <h3 className="text-2xl font-black text-[#FFE854]">
                {victoryInfo.isRescue
                  ? isAr
                    ? `تم إنقاذ المرحلة ${victoryInfo.rescueStep}/5! 🎉`
                    : `Rescue Stage ${victoryInfo.rescueStep}/5 Cleared! 🎉`
                  : t.victoryTitle}
              </h3>
              <p className="text-sm font-bold text-slate-300 mt-1">
                {t.score}: <span className="font-mono font-black text-[#4DFF91]">{victoryInfo.score}</span>
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/15 text-base font-black flex items-center justify-center gap-4">
              <span className="text-[#FFE854]">+{adDoubledVictory ? victoryBaseCoins * 2 : victoryBaseCoins} 🪙</span>
              {victoryBaseGems > 0 && <span className="text-[#7CE8FF]">+{victoryBaseGems} 💎</span>}
              {save.vip && <span className="px-2 py-0.5 rounded-full bg-[#FFE854] text-[#2A1B04] text-xs">VIP ×2</span>}
            </div>

            {!adDoubledVictory && (
              <button
                onClick={handleDoubleVictoryCoinsAd}
                className="w-full py-3 rounded-2xl btn-3d btn-3d-gold font-black text-sm flex items-center justify-center gap-2"
              >
                <PlayCircle className="w-5 h-5" />
                <span>{t.watchAdDouble}</span>
              </button>
            )}

            <div className="flex flex-col gap-2.5">
              {victoryInfo.isRescue ? (
                <button
                  onClick={() => {
                    if ((victoryInfo.rescueStep || 1) < 5) {
                      startRescueGame((victoryInfo.rescueStep || 1) + 1);
                    } else {
                      navigate('home');
                      openModal('rescue');
                    }
                  }}
                  className="w-full py-3.5 rounded-2xl btn-3d btn-3d-blue font-black text-base flex items-center justify-center gap-2"
                >
                  <ShieldAlert className="w-5 h-5" />
                  <span>
                    {(victoryInfo.rescueStep || 1) < 5
                      ? isAr
                        ? `مهمة الإنقاذ التالية (${(victoryInfo.rescueStep || 1) + 1}/5)`
                        : `Next Rescue Stage (${(victoryInfo.rescueStep || 1) + 1}/5)`
                      : isAr
                      ? 'العودة لسلم الإنقاذ 🏆'
                      : 'Back to Rescue Ladder 🏆'}
                  </span>
                </button>
              ) : (
                !victoryInfo.isDaily && (
                  <button
                    onClick={() => startGame('stage', Math.min(TOTAL_STAGES, playConfig.stageNum + 1))}
                    className="w-full py-3.5 rounded-2xl btn-3d btn-3d-green font-black text-base flex items-center justify-center gap-1.5"
                  >
                    <span>{t.nextStage}</span>
                    {isAr ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                  </button>
                )
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => startGame(playConfig.mode, playConfig.stageNum, { rescueStep: playConfig.rescueStep })}
                  className="py-2.5 rounded-2xl btn-3d btn-3d-orange font-black text-sm flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.replay}
                </button>
                <button
                  onClick={() => navigate('home')}
                  className="py-2.5 rounded-2xl btn-3d btn-3d-red font-black text-sm flex items-center justify-center gap-1.5"
                >
                  <Home className="w-4 h-4" />
                  {t.home}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          GAME OVER MODAL
         ===================================================================== */}
      {gameOverInfo && (
        <div className="absolute inset-0 z-40 bg-[#0A0D18]/90 flex items-center justify-center p-4">
          <div
            id="last-chance-modal"
            className="w-full max-w-sm rounded-[28px] brick-bar-strip border-[3px] border-[#FF8800] p-5 text-white text-center space-y-3.5 animate-gentle-pop"
          >
            <SolidHammerIcon className="w-20 h-20 mx-auto" />
            <h3 className="text-2xl font-black text-[#FFE033]">{isAr ? 'آخر فرصة' : 'LAST CHANCE'}</h3>
            <p className="text-base font-extrabold text-white leading-snug">
              {isAr ? 'قم بإزالة العوائق الـ 3 السفلية' : 'Remove the bottom 3 rows of obstacles'}
            </p>
            <button
              id="last-chance-ad-btn"
              onClick={handleReviveWithAd}
              className="w-full py-3.5 rounded-2xl btn-3d btn-3d-blue font-black text-lg flex items-center justify-center gap-2"
            >
              <span className="px-2 py-0.5 rounded-md bg-white text-[#1D4ED8] text-sm font-black leading-none">AD</span>
              <span>{isAr ? 'إزالة الآن' : 'Clear Now'}</span>
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => startGame(playConfig.mode, playConfig.stageNum, { rescueStep: playConfig.rescueStep })}
                className="py-2.5 rounded-2xl btn-3d btn-3d-green font-black text-sm flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                {t.replay}
              </button>
              <button
                onClick={() => navigate('home')}
                className="py-2.5 rounded-2xl btn-3d btn-3d-red font-black text-sm flex items-center justify-center gap-1.5"
              >
                <Home className="w-4 h-4" />
                {t.home}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
