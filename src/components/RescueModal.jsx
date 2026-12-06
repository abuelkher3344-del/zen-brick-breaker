import React, { useEffect, useState } from 'react';
import { X, Lock, Play, PlayCircle, CheckCircle2, Clock, Trophy, KeyRound } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { RESCUE_STEPS } from '../data/gameCatalog';
import { MONETIZATION_CONFIG } from '../monetization-config';

function formatCountdown() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  const diff = Math.max(0, Math.floor((end - now) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const s = String(diff % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function RescueModal() {
  const {
    save,
    activeModal,
    closeModal,
    startRescueGame,
    unlockRescueStepWithAd,
    watchRewardedAd,
  } = useGame();
  const [countdown, setCountdown] = useState(formatCountdown);

  useEffect(() => {
    if (activeModal !== 'rescue') return;
    const id = setInterval(() => setCountdown(formatCountdown()), 1000);
    return () => clearInterval(id);
  }, [activeModal]);

  if (activeModal !== 'rescue') return null;

  const isAr = save.lang === 'ar';
  const freed = save.rescueProgress >= 5;

  const handleUnlockAd = (stepNum) => {
    watchRewardedAd({
      placement: MONETIZATION_CONFIG.adMob.placements.rescueUnlockAd,
      labelAr: `فتح المرحلة ${stepNum} في تحدي الإنقاذ الآن!`,
      labelEn: `Unlock Rescue Challenge Stage ${stepNum}!`,
      onReward: () => unlockRescueStepWithAd(stepNum),
    });
  };

  return (
    <div id="rescue-modal" className="fixed inset-0 z-40 brick-wall-bg text-white flex flex-col overflow-hidden animate-gentle-pop">
      {/* Top Glossy Blue/Red Ribbon Header */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2 bg-gradient-to-b from-[#1D4ED8]/80 to-transparent border-b border-sky-400/30 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="px-3.5 py-1.5 rounded-2xl btn-3d btn-3d-blue text-sm md:text-base font-black flex items-center gap-2">
            <KeyRound className="w-4 h-4 md:w-5 md:h-5 text-[#FFE854]" />
            <span>{isAr ? 'وضع الإنقاذ — أنقذ البطل!' : 'RESCUE MODE — FREE THE HERO!'}</span>
          </div>
          <div className="px-2.5 py-1 rounded-xl bg-black/50 border border-sky-400/40 text-xs font-mono font-black text-[#FFE854] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            <span>{countdown}</span>
          </div>
        </div>
        <button
          onClick={closeModal}
          className="w-10 h-10 rounded-2xl btn-3d btn-3d-red flex items-center justify-center shrink-0"
          aria-label="Close Rescue"
        >
          <X className="w-5 h-5" strokeWidth={3} />
        </button>
      </div>

      {/* Main Scrollable Content: Top Caged Hero Scene + 5-Step Vertical Ladder */}
      <div className="cozy-scroll flex-1 w-full px-4 sm:px-6 md:px-10 py-4 space-y-5 pb-8">
        {/* Caged Cartoon Hero Showcase */}
        <div className="w-full max-w-2xl mx-auto rounded-3xl p-5 bg-gradient-to-b from-[#1E3A8A]/75 via-[#172554]/90 to-[#0F172A]/95 border-2 border-sky-400/60 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            {/* SVG Metallic Cage with Animated Cartoon Character */}
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-sky-400/25 blur-xl animate-pulse" />
              <svg viewBox="0 0 160 160" className="w-36 h-36 relative z-10 drop-shadow-2xl">
                {/* Cage Dome Top */}
                <path d="M26,48 C26,18 134,18 134,48 Z" fill="#64748B" stroke="#E2E8F0" strokeWidth="3.5" />
                <circle cx="80" cy="14" r="9" fill="none" stroke="#FFE854" strokeWidth="4" />
                {/* Cage Interior */}
                <rect x="28" y="48" width="104" height="92" rx="10" fill="#0F172A" stroke="#94A3B8" strokeWidth="3" />
                {/* Cute Cartoon Hero Inside */}
                <circle cx="80" cy="88" r="26" fill="#FDE68A" stroke="#B45309" strokeWidth="2.5" />
                {/* Hero Hair / Helmet */}
                <path d="M55,82 C57,58 103,58 105,82 C96,74 64,74 55,82 Z" fill="#38BDF8" stroke="#0284C7" strokeWidth="2" />
                {/* Expressive Eyes */}
                <circle cx="71" cy="88" r="4" fill="#0F172A" />
                <circle cx="89" cy="88" r="4" fill="#0F172A" />
                <circle cx="72.5" cy="86.5" r="1.4" fill="#FFFFFF" />
                <circle cx="90.5" cy="86.5" r="1.4" fill="#FFFFFF" />
                {/* Expression: Happy if freed, pleading if caged */}
                {freed ? (
                  <path d="M70,99 Q80,109 90,99" fill="none" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
                ) : (
                  <ellipse cx="80" cy="101" rx="6" ry="4" fill="#E11D48" />
                )}
                {/* Hero Suit Body */}
                <rect x="64" y="114" width="32" height="22" rx="8" fill="#2563EB" stroke="#93C5FD" strokeWidth="2" />
                {/* Vertical Metallic Cage Bars (Open/Gone when Freed!) */}
                {!freed && (
                  <>
                    <line x1="46" y1="48" x2="46" y2="140" stroke="#CBD5E1" strokeWidth="5" />
                    <line x1="68" y1="48" x2="68" y2="140" stroke="#CBD5E1" strokeWidth="5" />
                    <line x1="92" y1="48" x2="92" y2="140" stroke="#CBD5E1" strokeWidth="5" />
                    <line x1="114" y1="48" x2="114" y2="140" stroke="#CBD5E1" strokeWidth="5" />
                    {/* Golden Padlock */}
                    <rect x="69" y="122" width="22" height="19" rx="5" fill="#F59E0B" stroke="#FEF08A" strokeWidth="2" />
                    <circle cx="80" cy="131" r="3" fill="#451A03" />
                  </>
                )}
                {/* Cage Base */}
                <rect x="20" y="138" width="120" height="12" rx="6" fill="#475569" stroke="#E2E8F0" strokeWidth="2.5" />
              </svg>
            </div>

            {/* Speech Bubble & Progress */}
            <div className="text-center sm:text-start space-y-2.5 flex-1">
              <div className="inline-block px-4 py-1.5 rounded-2xl bg-white text-[#0F172A] font-black text-sm shadow-lg">
                {freed
                  ? isAr
                    ? '🎉 شكراً لك! لقد أنقذتني بنجاح!'
                    : '🎉 Thank you! You freed me!'
                  : isAr
                  ? '🆘 ساعدني! أكمل الـ 5 مراحل لكسر القفص!'
                  : '🆘 Help me! Beat all 5 stages to break the cage!'}
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-black text-sky-200">
                  <span>{isAr ? 'مفاتيح تحرير القفص:' : 'Cage Keys Collected:'}</span>
                  <span className="font-mono text-[#FFE854] text-sm">{save.rescueProgress} / 5 🔑</span>
                </div>
                <div className="w-full h-3.5 rounded-full bg-black/50 border border-sky-300/30 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] via-[#4ADE80] to-[#FFE854] transition-all duration-500"
                    style={{ width: `${Math.max(8, (save.rescueProgress / 5) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5-Stage Sequential Challenge Ladder (Top to Bottom) */}
        <div className="w-full max-w-2xl mx-auto space-y-3">
          {RESCUE_STEPS.map((st) => {
            const completed = save.rescueProgress >= st.step;
            const unlocked = save.rescueUnlockedStep >= st.step || completed;
            const canAdUnlock = !unlocked && st.step === save.rescueUnlockedStep + 1;

            return (
              <div
                key={st.step}
                className={`rounded-3xl p-4 border-2 flex items-center justify-between gap-3 transition shadow-xl ${
                  completed
                    ? 'bg-emerald-950/80 border-[#4ADE80]/80'
                    : unlocked
                    ? 'bg-gradient-to-l from-[#1E3A8A]/90 to-[#1E293B]/95 border-[#FFE854]'
                    : 'bg-[#171E30]/90 border-white/15 opacity-90'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl font-black text-xl font-mono flex items-center justify-center shrink-0 border-2 ${
                      completed
                        ? 'bg-[#22C55E] border-[#BBF7D0] text-[#052E16]'
                        : unlocked
                        ? 'bg-gradient-to-b from-[#FFE854] to-[#F59E0B] border-white text-[#2B1402]'
                        : 'bg-[#2B354D] border-pink-400/50 text-pink-300'
                    }`}
                  >
                    {completed ? <CheckCircle2 className="w-7 h-7" /> : unlocked ? st.step : <Lock className="w-5 h-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm md:text-base font-black text-white flex items-center gap-1.5">
                      {st.step === 5 && <Trophy className="w-4 h-4 text-[#FFE854] shrink-0" />}
                      <span className="truncate">{isAr ? st.titleAr : st.titleEn}</span>
                    </div>
                    <div className="text-xs md:text-sm font-extrabold text-[#FFE854] mt-0.5">
                      🎁 {isAr ? st.descAr : st.descEn}
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {completed ? (
                    <span className="px-3.5 py-2 rounded-2xl bg-[#4ADE80]/20 text-[#4ADE80] border border-[#4ADE80]/50 font-black text-xs">
                      {isAr ? 'مكتملة ✓' : 'Done ✓'}
                    </span>
                  ) : unlocked ? (
                    <button
                      onClick={() => startRescueGame(st.step)}
                      className="px-4 py-2.5 rounded-2xl btn-3d btn-3d-green font-black text-sm flex items-center gap-1.5"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      <span>{isAr ? 'العب' : 'PLAY'}</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUnlockAd(st.step)}
                      className={`px-3.5 py-2.5 rounded-2xl btn-3d font-black text-xs flex items-center gap-1.5 ${
                        canAdUnlock ? 'btn-3d-orange' : 'btn-3d-purple'
                      }`}
                    >
                      <PlayCircle className="w-4 h-4" />
                      <span>{isAr ? 'فتح بإعلان (AD)' : 'Unlock (AD)'}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
