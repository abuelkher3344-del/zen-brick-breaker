import React, { useEffect, useState } from 'react';
import {
  Crown,
  ShoppingBag,
  ShieldCheck,
  Sparkles,
  Loader2,
  CheckCircle2,
  PlayCircle,
  RefreshCw,
  Gift,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { STORE_PACKS, getTodayDateKey } from '../data/gameCatalog';
import { MONETIZATION_CONFIG } from '../monetization-config';
import {
  detectBillingEnvironment,
  fetchLocalizedStorePrices,
  purchaseStorePack,
  restoreGooglePlayPurchases,
} from '../services/billingService';

export default function StoreVipView() {
  const {
    save,
    t,
    navigate,
    openModal,
    applyStoreReward,
    claimFreeStoreGift,
    addCurrency,
    addBooster,
    watchRewardedAd,
    showToast,
  } = useGame();

  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';
  const today = getTodayDateKey();
  const freeGiftReady = save.freeStoreClaimDate !== today;

  const [billingMode, setBillingMode] = useState('checking');
  const [localizedPrices, setLocalizedPrices] = useState({});
  const [busySku, setBusySku] = useState('');
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    let active = true;
    detectBillingEnvironment().then(async (env) => {
      if (!active) return;
      setBillingMode(env.mode);
      if (env.mode === 'google_play') {
        const prices = await fetchLocalizedStorePrices(STORE_PACKS.map((p) => p.sku));
        if (active) setLocalizedPrices(prices);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleBuy = async (pack) => {
    if (pack.type === 'noads' && (save.noAds || save.vip)) {
      showToast(isAr ? 'الإعلانات مزالة بالفعل ✓' : 'Ads already removed ✓');
      return;
    }
    setBusySku(pack.sku);
    try {
      const res = await purchaseStorePack(pack);
      if (res.ok) {
        const msg = isAr
          ? `تمت إضافة ${pack.titleAr} بنجاح! 🎉`
          : `Unlocked ${pack.titleEn}! 🎉`;
        applyStoreReward(pack.reward, msg);
      } else if (res.cancelled) {
        showToast(isAr ? 'تم إلغاء عملية الشراء.' : 'Purchase cancelled.');
      } else {
        showToast(
          isAr
            ? 'الشراء متاح عبر Google Play Billing الرسمي.'
            : 'Purchases available via official Google Play Billing.'
        );
      }
    } finally {
      setBusySku('');
    }
  };

  const handleRestorePurchases = async () => {
    setRestoring(true);
    try {
      const res = await restoreGooglePlayPurchases();
      if (!res.ok) {
        showToast(
          isAr
            ? 'استعادة المشتريات متاحة تلقائياً داخل تطبيق Google Play الرسمي.'
            : 'Purchase restore runs automatically inside Google Play app.'
        );
        return;
      }
      const pids = MONETIZATION_CONFIG.googlePlayBilling.productIds;
      const vipIds = [pids.vipWeekly, pids.vipMonthly, pids.vipYearly];
      const ownsVip = res.purchases.some((p) => vipIds.includes(p.itemId));
      const ownsNoAds = ownsVip || res.purchases.some((p) => p.itemId === pids.noAds);
      if (ownsVip || ownsNoAds) {
        applyStoreReward(
          { vip: ownsVip, noAds: ownsNoAds },
          isAr ? 'تمت استعادة مشترياتك من Google Play بنجاح ★' : 'Google Play purchases restored ★'
        );
      } else {
        showToast(
          isAr
            ? 'لا توجد اشتراكات نشطة مرتبطة بهذا الحساب.'
            : 'No active subscriptions found on this account.'
        );
      }
    } finally {
      setRestoring(false);
    }
  };

  const handleWatchFreePackAd = () => {
    watchRewardedAd({
      placement: MONETIZATION_CONFIG.adMob.placements.storeFreeCoinsPack,
      labelAr: '+300 عملة ذهبية + 10 جواهر + 1 تدمير صف',
      labelEn: '+300 Gold Coins + 10 Gems + 1 Clear Row',
      onReward: () => {
        addCurrency(300, 10);
        addBooster('clearRow', 1);
        showToast(isAr ? 'مبروك! +300 🪙 و +10 💎 و +1 تدمير صف!' : 'Earned +300 🪙, +10 💎 & +1 Clear Row!');
      },
    });
  };

  const cardClass = isDark
    ? 'bg-[#1D2842]/92 border-white/18 text-white'
    : 'bg-white/95 border-slate-300 text-[#182234]';

  return (
    <div className="cozy-scroll flex-1 w-full px-3 sm:px-5 md:px-7 py-3.5 sm:py-5 space-y-4 pb-24 sm:pb-28">
      {/* Store Top Navigation Row */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => navigate('home')}
            className="px-3.5 py-2 rounded-2xl btn-3d btn-3d-blue text-xs sm:text-sm font-black flex items-center gap-1.5"
          >
            {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
            <span>{isAr ? 'خريطة المراحل' : 'Stage Map'}</span>
          </button>
          <h2 className="text-lg sm:text-2xl font-black flex items-center gap-1.5">
            <ShoppingBag className="w-6 h-6 text-[#FFBE3D]" />
            <span>{isAr ? 'المتجر وحزم العملات' : 'Gold & Packs Store'}</span>
          </h2>
        </div>

        <button
          onClick={handleRestorePurchases}
          disabled={restoring}
          className="px-3 py-2 rounded-xl btn-3d btn-3d-purple text-xs font-black flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${restoring ? 'animate-spin' : ''}`} />
          <span>{isAr ? 'استعادة المشتريات' : 'Restore'}</span>
        </button>
      </div>

      {/* Featured Quick Banner Row: Daily Free Gift + VIP + Starter Pack */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Daily FREE Store Gift */}
        <div className="rounded-3xl p-4 bg-gradient-to-br from-[#16A34A]/35 via-[#15803D]/25 to-[#0F172A]/85 border-2 border-[#4DFF91] flex items-center justify-between gap-3 shadow-lg">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-[#4DFF91] text-[#052E16] flex items-center justify-center shrink-0 shadow">
              <Gift className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-black text-white">
                {isAr ? 'هدية المتجر اليومية 🎁' : 'Daily Free Gift 🎁'}
              </div>
              <div className="text-xs font-extrabold text-[#FFE854]">+200 🪙 + 5 💎</div>
            </div>
          </div>
          <button
            onClick={claimFreeStoreGift}
            disabled={!freeGiftReady}
            className={`px-3.5 py-2.5 rounded-xl font-black text-xs shrink-0 ${
              freeGiftReady ? 'btn-3d btn-3d-green' : 'bg-white/15 text-slate-300'
            }`}
          >
            {freeGiftReady ? (isAr ? 'مجاناً!' : 'FREE!') : isAr ? 'تم ✓' : 'Done ✓'}
          </button>
        </div>

        {/* Open VIP 3-Tier Modal */}
        <button
          onClick={() => openModal('vip')}
          className="rounded-3xl p-4 btn-3d btn-3d-gold flex items-center justify-between gap-3 text-start"
        >
          <div className="flex items-center gap-3">
            <Crown className="w-9 h-9 text-[#7C2D12] shrink-0" />
            <div>
              <div className="text-sm font-black">{isAr ? 'عضوية V.I.P الملكية' : 'Royal V.I.P Pass'}</div>
              <div className="text-xs font-extrabold opacity-85">
                {isAr ? 'بلا إعلانات + هدايا يومية ×2' : 'No Ads + Daily Gold & Items'}
              </div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-black/20 font-black text-xs shrink-0">
            {save.vip ? 'VIP ★' : isAr ? 'عرض الخطط' : 'Plans'}
          </span>
        </button>

        {/* Open Starter Pack +200% Modal */}
        <button
          onClick={() => openModal('starter')}
          className="rounded-3xl p-4 btn-3d btn-3d-orange flex items-center justify-between gap-3 text-start"
        >
          <div className="flex items-center gap-3">
            <span className="text-3xl leading-none">🧰</span>
            <div>
              <div className="text-sm font-black">{isAr ? 'حزمة المبتدئين (+200%)' : 'Starter Pack (+200%)'}</div>
              <div className="text-xs font-extrabold text-[#FEF9C3]">
                {isAr ? '600 ذهبي + ×2 كل الأدوات' : '600 Gold + 2x All Items'}
              </div>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-xl bg-[#DC2626] border border-[#FFE854] font-black text-xs text-white shrink-0">
            {save.starterPackBought ? '✓' : '+200%'}
          </span>
        </button>
      </div>

      {/* Rewarded Video Ad Free Coins Pack */}
      <div className="rounded-3xl p-4 bg-gradient-to-l from-[#FF66B2]/25 via-[#9333EA]/25 to-[#2563EB]/25 border-2 border-[#FF66B2]/65 flex items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FFE854] text-[#7C2D12] flex items-center justify-center shrink-0 shadow">
            <PlayCircle className="w-7 h-7" />
          </div>
          <div>
            <div className="text-sm sm:text-base font-black text-white">
              {isAr ? 'شاهد إعلاناً واحصل على عملات وجواهر مجانية 🎬' : 'Watch Rewarded Video for Free Gold & Gems 🎬'}
            </div>
            <div className="text-xs sm:text-sm font-extrabold text-[#FFE854] mt-0.5">{t.watchAdCoins}</div>
          </div>
        </div>
        <button
          onClick={handleWatchFreePackAd}
          className="px-4 py-2.5 rounded-2xl btn-3d btn-3d-gold font-black text-xs sm:text-sm shrink-0"
        >
          {isAr ? 'شاهد (AD)' : 'WATCH AD'}
        </button>
      </div>

      {/* All Store Coin / Gem / Booster / No-Ads Packs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {STORE_PACKS.map((pack) => {
          const isNoAds = pack.type === 'noads';
          const alreadyOwned = isNoAds && (save.noAds || save.vip);
          const displayPrice = localizedPrices[pack.sku] || (isAr ? pack.priceAr : pack.priceDisplay);
          const emoji =
            pack.type === 'noads'
              ? '🚫'
              : pack.type === 'gems'
              ? '💎'
              : pack.type === 'bundle'
              ? '⚡'
              : '🪙';

          return (
            <div
              key={pack.sku}
              className={`rounded-3xl p-4 border-2 flex flex-col justify-between gap-3 shadow-lg relative overflow-hidden ${cardClass}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#FFBE3D]/30 to-[#F97316]/25 border border-[#FFE854]/50 flex items-center justify-center text-3xl shrink-0">
                    {emoji}
                  </div>
                  <div>
                    <div className="text-base font-black leading-snug">
                      {isAr ? pack.titleAr : pack.titleEn}
                    </div>
                    <div className="text-xs font-bold opacity-85 mt-0.5 leading-relaxed">
                      {isAr ? pack.descAr : pack.descEn}
                    </div>
                  </div>
                </div>
                {pack.badgeAr && (
                  <span className="px-2.5 py-1 rounded-full bg-[#DC2626] border border-[#FFE854] text-white text-[10px] font-black whitespace-nowrap shrink-0">
                    {isAr ? pack.badgeAr : pack.badgeEn}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[10px] font-mono opacity-60 truncate">
                  {billingMode === 'google_play' ? 'Google Play' : 'SKU'}: {pack.sku}
                </span>
                <button
                  onClick={() => handleBuy(pack)}
                  disabled={Boolean(busySku) || alreadyOwned}
                  className={`px-5 py-2.5 rounded-2xl font-black text-sm flex items-center gap-1.5 shrink-0 ${
                    alreadyOwned
                      ? 'bg-[#16A34A]/25 border border-[#4DFF91] text-[#4DFF91]'
                      : isNoAds
                      ? 'btn-3d btn-3d-red'
                      : pack.type === 'gems'
                      ? 'btn-3d btn-3d-blue'
                      : 'btn-3d btn-3d-orange'
                  }`}
                >
                  {busySku === pack.sku ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : alreadyOwned ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isAr ? 'مفعّل ✓' : 'Owned ✓'}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>{displayPrice}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Billing Mode Status Footer */}
      <div className="rounded-2xl px-4 py-2.5 bg-white/8 border border-white/15 text-[11px] font-bold flex items-center gap-2 opacity-80">
        <ShieldCheck className="w-4 h-4 text-[#4DFF91] shrink-0" />
        <span>
          {billingMode === 'google_play'
            ? isAr
              ? 'متصل ببوابة Google Play Billing الرسمية — جميع المشتريات موثّقة.'
              : 'Connected to official Google Play Billing.'
            : isAr
            ? 'جاهز للربط المباشر مع Google Play Billing (وضع المحاكاة الفورية مفعّل للتجربة السريعة).'
            : 'Google Play Billing hooks ready (Instant Simulation Mode active for testing).'}
        </span>
      </div>
    </div>
  );
}
