import React, { useEffect, useState } from 'react';
import {
  Settings,
  Ban,
  Plus,
  Infinity as InfinityIcon,
  ShoppingBag,
  Sparkles,
  Share2,
  LayoutGrid,
  ShieldAlert,
  Crown,
} from 'lucide-react';
import { GameProvider, useGame } from './context/GameContext';
import HomeHub from './components/HomeHub';
import GamePlayView from './components/GamePlayView';
import BallShopView from './components/BallShopView';
import StoreVipView from './components/StoreVipView';
import RescueModal from './components/RescueModal';
import GiftParadeModal from './components/GiftParadeModal';
import LuckyWheelModal from './components/LuckyWheelModal';
import StarterPackModal from './components/StarterPackModal';
import VipModal from './components/VipModal';
import MoreModesModal from './components/MoreModesModal';
import RewardedAdModal from './components/RewardedAdModal';
import SettingsModal from './components/SettingsModal';
import { DAILY_MISSIONS_TEMPLATE, getTodayDateKey } from './data/gameCatalog';
import { soundEngine } from './services/soundEngine';

function formatShortTimer(sec) {
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

function GameShell() {
  const {
    save,
    t,
    screen,
    navigate,
    openModal,
    startGame,
    shareGame,
    setSettingsOpen,
    toast,
  } = useGame();

  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';
  const today = getTodayDateKey();

  const [rescueSec, setRescueSec] = useState(86399);

  // Live Rescue Dock Countdown
  useEffect(() => {
    const computeLeft = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
    };
    setRescueSec(computeLeft());
    const id = setInterval(() => setRescueSec(computeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  // Unlock Web Audio gracefully on first tap
  useEffect(() => {
    const unlock = () => soundEngine.ensureContext();
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  const freeStoreReady = save.freeStoreClaimDate !== today;
  const hasMoreBadge =
    save.lastLoginDate !== today ||
    DAILY_MISSIONS_TEMPLATE.some((tpl) => {
      const m = save.missions?.find((x) => x.id === tpl.id);
      return m && !m.claimed && m.progress >= tpl.target;
    });

  return (
    <div
      className={`app-fullscreen-shell flex flex-col relative overflow-hidden transition-colors duration-300 ${
        isDark ? 'brick-wall-bg text-white' : 'brick-wall-light text-[#182234]'
      }`}
    >
      <div className="w-full max-w-full flex-1 min-h-0 flex flex-col relative overflow-hidden">
        {/* ===================================================================
            TOP ARCADE HEADER (Big 3D Orange Settings + Red No-Ads + Huge Coins/Gems +)
           =================================================================== */}
        {screen !== 'play' && (
          <header
            className={`w-full px-2.5 sm:px-4 md:px-6 py-2.5 sm:py-3 border-b-2 flex items-center justify-between gap-2 shrink-0 ${
              isDark
                ? 'bg-[#121726]/92 border-white/15 shadow-[0_6px_20px_rgba(0,0,0,0.45)]'
                : 'bg-[#FFFDF8]/95 border-slate-300'
            }`}
          >
            {/* Left/Start Controls: Big 3D Orange Settings + Red No-Ads */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                id="open-settings-btn"
                onClick={() => setSettingsOpen(true)}
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl btn-3d btn-3d-orange flex items-center justify-center shrink-0"
                title={t.settings}
                aria-label={t.settings}
              >
                <Settings className="w-5 h-5 sm:w-6 sm:h-6 text-white drop-shadow" strokeWidth={2.5} />
              </button>

              {save.noAds || save.vip ? (
                <button
                  onClick={() => openModal('vip')}
                  className="px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-2xl btn-3d btn-3d-gold font-black text-xs sm:text-sm flex items-center gap-1 shrink-0"
                >
                  <Crown className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="hidden xs:inline">{save.vip ? 'VIP ★' : 'NO ADS ✓'}</span>
                </button>
              ) : (
                <button
                  id="no-ads-top-btn"
                  onClick={() => openModal('vip')}
                  className="px-2.5 sm:px-3.5 h-10 sm:h-11 rounded-2xl btn-3d btn-3d-red font-black text-[11px] sm:text-xs md:text-sm flex items-center gap-1 shrink-0"
                  title={isAr ? 'إزالة الإعلانات' : 'Remove Ads'}
                >
                  <Ban className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" strokeWidth={2.8} />
                  <span className="whitespace-nowrap">{isAr ? 'بلا إعلانات' : 'NO ADS'}</span>
                </button>
              )}
            </div>

            {/* Right/End Huge Coins & Gems Counters with 3D Orange (+) Buttons */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {/* Coins Pill */}
              <div
                onClick={() => navigate('store')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate('store')}
                className={`cursor-pointer flex items-center gap-1.5 ps-2.5 pe-1 py-1 rounded-full border-2 shadow-md ${
                  isDark
                    ? 'bg-[#1F2A44] border-[#FFE854]/60 text-[#FFE854]'
                    : 'bg-amber-50 border-amber-400 text-amber-800'
                }`}
              >
                <span className="text-lg sm:text-xl leading-none drop-shadow">🪙</span>
                <span className="font-mono font-black text-sm sm:text-base md:text-lg leading-none">
                  {save.coins.toLocaleString()}
                </span>
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full btn-3d btn-3d-orange flex items-center justify-center shrink-0">
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" strokeWidth={3.2} />
                </span>
              </div>

              {/* Gems Pill */}
              <div
                onClick={() => navigate('store')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate('store')}
                className={`cursor-pointer flex items-center gap-1.5 ps-2.5 pe-1 py-1 rounded-full border-2 shadow-md ${
                  isDark
                    ? 'bg-[#1F2A44] border-[#38BDF8]/65 text-[#7CE8FF]'
                    : 'bg-sky-50 border-sky-400 text-sky-800'
                }`}
              >
                <span className="text-lg sm:text-xl leading-none drop-shadow">💎</span>
                <span className="font-mono font-black text-sm sm:text-base md:text-lg leading-none">
                  {save.gems.toLocaleString()}
                </span>
                <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full btn-3d btn-3d-orange flex items-center justify-center shrink-0">
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" strokeWidth={3.2} />
                </span>
              </div>
            </div>
          </header>
        )}

        {/* Active Screen */}
        {screen === 'play' && <GamePlayView />}
        {screen === 'home' && <HomeHub />}
        {screen === 'shop' && <BallShopView />}
        {screen === 'store' && <StoreVipView />}

        {/* ===================================================================
            FIXED FULL-WIDTH BOTTOM 3D SQUARE DOCK (6 Glossy Colorful Buttons!)
           =================================================================== */}
        {screen !== 'play' && (
          <nav
            id="bottom-nav-bar"
            className={`fixed bottom-0 inset-x-0 w-full z-30 px-2 sm:px-4 md:px-6 pt-3.5 pb-2.5 sm:pt-3.5 sm:pb-3 border-t-2 backdrop-blur-md ${
              isDark
                ? 'bg-[#121726]/95 border-white/15 shadow-[0_-8px_24px_rgba(0,0,0,0.55)]'
                : 'bg-white/95 border-slate-300'
            }`}
          >
            <div className="w-full grid grid-cols-6 gap-1.5 sm:gap-2.5 md:gap-3">
              {/* 1. Rescue Mode (Blue + Caged Hero Icon + Live Countdown) */}
              <button
                id="dock-rescue-btn"
                onClick={() => openModal('rescue')}
                className="relative py-1.5 sm:py-2 px-1 rounded-2xl btn-3d btn-3d-blue flex flex-col items-center justify-center gap-0.5"
              >
                <span className="absolute -top-2 inset-x-0.5 py-0.5 rounded-full bg-[#0F172A] border border-[#38BDF8] text-[8px] sm:text-[9px] font-mono font-black text-[#FFE854] text-center leading-none">
                  {formatShortTimer(rescueSec)}
                </span>
                <ShieldAlert className="w-5 h-5 sm:w-6 sm:h-6 mt-0.5 text-[#FFE854]" strokeWidth={2.5} />
                <span className="text-[10px] sm:text-xs font-black truncate max-w-full leading-tight">
                  {t.rescue}
                </span>
              </button>

              {/* 2. Endless Mode ∞ (Pink / Red) */}
              <button
                id="dock-endless-btn"
                onClick={() => startGame('endless', 1)}
                className="relative py-1.5 sm:py-2 px-1 rounded-2xl btn-3d btn-3d-pink flex flex-col items-center justify-center gap-0.5"
              >
                <InfinityIcon className="w-5 h-5 sm:w-6 sm:h-6 mt-0.5 text-white" strokeWidth={2.8} />
                <span className="text-[10px] sm:text-xs font-black truncate max-w-full leading-tight">
                  {isAr ? 'لانهائي' : 'Endless'}
                </span>
              </button>

              {/* 3. Store (Orange + Bright Red "مجاناً" Badge) */}
              <button
                id="dock-store-btn"
                onClick={() => navigate(screen === 'store' ? 'home' : 'store')}
                className={`relative py-1.5 sm:py-2 px-1 rounded-2xl btn-3d btn-3d-orange flex flex-col items-center justify-center gap-0.5 ${
                  screen === 'store' ? 'ring-2 ring-[#FFE854]' : ''
                }`}
              >
                {freeStoreReady && (
                  <span className="absolute -top-2 inset-x-0.5 py-0.5 rounded-full bg-[#DC2626] border border-[#FFE854] text-[9px] sm:text-[10px] font-black text-white text-center leading-none shadow animate-bounce">
                    {isAr ? 'مجاناً' : 'FREE'}
                  </span>
                )}
                <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6 mt-0.5 text-white" strokeWidth={2.5} />
                <span className="text-[10px] sm:text-xs font-black truncate max-w-full leading-tight">
                  {t.store}
                </span>
              </button>

              {/* 4. Ball & Gear Shop (Gold/Orange) */}
              <button
                id="dock-shop-btn"
                onClick={() => navigate(screen === 'shop' ? 'home' : 'shop')}
                className={`relative py-1.5 sm:py-2 px-1 rounded-2xl btn-3d btn-3d-gold flex flex-col items-center justify-center gap-0.5 ${
                  screen === 'shop' ? 'ring-2 ring-white' : ''
                }`}
              >
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 mt-0.5 text-[#7C2D12]" strokeWidth={2.5} />
                <span className="text-[10px] sm:text-xs font-black truncate max-w-full leading-tight">
                  {isAr ? 'الكور' : 'Balls'}
                </span>
              </button>

              {/* 5. Share Game (Neon Green) */}
              <button
                id="dock-share-btn"
                onClick={shareGame}
                className="relative py-1.5 sm:py-2 px-1 rounded-2xl btn-3d btn-3d-green flex flex-col items-center justify-center gap-0.5"
              >
                <Share2 className="w-5 h-5 sm:w-6 sm:h-6 mt-0.5 text-[#052E16]" strokeWidth={2.6} />
                <span className="text-[10px] sm:text-xs font-black truncate max-w-full leading-tight">
                  {t.share}
                </span>
              </button>

              {/* 6. More Modes (Purple) */}
              <button
                id="dock-more-btn"
                onClick={() => openModal('more')}
                className="relative py-1.5 sm:py-2 px-1 rounded-2xl btn-3d btn-3d-purple flex flex-col items-center justify-center gap-0.5"
              >
                {hasMoreBadge && (
                  <span className="absolute -top-1.5 -end-1 w-4 h-4 rounded-full bg-[#DC2626] border border-[#FFE854] text-[10px] font-black text-white flex items-center justify-center shadow">
                    !
                  </span>
                )}
                <LayoutGrid className="w-5 h-5 sm:w-6 sm:h-6 mt-0.5 text-white" strokeWidth={2.5} />
                <span className="text-[10px] sm:text-xs font-black truncate max-w-full leading-tight">
                  {t.more}
                </span>
              </button>
            </div>
          </nav>
        )}

        {/* All Full-Screen Glossy Arcade Modals */}
        <RescueModal />
        <GiftParadeModal />
        <LuckyWheelModal />
        <StarterPackModal />
        <VipModal />
        <MoreModesModal />
        <SettingsModal />
        <RewardedAdModal />

        {/* Crisp Toast Notification */}
        {toast && (
          <div className="pointer-events-none absolute top-16 inset-x-4 z-[60] flex justify-center animate-gentle-pop">
            <div className="px-4 py-2.5 rounded-2xl bg-[#4DFF91] border-2 border-[#052E16] text-[#052E16] font-black text-sm shadow-2xl text-center">
              {toast.msg}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <GameShell />
    </GameProvider>
  );
}
