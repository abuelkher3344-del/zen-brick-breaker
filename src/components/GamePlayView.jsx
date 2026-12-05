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
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  PlayCircle,
  Settings,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { ZenPhysicsEngine } from '../engine/physicsEngine';

export default function GamePlayView() {
  const {
    save,
    t,
    playConfig,
    navigate,
    startGame,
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
    toggleSound,
    setSettingsOpen,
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
  const [bossBannerVisible, setBossBannerVisible] = useState(false);
  const [victoryInfo, setVictoryInfo] = useState(null);
  const [adDoubledVictory, setAdDoubledVictory] = useState(false);
  const [gameOverInfo, setGameOverInfo] = useState(null);

  useEffect(() => {
    setVictoryInfo(null);
    setAdDoubledVictory(false);
    setGameOverInfo(null);
    if (!canvasRef.current) return;

    const engine = new ZenPhysicsEngine(canvasRef.current, {
      mode: playConfig.mode,
      stageNum: playConfig.stageNum,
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
  }, [save.theme, save.lang, activeSkin, effectiveBallDamage, save.aimSensitivity, save.aimControlMode, save.graphicsQuality]);

  const handleBooster = (key, labelAr, labelEn) => {
    const engine = engineRef.current;
    if (!engine || hud.phase === 'victory' || hud.phase === 'gameover') return;
    const qty = save.boosters[key] || 0;

    // If out of this booster, offer instant Rewarded Ad refill!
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
    const baseCoins = (victoryInfo.isDaily ? 250 : victoryInfo.isBoss ? 320 : 80 + victoryInfo.stars * 30) * (save.vip ? 2 : 1);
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

  const cardBg = isDark ? 'bg-[#24314B] border-white/15 text-white' : 'bg-white border-slate-200 text-[#182234]';
  const modeTitle =
    playConfig.mode === 'daily'
      ? t.daily
      : playConfig.mode === 'endless'
      ? `${t.endless} • W${hud.wave}`
      : hud.bossMaxHp > 0
      ? `${t.bossStage} ${playConfig.stageNum}`
      : `${t.stageLabel} ${playConfig.stageNum}`;

  const victoryBaseCoins = victoryInfo
    ? (victoryInfo.isDaily ? 250 : victoryInfo.isBoss ? 320 : 80 + victoryInfo.stars * 30) * (save.vip ? 2 : 1)
    : 0;
  const victoryBaseGems = victoryInfo
    ? (victoryInfo.isDaily ? 18 : victoryInfo.isBoss ? 15 : victoryInfo.stars === 3 ? 4 : 2) * (save.vip ? 2 : 1)
    : 0;

  return (
    <div className="flex flex-col h-full w-full relative">
      {/* Full-Width Responsive Gameplay Top HUD */}
      <div className={`w-full px-3 sm:px-5 md:px-6 pt-2.5 pb-2.5 md:py-3.5 border-b shrink-0 ${isDark ? 'bg-[#1B2438] border-white/10' : 'bg-[#FAF7F0] border-slate-300/70'}`}>
        <div className="flex items-center justify-between gap-2 md:gap-4">
          <button
            onClick={() => navigate('home')}
            className={`p-2.5 md:p-3 rounded-2xl border ${cardBg} active:scale-95 transition`}
            aria-label={t.home}
          >
            <Home className="w-5 h-5 md:w-6 md:h-6" />
          </button>

          <div className="flex-1 text-center">
            <div className="flex items-center justify-center gap-2 text-sm md:text-lg font-black">
              {hud.bossMaxHp > 0 && <Crown className="w-4 h-4 md:w-5 md:h-5 text-[#FFD45C]" />}
              <span>{modeTitle}</span>
              <span className="opacity-45">•</span>
              <span className="font-mono text-[#43E6BA]">{hud.score}</span>
            </div>
            {playConfig.mode !== 'endless' && (
              <div className={`mt-1.5 h-2 md:h-2.5 w-full max-w-[220px] md:max-w-[360px] mx-auto rounded-full overflow-hidden ${isDark ? 'bg-white/15' : 'bg-slate-300'}`}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${hud.bossMaxHp > 0 ? Math.round((hud.bossHp / hud.bossMaxHp) * 100) : Math.max(8, hud.progressPct)}%`,
                    background: hud.bossMaxHp > 0 ? '#C072FF' : '#43E6BA',
                  }}
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {/* Always-Visible 2x Speed Quick Toggle */}
            <button
              onClick={() => engineRef.current?.toggleFastForward()}
              className={`px-2.5 py-2 rounded-2xl border font-black text-xs flex items-center gap-1 active:scale-95 transition ${
                hud.fastForward
                  ? 'bg-[#43E6BA] border-[#43E6BA] text-[#0B241D] shadow-md'
                  : cardBg
              }`}
              title={t.fast2x}
            >
              <FastForward className="w-4 h-4" />
              <span>2×</span>
            </button>
            <button
              onClick={toggleSound}
              className={`p-2 rounded-2xl border ${cardBg} active:scale-95 transition`}
              aria-label="Sound"
            >
              {save.soundEnabled && (save.sfxVolume ?? 0.85) > 0 ? (
                <Volume2 className="w-4 h-4 text-[#43E6BA]" />
              ) : (
                <VolumeX className="w-4 h-4 opacity-50" />
              )}
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className={`p-2 rounded-2xl border ${cardBg} active:scale-95 transition`}
              aria-label={t.settings}
              title={t.settings}
            >
              <Settings className="w-4 h-4 text-[#FFAC63]" />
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
            <div className="px-5 py-2.5 rounded-2xl bg-gradient-to-l from-[#7C3AED]/95 via-[#BE185D]/95 to-[#D97706]/95 border-2 border-[#FFD45C] text-white font-black text-sm shadow-2xl flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#FFD45C]" />
              <span>{isAr ? `⚠️ تحدي الزعيم — المرحلة ${playConfig.stageNum}` : `⚠️ BOSS BATTLE — STAGE ${playConfig.stageNum}`}</span>
            </div>
          </div>
        )}

        {/* Readable Aim Hint before player starts aiming */}
        {hud.phase === 'aiming' && hud.score === 0 && !hud.isAiming && (
          <div className="pointer-events-none absolute bottom-12 inset-x-0 flex justify-center px-3">
            <span className={`px-4 py-2 rounded-full text-xs font-extrabold shadow-md backdrop-blur-sm ${isDark ? 'bg-[#24314B]/90 text-white border border-white/15' : 'bg-white/95 text-[#182234] border border-slate-200'}`}>
              ✨ {t.aimHint}
            </span>
          </div>
        )}

        {/* Prominent Recall Balls + 2x Speed Action Pill while balls fly */}
        {hud.phase === 'firing' && (
          <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-3 px-4 animate-gentle-pop">
            <button
              onClick={() => engineRef.current?.recallBalls()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-l from-[#FFAC63] to-[#FF8A47] text-[#261206] font-black text-sm shadow-xl active:scale-95 transition"
            >
              <ArrowDownToLine className="w-5 h-5" />
              <span>{t.recall}</span>
            </button>
            <button
              onClick={() => engineRef.current?.toggleFastForward()}
              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-full font-black text-sm shadow-xl active:scale-95 transition ${
                hud.fastForward
                  ? 'bg-[#43E6BA] text-[#0B241D]'
                  : 'bg-[#283652]/95 text-white border border-white/25'
              }`}
            >
              <FastForward className="w-5 h-5" />
              <span>{t.fast2x}</span>
            </button>
          </div>
        )}
      </div>

      {/* Full-Width Oversized Crisp Bottom Boosters Bar */}
      <div className={`w-full px-2.5 sm:px-5 md:px-7 py-3 md:py-4 border-t shrink-0 ${isDark ? 'bg-[#1D273D] border-white/10' : 'bg-[#EFE9DC] border-slate-300'}`}>
        <div className="grid grid-cols-4 gap-2 sm:gap-3 md:gap-4">
          {[
            { key: 'clearRow', label: t.clearRow, labelAr: 'تدمير الصف', labelEn: 'Clear Row', icon: Trash2, accent: '#FFAC63', bg: 'from-[#FFAC63]/20 to-[#FFAC63]/5' },
            { key: 'doubleBalls', label: t.doubleBalls, labelAr: 'مضاعفة ×2', labelEn: '2x Balls', icon: CopyPlus, accent: '#43E6BA', bg: 'from-[#43E6BA]/20 to-[#43E6BA]/5', active: hud.doubleActive },
            { key: 'crossLaser', label: t.crossLaser, labelAr: 'ليزر متقاطع', labelEn: 'Cross Laser', icon: Crosshair, accent: '#A88FFF', bg: 'from-[#A88FFF]/20 to-[#A88FFF]/5' },
            { key: 'addFive', label: t.addFive, labelAr: '+5 كرات', labelEn: '+5 Balls', icon: PlusCircle, accent: '#58C8FF', bg: 'from-[#58C8FF]/20 to-[#58C8FF]/5' },
          ].map((b) => {
            const Icon = b.icon;
            const qty = save.boosters[b.key] || 0;
            return (
              <button
                key={b.key}
                onClick={() => handleBooster(b.key, b.labelAr, b.labelEn)}
                className={`relative flex flex-col items-center justify-center py-2.5 px-1 rounded-2xl border-2 transition active:scale-95 shadow-sm ${
                  b.active
                    ? 'border-[#43E6BA] bg-[#43E6BA]/25'
                    : isDark
                    ? `bg-gradient-to-b ${b.bg} bg-[#283652] border-white/15 hover:border-white/30`
                    : 'bg-white border-slate-300 hover:border-slate-400'
                }`}
              >
                <span
                  className="absolute -top-2.5 end-1 px-2 py-0.5 rounded-full text-[11px] font-black font-mono shadow-md"
                  style={{ background: qty > 0 ? b.accent : '#FFD45C', color: '#0F172A' }}
                >
                  {qty > 0 ? qty : '🎬+2'}
                </span>
                <Icon className="w-6 h-6 mb-1" style={{ color: b.accent }} strokeWidth={2.4} />
                <span className={`text-[11px] sm:text-xs font-black leading-tight text-center ${isDark ? 'text-white' : 'text-[#182234]'}`}>
                  {b.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Victory Modal with Rewarded Ad 2x Coins */}
      {victoryInfo && (
        <div className="absolute inset-0 z-30 bg-[#0D1322]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-sm md:max-w-md rounded-3xl p-6 border text-center space-y-4 shadow-2xl animate-gentle-pop ${cardBg}`}>
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((st) => (
                <Star
                  key={st}
                  className={`w-10 h-10 ${st <= victoryInfo.stars ? 'text-[#FFD45C] fill-[#FFD45C]' : 'text-slate-500/30'}`}
                />
              ))}
            </div>
            <div>
              <h3 className="text-xl font-black">{t.victoryTitle}</h3>
              <p className="text-sm opacity-80 mt-1">
                {t.score}: <span className="font-mono font-black text-[#43E6BA]">{victoryInfo.score}</span>
              </p>
            </div>
            <div className={`p-3.5 rounded-2xl text-sm font-black flex items-center justify-center gap-4 ${isDark ? 'bg-white/10' : 'bg-slate-100'}`}>
              <span className="text-[#FFD45C]">+{adDoubledVictory ? victoryBaseCoins * 2 : victoryBaseCoins} 🪙</span>
              <span className="text-[#A88FFF]">+{victoryBaseGems} 💎</span>
              {save.vip && <span className="px-2 py-0.5 rounded-full bg-[#FFD45C] text-[#2A1B04] text-xs">VIP ×2</span>}
            </div>

            {!adDoubledVictory && (
              <button
                onClick={handleDoubleVictoryCoinsAd}
                className="w-full py-3 rounded-2xl bg-gradient-to-l from-[#FFD45C] to-[#FFAC63] text-[#261206] font-black text-sm flex items-center justify-center gap-2 shadow-lg active:scale-95 transition"
              >
                <PlayCircle className="w-5 h-5" />
                <span>{t.watchAdDouble}</span>
              </button>
            )}

            <div className="flex flex-col gap-2">
              {!victoryInfo.isDaily && (
                <button
                  onClick={() => startGame('stage', Math.min(160, playConfig.stageNum + 1))}
                  className="w-full py-3.5 rounded-2xl bg-[#43E6BA] text-[#0B241D] font-black text-base flex items-center justify-center gap-1.5"
                >
                  <span>{t.nextStage}</span>
                  {isAr ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => startGame(playConfig.mode, playConfig.stageNum)}
                  className={`py-2.5 rounded-2xl border font-extrabold text-sm flex items-center justify-center gap-1.5 ${cardBg}`}
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.replay}
                </button>
                <button
                  onClick={() => navigate('home')}
                  className={`py-2.5 rounded-2xl border font-extrabold text-sm flex items-center justify-center gap-1.5 ${cardBg}`}
                >
                  <Home className="w-4 h-4" />
                  {t.home}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal with Free Ad Revive (+5 Balls) & Gems Revive */}
      {gameOverInfo && (
        <div className="absolute inset-0 z-30 bg-[#0D1322]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`w-full max-w-sm md:max-w-md rounded-3xl p-6 border text-center space-y-4 shadow-2xl animate-gentle-pop ${cardBg}`}>
            <Sparkles className="w-11 h-11 text-[#FF739B] mx-auto" />
            <div>
              <h3 className="text-xl font-black">{t.gameOverTitle}</h3>
              <p className="text-sm opacity-80 mt-1">
                {t.score}: <span className="font-mono font-black text-[#43E6BA]">{gameOverInfo.score}</span>
              </p>
            </div>
            <button
              onClick={handleReviveWithAd}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-l from-[#FFD45C] to-[#FFAC63] text-[#261206] font-black text-sm flex items-center justify-center gap-2 shadow-lg active:scale-95 transition"
            >
              <PlayCircle className="w-5 h-5" />
              <span>{t.watchAdRevive}</span>
            </button>
            <button
              onClick={handleReviveWithGems}
              className="w-full py-3 rounded-2xl bg-[#A88FFF] text-white font-black text-sm shadow-md active:scale-95 transition"
            >
              💎 {t.continueRevive}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => startGame(playConfig.mode, playConfig.stageNum)}
                className="py-2.5 rounded-2xl bg-[#43E6BA] text-[#0B241D] font-black text-sm flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                {t.replay}
              </button>
              <button
                onClick={() => navigate('home')}
                className={`py-2.5 rounded-2xl border font-extrabold text-sm flex items-center justify-center gap-1.5 ${cardBg}`}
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
