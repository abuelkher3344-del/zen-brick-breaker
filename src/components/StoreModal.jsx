import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Gift,
  PlayCircle,
  Sparkles,
  Crown,
  Check,
  CheckCircle2,
  Loader2,
  ArrowUpCircle,
  RefreshCw,
  Tag,
  Lock,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import {
  POWERUPS_CATALOG,
  STORE_DEAL_PACKS,
  STORE_GOLD_PACKS,
  BALL_SKINS,
  getTodayDateKey,
} from '../data/gameCatalog';
import { MONETIZATION_CONFIG } from '../monetization-config';
import { purchaseStorePack, restoreGooglePlayPurchases } from '../services/billingService';
import { drawStyledBall } from '../engine/physicsEngine';
import PowerupIcon from './PowerupIcon';

function BallPreview({ skin }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = skin.trail;
    ctx.beginPath();
    ctx.arc(17, 40, 7, 0, Math.PI * 2);
    ctx.arc(25, 32, 9.5, 0, Math.PI * 2);
    ctx.fill();
    drawStyledBall(ctx, 38, 24, 16, skin);
  }, [skin]);
  return <canvas ref={ref} width={64} height={54} className="mx-auto" />;
}

const STORE_TABS = [
  { id: 'daily', labelAr: 'اليومي', labelEn: 'Daily', btnStyle: 'btn-3d-green', icon: '🎁' },
  { id: 'deals', labelAr: 'صفقة', labelEn: 'Deals', btnStyle: 'btn-3d-pink', icon: '🔥' },
  { id: 'items', labelAr: 'العنصر', labelEn: 'Items', btnStyle: 'btn-3d-orange', icon: '⚡' },
  { id: 'gold', labelAr: 'ذهب', labelEn: 'Gold', btnStyle: 'btn-3d-gold', icon: '🪙' },
  { id: 'balls', labelAr: 'كرة', labelEn: 'Balls', btnStyle: 'btn-3d-purple', icon: '⚽' },
];

