import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  FastForward,
  Home,
  RotateCcw,
  Trash2,
  CopyPlus,
  Crosshair,
  PlusCircle,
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
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ZenPhysicsEngine } from '../engine/physicsEngine';
import { PAUSE_QUICK_OFFERS, RESCUE_STEPS, TOTAL_STAGES } from '../data/gameCatalog';
import { purchaseStorePack } from '../services/billingService';

export default function GamePlayView() {
  const {
    save,
    t,
    playConfig,
    navigate,
    openModal,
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

  // Pause simulation cleanly whenever Pause Modal, Settings, or Rewarded Ad is open
  useEffect(() => {
    engineRef.current?.setPaused(paused || settingsOpen || Boolean(adModal));
  }, [paused, settingsOpen, adModal]);

  // Escape key quick pause toggle
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !victoryInfo && !gameOverInfo) {
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [victoryInfo, gameOverInfo]);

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

  const handleBooster = (key, labelAr, labelEn) => {
    const engine = engineRef.current;
    if (!engine || paused || hud.phase === 'victory' || hud.phase === 'gameover') return;
    const qty = save.boosters[key] || 0;

    if (qty <= 0) {
      watchRewardedAd({
        placement: `booster_${key}`,
        labelAr: `احصل على +2 (${labelAr}) مجاناً!`,
        labelEn: `Get +2 Free (${labelEn})!`,
        onReward: () => {
          addBooster(key, 2);
          showToast(isAr ? `تمت إضافة +2 (${labelAr}) مجاناً!` : `+2 Free (${labelEn}) added!`);
        },
      });
      return;
    }

    let ok = false;
    if (key === 'clearRow') ok = engine.clearBottomRow();
    else if (key === 'doubleBalls') ok = engine.activateDoubleBalls();
    else if (key === 'crossLaser') ok = engine.fireCrossLasers();
    else if (key === 'addFive') ok = engine.addFiveBalls();

    if (ok) consumeBooster(key);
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

  return (
    <div className="flex flex-col h-full w-full relative">
      {/* =====================================================================
          GLOSSY 3D GAMEPLAY TOP HUD (Pause Button + Stage Progress + 2x Speed)
         ===================================================================== */}
      <div
        className={`w-full px-2.5 sm:px-4 md:px-6 py-2.5 sm:py-3 border-b-2 shrink-0 ${
          isDark
            ? 'bg-[#121726]/95 border-white/15 shadow-[0_6px_18px_rgba(0,0,0,0.45)]'
            : 'bg-[#FFFDF8] border-slate-300'
        }`}
      >
        <div className="flex items-center justify-between gap-2 md:gap-4">
          {/* Prominent 3D Orange Pause Button */}
          <button
            id="pause-game-btn"
            onClick={() => setPaused(true)}
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl btn-3d btn-3d-orange flex items-center justify-center shrink-0"
            aria-label="Pause"
            title={isAr ? 'إيقاف مؤقت' : 'Pause'}
          >
            <Pause className="w-5 h-5 sm:w-6 sm:h-6 text-white fill-white" />
          </button>

          {/* Center Stage Title, Score & Neon Progress Bar */}
          <div className="flex-1 text-center min-w-0">
            <div className="flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-base md:text-lg font-black truncate">
              {playConfig.mode === 'rescue' && <ShieldAlert className="w-4 h-4 sm:w-5 sm:h-5 text-[#38BDF8] shrink-0" />}
              {hud.bossMaxHp > 0 && <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFE854] shrink-0" />}
              <span className="truncate">{modeTitle}</span>
              <span className="opacity-40">•</span>
              <span className="font-mono text-[#4DFF91]">{hud.score}</span>
            </div>

            {playConfig.mode !== 'endless' && (
              <div className={`mt-1.5 h-2.5 w-full max-w-[240px] md:max-w-[380px] mx-auto rounded-full overflow-hidden border ${isDark ? 'bg-black/45 border-white/15' : 'bg-slate-200 border-slate-300'}`}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${hud.bossMaxHp > 0 ? Math.round((hud.bossHp / hud.bossMaxHp) * 100) : Math.max(8, hud.progressPct)}%`,
                    background:
                      hud.bossMaxHp > 0
                        ? 'linear-gradient(90deg, #D946EF, #FFE854)'
                        : 'linear-gradient(90deg, #39FF88, #38BDF8)',
                  }}
                />
              </div>
            )}
          </div>

          {/* Right Quick 2x Speed + Sound */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => engineRef.current?.toggleFastForward()}
              className={`px-2.5 sm:px-3 h-10 sm:h-11 rounded-2xl btn-3d font-black text-xs sm:text-sm flex items-center gap-1 ${
                hud.fastForward ? 'btn-3d-green' : 'btn-3d-blue'
              }`}
              title={t.fast2x}
            >
              <FastForward className="w-4 h-4" />
              <span>2×</span>
            </button>

            <button
              onClick={toggleSound}
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl btn-3d flex items-center justify-center ${
                save.soundEnabled && (save.sfxVolume ?? 0.85) > 0 ? 'btn-3d-purple' : 'btn-3d-red'
              }`}
              aria-label="Sound"
            >
              {save.soundEnabled && (save.sfxVolume ?? 0.85) > 0 ? (
                <Volume2 className="w-5 h-5 text-white" />
              ) : (
                <VolumeX className="w-5 h-5 text-white" />
              )}
            </button>
          </div>
        </div>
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
          <div className="pointer-events-none absolute top-4 inset-x-4 z-20 flex justify-center animate-gentle-pop">
            <div className="px-5 py-2.5 rounded-2xl arcade-ribbon-red text-white font-black text-sm shadow-2xl flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#FFE854]" />
              <span>{isAr ? `⚠️ تحدي الزعيم — المرحلة ${playConfig.stageNum}` : `⚠️ BOSS BATTLE — STAGE ${playConfig.stageNum}`}</span>
            </div>
          </div>
        )}

        {/* Readable Aim Hint before player starts aiming */}
        {hud.phase === 'aiming' && hud.score === 0 && !hud.isAiming && !paused && (
          <div className="pointer-events-none absolute bottom-12 inset-x-0 flex justify-center px-3">
            <span className="px-4 py-2 rounded-full text-xs font-extrabold shadow-lg backdrop-blur-md bg-[#121726]/90 text-[#FFE854] border-2 border-[#39FF88]/55">
              ✨ {t.aimHint}
            </span>
          </div>
        )}

        {/* Prominent 3D Recall Balls + 2x Speed Action Pill while balls fly */}
        {hud.phase === 'firing' && !paused && (
          <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-3 px-4 animate-gentle-pop">
            <button
              onClick={() => engineRef.current?.recallBalls()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl btn-3d btn-3d-orange font-black text-sm"
            >
              <ArrowDownToLine className="w-5 h-5" />
              <span>{t.recall}</span>
            </button>
            <button
              onClick={() => engineRef.current?.toggleFastForward()}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl btn-3d font-black text-sm ${
                hud.fastForward ? 'btn-3d-green' : 'btn-3d-blue'
              }`}
            >
              <FastForward className="w-5 h-5" />
              <span>{t.fast2x}</span>
            </button>
          </div>
        )}
      </div>

      {/* =====================================================================
          FULL-WIDTH GLOSSY 3D BOTTOM BOOSTERS BAR
         ===================================================================== */}
      <div
        className={`w-full px-2.5 sm:px-5 md:px-7 py-2.5 sm:py-3.5 border-t-2 shrink-0 ${
          isDark ? 'bg-[#121726]/95 border-white/15' : 'bg-[#EFE9DC] border-slate-300'
        }`}
      >
        <div className="grid grid-cols-4 gap-2 sm:gap-3 md:gap-4">
          {[
            { key: 'clearRow', label: t.clearRow, labelAr: 'تدمير الصف', labelEn: 'Clear Row', icon: Trash2, btnStyle: 'btn-3d-orange' },
            { key: 'doubleBalls', label: t.doubleBalls, labelAr: 'مضاعفة ×2', labelEn: '2x Balls', icon: CopyPlus, btnStyle: 'btn-3d-green', active: hud.doubleActive },
            { key: 'crossLaser', label: t.crossLaser, labelAr: 'ليزر متقاطع', labelEn: 'Cross Laser', icon: Crosshair, btnStyle: 'btn-3d-purple' },
            { key: 'addFive', label: t.addFive, labelAr: '+5 كرات', labelEn: '+5 Balls', icon: PlusCircle, btnStyle: 'btn-3d-blue' },
          ].map((b) => {
            const Icon = b.icon;
            const qty = save.boosters[b.key] || 0;
            return (
              <button
                key={b.key}
                onClick={() => handleBooster(b.key, b.labelAr, b.labelEn)}
                className={`relative flex flex-col items-center justify-center py-2 sm:py-2.5 px-1 rounded-2xl btn-3d ${b.btnStyle} ${
                  b.active ? 'ring-2 ring-[#FFE854]' : ''
                }`}
              >
                <span className="absolute -top-2 end-1 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-black font-mono shadow-md bg-[#0F172A] border border-[#FFE854] text-[#FFE854]">
                  {qty > 0 ? `×${qty}` : 'AD +2'}
                </span>
                <Icon className="w-5 h-5 sm:w-6 sm:h-6 mb-0.5" strokeWidth={2.5} />
                <span className="text-[10px] sm:text-xs font-black leading-tight text-center truncate max-w-full">
                  {b.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          NEON-FRAMED IN-GAME PAUSE MODAL (2 Quick Offers + Sound + 3 Big 3D CTAs)
         ===================================================================== */}
      {paused && !victoryInfo && !gameOverInfo && (
        <div
          id="gameplay-pause-modal"
          className="absolute inset-0 z-40 bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
        >
          <div className="w-full max-w-md rounded-[30px] arcade-panel border-[#39FF88] overflow-hidden animate-gentle-pop">
            {/* Glossy Pause Ribbon */}
            <div className="arcade-ribbon-red px-5 py-3.5 text-center relative">
              <h3 className="text-xl sm:text-2xl font-black text-white drop-shadow flex items-center justify-center gap-2">
                <Pause className="w-6 h-6 text-[#FFE854] fill-[#FFE854]" />
                <span>{isAr ? 'إيقاف مؤقت' : 'GAME PAUSED'}</span>
              </h3>
              <p className="text-xs font-extrabold text-[#FFE854] mt-0.5">{modeTitle}</p>
            </div>

            <div className="p-4 sm:p-5 space-y-4 text-white">
              {/* 2 Quick Offers (الحزمة الأساسية "صفقة" + حزمة خاصة "الأفضل") */}
              <div className="grid grid-cols-2 gap-3">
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

              {/* Sound Mute Toggle + Pro Settings Shortcut */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={toggleSound}
                  className={`py-2.5 px-3 rounded-2xl btn-3d font-black text-xs sm:text-sm flex items-center justify-center gap-2 ${
                    save.soundEnabled && (save.sfxVolume ?? 0.85) > 0 ? 'btn-3d-blue' : 'btn-3d-red'
                  }`}
                >
                  {save.soundEnabled && (save.sfxVolume ?? 0.85) > 0 ? (
                    <>
                      <Volume2 className="w-5 h-5" />
                      <span>{isAr ? 'الصوت: يعمل' : 'Sound: ON'}</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-5 h-5" />
                      <span>{isAr ? 'الصوت: كتم' : 'Sound: OFF'}</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => setSettingsOpen(true)}
                  className="py-2.5 px-3 rounded-2xl btn-3d btn-3d-purple font-black text-xs sm:text-sm flex items-center justify-center gap-2"
                >
                  <Settings className="w-5 h-5" />
                  <span>{t.settings}</span>
                </button>
              </div>

              {/* 3 Big Colorful 3D Action Buttons (استكمال / إعادة اللعب / الرئيسية) */}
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
          STAGE VICTORY MODAL (3D Glossy Arcade Style + Rescue Mode Support)
         ===================================================================== */}
      {victoryInfo && (
        <div className="absolute inset-0 z-40 bg-black/82 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm md:max-w-md rounded-[30px] arcade-panel border-[#FFE854] p-6 text-white text-center space-y-4 shadow-2xl animate-gentle-pop">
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
          GAME OVER MODAL (3D Glossy Arcade Style)
         ===================================================================== */}
      {gameOverInfo && (
        <div className="absolute inset-0 z-40 bg-black/82 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm md:max-w-md rounded-[30px] arcade-panel border-[#FF5C77] p-6 text-white text-center space-y-4 shadow-2xl animate-gentle-pop">
            <Sparkles className="w-12 h-12 text-[#FF66B2] mx-auto" />
            <div>
              <h3 className="text-2xl font-black text-[#FF66B2]">{t.gameOverTitle}</h3>
              <p className="text-sm font-bold text-slate-300 mt-1">
                {t.score}: <span className="font-mono font-black text-[#4DFF91]">{gameOverInfo.score}</span>
              </p>
            </div>
            <button
              onClick={handleReviveWithAd}
              className="w-full py-3.5 rounded-2xl btn-3d btn-3d-gold font-black text-sm flex items-center justify-center gap-2"
            >
              <PlayCircle className="w-5 h-5" />
              <span>{t.watchAdRevive}</span>
            </button>
            <button
              onClick={handleReviveWithGems}
              className="w-full py-3 rounded-2xl btn-3d btn-3d-purple font-black text-sm"
            >
              💎 {t.continueRevive}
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
