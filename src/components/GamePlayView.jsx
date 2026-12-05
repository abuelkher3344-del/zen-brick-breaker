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
    spendGemsForRevive,
    toggleSound,
    toggleTheme,
    showToast,
  } = useGame();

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
  });
  const [victoryInfo, setVictoryInfo] = useState(null);
  const [gameOverInfo, setGameOverInfo] = useState(null);

  useEffect(() => {
    setVictoryInfo(null);
    setGameOverInfo(null);
    if (!canvasRef.current) return;

    const engine = new ZenPhysicsEngine(canvasRef.current, {
      mode: playConfig.mode,
      stageNum: playConfig.stageNum,
      theme: save.theme,
      skin: activeSkin,
      ballDamage: effectiveBallDamage,
      starterBalls: effectiveStarterBalls,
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
    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      engine.destroy();
      engineRef.current = null;
    };
    // Re-init only when starting a new run / stage / mode
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playConfig.runId, playConfig.mode, playConfig.stageNum]);

  useEffect(() => {
    engineRef.current?.updateExternalConfig({
      theme: save.theme,
      skin: activeSkin,
      ballDamage: effectiveBallDamage,
    });
  }, [save.theme, activeSkin, effectiveBallDamage]);

  const handleBooster = (key) => {
    const engine = engineRef.current;
    if (!engine || hud.phase === 'victory' || hud.phase === 'gameover') return;
    if ((save.boosters[key] || 0) <= 0 && save.gems < 10) {
      showToast(isAr ? 'تحتاج أداة أو 10 جواهر — افتح المتجر أو عجلة الحظ!' : 'Need booster or 10 Gems!');
      return;
    }

    let ok = false;
    if (key === 'clearRow') ok = engine.clearBottomRow();
    else if (key === 'doubleBalls') ok = engine.activateDoubleBalls();
    else if (key === 'crossLaser') ok = engine.fireCrossLasers();
    else if (key === 'addFive') ok = engine.addFiveBalls();

    if (ok) consumeBooster(key);
  };

  const handleRevive = () => {
    if (!spendGemsForRevive()) {
      showToast(isAr ? 'تحتاج 15 جوهرة للاستمرار' : 'Need 15 Gems to continue');
      return;
    }
    setGameOverInfo(null);
    engineRef.current?.reviveClearRows(3);
  };

  const cardBg = isDark ? 'bg-[#1E2536] border-white/10 text-[#F3F1EC]' : 'bg-white border-slate-200 text-[#232B3B]';
  const modeTitle =
    playConfig.mode === 'daily'
      ? t.daily
      : playConfig.mode === 'endless'
      ? `${t.endless} • W${hud.wave}`
      : hud.bossMaxHp > 0
      ? `${t.bossStage} ${playConfig.stageNum}`
      : `${t.stageLabel} ${playConfig.stageNum}`;

  return (
    <div className="flex flex-col h-full w-full relative">
      {/* Compact Gameplay Top HUD */}
      <div className={`px-3 pt-2.5 pb-2 border-b ${isDark ? 'bg-[#161B26] border-white/5' : 'bg-[#F5F1E8] border-slate-300/60'}`}>
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => navigate('home')}
            className={`p-2 rounded-xl border ${cardBg} active:scale-95 transition`}
            aria-label={t.home}
          >
            <Home className="w-4 h-4" />
          </button>

          <div className="flex-1 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold">
              {hud.bossMaxHp > 0 && <Crown className="w-3.5 h-3.5 text-[#F6D582]" />}
              <span>{modeTitle}</span>
              <span className="opacity-50">•</span>
              <span className="font-mono text-[#7CCBB3]">{hud.score}</span>
            </div>
            {/* Calm Progress / Boss HP Bar */}
            {playConfig.mode !== 'endless' && (
              <div className={`mt-1.5 h-1.5 w-full max-w-[190px] mx-auto rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-slate-300/70'}`}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${hud.bossMaxHp > 0 ? Math.round((hud.bossHp / hud.bossMaxHp) * 100) : Math.max(6, hud.progressPct)}%`,
                    background: hud.bossMaxHp > 0 ? '#B28AD8' : '#7CCBB3',
                  }}
                />
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-xl border ${cardBg} active:scale-95 transition`}
              aria-label="Theme"
            >
              {isDark ? <Sun className="w-4 h-4 text-[#F6D582]" /> : <Moon className="w-4 h-4 text-[#6972B9]" />}
            </button>
            <button
              onClick={toggleSound}
              className={`p-2 rounded-xl border ${cardBg} active:scale-95 transition`}
              aria-label="Sound"
            >
              {save.soundEnabled ? <Volume2 className="w-4 h-4 text-[#7CCBB3]" /> : <VolumeX className="w-4 h-4 opacity-50" />}
            </button>
          </div>
        </div>
      </div>

      {/* 60 FPS Canvas Arena */}
      <div className="flex-1 relative overflow-hidden">
        <canvas
          ref={canvasRef}
          className="game-canvas w-full h-full cursor-crosshair"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            engineRef.current?.handlePointerDown(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => engineRef.current?.handlePointerMove(e.clientX, e.clientY)}
          onPointerUp={() => engineRef.current?.handlePointerUp()}
          onPointerCancel={() => engineRef.current?.handlePointerUp()}
        />

        {/* Subtle Aim Hint before first shot */}
        {hud.phase === 'aiming' && hud.score === 0 && (
          <div className="pointer-events-none absolute bottom-12 inset-x-0 flex justify-center px-4">
            <span className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold backdrop-blur-sm ${isDark ? 'bg-[#1E2536]/85 text-[#D8DFEC]' : 'bg-white/85 text-slate-700'}`}>
              ✨ {t.aimHint}
            </span>
          </div>
        )}

        {/* Instant Recall Balls + 2x Speed Pill while balls fly */}
        {hud.phase === 'firing' && (
          <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-2.5 px-4 animate-gentle-pop">
            <button
              onClick={() => engineRef.current?.recallBalls()}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F2B28C] text-[#291A12] font-extrabold text-xs shadow-lg active:scale-95 transition"
            >
              <ArrowDownToLine className="w-4 h-4" />
              <span>{t.recall}</span>
            </button>
            <button
              onClick={() => engineRef.current?.toggleFastForward()}
              className={`flex items-center gap-1 px-3.5 py-2 rounded-full font-extrabold text-xs shadow-lg active:scale-95 transition ${
                hud.fastForward ? 'bg-[#7CCBB3] text-[#162420]' : 'bg-[#252E42]/90 text-[#F3F1EC] border border-white/15'
              }`}
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>{t.fast2x}</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom 4 Tactical Boosters Bar */}
      <div className={`px-2.5 py-2.5 border-t ${isDark ? 'bg-[#1A202E] border-white/5' : 'bg-[#EDE7DA] border-slate-300/60'}`}>
        <div className="grid grid-cols-4 gap-2">
          {[
            { key: 'clearRow', label: t.clearRow, icon: Trash2, accent: '#F2B28C' },
            { key: 'doubleBalls', label: t.doubleBalls, icon: CopyPlus, accent: '#7CCBB3', active: hud.doubleActive },
            { key: 'crossLaser', label: t.crossLaser, icon: Crosshair, accent: '#A99BE8' },
            { key: 'addFive', label: t.addFive, icon: PlusCircle, accent: '#7FB7E5' },
          ].map((b) => {
            const Icon = b.icon;
            const qty = save.boosters[b.key] || 0;
            return (
              <button
                key={b.key}
                onClick={() => handleBooster(b.key)}
                className={`relative flex flex-col items-center justify-center py-2 px-1 rounded-2xl border transition active:scale-95 ${
                  b.active
                    ? 'border-[#7CCBB3] bg-[#7CCBB3]/20'
                    : isDark
                    ? 'bg-[#252E42] border-white/10 hover:border-white/20'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <span
                  className="absolute -top-1.5 end-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-black font-mono shadow-sm"
                  style={{ background: qty > 0 ? b.accent : '#64748B', color: '#161B26' }}
                >
                  {qty > 0 ? qty : '10💎'}
                </span>
                <Icon className="w-4 h-4 mb-1" style={{ color: b.accent }} />
                <span className="text-[10px] font-extrabold leading-tight text-center truncate w-full">{b.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage Victory Modal */}
      {victoryInfo && (
        <div className="absolute inset-0 z-30 bg-[#0D1119]/75 backdrop-blur-sm flex items-center justify-center p-5">
          <div className={`w-full max-w-xs rounded-3xl p-6 border text-center space-y-4 shadow-2xl animate-gentle-pop ${cardBg}`}>
            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((st) => (
                <Star
                  key={st}
                  className={`w-9 h-9 ${st <= victoryInfo.stars ? 'text-[#F6D582] fill-[#F6D582]' : 'text-slate-500/30'}`}
                />
              ))}
            </div>
            <div>
              <h3 className="text-lg font-black">{t.victoryTitle}</h3>
              <p className="text-xs opacity-70 mt-0.5">
                {t.score}: <span className="font-mono font-bold">{victoryInfo.score}</span>
              </p>
            </div>
            <div className={`p-3 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-4 ${isDark ? 'bg-white/5' : 'bg-slate-100'}`}>
              <span className="text-[#F6D582]">+{((victoryInfo.isDaily ? 250 : victoryInfo.isBoss ? 320 : 80 + victoryInfo.stars * 30) * (save.vip ? 2 : 1))} 🪙</span>
              <span className="text-[#A99BE8]">+{((victoryInfo.isDaily ? 18 : victoryInfo.isBoss ? 15 : victoryInfo.stars === 3 ? 4 : 2) * (save.vip ? 2 : 1))} 💎</span>
              {save.vip && <span className="px-2 py-0.5 rounded-full bg-[#F6D582] text-[#291A12] text-[10px]">VIP ×2</span>}
            </div>
            <div className="flex flex-col gap-2">
              {!victoryInfo.isDaily && (
                <button
                  onClick={() => startGame('stage', Math.min(160, playConfig.stageNum + 1))}
                  className="w-full py-3 rounded-2xl bg-[#7CCBB3] text-[#162420] font-black text-sm flex items-center justify-center gap-1.5"
                >
                  <span>{t.nextStage}</span>
                  {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => startGame(playConfig.mode, playConfig.stageNum)}
                  className={`py-2.5 rounded-2xl border font-bold text-xs flex items-center justify-center gap-1 ${cardBg}`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t.replay}
                </button>
                <button
                  onClick={() => navigate('home')}
                  className={`py-2.5 rounded-2xl border font-bold text-xs flex items-center justify-center gap-1 ${cardBg}`}
                >
                  <Home className="w-3.5 h-3.5" />
                  {t.home}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {gameOverInfo && (
        <div className="absolute inset-0 z-30 bg-[#0D1119]/75 backdrop-blur-sm flex items-center justify-center p-5">
          <div className={`w-full max-w-xs rounded-3xl p-6 border text-center space-y-4 shadow-2xl animate-gentle-pop ${cardBg}`}>
            <Sparkles className="w-10 h-10 text-[#ECA5B4] mx-auto" />
            <div>
              <h3 className="text-lg font-black">{t.gameOverTitle}</h3>
              <p className="text-xs opacity-75 mt-1">
                {t.score}: <span className="font-mono font-bold">{gameOverInfo.score}</span>
              </p>
            </div>
            <button
              onClick={handleRevive}
              className="w-full py-3 rounded-2xl bg-[#A99BE8] text-[#1C182E] font-black text-xs shadow-md"
            >
              ✨ {t.continueRevive}
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => startGame(playConfig.mode, playConfig.stageNum)}
                className="py-2.5 rounded-2xl bg-[#7CCBB3] text-[#162420] font-extrabold text-xs flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {t.replay}
              </button>
              <button
                onClick={() => navigate('home')}
                className={`py-2.5 rounded-2xl border font-bold text-xs flex items-center justify-center gap-1 ${cardBg}`}
              >
                <Home className="w-3.5 h-3.5" />
                {t.home}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
