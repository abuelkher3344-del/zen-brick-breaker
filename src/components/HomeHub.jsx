import React, { useMemo, useState } from 'react';
import {
  Star,
  Lock,
  Crown,
  Gift,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Play,
  Disc,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { TOTAL_STAGES, isEasyRestStage, getTodayDateKey } from '../data/gameCatalog';

const PAGE_SIZE = 50;
const TOTAL_PAGES = Math.ceil(TOTAL_STAGES / PAGE_SIZE); // 60 chapters × 50 stages = 3,000 stages

export default function HomeHub() {
  const {
    save,
    t,
    startGame,
    openModal,
    totalStarsEarned,
    claimStarChest,
    showToast,
  } = useGame();

  const isAr = save.lang === 'ar';
  const isDark = save.theme === 'dark';
  const today = getTodayDateKey();

  const currentStage = Math.max(1, Math.min(TOTAL_STAGES, save.maxUnlockedStage || 1));
  const defaultPage = Math.floor((currentStage - 1) / PAGE_SIZE);
  const [page, setPage] = useState(defaultPage);

  // Star Chest progress (every 15 stars unlocks a Star Chest)
  const targetStars = (save.starChestsClaimed + 1) * 15;
  const starPct = Math.min(100, Math.round((totalStarsEarned / targetStars) * 100));
  const starChestReady = totalStarsEarned >= targetStars;

  const freeSpinReady = save.lastSpinDate !== today || (save.spinsUsedToday || 0) === 0;
  const paradeActive = (save.giftParadeStep || 0) < 5;
  const starterAvailable = !save.starterPackBought;

  const pageStart = page * PAGE_SIZE + 1;
  const pageEnd = Math.min(TOTAL_STAGES, pageStart + PAGE_SIZE - 1);

  const stageNumbers = useMemo(() => {
    const arr = [];
    for (let s = pageStart; s <= pageEnd; s++) arr.push(s);
    return arr;
  }, [pageStart, pageEnd]);

  const handleStageTap = (s) => {
    if (s <= currentStage) {
      startGame('stage', s);
    } else {
      showToast(
        isAr
          ? `أكمل المرحلة ${currentStage} أولاً لفتح المرحلة ${s} 🔒`
          : `Clear Stage ${currentStage} first to unlock Stage ${s} 🔒`
      );
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col w-full overflow-hidden">
      {/* =====================================================================
          OFFERS & ACTIVITY ROW (Directly under Top Bar)
          Left: Star Progress Bar + Lucky Wheel | Right: Gift Parade, VIP, +200%
         ===================================================================== */}
      <div
        className={`w-full px-2.5 sm:px-4 md:px-6 pt-3.5 pb-2.5 shrink-0 border-b ${
          isDark ? 'bg-[#171E30]/90 border-white/10' : 'bg-white/85 border-slate-300/70'
        }`}
      >
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          {/* Star Progress Bar & Lucky Wheel */}
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            {/* Star Chest Progress Pill */}
            <button
              id="star-chest-btn"
              onClick={claimStarChest}
              className={`flex-1 min-w-[140px] max-w-[260px] rounded-2xl px-2.5 py-1.5 border-2 flex items-center gap-2 transition active:scale-95 ${
                starChestReady
                  ? 'bg-gradient-to-l from-[#F59E0B] to-[#D97706] border-[#FEF08A] text-white shadow-[0_0_16px_rgba(255,232,84,0.65)] animate-pulse'
                  : isDark
                  ? 'bg-[#222E47] border-white/20 text-white'
                  : 'bg-slate-100 border-slate-300 text-slate-900'
              }`}
            >
              <div className="relative shrink-0">
                <span className="text-xl sm:text-2xl drop-shadow">{starChestReady ? '🎁' : '⭐'}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-[11px] sm:text-xs font-black leading-none mb-1">
                  <span className="truncate">{isAr ? 'صندوق النجوم' : 'Star Chest'}</span>
                  <span className="font-mono text-[#FFE854] drop-shadow-sm">
                    {totalStarsEarned}/{targetStars}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-black/40 border border-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#FFE854] via-[#FFBE3D] to-[#4DFF91] transition-all duration-300"
                    style={{ width: `${Math.max(6, starPct)}%` }}
                  />
                </div>
              </div>
            </button>

            {/* Lucky Wheel Button */}
            <button
              id="open-wheel-btn"
              onClick={() => openModal('wheel')}
              className="relative px-2.5 sm:px-3.5 py-2 rounded-2xl btn-3d btn-3d-purple flex items-center gap-1.5 shrink-0"
              title={t.spin}
            >
              {freeSpinReady && (
                <span className="absolute -top-1.5 -end-1.5 px-1.5 py-0.5 rounded-full bg-[#DC2626] border border-[#FFE854] text-[9px] font-black text-white shadow">
                  {isAr ? 'مجاني' : 'FREE'}
                </span>
              )}
              <Disc className="w-5 h-5 text-[#FFE854] animate-spin" style={{ animationDuration: '9s' }} />
              <span className="text-xs sm:text-sm font-black whitespace-nowrap hidden sm:inline">
                {isAr ? 'عجلة الحظ' : 'Wheel'}
              </span>
            </button>
          </div>

          {/* 3 Glossy Offer Icons: Gift Parade (علاوة), VIP (كبار الشخصيات), Starter Pack (+200%) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Gift Parade */}
            <button
              id="open-parade-btn"
              onClick={() => openModal('parade')}
              className="relative px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-2xl btn-3d btn-3d-pink flex items-center gap-1.5"
            >
              {paradeActive && (
                <span className="absolute -top-1.5 -end-1 w-4 h-4 rounded-full bg-[#FFE854] text-[#7C2D12] text-[10px] font-black flex items-center justify-center shadow">
                  !
                </span>
              )}
              <Gift className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFE854] shrink-0" />
              <span className="text-[11px] sm:text-xs font-black whitespace-nowrap">
                {isAr ? 'علاوة' : 'Parade'}
              </span>
            </button>

            {/* VIP Crown */}
            <button
              id="open-vip-btn"
              onClick={() => openModal('vip')}
              className="relative px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-2xl btn-3d btn-3d-gold flex items-center gap-1.5"
            >
              <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-[#7C2D12] fill-[#FEF08A] shrink-0" />
              <span className="text-[11px] sm:text-xs font-black whitespace-nowrap">
                {isAr ? 'VIP' : 'VIP'}
              </span>
            </button>

            {/* Starter Pack (+200%) */}
            <button
              id="open-starter-btn"
              onClick={() => openModal('starter')}
              className="relative px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-2xl btn-3d btn-3d-orange flex items-center gap-1"
            >
              <span className="absolute -top-2 inset-x-1 py-0.5 rounded-full bg-[#DC2626] border border-[#FFE854] text-[9px] font-black text-white text-center leading-none shadow">
                {starterAvailable ? '+200%' : '✓'}
              </span>
              <span className="text-base sm:text-lg leading-none">🧰</span>
              <span className="text-[11px] sm:text-xs font-black whitespace-nowrap">
                {isAr ? 'البداية' : 'Starter'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          3,000-STAGE INTERACTIVE ARCADE MAP HEADER & CHAPTER CONTROLS
         ===================================================================== */}
      <div className="w-full px-3 sm:px-5 md:px-6 pt-3 pb-2 shrink-0 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => startGame('stage', currentStage)}
            className="px-4 sm:px-5 py-2 rounded-2xl btn-3d btn-3d-green font-black text-xs sm:text-sm md:text-base flex items-center gap-1.5"
          >
            <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
            <span>
              {isAr ? `العب المرحلة ${currentStage}` : `PLAY STAGE ${currentStage}`}
            </span>
          </button>

          <button
            onClick={() => setPage(defaultPage)}
            className={`px-2.5 py-2 rounded-xl border text-[11px] sm:text-xs font-black transition active:scale-95 ${
              isDark
                ? 'bg-[#222E47] border-white/20 text-[#4DFF91]'
                : 'bg-white border-slate-300 text-emerald-700'
            }`}
          >
            {currentStage} / {TOTAL_STAGES.toLocaleString()}
          </button>
        </div>

        {/* Chapter Pagination (60 Chapters × 50 Stages = 3,000 Stages) */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="w-9 h-9 rounded-xl btn-3d btn-3d-blue flex items-center justify-center disabled:opacity-40"
            aria-label="Previous 50 Stages"
          >
            {isAr ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>

          <div
            className={`px-3 py-1.5 rounded-xl border-2 font-black text-xs sm:text-sm font-mono ${
              isDark
                ? 'bg-[#1D2840] border-[#38BDF8]/50 text-[#FFE854]'
                : 'bg-white border-sky-400 text-slate-900'
            }`}
          >
            {pageStart}–{pageEnd}
          </div>

          <button
            onClick={() => setPage((p) => Math.min(TOTAL_PAGES - 1, p + 1))}
            disabled={page >= TOTAL_PAGES - 1}
            className="w-9 h-9 rounded-xl btn-3d btn-3d-blue flex items-center justify-center disabled:opacity-40"
            aria-label="Next 50 Stages"
          >
            {isAr ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* =====================================================================
          CENTER SCROLLABLE 3,000-STAGE CIRCULAR MAP (5 per row mobile/tablet!)
         ===================================================================== */}
      <div className="cozy-scroll flex-1 min-h-0 w-full px-3 sm:px-5 md:px-7 pt-2 pb-24 sm:pb-28">
        <div className="w-full grid grid-cols-5 lg:grid-cols-10 gap-x-2.5 sm:gap-x-4 md:gap-x-5 gap-y-4 sm:gap-y-5">
          {stageNumbers.map((s) => {
            const unlocked = s <= currentStage;
            const isCurrent = s === currentStage;
            const isBoss = s % 10 === 0;
            const isRest = isEasyRestStage(s);
            const earnedStars = save.stageStars?.[s] || 0;

            return (
              <div key={s} className="flex flex-col items-center">
                <button
                  onClick={() => handleStageTap(s)}
                  className={`relative w-full aspect-square max-w-[82px] rounded-full flex flex-col items-center justify-center font-black transition ${
                    unlocked
                      ? `btn-3d ${
                          isBoss
                            ? 'btn-3d-purple border-[#FFE854]'
                            : isRest
                            ? 'btn-3d-blue border-[#BAE6FD]'
                            : 'btn-3d-green border-[#C8FFD4]'
                        } ${isCurrent ? 'animate-stage-pulse scale-105 ring-2 ring-[#FFE854]' : ''}`
                      : isDark
                      ? 'bg-gradient-to-b from-[#2A3654] to-[#1A2236] border-2 border-[#FF66B2]/45 shadow-[0_4px_0_#0E1320] text-slate-300/90 active:scale-95'
                      : 'bg-gradient-to-b from-slate-200 to-slate-300 border-2 border-pink-400/60 shadow-[0_4px_0_#94a3b8] text-slate-600 active:scale-95'
                  }`}
                >
                  {/* Boss Crown / Easy Rest Sparkle / Current Play Tag */}
                  {isCurrent && (
                    <span className="absolute -top-2.5 px-2 py-0.5 rounded-full bg-[#FF5C77] border border-[#FFE854] text-[9px] sm:text-[10px] font-black text-white shadow-md leading-none whitespace-nowrap">
                      {isAr ? 'العب!' : 'PLAY'}
                    </span>
                  )}

                  {!isCurrent && isBoss && (
                    <Crown
                      className={`absolute -top-2.5 w-4 h-4 sm:w-5 sm:h-5 drop-shadow ${
                        unlocked ? 'text-[#FFE854] fill-[#FFE854]' : 'text-[#FF66B2]'
                      }`}
                    />
                  )}

                  {!isCurrent && !isBoss && isRest && (
                    <Sparkles
                      className={`absolute -top-2 w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                        unlocked ? 'text-[#FFE854]' : 'text-sky-400/70'
                      }`}
                    />
                  )}

                  {unlocked ? (
                    <span
                      className={`font-mono font-black leading-none drop-shadow-sm ${
                        s >= 1000 ? 'text-sm sm:text-base md:text-lg' : 'text-lg sm:text-xl md:text-2xl'
                      }`}
                    >
                      {s}
                    </span>
                  ) : (
                    <div className="flex flex-col items-center justify-center leading-none gap-0.5">
                      <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-[#FF66B2] drop-shadow-[0_0_6px_rgba(255,102,178,0.6)]" />
                      <span className="font-mono text-[10px] sm:text-xs font-extrabold opacity-80">{s}</span>
                    </div>
                  )}
                </button>

                {/* 3 Golden Stars underneath every unlocked stage */}
                <div className="flex items-center justify-center gap-0.5 mt-1.5 h-3.5">
                  {unlocked ? (
                    [1, 2, 3].map((st) => (
                      <Star
                        key={st}
                        className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${
                          st <= earnedStars
                            ? 'text-[#FFE854] fill-[#FFE854] drop-shadow-[0_0_4px_rgba(255,232,84,0.85)]'
                            : isDark
                            ? 'text-slate-600 fill-slate-700/60'
                            : 'text-slate-300 fill-slate-200'
                        }`}
                      />
                    ))
                  ) : (
                    <span className="text-[9px] font-bold opacity-45">
                      {isBoss ? 'BOSS' : isRest ? (isAr ? 'مريحة' : 'Easy') : ''}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Chapter Jump Helper */}
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-4 py-2 rounded-2xl btn-3d btn-3d-blue text-xs sm:text-sm font-black disabled:opacity-40"
          >
            {isAr ? 'الفصل السابق' : 'Prev 50'}
          </button>
          <span className="text-xs sm:text-sm font-black opacity-80 font-mono">
            {isAr ? `الفصل ${page + 1} / ${TOTAL_PAGES}` : `Chapter ${page + 1} / ${TOTAL_PAGES}`}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(TOTAL_PAGES - 1, p + 1))}
            disabled={page >= TOTAL_PAGES - 1}
            className="px-4 py-2 rounded-2xl btn-3d btn-3d-blue text-xs sm:text-sm font-black disabled:opacity-40"
          >
            {isAr ? 'الفصل التالي' : 'Next 50'}
          </button>
        </div>
      </div>
    </div>
  );
}
