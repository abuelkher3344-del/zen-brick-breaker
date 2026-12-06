import React, { useState } from 'react';
import { X, Crown, Star, CheckCircle2, ShieldCheck, Loader2, Gift } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { VIP_PLANS, getTodayDateKey } from '../data/gameCatalog';
import { purchaseStorePack } from '../services/billingService';

export default function VipModal() {
  const { save, activeModal, closeModal, applyStoreReward, claimVipDailyPack, showToast } = useGame();
  const [busySku, setBusySku] = useState('');

  if (activeModal !== 'vip') return null;

  const isAr = save.lang === 'ar';
  const today = getTodayDateKey();
  const dailyVipReady = save.vip && save.vipDailyClaimDate !== today;

  const handleSubscribe = async (plan) => {
    if (busySku) return;
    setBusySku(plan.sku);
    try {
      const res = await purchaseStorePack(plan);
      if (res.ok) {
        applyStoreReward(
          plan.reward,
          isAr ? `مرحباً بك في عضوية V.I.P (${plan.periodAr})! 👑` : `Welcome to V.I.P (${plan.periodEn})! 👑`,
          { vipPlan: plan.sku }
        );
      } else if (!res.cancelled) {
        showToast(isAr ? 'الاشتراك متاح عبر Google Play Billing الرسمي.' : 'Subscription available via Google Play Billing.');
      }
    } finally {
      setBusySku('');
    }
  };

  return (
    <div
      id="vip-modal"
      className="fixed inset-0 z-50 bg-black/84 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="w-full max-w-md md:max-w-lg max-h-[93dvh] flex flex-col rounded-[30px] arcade-panel border-[#FFE854] overflow-hidden animate-gentle-pop relative">
        {/* Royal Gold Header with 3 Shining Stars */}
        <div className="bg-gradient-to-b from-[#F59E0B] via-[#D97706] to-[#92400E] px-5 py-4 border-b-2 border-[#FEF08A] relative shrink-0 text-center">
          <button
            onClick={closeModal}
            className="absolute top-3.5 end-3.5 w-9 h-9 rounded-xl bg-black/35 hover:bg-black/55 border border-white/30 text-white flex items-center justify-center"
            aria-label="Close VIP"
          >
            <X className="w-5 h-5" strokeWidth={3} />
          </button>

          {/* 3 Shining Golden Stars */}
          <div className="flex items-end justify-center gap-2 mb-1">
            <Star className="w-7 h-7 text-[#FEF9C3] fill-[#FFE854] drop-shadow-[0_0_8px_rgba(255,232,84,0.9)] -rotate-12" />
            <div className="relative">
              <Crown className="w-10 h-10 text-[#FEF9C3] fill-[#FFE854] drop-shadow-[0_0_12px_rgba(255,232,84,1)]" />
            </div>
            <Star className="w-7 h-7 text-[#FEF9C3] fill-[#FFE854] drop-shadow-[0_0_8px_rgba(255,232,84,0.9)] rotate-12" />
          </div>

          <h3 className="text-2xl font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] tracking-wide">
            {isAr ? 'عضوية V.I.P الملكية' : 'ROYAL V.I.P PASS'}
          </h3>
          <p className="text-xs font-extrabold text-[#FEF9C3] mt-0.5">
            {isAr ? 'لعب بلا إعلانات مع هدايا يومية ذهبية مضاعفة!' : 'Ad-Free Gameplay + Daily Gold & Tactical Boosters!'}
          </p>
        </div>

        <div className="cozy-scroll flex-1 p-4 sm:p-5 space-y-4 text-white">
          {/* Active VIP Banner + Daily Claim */}
          {save.vip && (
            <div className="rounded-2xl p-3.5 bg-[#16A34A]/25 border-2 border-[#4DFF91] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-6 h-6 text-[#4DFF91] shrink-0" />
                <div>
                  <div className="text-sm font-black text-[#4DFF91]">
                    {isAr ? 'عضوية V.I.P مفعّلة بنجاح ★' : 'V.I.P Membership Active ★'}
                  </div>
                  <div className="text-[11px] font-bold text-slate-200">
                    {isAr ? 'الإعلانات مزالة والمكافآت مضاعفة ×2' : 'All Ads Removed & 2x Rewards Active'}
                  </div>
                </div>
              </div>
              <button
                onClick={claimVipDailyPack}
                disabled={!dailyVipReady}
                className={`px-3.5 py-2 rounded-xl font-black text-xs shrink-0 flex items-center gap-1 ${
                  dailyVipReady ? 'btn-3d btn-3d-gold' : 'bg-white/15 text-slate-300'
                }`}
              >
                <Gift className="w-4 h-4" />
                <span>{dailyVipReady ? (isAr ? 'استلم هدية اليوم' : 'Claim Daily') : isAr ? 'تم اليوم ✓' : 'Claimed ✓'}</span>
              </button>
            </div>
          )}

          {/* Core VIP Benefits Grid */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl p-3 bg-gradient-to-b from-[#FFE854]/22 to-[#D97706]/15 border-2 border-[#FFE854]/55">
              <div className="text-2xl">⚡</div>
              <div className="text-sm font-black text-[#FFE854] mt-1">×1</div>
              <div className="text-[11px] font-extrabold leading-tight mt-0.5">
                {isAr ? 'كل العناصر يومياً' : 'All Items Daily'}
              </div>
            </div>
            <div className="rounded-2xl p-3 bg-gradient-to-b from-[#FF9F1C]/22 to-[#EA580C]/15 border-2 border-[#FDBA74]/55">
              <div className="text-2xl">🪙</div>
              <div className="text-sm font-black text-[#FFE854] mt-1">+100</div>
              <div className="text-[11px] font-extrabold leading-tight mt-0.5">
                {isAr ? 'ذهبي كل يوم' : 'Gold Every Day'}
              </div>
            </div>
            <div className="rounded-2xl p-3 bg-gradient-to-b from-[#FF5C77]/25 to-[#DC2626]/15 border-2 border-[#FDA4AF]/55">
              <div className="text-2xl">🚫</div>
              <div className="text-sm font-black text-[#FECDD3] mt-1">NO ADS</div>
              <div className="text-[11px] font-extrabold leading-tight mt-0.5">
                {isAr ? 'إزالة الإعلانات' : 'Remove All Ads'}
              </div>
            </div>
          </div>

          <div className="rounded-2xl px-3.5 py-2.5 bg-white/8 border border-white/15 text-xs font-extrabold text-slate-200 flex items-center justify-center gap-2 text-center">
            <Crown className="w-4 h-4 text-[#FFE854] shrink-0" />
            <span>
              {isAr
                ? '+ مضاعفة مكافآت المراحل ×2 + فتح كرات VIP الأسطورية مجاناً!'
                : '+ 2x Stage Rewards + Exclusive Legendary VIP Ball Skins!'}
            </span>
          </div>

          {/* 3 Big Glossy Subscription Buttons (Weekly / Monthly / Yearly) */}
          <div className="grid grid-cols-3 gap-2.5 pt-3.5">
            {VIP_PLANS.map((plan) => {
              const isBusy = busySku === plan.sku;
              const isSelected = save.vipPlan === plan.sku;
              return (
                <button
                  key={plan.sku}
                  onClick={() => handleSubscribe(plan)}
                  disabled={Boolean(busySku)}
                  className={`relative rounded-2xl p-3 pt-4 flex flex-col items-center justify-between text-center btn-3d ${
                    plan.highlight ? 'btn-3d-orange ring-2 ring-[#FFE854]' : 'btn-3d-gold'
                  }`}
                >
                  {plan.badgeAr && (
                    <span
                      className={`absolute -top-2.5 inset-x-1.5 py-0.5 rounded-full text-[10px] font-black shadow truncate ${
                        plan.highlight ? 'bg-[#DC2626] text-white border border-[#FFE854]' : 'bg-[#1E293B] text-[#FFE854]'
                      }`}
                    >
                      {isAr ? plan.badgeAr : plan.badgeEn}
                    </span>
                  )}

                  <div className="text-sm sm:text-base font-black leading-tight mt-1">
                    {isAr ? plan.periodAr : plan.periodEn}
                  </div>

                  <div className="text-[11px] font-extrabold opacity-90 my-1">
                    +{plan.reward.coins}🪙 +{plan.reward.gems}💎
                  </div>

                  <div className="w-full py-1.5 rounded-xl bg-black/25 font-black text-xs sm:text-sm font-mono flex items-center justify-center gap-1">
                    {isBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isSelected ? (
                      <span>{isAr ? 'مفعّل ✓' : 'Active ✓'}</span>
                    ) : (
                      <span>{isAr ? plan.priceAr : plan.priceDisplay}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Gold-Bordered Subscription Terms Box */}
          <div className="rounded-2xl p-3.5 bg-[#0F172A]/80 border-2 border-[#FFE854]/65 space-y-1 text-start">
            <div className="flex items-center gap-1.5 text-xs font-black text-[#FFE854]">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'شروط الاشتراك والحماية (Google Play)' : 'Subscription Terms (Google Play)'}</span>
            </div>
            <p className="text-[11px] font-semibold text-slate-300 leading-relaxed">
              {isAr
                ? 'يُخصم الاشتراك بأمان عبر حساب Google Play الخاص بك ويتجدد تلقائياً ما لم يتم إلغاؤه قبل 24 ساعة على الأقل من نهاية الفترة الحالية. يمكنك إدارة الاشتراك أو إلغاؤه في أي وقت من إعدادات متجر Google Play.'
                : 'Subscriptions are billed securely via your Google Play account and renew automatically unless canceled at least 24 hours before the end of the current period. Manage or cancel anytime in Google Play Store settings.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
