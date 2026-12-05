import React, { useEffect, useState } from 'react';
import { Crown, ShoppingBag, ShieldCheck, Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { STORE_PACKS } from '../data/gameCatalog';
import { detectBillingEnvironment, purchaseStorePack } from '../services/billingService';

export default function StoreVipView() {
  const { save, t, applyStoreReward, showToast } = useGame();
  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';
  const [billingMode, setBillingMode] = useState('demo_sandbox');
  const [busySku, setBusySku] = useState('');

  useEffect(() => {
    detectBillingEnvironment().then((env) => setBillingMode(env.mode));
  }, []);

  const handleBuy = async (pack) => {
    if (pack.type === 'vip' && save.vip) {
      showToast(t.vipActive);
      return;
    }
    setBusySku(pack.sku);
    try {
      const res = await purchaseStorePack(pack);
      if (res.ok) {
        const msg =
          isAr
            ? `تم تفعيل ${pack.titleAr} بنجاح! ${res.mode === 'demo_sandbox' ? '(محاكاة تجريبية)' : ''}`
            : `Activated ${pack.titleEn}! ${res.mode === 'demo_sandbox' ? '(Demo Sandbox)' : ''}`;
        applyStoreReward(pack.reward, msg);
      }
    } finally {
      setBusySku('');
    }
  };

  const cardClass = isDark ? 'cozy-card-dark text-[#F3F1EC]' : 'cozy-card-light text-[#232B3B]';

  return (
    <div className="cozy-scroll flex-1 px-4 py-4 space-y-4 pb-24">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#F2B28C]" />
            {isAr ? 'متجر الحزم وعضوية VIP' : 'Store Packs & VIP Pass'}
          </h2>
          <p className="text-xs opacity-65">
            {isAr ? 'بنية Google Play Billing (Digital Goods API) مع وضع تجربة فوري.' : 'Google Play Billing (Digital Goods API) ready with instant Demo Mode.'}
          </p>
        </div>
      </div>

      {/* Billing Mode Status Pill */}
      <div
        className={`px-3.5 py-2.5 rounded-2xl border text-[11px] font-bold flex items-center gap-2 ${
          isDark ? 'bg-[#7CCBB3]/10 border-[#7CCBB3]/30 text-[#90DAC3]' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
        }`}
      >
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>
          {billingMode === 'google_play'
            ? isAr
              ? 'متصل بـ Google Play Billing الرقمي'
              : 'Connected to Google Play Billing'
            : isAr
            ? 'وضع المحاكاة التجريبية مفعّل — جرّب أي حزمة أو عضوية VIP مجاناً بضغطة زر!'
            : 'Sandbox Demo Mode active — test any pack or VIP Pass free with 1 tap!'}
        </span>
      </div>

      {/* Packs List */}
      <div className="space-y-3">
        {STORE_PACKS.map((pack) => {
          const isVip = pack.type === 'vip';
          const alreadyVip = isVip && save.vip;
          return (
            <div
              key={pack.sku}
              className={`rounded-3xl p-4 border space-y-3 relative overflow-hidden ${
                isVip
                  ? isDark
                    ? 'bg-gradient-to-br from-[#352C4B] via-[#242B3E] to-[#1D2D34] border-[#F6D582]/50 shadow-lg'
                    : 'bg-gradient-to-br from-[#FFF9EB] via-[#F7F2FF] to-[#EDF8F4] border-[#D9B15F]'
                  : cardClass
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                      isVip ? 'bg-[#F6D582] text-[#291A12]' : 'bg-[#7CCBB3]/20 text-[#7CCBB3]'
                    }`}
                  >
                    {isVip ? <Crown className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="text-sm font-black">{isAr ? pack.titleAr : pack.titleEn}</div>
                    <div className="text-[11px] opacity-75 leading-relaxed mt-0.5">
                      {isAr ? pack.descAr : pack.descEn}
                    </div>
                  </div>
                </div>
                {pack.badgeAr && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#F2B28C] text-[#291A12] whitespace-nowrap shrink-0">
                    {isAr ? pack.badgeAr : pack.badgeEn}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] font-mono opacity-65">SKU: {pack.sku}</span>
                <button
                  onClick={() => handleBuy(pack)}
                  disabled={Boolean(busySku) || alreadyVip}
                  className={`px-4 py-2 rounded-2xl font-black text-xs flex items-center gap-1.5 active:scale-95 transition ${
                    alreadyVip
                      ? 'bg-[#7CCBB3]/25 text-[#7CCBB3]'
                      : isVip
                      ? 'bg-[#F6D582] text-[#291A12] shadow-md'
                      : 'bg-[#7CCBB3] text-[#162420]'
                  }`}
                >
                  {busySku === pack.sku ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : alreadyVip ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t.vipActive}</span>
                    </>
                  ) : (
                    <span>{isAr ? pack.priceAr : pack.priceDisplay}</span>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
