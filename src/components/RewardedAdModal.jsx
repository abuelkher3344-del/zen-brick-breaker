import React, { useEffect, useState } from 'react';
import { PlayCircle, CheckCircle2, X, ShieldCheck } from 'lucide-react';
import { useGame } from '../context/GameContext';

export default function RewardedAdModal() {
  const { save, adModal, setAdModal } = useGame();
  const [secondsLeft, setSecondsLeft] = useState(3);
  const isAr = save.lang === 'ar';

  useEffect(() => {
    if (!adModal) return;
    setSecondsLeft(3);
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [adModal]);

  if (!adModal) return null;

  const pct = Math.round(((3 - secondsLeft) / 3) * 100);

  return (
    <div className="absolute inset-0 z-50 bg-[#0B101D]/88 backdrop-blur-md flex items-center justify-center p-5">
      <div className="w-full max-w-sm rounded-3xl bg-[#222E47] border border-white/15 text-white p-6 space-y-5 shadow-2xl animate-gentle-pop">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#43E6BA]/20 text-[#43E6BA] text-xs font-black">
            <ShieldCheck className="w-4 h-4" />
            {isAr ? 'إعلان مكافآت (Google AdMob Ready)' : 'Rewarded Ad (Google AdMob Ready)'}
          </span>
          <button
            onClick={() => setAdModal(null)}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-[#2B3B5C] to-[#1A2438] border border-white/10 p-6 text-center space-y-3">
          <PlayCircle className="w-14 h-14 text-[#FFD45C] mx-auto" />
          <div className="text-base font-black">{adModal.label}</div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {isAr
              ? 'وضع المحاكاة الفوري للإعلانات مفعّل — جاهز للربط المباشر مع Google AdMob / H5 Ads.'
              : 'Instant Ad Simulation active — ready for direct Google AdMob / H5 Ads integration.'}
          </p>

          {/* Animated Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-white/15 overflow-hidden mt-3">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#43E6BA] to-[#FFD45C] transition-all duration-700"
              style={{ width: `${Math.max(12, pct)}%` }}
            />
          </div>
          <div className="text-xs font-bold text-[#FFD45C]">
            {secondsLeft > 0
              ? isAr
                ? `تُمنح المكافأة خلال ${secondsLeft} ثوانٍ...`
                : `Reward unlocks in ${secondsLeft}s...`
              : isAr
              ? '✓ اكتملت المشاهدة — مكافأتك جاهزة!'
              : '✓ Ad Completed — Reward Ready!'}
          </div>
        </div>

        <button
          disabled={secondsLeft > 0}
          onClick={() => adModal.onGrant()}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-l from-[#43E6BA] to-[#20C997] disabled:opacity-45 text-[#0B241D] font-black text-base flex items-center justify-center gap-2 shadow-lg transition active:scale-95"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>{isAr ? 'استلام المكافأة الآن' : 'Claim Reward Now'}</span>
        </button>
      </div>
    </div>
  );
}
