import React from 'react';
import {
  Play,
  Calendar,
  Infinity as InfinityIcon,
  Gift,
  CheckCircle2,
  Crown,
  Sparkles,
  Grid,
  Zap,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { DAILY_MISSIONS_TEMPLATE, getTodayDateKey } from '../data/gameCatalog';

export default function HomeHub() {
  const {
    save,
    t,
    navigate,
    startGame,
    activeSkin,
    effectiveBallDamage,
    effectiveStarterBalls,
    claimMission,
    claimDailyLoginChest,
  } = useGame();

  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';
  const today = getTodayDateKey();
  const dailyChestAvailable = save.lastLoginDate !== today;
  const dailyDone = save.dailyCompletedDate === today;

  const cardClass = isDark ? 'cozy-card-dark text-[#F3F1EC]' : 'cozy-card-light text-[#232B3B]';

  return (
    <div className="cozy-scroll flex-1 px-4 py-4 space-y-4 pb-24">
      {/* Cozy Hero Card */}
      <div
        className={`rounded-3xl p-5 border relative overflow-hidden shadow-lg ${
          isDark
            ? 'bg-gradient-to-br from-[#232D42] via-[#1C2436] to-[#192830] border-white/10'
            : 'bg-gradient-to-br from-[#FFFFFF] via-[#FBF7EE] to-[#EAF5F0] border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="./icons/icon-192x192.png"
              alt="Zen Brick Breaker"
              className="w-14 h-14 rounded-2xl shadow-md border border-white/15"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-black leading-tight">{t.appName}</h1>
                {save.vip && (
                  <span className="px-2 py-0.5 rounded-full bg-[#F6D582] text-[#291A12] text-[10px] font-black">
                    VIP ★
                  </span>
                )}
              </div>
              <p className="text-xs opacity-70 mt-0.5">
                {isAr ? activeSkin.nameAr : activeSkin.nameEn} • {isAr ? `قوة ${effectiveBallDamage}` : `PWR ${effectiveBallDamage}`} • {effectiveStarterBalls} {t.balls}
              </p>
            </div>
          </div>
          <div className="text-end">
            <div className="text-[10px] opacity-65 font-bold">{t.stageLabel}</div>
            <div className="text-xl font-black font-mono text-[#7CCBB3]">{save.maxUnlockedStage}/160</div>
          </div>
        </div>

        {/* Big Primary Play CTA */}
        <button
          onClick={() => startGame('stage', save.maxUnlockedStage)}
          className="mt-4 w-full py-3.5 rounded-2xl bg-gradient-to-l from-[#7CCBB3] to-[#67B5A0] hover:brightness-105 text-[#14231F] font-black text-base shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>
            {t.play} — {t.stageLabel} {save.maxUnlockedStage}
          </span>
        </button>

        {/* Quick Mode Pills */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          <button
            onClick={() => navigate('stages')}
            className={`py-2.5 px-2 rounded-2xl border text-center flex flex-col items-center gap-1 active:scale-95 transition ${cardClass}`}
          >
            <Grid className="w-4 h-4 text-[#7FB7E5]" />
            <span className="text-[11px] font-extrabold">{t.stages}</span>
            <span className="text-[9px] opacity-60">160+</span>
          </button>

          <button
            onClick={() => startGame('daily', 1)}
            className={`py-2.5 px-2 rounded-2xl border text-center flex flex-col items-center gap-1 active:scale-95 transition ${cardClass}`}
          >
            <Calendar className="w-4 h-4 text-[#F2B28C]" />
            <span className="text-[11px] font-extrabold">{t.daily}</span>
            <span className="text-[9px] font-bold text-[#7CCBB3]">{dailyDone ? '✓' : '+18 💎'}</span>
          </button>

          <button
            onClick={() => startGame('endless', 1)}
            className={`py-2.5 px-2 rounded-2xl border text-center flex flex-col items-center gap-1 active:scale-95 transition ${cardClass}`}
          >
            <InfinityIcon className="w-4 h-4 text-[#A99BE8]" />
            <span className="text-[11px] font-extrabold">{t.endless}</span>
            <span className="text-[9px] font-mono opacity-70">{t.best}: {save.endlessBest}</span>
          </button>
        </div>
      </div>

      {/* Daily Login Chest + Quick Boss Challenge */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={claimDailyLoginChest}
          disabled={!dailyChestAvailable}
          className={`p-3.5 rounded-2xl border text-start space-y-1.5 transition active:scale-95 ${
            dailyChestAvailable
              ? 'bg-gradient-to-br from-[#F6D582]/25 to-[#F2B28C]/15 border-[#F6D582]/50'
              : `${cardClass} opacity-65`
          }`}
        >
          <div className="flex items-center justify-between">
            <Gift className="w-5 h-5 text-[#F6D582]" />
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#F6D582]/20 text-[#F6D582]">
              {isAr ? `يوم ${(save.loginStreak % 7) + 1}` : `Day ${(save.loginStreak % 7) + 1}`}
            </span>
          </div>
          <div className="text-xs font-extrabold">{t.dailyChest}</div>
          <div className="text-[10px] opacity-75">
            {dailyChestAvailable
              ? isAr
                ? 'اضغط لاستلام عملات وجواهر!'
                : 'Tap to claim Coins & Gems!'
              : t.claimed}
          </div>
        </button>

        <button
          onClick={() => startGame('stage', 10)}
          className={`p-3.5 rounded-2xl border text-start space-y-1.5 transition active:scale-95 ${
            isDark
              ? 'bg-gradient-to-br from-[#A99BE8]/20 to-[#7750A0]/20 border-[#A99BE8]/40'
              : 'bg-gradient-to-br from-[#F3EFFE] to-[#EDE5FD] border-[#A99BE8]/50'
          }`}
        >
          <div className="flex items-center justify-between">
            <Crown className="w-5 h-5 text-[#A99BE8]" />
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[#A99BE8]/25 text-[#A99BE8]">
              BOSS
            </span>
          </div>
          <div className="text-xs font-extrabold">{isAr ? 'تحدي الزعيم (10)' : 'Boss Arena (Lv 10)'}</div>
          <div className="text-[10px] opacity-75">{isAr ? 'مكافأة +320 عملة و 15 جوهرة' : '+320 Coins & 15 Gems'}</div>
        </button>
      </div>

      {/* Daily Missions */}
      <div className={`rounded-3xl p-4 border space-y-3 ${cardClass}`}>
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-[#F2B28C]" />
            {t.missions}
          </h2>
          <span className="text-[10px] opacity-65 font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#7CCBB3]" />
            {save.vip ? 'VIP ×2' : isAr ? 'تتجدد يومياً' : 'Daily Reset'}
          </span>
        </div>

        <div className="space-y-2.5">
          {DAILY_MISSIONS_TEMPLATE.map((tpl) => {
            const st = save.missions.find((m) => m.id === tpl.id) || { progress: 0, claimed: false };
            const pct = Math.min(100, Math.round((st.progress / tpl.target) * 100));
            const ready = st.progress >= tpl.target && !st.claimed;
            return (
              <div
                key={tpl.id}
                className={`p-3 rounded-2xl flex items-center justify-between gap-3 ${
                  isDark ? 'bg-white/5' : 'bg-slate-100/80'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-extrabold truncate">{isAr ? tpl.titleAr : tpl.titleEn}</div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-slate-300'}`}>
                      <div className="h-full rounded-full bg-[#7CCBB3]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-[10px] font-mono opacity-75">
                      {Math.min(st.progress, tpl.target)}/{tpl.target}
                    </span>
                  </div>
                </div>
                {st.claimed ? (
                  <span className="text-[11px] font-bold text-[#7CCBB3] flex items-center gap-1 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </span>
                ) : (
                  <button
                    onClick={() => claimMission(tpl.id)}
                    disabled={!ready}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-black shrink-0 transition ${
                      ready
                        ? 'bg-[#7CCBB3] text-[#162420] shadow-sm'
                        : isDark
                        ? 'bg-white/10 text-slate-400'
                        : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {ready ? t.claim : `+${tpl.rewardCoins}🪙`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
