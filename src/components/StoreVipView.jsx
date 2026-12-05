import React, { useEffect, useState } from 'react';
import {
  Crown,
  ShoppingBag,
  ShieldCheck,
  Sparkles,
  Loader2,
  CheckCircle2,
  PlayCircle,
  Lock,
  RefreshCw,
  ExternalLink,
  X,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { STORE_PACKS } from '../data/gameCatalog';
import { MONETIZATION_CONFIG } from '../monetization-config';
import {
  detectBillingEnvironment,
  fetchLocalizedStorePrices,
  purchaseStorePack,
  restoreGooglePlayPurchases,
} from '../services/billingService';

export default function StoreVipView() {
  const { save, t, applyStoreReward, addCurrency, addBooster, watchRewardedAd, showToast } = useGame();
  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';

  const [billingMode, setBillingMode] = useState('checking');
  const [localizedPrices, setLocalizedPrices] = useState({});
  const [busySku, setBusySku] = useState('');
  const [restoring, setRestoring] = useState(false);
  const [playStoreDialog, setPlayStoreDialog] = useState(null);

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
    if (pack.type === 'vip' && save.vip) {
      showToast(t.vipActive);
      return;
    }
    setBusySku(pack.sku);
    try {
      const res = await purchaseStorePack(pack);
      if (res.ok && res.mode === 'google_play') {
        const msg = isAr
          ? `تم شراء وتفعيل ${pack.titleAr} عبر Google Play بنجاح!`
          : `Purchased & activated ${pack.titleEn} via Google Play!`;
        applyStoreReward(pack.reward, msg);
      } else if (res.cancelled) {
        showToast(isAr ? 'تم إلغاء عملية الشراء.' : 'Purchase cancelled.');
      } else if (res.reason === 'play_store_required') {
        setPlayStoreDialog({
          packTitle: isAr ? pack.titleAr : pack.titleEn,
          reason: 'play_store_required',
        });
      } else if (res.reason === 'sku_not_configured') {
        setPlayStoreDialog({
          packTitle: isAr ? pack.titleAr : pack.titleEn,
          reason: 'sku_not_configured',
          sku: pack.sku,
        });
      } else {
        showToast(
          isAr
            ? 'تعذر إتمام الشراء عبر Google Play — حاول مرة أخرى.'
            : 'Google Play Billing error — please try again.'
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
        setPlayStoreDialog({
          packTitle: isAr ? 'استعادة المشتريات' : 'Restore Purchases',
          reason: 'play_store_required',
        });
        return;
      }
      const vipSku = MONETIZATION_CONFIG.googlePlayBilling.productIds.vipPass;
      const ownsVip = res.purchases.some((p) => p.itemId === vipSku);
      if (ownsVip && !save.vip) {
        applyStoreReward(
          { vip: true },
          isAr ? 'تمت استعادة عضوية VIP الخاصة بك من Google Play ★' : 'VIP Pass restored from Google Play ★'
        );
      } else if (ownsVip) {
        showToast(t.vipActive);
      } else {
        showToast(
          isAr
            ? 'لا توجد اشتراكات VIP نشطة مرتبطة بحساب Google Play الحالي.'
            : 'No active VIP subscriptions found on this Google Play account.'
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
      labelEn: '+300 Coins + 10 Gems + 1 Clear Row Booster',
      onReward: () => {
        addCurrency(300, 10);
        addBooster('clearRow', 1);
        showToast(isAr ? 'مبروك! +300 🪙 و +10 💎 و +1 تدمير صف!' : 'Earned +300 🪙, +10 💎 & +1 Clear Row!');
      },
    });
  };

  const cardClass = isDark ? 'cozy-card-dark text-white' : 'cozy-card-light text-[#182234]';

  return (
    <div className="cozy-scroll flex-1 w-full px-4 sm:px-6 md:px-8 py-4 md:py-6 space-y-4 md:space-y-5 pb-28 md:pb-32">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-xl md:text-2xl font-black flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 md:w-7 md:h-7 text-[#FFAC63]" />
            {isAr ? 'متجر الحزم وعضوية VIP' : 'Store Packs & VIP Pass'}
          </h2>
          <p className="text-sm md:text-base font-semibold opacity-80 mt-0.5">
            {isAr
              ? 'مشتريات محمية وآمنة حصراً عبر Google Play Billing الرسمي.'
              : 'Secure in-app purchases exclusively via Google Play Billing.'}
          </p>
        </div>

        <button
          onClick={handleRestorePurchases}
          disabled={restoring}
          className={`px-3 py-2 rounded-xl border text-xs font-black flex items-center gap-1.5 shrink-0 active:scale-95 transition ${
            isDark ? 'bg-[#263450] border-white/15 text-slate-200' : 'bg-white border-slate-300 text-slate-700'
          }`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${restoring ? 'animate-spin' : ''}`} />
          <span>{isAr ? 'استعادة' : 'Restore'}</span>
        </button>
      </div>

      {/* Real Google Play Billing Connection Status */}
      <div
        className={`px-4 py-3 rounded-2xl border text-xs font-extrabold flex items-center gap-2.5 ${
          billingMode === 'google_play'
            ? isDark
              ? 'bg-[#43E6BA]/15 border-[#43E6BA]/45 text-[#9CFCE0]'
              : 'bg-emerald-50 border-emerald-300 text-emerald-900'
            : isDark
            ? 'bg-amber-500/12 border-amber-400/35 text-amber-200'
            : 'bg-amber-50 border-amber-300 text-amber-900'
        }`}
      >
        {billingMode === 'google_play' ? (
          <ShieldCheck className="w-5 h-5 shrink-0 text-[#43E6BA]" />
        ) : (
          <Lock className="w-5 h-5 shrink-0 text-[#FFD45C]" />
        )}
        <span>
          {billingMode === 'google_play'
            ? isAr
              ? 'متصل ببوابة Google Play Billing الرسمية — جميع المشتريات موثّقة ومحمية.'
              : 'Connected to official Google Play Billing — all purchases verified.'
            : isAr
            ? 'المشتريات المدفوعة وعضوية VIP مغلقة في المتصفح وتُفعّل حصراً عبر تطبيق Google Play الرسمي.'
            : 'Paid packs & VIP Pass are locked in web browsers and available exclusively via the official Google Play app.'}
        </span>
      </div>

      {/* Rewarded Video Ad Free Coins Pack (15s Mandatory Ad Player) */}
      <div className="rounded-3xl p-4 bg-gradient-to-l from-[#FFD45C]/25 to-[#FFAC63]/20 border-2 border-[#FFD45C]/65 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#FFD45C] text-[#2A1B04] flex items-center justify-center shrink-0 shadow">
            <PlayCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-black">
              {isAr ? 'مكافأة مشاهدة إعلان (15 ثانية) 🎬' : 'Watch Rewarded Video Ad (15s) 🎬'}
            </div>
            <div className="text-xs font-bold opacity-85 mt-0.5">{t.watchAdCoins}</div>
          </div>
        </div>
        <button
          onClick={handleWatchFreePackAd}
          className="px-4 py-2.5 rounded-2xl bg-[#FFD45C] text-[#2A1B04] font-black text-xs shrink-0 active:scale-95 transition shadow"
        >
          {isAr ? 'شاهد' : 'WATCH'}
        </button>
      </div>

      {/* Paid Packs & Locked VIP Pass — Full-Width 2-Column Grid on Tablets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 md:gap-5">
        {STORE_PACKS.map((pack) => {
          const isVip = pack.type === 'vip';
          const alreadyVip = isVip && save.vip;
          const displayPrice = localizedPrices[pack.sku] || (isAr ? pack.priceAr : pack.priceDisplay);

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
                    <div className="text-base font-black flex items-center gap-1.5">
                      <span>{isAr ? pack.titleAr : pack.titleEn}</span>
                      {!alreadyVip && <Lock className="w-3.5 h-3.5 opacity-70" />}
                    </div>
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

              <div className="flex items-center justify-between pt-1 gap-2">
                <span className="text-[11px] font-mono opacity-65">Google Play SKU: {pack.sku}</span>
                <button
                  onClick={() => handleBuy(pack)}
                  disabled={Boolean(busySku) || alreadyVip}
                  className={`px-5 py-2.5 rounded-2xl font-black text-sm flex items-center gap-1.5 active:scale-95 transition shrink-0 ${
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
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>{displayPrice}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Official Google Play Only Notice Modal (Zero Free Grant!) */}
      {playStoreDialog && (
        <div className="fixed inset-0 z-50 bg-[#0A101E]/85 backdrop-blur-md flex items-center justify-center p-5">
          <div className="w-full max-w-sm md:max-w-md rounded-3xl bg-[#222E47] border-2 border-[#FFD45C]/55 text-white p-6 space-y-4 shadow-2xl animate-gentle-pop text-center">
            <div className="flex justify-end -mt-2 -me-2">
              <button
                onClick={() => setPlayStoreDialog(null)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFD45C]/20 border border-[#FFD45C]/50 flex items-center justify-center">
              <ShieldCheck className="w-8 h-8 text-[#FFD45C]" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-black">
                {isAr ? 'الشراء عبر Google Play فقط' : 'Google Play Store Only'}
              </h3>
              <p className="text-xs font-bold text-[#FFD45C]">{playStoreDialog.packTitle}</p>
              <p className="text-xs font-semibold text-slate-300 leading-relaxed pt-1">
                {playStoreDialog.reason === 'sku_not_configured'
                  ? isAr
                    ? `هذا المنتج (${playStoreDialog.sku}) لم يُفعّل بعد في Google Play Console. أضفه في لوحة المطور لتفعيل الشراء المباشر.`
                    : `This product (${playStoreDialog.sku}) is not yet active in Google Play Console.`
                  : isAr
                  ? 'المشتريات داخل التطبيق وعضوية VIP متاحة حصراً عند تثبيت اللعبة من متجر Google Play الرسمي لضمان حماية الدفع.'
                  : 'In-app purchases and VIP Pass are available exclusively through the official Google Play Store app.'}
              </p>
            </div>

            <div className="space-y-2 pt-1">
              <a
                href={MONETIZATION_CONFIG.googlePlayBilling.playStoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-2xl bg-[#43E6BA] text-[#0B241D] font-black text-sm flex items-center justify-center gap-2 shadow-lg"
              >
                <ExternalLink className="w-4 h-4" />
                <span>{isAr ? 'فتح متجر Google Play' : 'Open Google Play Store'}</span>
              </a>
              <button
                onClick={() => setPlayStoreDialog(null)}
                className="w-full py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 font-bold text-xs text-slate-200"
              >
                {isAr ? 'حسناً' : 'Got It'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