export default function StoreModal() {
  const {
    save,
    t,
    storeModalTab,
    openStoreModal,
    closeStoreModal,
    openModal,
    applyStoreReward,
    claimFreeStoreGift,
    buyPowerupPackWithGold,
    addCurrency,
    watchRewardedAd,
    buyOrEquipSkin,
    upgradeBallPower,
    upgradeStarterBalls,
    effectiveBallDamage,
    effectiveStarterBalls,
    showToast,
  } = useGame();

  const [busySku, setBusySku] = useState('');
  const [restoring, setRestoring] = useState(false);

  if (!storeModalTab) return null;

  const isAr = save.lang === 'ar';
  const today = getTodayDateKey();
  const dailyGiftReady = save.freeStoreClaimDate !== today;
  const powerCost = 250 * save.ballPowerLevel;
  const starterCost = 220 * save.starterBallsLevel;

  const handleBuyPack = async (pack) => {
    if (busySku) return;
    setBusySku(pack.sku);
    try {
      const res = await purchaseStorePack(pack);
      if (res.ok) {
        const msg = isAr ? `تم شراء ${pack.titleAr} بنجاح! 🎉` : `Purchased ${pack.titleEn}! 🎉`;
        applyStoreReward(pack.reward, msg);
      } else if (res.cancelled) {
        showToast(isAr ? 'تم إلغاء عملية الشراء.' : 'Purchase cancelled.');
      } else {
        showToast(isAr ? 'متاح عبر Google Play Billing الرسمي.' : 'Available via official Google Play Billing.');
      }
    } finally {
      setBusySku('');
    }
  };

  const handleDailyAdGold = () => {
    watchRewardedAd({
      placement: MONETIZATION_CONFIG.adMob.placements.storeDailyAdGold,
      labelAr: '+30 عملة ذهبية فورية مقابل مشاهدة الإعلان!',
      labelEn: '+30 Gold Coins instant reward!',
      onReward: () => {
        addCurrency(30, 0);
        showToast(isAr ? 'مبروك! حصلت على +30 عملة ذهبية 🪙' : 'Awesome! +30 Gold Coins 🪙');
      },
    });
  };

  const handleRestore = async () => {
    setRestoring(true);
    try {
      const res = await restoreGooglePlayPurchases();
      if (!res.ok) {
        showToast(
          isAr
            ? 'تتم استعادة المشتريات تلقائياً عند التثبيت من متجر Google Play.'
            : 'Purchases restore automatically inside Google Play.'
        );
        return;
      }
      const pids = MONETIZATION_CONFIG.googlePlayBilling.productIds;
      const vipIds = [pids.vipWeekly, pids.vipMonthly, pids.vipYearly];
      const ownsVip = res.purchases.some((p) => vipIds.includes(p.itemId));
      const ownsNoAds = ownsVip || res.purchases.some((p) => p.itemId === pids.noAds);
      if (ownsVip || ownsNoAds) {
        applyStoreReward({ vip: ownsVip, noAds: ownsNoAds }, isAr ? 'تمت استعادة مشترياتك بنجاح ★' : 'Purchases restored ★');
      } else {
        showToast(isAr ? 'لا توجد اشتراكات نشطة مرتبطة بالحساب.' : 'No active subscriptions found.');
      }
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div
      id="arcade-store-modal"
      className="fixed inset-0 z-50 brick-wall-bg text-white flex flex-col w-full h-[100dvh] overflow-hidden animate-gentle-pop"
    >
      {/* =====================================================================
          TOP HEADER BAR (Gold/Gems Balance + Big Pink 3D Close Button X)
         ===================================================================== */}
      <div className="w-full px-3 sm:px-5 md:px-7 py-3 bg-[#101625]/95 border-b-2 border-[#FFE854]/40 flex items-center justify-between gap-2 shrink-0 shadow-lg">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="arcade-ribbon-red px-3.5 sm:px-5 py-1.5 rounded-2xl">
            <h2 className="text-base sm:text-xl font-black text-white whitespace-nowrap drop-shadow">
              {isAr ? 'المتجر الشامل 🛍️' : 'ARCADE STORE 🛍️'}
            </h2>
          </div>

          {/* Live Gold & Gems Counters */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1 px-2.5 sm:px-3.5 py-1 rounded-full bg-[#1E2942] border-2 border-[#FFE854]/75 text-[#FFE854] font-mono font-black text-xs sm:text-base shadow">
              <span>🪙</span>
              <span id="store-gold-balance">{save.coins.toLocaleString()}</span>
            </div>
            <div className="hidden xs:flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-[#1E2942] border-2 border-[#38BDF8]/65 text-[#7CE8FF] font-mono font-black text-xs sm:text-base shadow">
              <span>💎</span>
              <span>{save.gems.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleRestore}
            disabled={restoring}
            className="hidden sm:flex px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-black items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${restoring ? 'animate-spin' : ''}`} />
            <span>{isAr ? 'استعادة' : 'Restore'}</span>
          </button>

          {/* Big Vibrant Pink 3D Close (X) Button */}
          <button
            id="close-store-modal-btn"
            onClick={closeStoreModal}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl btn-3d btn-3d-pink flex items-center justify-center shrink-0"
            aria-label="Close Store"
          >
            <X className="w-6 h-6 sm:w-7 sm:h-7 text-white" strokeWidth={3.4} />
          </button>
        </div>
      </div>

      {/* =====================================================================
          5 COLORFUL 3D NAVIGATION TABS (اليومي - صفقة - العنصر - ذهب - كرة)
         ===================================================================== */}
      <div className="w-full px-2.5 sm:px-5 md:px-7 pt-3 pb-2.5 bg-[#151C2F]/92 border-b border-white/15 shrink-0">
        <div className="w-full max-w-4xl mx-auto grid grid-cols-5 gap-1.5 sm:gap-2.5">
          {STORE_TABS.map((tab) => {
            const active = storeModalTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`store-tab-${tab.id}`}
                onClick={() => openStoreModal(tab.id)}
                className={`relative py-2 sm:py-2.5 px-1 rounded-2xl btn-3d ${tab.btnStyle} flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 font-black transition ${
                  active ? 'ring-3 ring-white scale-[1.03] brightness-110' : 'opacity-78 hover:opacity-100'
                }`}
              >
                {tab.id === 'daily' && dailyGiftReady && (
                  <span className="absolute -top-2 -end-1 px-1.5 py-0.5 rounded-full bg-[#DC2626] border border-[#FFE854] text-[9px] font-black text-white shadow">
                    {isAr ? 'مجاني' : 'FREE'}
                  </span>
                )}
                <span className="text-base sm:text-lg leading-none">{tab.icon}</span>
                <span className="text-[11px] sm:text-sm leading-tight truncate">
                  {isAr ? tab.labelAr : tab.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          SCROLLABLE TAB BODY (Full-Screen Responsive Content)
         ===================================================================== */}
      <div className="cozy-scroll flex-1 min-h-0 w-full px-3 sm:px-5 md:px-8 py-4 sm:py-5 pb-10">
        <div className="w-full max-w-4xl mx-auto space-y-4">
          {/* =================================================================
              TAB 1: اليومي (Daily Free 2x Double Balls + 30 Gold AD Reward)
             ================================================================= */}
          {storeModalTab === 'daily' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Daily Free Gift: 2x Double Balls with "اليوم" Badge */}
                <div className="relative rounded-3xl p-5 pt-7 bg-gradient-to-br from-[#15803D]/55 via-[#1E2942]/95 to-[#0F172A] border-2 border-[#4DFF91] shadow-[0_0_24px_rgba(57,255,136,0.22)] flex flex-col justify-between gap-4">
                  <span className="absolute -top-3.5 start-5 px-4 py-1 rounded-full bg-gradient-to-r from-[#FF9F1C] to-[#DC2626] border-2 border-[#FFE854] text-xs font-black text-white shadow-lg">
                    {isAr ? '⭐ اليوم' : '⭐ TODAY'}
                  </span>

                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-b from-[#4DFF91] to-[#16A34A] border-2 border-[#BBF7D0] flex items-center justify-center shrink-0 shadow-[0_6px_0_#14532D]">
                      <PowerupIcon type="doubleBalls" className="w-14 h-14" />
                    </div>
                    <div className="space-y-1">
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFE854]/20 border border-[#FFE854]/50 text-[#FFE854] text-xs font-black">
                        <Gift className="w-3.5 h-3.5" />
                        <span>{isAr ? 'هدية مجانية يومية' : 'Daily Free Gift'}</span>
                      </div>
                      <h3 className="text-xl font-black text-white">
                        {isAr ? '2× أداة مضاعفة الكور' : '2× Double Balls Power-up'}
                      </h3>
                      <p className="text-xs font-bold text-slate-300">
                        {isAr
                          ? 'تتجدد يومياً مجاناً لتساعدك على تفجير المراحل الصعبة!'
                          : 'Refreshes free every day to help crush tough stages!'}
                      </p>
                    </div>
                  </div>

                  <button
                    id="claim-daily-free-powerup-btn"
                    onClick={claimFreeStoreGift}
                    disabled={!dailyGiftReady}
                    className={`w-full py-3.5 rounded-2xl font-black text-base flex items-center justify-center gap-2 ${
                      dailyGiftReady ? 'btn-3d btn-3d-green' : 'bg-white/12 border border-white/20 text-slate-300'
                    }`}
                  >
                    {dailyGiftReady ? (
                      <>
                        <Gift className="w-5 h-5" />
                        <span>{isAr ? 'استلام مجاناً الآن!' : 'CLAIM FREE NOW!'}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5 text-[#4DFF91]" />
                        <span>{isAr ? 'تم استلام هدية اليوم ✓' : 'Claimed Today ✓'}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Watch AD for +30 Gold Coins */}
                <div className="relative rounded-3xl p-5 pt-7 bg-gradient-to-br from-[#B45309]/50 via-[#1E2942]/95 to-[#0F172A] border-2 border-[#FFE854] shadow-[0_0_24px_rgba(255,232,84,0.22)] flex flex-col justify-between gap-4">
                  <span className="absolute -top-3.5 start-5 px-4 py-1 rounded-full bg-gradient-to-r from-[#FF66B2] to-[#9333EA] border-2 border-[#FFE854] text-xs font-black text-white shadow-lg">
                    {isAr ? '🎬 مكافأة إعلان AD' : '🎬 AD REWARD'}
                  </span>

                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-b from-[#FFF066] to-[#F59E0B] border-2 border-[#FEF9C3] flex flex-col items-center justify-center shrink-0 shadow-[0_6px_0_#B45309]">
                      <span className="text-4xl leading-none drop-shadow">🪙</span>
                      <span className="text-sm font-black font-mono text-[#2B1402] leading-none mt-0.5">+30</span>
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-black text-[#FFE854]">
                        {isAr ? 'ذهب مجاني فوري' : 'Instant Free Gold'}
                      </div>
                      <h3 className="text-xl font-black text-white">
                        {isAr ? '30 عملة ذهبية مجانية' : '30 Free Gold Coins'}
                      </h3>
                      <p className="text-xs font-bold text-slate-300">
                        {isAr
                          ? 'شاهد إعلاناً قصيراً واحصل فوراً على 30 عملة ذهبية لشراء الأدوات والكور!'
                          : 'Watch a short ad to receive 30 Gold Coins immediately!'}
                      </p>
                    </div>
                  </div>

                  <button
                    id="daily-ad-30-gold-btn"
                    onClick={handleDailyAdGold}
                    className="w-full py-3.5 rounded-2xl btn-3d btn-3d-gold font-black text-base flex items-center justify-center gap-2"
                  >
                    <PlayCircle className="w-5 h-5" />
                    <span>{isAr ? 'شاهد إعلان (AD) — +30 🪙' : 'WATCH AD — +30 🪙'}</span>
                  </button>
                </div>
              </div>

              {/* Quick Featured Shortcuts to VIP & Starter Pack */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  onClick={() => openModal('vip')}
                  className="rounded-2xl p-4 btn-3d btn-3d-gold flex items-center justify-between gap-3 text-start"
                >
                  <div className="flex items-center gap-3">
                    <Crown className="w-8 h-8 text-[#7C2D12] shrink-0" />
                    <div>
                      <div className="text-sm sm:text-base font-black">{isAr ? 'عضوية V.I.P الملكية' : 'Royal V.I.P Pass'}</div>
                      <div className="text-xs font-bold opacity-85">{isAr ? 'بلا إعلانات + هدايا يومية ×2' : 'No Ads + Daily 2x Gifts'}</div>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-black/20 font-black text-xs shrink-0">VIP ★</span>
                </button>

                <button
                  onClick={() => openModal('starter')}
                  className="rounded-2xl p-4 btn-3d btn-3d-orange flex items-center justify-between gap-3 text-start"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl leading-none">🧰</span>
                    <div>
                      <div className="text-sm sm:text-base font-black">{isAr ? 'حزمة المبتدئين (+200%)' : 'Starter Pack (+200%)'}</div>
                      <div className="text-xs font-bold text-[#FEF9C3]">{isAr ? '600 ذهب + ×2 كل الأدوات' : '600 Gold + 2x All Items'}</div>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-[#DC2626] border border-[#FFE854] font-black text-xs text-white shrink-0">
                    +200%
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 2: صفقة (3 Official Deals: الحزمة الأساسية / حزمة الخبراء / حزمة خاصة)
             ================================================================= */}
          {storeModalTab === 'deals' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
              {STORE_DEAL_PACKS.map((deal) => {
                const isBusy = busySku === deal.sku;
                return (
                  <div
                    key={deal.sku}
                    className={`relative rounded-3xl p-5 pt-7 border-2 bg-gradient-to-b ${deal.gradient} ${deal.border} flex flex-col justify-between gap-4 shadow-2xl ${
                      deal.isBest ? 'ring-2 ring-[#FFE854]' : ''
                    }`}
                  >
                    {/* Top Floating "صفقة" or "الأفضل" Badge */}
                    <span
                      className={`absolute -top-3.5 start-5 px-4 py-1 rounded-full border-2 border-[#FFE854] text-xs font-black text-white shadow-lg flex items-center gap-1 ${
                        deal.isBest
                          ? 'bg-gradient-to-r from-[#DC2626] to-[#FF66B2]'
                          : 'bg-gradient-to-r from-[#FF9F1C] to-[#EA580C]'
                      }`}
                    >
                      <Tag className="w-3.5 h-3.5" />
                      <span>{isAr ? deal.badgeAr : deal.badgeEn}</span>
                    </span>

                    <div className="space-y-3">
                      <div>
                        <h3 className="text-xl font-black text-white drop-shadow">
                          {isAr ? deal.titleAr : deal.titleEn}
                        </h3>
                        <p className="text-xs font-extrabold text-[#FEF9C3] mt-0.5 leading-relaxed">
                          {isAr ? deal.descAr : deal.descEn}
                        </p>
                      </div>

                      {/* Visual Breakdown of Included Gold & Power-ups */}
                      <div className="grid grid-cols-2 gap-2">
                        {deal.itemsPreview.map((it, idx) => (
                          <div
                            key={idx}
                            className="rounded-2xl p-2.5 bg-black/35 border border-white/20 flex items-center gap-2"
                          >
                            {it.key === 'gold' ? (
                              <span className="text-2xl leading-none">🪙</span>
                            ) : (
                              <PowerupIcon type={it.key} className="w-7 h-7 shrink-0" />
                            )}
                            <div className="min-w-0">
                              <div className="text-sm font-black font-mono text-[#FFE854] leading-none">{it.qty}</div>
                              <div className="text-[11px] font-bold text-white/90 truncate mt-0.5">
                                {isAr ? it.labelAr : it.labelEn}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => handleBuyPack(deal)}
                      disabled={Boolean(busySku)}
                      className={`w-full py-3.5 rounded-2xl btn-3d font-black text-base flex items-center justify-center gap-2 ${
                        deal.isBest ? 'btn-3d-gold' : 'btn-3d-orange'
                      }`}
                    >
                      {isBusy ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5" />
                          <span>{isAr ? deal.priceAr : deal.priceDisplay}</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* =================================================================
              TAB 3: العنصر (Top Gold-Bordered "العنصر الخاص بي" + 4× 3-Packs)
             ================================================================= */}
          {storeModalTab === 'items' && (
            <div className="space-y-5">
              {/* Gold-Bordered Top Box: "العنصر الخاص بي" */}
              <div
                id="my-items-inventory-box"
                className="rounded-3xl p-4 sm:p-5 bg-gradient-to-b from-[#2A2414]/90 via-[#1D253D]/95 to-[#141A2B]/95 border-2 border-[#FFE854] shadow-[0_0_24px_rgba(255,232,84,0.28)] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#D97706] border border-[#FEF9C3] text-white font-black text-sm shadow">
                    <span>🎒</span>
                    <span>{isAr ? 'العنصر الخاص بي' : 'My Power-Ups'}</span>
                  </div>
                  <span className="text-xs font-extrabold text-[#FFE854]">
                    {isAr ? 'رصيدك الحالي جاهز للعب' : 'Ready for gameplay'}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 sm:gap-3">
                  {POWERUPS_CATALOG.map((pu) => {
                    const count = save.boosters[pu.key] || 0;
                    return (
                      <div
                        key={pu.key}
                        className="rounded-2xl p-2.5 sm:p-3 bg-black/40 border border-[#FFE854]/45 flex flex-col items-center text-center gap-1"
                      >
                        <div
                          className="w-11 h-11 sm:w-13 sm:h-13 rounded-full flex items-center justify-center border-2 border-white/50 shadow-lg"
                          style={{
                            background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.28), ${pu.accent})`,
                            boxShadow: `0 0 14px ${pu.glow}`,
                          }}
                        >
                          <PowerupIcon type={pu.key} className="w-7 h-7 sm:w-8 sm:h-8" />
                        </div>
                        <div className="text-base sm:text-xl font-black font-mono text-[#FFE854] leading-none mt-0.5">
                          ×{count}
                        </div>
                        <div className="text-[10px] sm:text-xs font-extrabold text-slate-200 leading-tight">
                          {isAr ? pu.shortAr : pu.shortEn}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4 Cards to Buy 3-Packs with Gold (200 Gold, Laser Discounted 200 -> 180 "الأفضل") */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                {POWERUPS_CATALOG.map((pu) => {
                  const hasDiscount = Boolean(pu.originalPriceGold);
                  const canAfford = save.coins >= pu.packPriceGold;
                  return (
                    <div
                      key={pu.key}
                      className={`relative rounded-3xl p-4 sm:p-5 bg-[#1B243B]/95 border-2 flex items-center justify-between gap-3 shadow-xl ${
                        hasDiscount
                          ? 'border-[#FFE854] shadow-[0_0_20px_rgba(255,232,84,0.22)]'
                          : 'border-white/20'
                      }`}
                    >
                      {pu.badgeAr && (
                        <span className="absolute -top-3 start-4 px-3.5 py-0.5 rounded-full bg-gradient-to-r from-[#DC2626] to-[#FF66B2] border-2 border-[#FFE854] text-[11px] font-black text-white shadow-lg">
                          ★ {isAr ? pu.badgeAr : pu.badgeEn}
                        </span>
                      )}

                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="relative w-16 h-16 rounded-full flex items-center justify-center border-2 border-white/60 shrink-0"
                          style={{
                            background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.35), ${pu.accent})`,
                            boxShadow: `0 0 18px ${pu.glow}`,
                          }}
                        >
                          <PowerupIcon type={pu.key} className="w-10 h-10" />
                          <span className="absolute -bottom-1 -end-1 px-2 py-0.5 rounded-full bg-[#0F172A] border border-[#FFE854] text-[11px] font-mono font-black text-[#FFE854]">
                            ×{pu.packQty}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="text-base font-black text-white leading-snug">
                            {isAr ? pu.nameAr : pu.nameEn}
                          </div>
                          <div className="text-xs font-bold text-slate-300 mt-0.5 leading-snug">
                            {isAr ? pu.descAr : pu.descEn}
                          </div>
                        </div>
                      </div>

                      <button
                        id={`buy-item-gold-${pu.key}`}
                        onClick={() => {
                          if (!buyPowerupPackWithGold(pu) && !canAfford) {
                            openStoreModal('gold');
                          }
                        }}
                        className={`px-4 py-3 rounded-2xl btn-3d font-black text-sm flex flex-col items-center justify-center shrink-0 min-w-[92px] ${
                          hasDiscount ? 'btn-3d-gold' : 'btn-3d-orange'
                        }`}
                      >
                        {hasDiscount && (
                          <span className="text-[11px] font-mono line-through opacity-75 leading-none mb-0.5">
                            {pu.originalPriceGold}
                          </span>
                        )}
                        <span className="flex items-center gap-1 font-mono text-base leading-none">
                          <span>{pu.packPriceGold}</span>
                          <span>🪙</span>
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =================================================================
              TAB 4: ذهب (5 Official Gold Packs: 200, 550 +10%, 1200 +20%, 3900 +30%, 7500 +50%)
             ================================================================= */}
          {storeModalTab === 'gold' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {STORE_GOLD_PACKS.map((pack) => {
                const isBusy = busySku === pack.sku;
                return (
                  <div
                    key={pack.sku}
                    className={`relative rounded-3xl p-5 pt-6 border-2 flex flex-col justify-between gap-4 shadow-xl ${
                      pack.isBest
                        ? 'sm:col-span-2 lg:col-span-2 bg-gradient-to-r from-[#B45309]/55 via-[#D97706]/35 to-[#1E2942] border-[#FFE854] shadow-[0_0_26px_rgba(255,232,84,0.28)]'
                        : 'bg-gradient-to-b from-[#232F4D] to-[#161E33] border-[#FFE854]/45'
                    }`}
                  >
                    {pack.badgeAr && (
                      <span
                        className={`absolute -top-3 start-4 px-3.5 py-0.5 rounded-full border-2 border-[#FFE854] text-xs font-black text-white shadow-lg ${
                          pack.isBest
                            ? 'bg-gradient-to-r from-[#DC2626] to-[#FF66B2]'
                            : 'bg-gradient-to-r from-[#16A34A] to-[#059669]'
                        }`}
                      >
                        {isAr ? `علاوة ${pack.badgeAr}` : `BONUS ${pack.badgeEn}`}
                      </span>
                    )}

                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-[#FFF066]/30 to-[#F59E0B]/25 border-2 border-[#FFE854]/65 flex items-center justify-center text-4xl shrink-0 shadow">
                        {pack.tierIcon}
                      </div>
                      <div>
                        <div className="text-2xl sm:text-3xl font-black font-mono text-[#FFE854] leading-none">
                          {pack.amount.toLocaleString()}
                        </div>
                        <div className="text-xs sm:text-sm font-extrabold text-slate-200 mt-1">
                          {isAr ? 'عملة ذهبية' : 'Gold Coins'}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleBuyPack(pack)}
                      disabled={Boolean(busySku)}
                      className={`w-full py-3 rounded-2xl btn-3d font-black text-base flex items-center justify-center gap-2 ${
                        pack.isBest ? 'btn-3d-gold' : 'btn-3d-orange'
                      }`}
                    >
                      {isBusy ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <span>{isAr ? pack.priceAr : pack.priceDisplay}</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* =================================================================
              TAB 5: كرة (Ball Skins Shop + Upgrades + Featured "الأفضل" + Stage Unlocks)
             ================================================================= */}
          {storeModalTab === 'balls' && (
            <div className="space-y-4">
              {/* Quick Power & Starter Balls Gold Upgrades */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-3xl bg-[#1D2842]/95 border-2 border-[#4DFF91]/45 space-y-2 shadow-lg">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-black">
                    <span>{t.powerUpgrade}</span>
                    <span className="font-mono text-[#4DFF91]">Lv.{save.ballPowerLevel}/15</span>
                  </div>
                  <div className="text-xs font-bold text-slate-300">
                    {isAr ? `الضرر الحالي: ${effectiveBallDamage} / ضربة` : `Damage: ${effectiveBallDamage} / hit`}
                  </div>
                  <button
                    onClick={upgradeBallPower}
                    disabled={save.ballPowerLevel >= 15}
                    className="w-full py-2.5 rounded-2xl btn-3d btn-3d-green font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    <span>{save.ballPowerLevel >= 15 ? 'MAX' : `${powerCost} 🪙`}</span>
                  </button>
                </div>

                <div className="p-3.5 rounded-3xl bg-[#1D2842]/95 border-2 border-[#38BDF8]/45 space-y-2 shadow-lg">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-black">
                    <span>{t.starterUpgrade}</span>
                    <span className="font-mono text-[#38BDF8]">Lv.{save.starterBallsLevel}/15</span>
                  </div>
                  <div className="text-xs font-bold text-slate-300">
                    {isAr ? `كرات البداية: ${effectiveStarterBalls} كرة` : `Start: ${effectiveStarterBalls} Balls`}
                  </div>
                  <button
                    onClick={upgradeStarterBalls}
                    disabled={save.starterBallsLevel >= 15}
                    className="w-full py-2.5 rounded-2xl btn-3d btn-3d-blue font-black text-xs sm:text-sm flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    <ArrowUpCircle className="w-4 h-4" />
                    <span>{save.starterBallsLevel >= 15 ? 'MAX' : `${starterCost} 🪙`}</span>
                  </button>
                </div>
              </div>

              {/* All Custom-Rendered Arcade Ball Skins */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 pt-1">
                {BALL_SKINS.map((skin) => {
                  const stageFree = Boolean(skin.unlockStage && save.maxUnlockedStage >= skin.unlockStage);
                  const unlocked = save.unlockedSkins.includes(skin.id) || stageFree;
                  const equipped = save.equippedSkin === skin.id;

                  return (
                    <div
                      key={skin.id}
                      className={`relative rounded-3xl p-3.5 pt-5 border-2 text-center space-y-2 shadow-xl transition ${
                        equipped
                          ? 'border-[#4DFF91] bg-[#16A34A]/22 ring-2 ring-[#4DFF91]/45'
                          : skin.featured
                          ? 'border-[#FFE854] bg-gradient-to-b from-[#7C3AED]/35 to-[#1E2942] shadow-[0_0_20px_rgba(255,92,229,0.3)]'
                          : skin.vipOnly
                          ? 'border-[#FFE854]/65 bg-[#F59E0B]/15'
                          : 'border-white/18 bg-[#1D2842]/92'
                      }`}
                    >
                      {skin.featured && (
                        <span className="absolute -top-3 inset-x-4 py-0.5 rounded-full bg-gradient-to-r from-[#DC2626] to-[#FF66B2] border-2 border-[#FFE854] text-[10px] font-black text-white shadow">
                          ★ {isAr ? 'الأفضل' : 'BEST'}
                        </span>
                      )}

                      <div className="flex items-center justify-between text-[11px] font-black min-h-[20px]">
                        {skin.bonusPower > 0 ? (
                          <span className="px-2 py-0.5 rounded-lg bg-[#A855F7]/40 text-[#F3E8FF]">
                            +{skin.bonusPower} PWR
                          </span>
                        ) : (
                          <span />
                        )}
                        {skin.vipOnly ? (
                          <Crown className="w-4 h-4 text-[#FFE854] fill-[#FFE854]" />
                        ) : skin.unlockStage && !unlocked ? (
                          <span className="px-1.5 py-0.5 rounded-md bg-sky-500/25 text-[#7CE8FF] text-[10px] flex items-center gap-0.5">
                            <Lock className="w-2.5 h-2.5" />
                            {isAr ? `م${skin.unlockStage}` : `Lv${skin.unlockStage}`}
                          </span>
                        ) : null}
                      </div>

                      <BallPreview skin={skin} />

                      <div className="text-xs sm:text-sm font-black leading-snug">
                        {isAr ? skin.nameAr : skin.nameEn}
                      </div>

                      <button
                        onClick={() => buyOrEquipSkin(skin)}
                        className={`w-full py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 btn-3d ${
                          equipped
                            ? 'btn-3d-green'
                            : unlocked
                            ? 'btn-3d-blue'
                            : skin.vipOnly
                            ? 'btn-3d-gold'
                            : skin.featured
                            ? 'btn-3d-pink'
                            : 'btn-3d-orange'
                        }`}
                      >
                        {equipped ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>{t.equipped}</span>
                          </>
                        ) : unlocked ? (
                          <span>{t.equip}</span>
                        ) : skin.vipOnly ? (
                          <span>{t.vipExclusive}</span>
                        ) : (
                          <span className="font-mono">
                            {skin.price.toLocaleString()} {skin.currency === 'gems' ? '💎' : '🪙'}
                          </span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
