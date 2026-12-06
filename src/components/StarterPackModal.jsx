import React, { useState } from 'react';
import { X, Sparkles, CheckCircle2, Loader2, ShoppingCart } from 'lucide-react';
import { useGame } from '../context/GameContext';
import { STARTER_PACK } from '../data/gameCatalog';
import { purchaseStorePack } from '../services/billingService';

export default function StarterPackModal() {
  const { save, activeModal, closeModal, applyStoreReward, showToast } = useGame();
  const [busy, setBusy] = useState(false);

  if (activeModal !== 'starter') return null;

  const isAr = save.lang === 'ar';
  const alreadyBought = Boolean(save.starterPackBought);

  const handleBuyStarter = async () => {
    if (alreadyBought || busy) return;
    setBusy(true);
    try {
      const res = await purchaseStorePack(STARTER_PACK);
      if (res.ok) {
        applyStoreReward(
          STARTER_PACK.reward,
          isAr ? 'مبروك! تم فتح حزمة المبتدئين (+600 ذهبي و ×2 كل العناصر) 🎉' : 'Starter Pack Unlocked! +600 Gold & 2x All Items 🎉',
          { starterPackBought: true }
        );
        closeModal();
      } else if (!res.cancelled) {
        showToast(isAr ? 'متاح عبر Google Play Billing الرسمي.' : 'Available via Google Play Billing.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      id="starter-pack-modal"
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="w-full max-w-md rounded-[30px] arcade-panel overflow-hidden animate-gentle-pop relative border-[#FFE08A]">
        {/* Glossy Red Top Ribbon */}
        <div className="arcade-ribbon-red px-5 py-3.5 flex items-center justify-between gap-2 relative">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-full bg-[#FFE854] text-[#7C2D12] font-black text-xs shadow-md animate-pulse">
              {isAr ? STARTER_PACK.bonusBadgeAr : STARTER_PACK.bonusBadgeEn}
            </span>
            <h3 className="text-lg sm:text-xl font-black text-white drop-shadow">
              {isAr ? STARTER_PACK.titleAr : STARTER_PACK.titleEn}
            </h3>
          </div>
          <button
            onClick={closeModal}
            className="w-9 h-9 rounded-xl bg-black/35 hover:bg-black/55 border border-white/30 text-white flex items-center justify-center shrink-0"
            aria-label="Close Starter Pack"
          >
            <X className="w-5 h-5" strokeWidth={3} />
          </button>
        </div>

        <div className="p-5 space-y-4 text-white text-center">
          {/* Treasure Chest Overflowing with Gold & Boosters */}
          <div className="relative rounded-3xl p-4 bg-gradient-to-b from-[#F59E0B]/25 via-[#F97316]/15 to-[#1E293B]/60 border-2 border-[#FFE854]/60 overflow-hidden">
            <div className="absolute -top-6 -end-6 w-28 h-28 rounded-full bg-[#FFE854]/20 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-6 -start-6 w-28 h-28 rounded-full bg-[#FF66B2]/20 blur-2xl pointer-events-none" />

            <div className="flex items-center justify-center gap-3 relative z-10">
              <span className="text-4xl drop-shadow-lg -rotate-12">🪙</span>
              <div className="relative">
                {/* Custom Glossy Treasure Chest SVG */}
                <svg viewBox="0 0 120 96" className="w-28 h-24 drop-shadow-[0_8px_18px_rgba(245,158,11,0.55)]">
                  <defs>
                    <linearGradient id="chestLid" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F59E0B" />
                      <stop offset="100%" stopColor="#B45309" />
                    </linearGradient>
                    <linearGradient id="chestBody" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D97706" />
                      <stop offset="100%" stopColor="#78350F" />
                    </linearGradient>
                  </defs>
                  {/* Glowing gold pile inside */}
                  <ellipse cx="60" cy="40" rx="44" ry="18" fill="#FDE047" />
                  <circle cx="42" cy="34" r="9" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" />
                  <circle cx="60" cy="28" r="11" fill="#FFE854" stroke="#FFFFFF" strokeWidth="2" />
                  <circle cx="78" cy="35" r="9" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" />
                  <polygon points="60,12 66,24 60,30 54,24" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="1.5" />
                  {/* Open lid behind */}
                  <path d="M16 32 Q60 4 104 32 L100 42 Q60 22 20 42 Z" fill="url(#chestLid)" stroke="#FFE854" strokeWidth="3.5" />
                  {/* Chest Base */}
                  <rect x="14" y="42" width="92" height="44" rx="10" fill="url(#chestBody)" stroke="#FFE854" strokeWidth="4" />
                  {/* Gold bands */}
                  <rect x="28" y="42" width="10" height="44" fill="#FACC15" opacity="0.85" />
                  <rect x="82" y="42" width="10" height="44" fill="#FACC15" opacity="0.85" />
                  {/* Center Lock */}
                  <rect x="49" y="50" width="22" height="22" rx="6" fill="#FFE854" stroke="#92400E" strokeWidth="2.5" />
                  <circle cx="60" cy="59" r="3.5" fill="#78350F" />
                  <rect x="58.5" y="61" width="3" height="6" rx="1" fill="#78350F" />
                </svg>
              </div>
              <span className="text-4xl drop-shadow-lg rotate-12">💎</span>
            </div>

            <div className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#DC2626] border border-[#FFE854] text-xs font-black text-white shadow">
              <Sparkles className="w-3.5 h-3.5 text-[#FFE854]" />
              <span>{isAr ? 'عرض لمرة واحدة فقط — قيمة مضاعفة ×3!' : 'ONE-TIME OFFER — 3× VALUE!'}</span>
            </div>
          </div>

          {/* Detailed Contents Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl p-3 bg-gradient-to-b from-[#F59E0B]/30 to-[#B45309]/25 border-2 border-[#FFE854]/60">
              <div className="text-2xl">🪙</div>
              <div className="text-xl font-black font-mono text-[#FFE854] mt-0.5">600</div>
              <div className="text-xs font-black text-white/95">{isAr ? 'عملة ذهبية' : 'Gold Coins'}</div>
            </div>

            <div className="rounded-2xl p-3 bg-gradient-to-b from-[#38BDF8]/30 to-[#2563EB]/25 border-2 border-[#BAE6FD]/60">
              <div className="text-2xl">💎</div>
              <div className="text-xl font-black font-mono text-[#7CE8FF] mt-0.5">+25</div>
              <div className="text-xs font-black text-white/95">{isAr ? 'جوهرة نادرة' : 'Rare Gems'}</div>
            </div>
          </div>

          <div className="rounded-2xl p-3 bg-white/8 border border-white/15">
            <div className="text-xs font-black text-[#4DFF91] mb-2">
              {isAr ? '×2 من جميع العناصر التكتيكية المساعدة' : '×2 ALL TACTICAL BOOSTERS INCLUDED'}
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { icon: '🧱', labelAr: 'تكسير الصف', labelEn: 'Row Smash' },
                { icon: '🟢', labelAr: 'مضاعفة ×2', labelEn: '2x Balls' },
                { icon: '💥', labelAr: 'قنبلة مربعة', labelEn: 'Mega Bomb' },
                { icon: '🔫', labelAr: 'مدفع ليزر', labelEn: 'Laser Gun' },
              ].map((item, i) => (
                <div key={i} className="rounded-xl py-2 px-1 bg-black/35 border border-white/15">
                  <div className="text-xl">{item.icon}</div>
                  <div className="text-[11px] font-black text-[#FFE854] font-mono">×2</div>
                  <div className="text-[10px] font-bold text-slate-200 truncate">{isAr ? item.labelAr : item.labelEn}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Huge 3D Orange Buy CTA */}
          {alreadyBought ? (
            <div className="w-full py-3.5 rounded-2xl bg-[#16A34A]/25 border-2 border-[#4DFF91] text-[#4DFF91] font-black text-base flex items-center justify-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              <span>{isAr ? 'تم شراء حزمة المبتدئين بنجاح ✓' : 'Starter Pack Claimed ✓'}</span>
            </div>
          ) : (
            <button
              onClick={handleBuyStarter}
              disabled={busy}
              className="w-full py-4 rounded-2xl btn-3d btn-3d-orange font-black text-lg flex items-center justify-center gap-2.5"
            >
              {busy ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <ShoppingCart className="w-6 h-6" />
                  <span>{isAr ? `شراء الآن — ${STARTER_PACK.priceAr}` : `BUY NOW — ${STARTER_PACK.priceDisplay}`}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
