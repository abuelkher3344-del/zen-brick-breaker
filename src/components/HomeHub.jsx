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
  PlayCircle,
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
    addCurrency,
    addBooster,
    watchRewardedAd,
    showToast,
  } = useGame();

  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';
  const today = getTodayDateKey();
  const dailyChestAvailable = save.lastLoginDate !== today;
  const dailyDone = save.dailyCompletedDate === today;

  const cardClass = isDark ? 'cozy-card-dark text-white' : 'cozy-card-light text-[#182234]';

  const handleWatchAdBonus = () => {
    watchRewardedAd({
      placement: 'home_free_reward',
      labelAr: 'هدية مجانية: +300 عملة و +10 جواهر و +1 أداة!',
      labelEn: 'Free Gift: +300 Coins, +10 Gems & +1 Booster!',
      onReward: () => {
        addCurrency(300, 10);
        addBooster('crossLaser', 1);
        showToast(isAr ? 'مبروك! حصلت على +300 🪙 و +10 💎 و +1 ليزر!' : 'Rewarded +300 🪙, +10 💎 & +1 Laser!');
      },
    });
  };

  return (
    <div className="cozy-scroll flex-1 px-4 py-4 space-y-4 pb-24">
      {/* Bright High-Contrast Hero Card */}
      <div
        className={`rounded-3xl p-5 border relative overflow-hidden shadow-lg ${
          isDark
            ? 'bg-gradient-to-br from-[#293856] via-[#22304B] to-[#1D3540] border-white/15'
            : 'bg-gradient-to-br from-[#FFFFFF] via-[#FFFBF2] to-[#E6FAF3] border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="./icons/icon-192x192.png"
              alt="Zen Brick Breaker"
              className="w-16 h-16 rounded-2xl shadow-lg border-2 border-white/20"
            />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-black leading-tight">{t.appName}</h1>
                {save.vip && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FFD45C] text-[#2A1B04] text-xs font-black">
                    VIP ★
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-bold opacity-85 mt-1">
                {isAr ? activeSkin.nameAr : activeSkin.nameEn} • {isAr ? `قوة ${effectiveBallDamage}` : `PWR ${effectiveBallDamage}`} • {effectiveStarterBalls} {t.balls}
              </p>
            </div>
          </div>
          <div className="text-end shrink-0">
            <div className="text-xs font-bold opacity-75">{t.stageLabel}</div>
            <div className="text-2xl font-black font-mono text-[#43E6BA]">{save.maxUnlockedStage}/160</div>
          </div>
        </div>

        {/* Big Primary Play CTA */}
        <button
          onClick={() => startGame('stage', save.maxUnlockedStage)}
          className="mt-4 w-full py-4 rounded-2xl bg-gradient-to-l from-[#43E6BA] to-[#1EC79A] hover:brightness-105 text-[#0B241D] font-black text-lg shadow-xl flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          <Play className="w-6 h-6 fill-current" />
          <span>
            {t.play} — {t.stageLabel} {save.maxUnlockedStage}
          </span>
        </button>

        {/* Quick Mode Cards */}
        <div className="grid grid-cols-3 gap-2.5 mt-3.5">
          <button
            onClick={() => navigate('stages')}
            className={`py-3 px-2 rounded-2xl border text-center flex flex-col items-center gap-1 active:scale-95 transition ${cardClass}`}
          >
            <Grid className="w-5 h-5 text-[#58C8FF]" />
            <span className="text-xs font-black">{t.stages}</span>
            <span className="text-[11px] font-bold opacity-75">160+</span>
          </button>

          <button
            onClick={() => startGame('daily', 1)}
            className={`py-3 px-2 rounded-2xl border text-center flex flex-col items-center gap-1 active:scale-95 transition ${cardClass}`}
          >
            <Calendar className="w-5 h-5 text-[#FFAC63]" />
            <span className="text-xs font-black">{t.daily}</span>
            <span className="text-[11px] font-black text-[#43E6BA]">{dailyDone ? '✓' : '+18 💎'}</span>
          </button>

          <button
            onClick={() => startGame('endless', 1)}
            className={`py-3 px-2 rounded-2xl border text-center flex flex-col items-center gap-1 active:scale-95 transition ${cardClass}`}
          >
            <InfinityIcon className="w-5 h-5 text-[#A88FFF]" />
            <span className="text-xs font-black">{t.endless}</span>
            <span className="text-[11px] font-mono font-bold opacity-80">{t.best}: {save.endlessBest}</span>
          </button>
        </div>
      </div>

      {/* Prominent Rewarded Ad Free Gift Banner */}
      <button
        onClick={handleWatchAdBonus}
        className="w-full p-4 rounded-3xl bg-gradient-to-l from-[#FFD45C]/25 via-[#FFAC63]/20 to-[#43E6BA]/20 border-2 border-[#FFD45C]/60 flex items-center justify-between gap-3 text-start shadow-md active:scale-[0.98] transition"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#FFD45C] text-[#2A1B04] flex items-center justify-center shrink-0 shadow">
            <PlayCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-black">{isAr ? 'شاهد إعلاناً واحصل على هدية 🎬' : 'Watch Rewarded Ad for Gift 🎬'}</div>
            <div className="text-xs font-bold opacity-85 mt-0.5">
              {isAr ? '+300 عملة + 10 جواهر + 1 أداة ليزر (15 ثانية)' : '+300 Coins + 10 Gems + 1 Cross Laser (15s)'}
            </div>
          </div>
        </div>
        <span className="px-3 py-1.5 rounded-xl bg-[#FFD45C] text-[#2A1B04] text-xs font-black shrink-0">
          {isAr ? 'شاهد' : 'Watch'}
        </span>
      </button>

      {/* Daily Login Chest + Quick Boss Arena */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={claimDailyLoginChest}
          disabled={!dailyChestAvailable}
          className={`p-4 rounded-2xl border text-start space-y-1.5 transition active:scale-95 ${
            dailyChestAvailable
              ? 'bg-gradient-to-br from-[#FFD45C]/25 to-[#FFAC63]/15 border-[#FFD45C]/60'
              : `${cardClass} opacity-70`
          }`}
        >
          <div className="flex items-center justify-between">
            <Gift className="w-6 h-6 text-[#FFD45C]" />
            <span className="text-xs font-black px-2 py-0.5 rounded-full bg-[#FFD45C]/25 text-[#FFD45C]">
              {isAr ? `يوم ${(save.loginStreak % 7) + 1}` : `Day ${(save.loginStreak % 7) + 1}`}
            </span>
          </div>
          <div className="text-sm font-black">{t.dailyChest}</div>
          <div className="text-xs font-bold opacity-80">
            {dailyChestAvailable ? (isAr ? 'اضغط لاستلام المكافأة!' : 'Tap to claim now!') : t.claimed}
          </div>
        </button>

        <button
          onClick={() => startGame('stage', 10)}
          className={`p-4 rounded-2xl border text-start space-y-1.5 transition active:scale-95 ${
            isDark
              ? 'bg-gradient-to-br from-[#A88FFF]/30 to-[#7254EB]/25 border-[#A88FFF]/60'
              : 'bg-gradient-to-br from-[#F3EFFE] to-[#E9E0FF] border-[#A88FFF]/60'
          }`}
        >
          <div className="flex items-center justify-between">
            <Crown className="w-6 h-6 text-[#FFD45C]" />
            <span className="text-xs font-black px-2 py-0.5 rounded-full bg-[#A88FFF]/35 text-white">
              BOSS
            </span>
          </div>
          <div className="text-sm font-black">{isAr ? 'تحدي الزعيم (10)' : 'Boss Arena (Lv 10)'}</div>
          <div className="text-xs font-bold opacity-85">{isAr ? '+320 عملة و 15 جوهرة' : '+320 Coins & 15 Gems'}</div>
        </button>
      </div>

      {/* Daily Missions */}
      <div className={`rounded-3xl p-4 border space-y-3 ${cardClass}`}>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#FFAC63]" />
            {t.missions}
          </h2>
          <span className="text-xs opacity-80 font-bold flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#43E6BA]" />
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
                className={`p-3.5 rounded-2xl flex items-center justify-between gap-3 ${
                  isDark ? 'bg-white/8' : 'bg-slate-100'
                }`}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-extrabold truncate">{isAr ? tpl.titleAr : tpl.titleEn}</div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <div className={`flex-1 h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/15' : 'bg-slate-300'}`}>
                      <div className="h-full rounded-full bg-[#43E6BA]" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs font-mono font-bold opacity-85">
                      {Math.min(st.progress, tpl.target)}/{tpl.target}
                    </span>
                  </div>
                </div>
                {st.claimed ? (
                  <CheckCircle2 className="w-5 h-5 text-[#43E6BA] shrink-0" />
                ) : (
                  <button
                    onClick={() => claimMission(tpl.id)}
                    disabled={!ready}
                    className={`px-3.5 py-2 rounded-xl text-xs font-black shrink-0 transition ${
                      ready
                        ? 'bg-[#43E6BA] text-[#0B241D] shadow-sm'
                        : isDark
                        ? 'bg-white/15 text-slate-200'
                        : 'bg-slate-200 text-slate-700'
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
