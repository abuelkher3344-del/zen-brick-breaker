import React from 'react';
import { X, Calendar, Crown, Gift, Zap, CheckCircle2, PlayCircle, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { DAILY_MISSIONS_TEMPLATE, getTodayDateKey } from '../data/gameCatalog';

export default function MoreModesModal() {
  const {
    save,
    t,
    activeModal,
    closeModal,
    startGame,
    claimMission,
    claimDailyLoginChest,
    addCurrency,
    addBooster,
    watchRewardedAd,
    showToast,
  } = useGame();

  if (activeModal !== 'more') return null;

  const isAr = save.lang === 'ar';
  const today = getTodayDateKey();
  const dailyChestAvailable = save.lastLoginDate !== today;
  const dailyDone = save.dailyCompletedDate === today;

  const handleWatchAdBonus = () => {
    watchRewardedAd({
      placement: 'more_free_reward',
      labelAr: 'هدية مجانية: +300 ذهبي + 10 جواهر + 1 ليزر!',
      labelEn: 'Free Gift: +300 Gold + 10 Gems + 1 Cross Laser!',
      onReward: () => {
        addCurrency(300, 10);
        addBooster('crossLaser', 1);
        showToast(isAr ? 'مبروك! +300 🪙 و +10 💎 و +1 ليزر!' : 'Rewarded +300 🪙, +10 💎 & +1 Laser!');
      },
    });
  };

  return (
    <div
      id="more-modes-modal"
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="w-full max-w-md md:max-w-lg max-h-[92dvh] flex flex-col rounded-[30px] arcade-panel border-[#38BDF8] overflow-hidden animate-gentle-pop">
        {/* Top Header */}
        <div className="bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#DB2777] px-5 py-3.5 border-b-2 border-[#BAE6FD] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-white">
            <Sparkles className="w-6 h-6 text-[#FFE854]" />
            <h3 className="text-lg sm:text-xl font-black drop-shadow">
              {isAr ? 'المزيد من الأوضاع والمهام 🏆' : 'MORE MODES & MISSIONS 🏆'}
            </h3>
          </div>
          <button
            onClick={closeModal}
            className="w-9 h-9 rounded-xl bg-black/35 hover:bg-black/55 border border-white/30 text-white flex items-center justify-center"
            aria-label="Close More Modes"
          >
            <X className="w-5 h-5" strokeWidth={3} />
          </button>
        </div>

        <div className="cozy-scroll flex-1 p-4 space-y-3.5 text-white">
          {/* Quick Extra Game Modes */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => startGame('daily', 1)}
              className="rounded-2xl p-3.5 btn-3d btn-3d-blue text-start flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between w-full">
                <Calendar className="w-6 h-6 text-[#FFE854]" />
                <span className="px-2 py-0.5 rounded-full bg-black/30 text-[11px] font-black text-[#4DFF91]">
                  {dailyDone ? '✓' : '+18 💎'}
                </span>
              </div>
              <div>
                <div className="text-sm font-black">{t.daily}</div>
                <div className="text-[11px] font-bold text-white/90 mt-0.5">
                  {isAr ? 'خريطة جديدة كل 24 ساعة' : 'Fresh map every 24h'}
                </div>
              </div>
            </button>

            <button
              onClick={() => startGame('stage', 10)}
              className="rounded-2xl p-3.5 btn-3d btn-3d-purple text-start flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between w-full">
                <Crown className="w-6 h-6 text-[#FFE854]" />
                <span className="px-2 py-0.5 rounded-full bg-black/30 text-[11px] font-black text-[#FFE854]">
                  BOSS
                </span>
              </div>
              <div>
                <div className="text-sm font-black">{isAr ? 'ساحة الزعيم (10)' : 'Boss Arena (10)'}</div>
                <div className="text-[11px] font-bold text-white/90 mt-0.5">
                  {isAr ? '+320 ذهبي و +15 جوهرة' : '+320 Gold & +15 Gems'}
                </div>
              </div>
            </button>
          </div>

          {/* 7-Day Login Chest + Free Ad Gift */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={claimDailyLoginChest}
              disabled={!dailyChestAvailable}
              className={`rounded-2xl p-3.5 text-start flex flex-col justify-between gap-2 ${
                dailyChestAvailable ? 'btn-3d btn-3d-gold' : 'bg-white/10 border border-white/15 opacity-70'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <Gift className="w-6 h-6" />
                <span className="px-2 py-0.5 rounded-full bg-black/25 text-[11px] font-black">
                  {isAr ? `يوم ${(save.loginStreak % 7) + 1}` : `Day ${(save.loginStreak % 7) + 1}`}
                </span>
              </div>
              <div>
                <div className="text-sm font-black">{t.dailyChest}</div>
                <div className="text-[11px] font-bold opacity-90">
                  {dailyChestAvailable ? (isAr ? 'اضغط للاستلام!' : 'Tap to claim!') : t.claimed}
                </div>
              </div>
            </button>

            <button
              onClick={handleWatchAdBonus}
              className="rounded-2xl p-3.5 btn-3d btn-3d-green text-start flex flex-col justify-between gap-2"
            >
              <div className="flex items-center justify-between w-full">
                <PlayCircle className="w-6 h-6" />
                <span className="px-2 py-0.5 rounded-full bg-black/20 text-[11px] font-black">AD</span>
              </div>
              <div>
                <div className="text-sm font-black">{isAr ? 'هدية مجانية 🎬' : 'Free Gift 🎬'}</div>
                <div className="text-[11px] font-extrabold opacity-90">+300🪙 +10💎 +⚡</div>
              </div>
            </button>
          </div>

          {/* Daily Missions */}
          <div className="rounded-2xl p-3.5 bg-white/8 border border-white/15 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-black flex items-center gap-1.5 text-[#FFE854]">
                <Zap className="w-4 h-4" />
                <span>{t.missions}</span>
              </div>
              <span className="text-[11px] font-bold text-slate-300">
                {save.vip ? 'VIP ×2' : isAr ? 'تتجدد يومياً' : 'Daily Reset'}
              </span>
            </div>

            {DAILY_MISSIONS_TEMPLATE.map((tpl) => {
              const st = save.missions.find((m) => m.id === tpl.id) || { progress: 0, claimed: false };
              const pct = Math.min(100, Math.round((st.progress / tpl.target) * 100));
              const ready = st.progress >= tpl.target && !st.claimed;
              return (
                <div
                  key={tpl.id}
                  className="p-3 rounded-xl bg-black/35 border border-white/10 flex items-center justify-between gap-2.5"
                >
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-extrabold truncate">{isAr ? tpl.titleAr : tpl.titleEn}</div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex-1 h-2 rounded-full bg-white/15 overflow-hidden">
                        <div className="h-full rounded-full bg-[#4DFF91]" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[11px] font-mono font-bold text-slate-300">
                        {Math.min(st.progress, tpl.target)}/{tpl.target}
                      </span>
                    </div>
                  </div>
                  {st.claimed ? (
                    <CheckCircle2 className="w-5 h-5 text-[#4DFF91] shrink-0" />
                  ) : (
                    <button
                      onClick={() => claimMission(tpl.id)}
                      disabled={!ready}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black shrink-0 ${
                        ready ? 'btn-3d btn-3d-green' : 'bg-white/15 text-slate-300'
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
    </div>
  );
}
