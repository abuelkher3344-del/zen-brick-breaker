import React, { useEffect, useState } from 'react';
import { Crown, ShoppingBag, ShieldCheck, Sparkles, Loader2, CheckCircle2, PlayCircle } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { STORE_PACKS } from '../data/gameCatalog';
import { detectBillingEnvironment, purchaseStorePack } from '../services/billingService';

export default function StoreVipView() {
  const { save, t, applyStoreReward, addCurrency, addBooster, watchRewardedAd, showToast } = useGame();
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
        const msg = isAr
          ? `تم تفعيل ${pack.titleAr} بنجاح! ${res.mode === 'demo_sandbox' ? '(محاكاة تجريبية)' : ''}`
          : `Activated ${pack.titleEn}! ${res.mode === 'demo_sandbox' ? '(Demo Sandbox)' : ''}`;
        applyStoreReward(pack.reward, msg);
      }
    } finally {
      setBusySku('');
    }
  };

  const handleWatchFreePackAd = () => {
    watchRewardedAd({
      placement: 'store_free_coins_pack',
      labelAr: 'شاهد إعلاناً واحصل على +300 عملة و +10 جواهر و +1 أداة!',
      labelEn: 'Watch Ad for +300 Coins, +10 Gems & +1 Booster!',
      onReward: () => {
        addCurrency(300, 10);
        addBooster('clearRow', 1);
        showToast(isAr ? 'مبروك! +300 🪙 و +10 💎 و +1 تدمير صف!' : 'Earned +300 🪙, +10 💎 & +1 Clear Row!');
      },
    });
  };

  const cardClass = isDark ? 'cozy-card-dark text-white' : 'cozy-card-light text-[#182234]';

  return (
    <div className="cozy-scroll flex-1 px-4 py-4 space-y-4 pb-24">
      <div>
        <h2 className="text-xl font-black flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-[#FFAC63]" />
          {isAr ? 'متجر الحزم وعضوية VIP' : 'Store Packs & VIP Pass'}
        </h2>
        <p className="text-sm font-semibold opacity-80 mt-0.5">
          {isAr ? 'بنية Google Play Billing (Digital Goods API) مع وضع تجربة فوري.' : 'Google Play Billing (Digital Goods API) ready with instant Demo Mode.'}
        </p>
      </div>

      {/* Billing Mode Status Pill */}
      <div
        className={`px-4 py-3 rounded-2xl border text-xs font-extrabold flex items-center gap-2.5 ${
          isDark ? 'bg-[#43E6BA]/15 border-[#43E6BA]/40 text-[#9CFCE0]' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
        }`}
      >
        <ShieldCheck className="w-5 h-5 shrink-0 text-[#43E6BA]" />
        <span>
          {billingMode === 'google_play'
            ? isAr
              ? 'متصل بـ Google Play Billing الرقمي'
              : 'Connected to Google Play Billing'
            : isAr
            ? 'وضع المحاكاة التجريبية مفعّل — جرّب أي حزمة أو VIP مجاناً بضغطة زر!'
            : 'Sandbox Demo Mode active — test any pack or VIP free with 1 tap!'}
        </span>
      </div>

      {/* Free Rewarded Ad Store Pack */}
      <div className="rounded-3xl p-4 bg-gradient-to-l from-[#FFD45C]/25 to-[#FFAC63]/20 border-2 border-[#FFD45C]/65 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#FFD45C] text-[#2A1B04] flex items-center justify-center shrink-0">
            <PlayCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-black">{isAr ? 'حزمة مكافأة الإعلان المجانية 🎬' : 'Free Rewarded Ad Pack 🎬'}</div>
            <div className="text-xs font-bold opacity-85 mt-0.5">{t.watchAdCoins}</div>
          </div>
        </div>
        <button
          onClick={handleWatchFreePackAd}
          className="px-4 py-2.5 rounded-2xl bg-[#FFD45C] text-[#2A1B04] font-black text-xs shrink-0 active:scale-95 transition shadow"
        >
          {isAr ? 'مجاناً' : 'FREE'}
        </button>
      </div>

      {/* Paid / Demo Packs List */}
      <div className="space-y-3">
        {STORE_PACKS.map((pack) => {
          const isVip = pack.type === 'vip';
          const alreadyVip = isVip && save.vip;
          return (
            <div
              key={pack.sku}
              className={`rounded-3xl p-4 border-2 space-y-3 relative overflow-hidden ${
                isVip
                  ? isDark
                    ? 'bg-gradient-to-br from-[#3B2E5C] via-[#273452] to-[#1D3944] border-[#FFD45C]/70 shadow-lg'
                    : 'bg-gradient-to-br from-[#FFF9EB] via-[#F4EEFF] to-[#E6FAF3] border-[#E59C16]'
                  : cardClass
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                      isVip ? 'bg-[#FFD45C] text-[#2A1B04]' : 'bg-[#43E6BA]/25 text-[#43E6BA]'
                    }`}
                  >
                    {isVip ? <Crown className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
                  </div>
                  <div>
                    <div className="text-base font-black">{isAr ? pack.titleAr : pack.titleEn}</div>
                    <div className="text-xs font-semibold opacity-85 leading-relaxed mt-0.5">
                      {isAr ? pack.descAr : pack.descEn}
                    </div>
                  </div>
                </div>
                {pack.badgeAr && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-black bg-[#FFAC63] text-[#261206] whitespace-nowrap shrink-0">
                    {isAr ? pack.badgeAr : pack.badgeEn}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-mono opacity-70">SKU: {pack.sku}</span>
                <button
                  onClick={() => handleBuy(pack)}
                  disabled={Boolean(busySku) || alreadyVip}
                  className={`px-5 py-2.5 rounded-2xl font-black text-sm flex items-center gap-1.5 active:scale-95 transition ${
                    alreadyVip
                      ? 'bg-[#43E6BA]/25 text-[#43E6BA]'
                      : isVip
                      ? 'bg-[#FFD45C] text-[#2A1B04] shadow-md'
                      : 'bg-[#43E6BA] text-[#0B241D]'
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
