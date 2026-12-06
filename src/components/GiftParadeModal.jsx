import React, { useState } from 'react';
import { X, Lock, CheckCircle2, PlayCircle, Gift, Loader2, Sparkles } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { GIFT_PARADE_STEPS } from '../data/gameCatalog';
import { MONETIZATION_CONFIG } from '../monetization-config';
import { purchaseStorePack } from '../services/billingService';

export default function GiftParadeModal() {
  const { save, activeModal, closeModal, advanceGiftParadeStep, watchRewardedAd, showToast } = useGame();
  const [busyStep, setBusyStep] = useState(-1);

  if (activeModal !== 'parade') return null;

  const isAr = save.lang === 'ar';
  const currentStep = save.giftParadeStep || 0;

  const handleStepAction = async (stepObj) => {
    if (stepObj.step !== currentStep) return;

    if (stepObj.kind === 'free') {
      advanceGiftParadeStep(stepObj);
      return;
    }

    if (stepObj.kind === 'ad') {
      watchRewardedAd({
        placement: MONETIZATION_CONFIG.adMob.placements.giftParadeAd,
        labelAr: stepObj.descAr,
        labelEn: stepObj.descEn,
        onReward: () => advanceGiftParadeStep(stepObj),
      });
      return;
    }

    if (stepObj.kind === 'paid') {
      setBusyStep(stepObj.step);
      try {
        const res = await purchaseStorePack({ sku: stepObj.sku, type: 'bundle' });
        if (res.ok) {
          advanceGiftParadeStep(stepObj);
        } else if (!res.cancelled) {
          showToast(isAr ? 'تعذر إتمام العرض — متاح عبر Google Play.' : 'Offer available via Google Play.');
        }
      } finally {
        setBusyStep(-1);
      }
    }
  };

  return (
    <div
      id="gift-parade-modal"
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="w-full max-w-md md:max-w-lg max-h-[92dvh] flex flex-col rounded-[30px] arcade-panel overflow-hidden animate-gentle-pop relative">
        {/* Glossy Red Top Ribbon Header */}
        <div className="arcade-ribbon-red px-5 py-3.5 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <Gift className="w-6 h-6 text-[#FFE854]" />
            <div>
              <h3 className="text-lg md:text-xl font-black text-white leading-tight drop-shadow">
                {isAr ? 'موكب الهدايا المتتابع 🎁' : 'GIFT PARADE 🎁'}
              </h3>
              <p className="text-[11px] font-bold text-[#FFE854]">
                {isAr ? 'افتح الهدايا بالترتيب وصولاً للجائزة الكبرى المجانية!' : 'Unlock gifts in order to claim the FREE Grand Prize!'}
              </p>
            </div>
          </div>
          <button
            onClick={closeModal}
            className="w-9 h-9 rounded-xl bg-black/35 hover:bg-black/55 border border-white/30 text-white flex items-center justify-center shrink-0"
            aria-label="Close Gift Parade"
          >
            <X className="w-5 h-5" strokeWidth={3} />
          </button>
        </div>

        {/* 5 Sequential Gradient Gift Cards */}
        <div className="cozy-scroll flex-1 p-4 space-y-3">
          {GIFT_PARADE_STEPS.map((st) => {
            const claimed = currentStep > st.step;
            const active = currentStep === st.step;
            const locked = currentStep < st.step;

            return (
              <div
                key={st.step}
                className={`rounded-2xl p-3.5 border-2 bg-gradient-to-l ${st.gradient} ${st.border} flex items-center justify-between gap-3 shadow-lg transition ${
                  locked ? 'opacity-60 grayscale-[35%]' : 'scale-[1.0]'
                } ${active ? 'ring-2 ring-[#FFE854] ring-offset-2 ring-offset-[#141824]' : ''}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-black/30 border border-white/40 flex items-center justify-center text-2xl shrink-0">
                    {claimed ? '✅' : locked ? '🔒' : st.isGrand ? '🏆' : st.kind === 'ad' ? '🎬' : st.kind === 'paid' ? '💎' : '🎁'}
                  </div>
                  <div className="min-w-0 text-white">
                    <div className="text-sm font-black drop-shadow-sm leading-snug">
                      {isAr ? st.titleAr : st.titleEn}
                    </div>
                    <div className="text-xs font-extrabold text-[#FFF9C4] mt-0.5">
                      {isAr ? st.descAr : st.descEn}
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {claimed ? (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-black/35 text-[#4ADE80] font-black text-xs">
                      <CheckCircle2 className="w-4 h-4" />
                      {isAr ? 'تم' : 'Done'}
                    </span>
                  ) : locked ? (
                    <span className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-black/40 text-white/80 font-black text-xs">
                      <Lock className="w-3.5 h-3.5" />
                      {isAr ? 'مقفل' : 'Locked'}
                    </span>
                  ) : (
                    <button
                      onClick={() => handleStepAction(st)}
                      disabled={busyStep === st.step}
                      className={`px-3.5 py-2.5 rounded-xl btn-3d font-black text-xs flex items-center gap-1.5 whitespace-nowrap ${
                        st.kind === 'free' ? 'btn-3d-green' : st.kind === 'ad' ? 'btn-3d-gold' : 'btn-3d-orange'
                      }`}
                    >
                      {busyStep === st.step ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : st.kind === 'ad' ? (
                        <PlayCircle className="w-4 h-4" />
                      ) : null}
                      <span>{isAr ? st.btnAr : st.btnEn}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Bottom Treasure Chest & Gold Coins Artwork */}
          <div className="rounded-2xl p-3.5 bg-gradient-to-r from-[#F59E0B]/20 via-[#FFE854]/20 to-[#F97316]/20 border border-[#FFE854]/45 flex items-center justify-center gap-4 text-center">
            <div className="text-4xl drop-shadow">🪙</div>
            <div className="flex flex-col items-center">
              <div className="text-5xl drop-shadow-lg">🧰</div>
              <span className="text-xs font-black text-[#FFE854] flex items-center gap-1 mt-1">
                <Sparkles className="w-3.5 h-3.5" />
                {isAr ? 'صناديق كنز وذهب وأدوات بانتظارك!' : 'Treasure Chests & Gold Await!'}
              </span>
            </div>
            <div className="text-4xl drop-shadow">💎</div>
          </div>
        </div>
      </div>
    </div>
  );
}
