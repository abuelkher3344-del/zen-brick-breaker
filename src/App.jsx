import React, { useEffect, useState } from 'react';
import {
  Ban,
  Plus,
  Crown,
} from 'lucide-react';
import {
  SolidSettingsIcon,
  SolidRescueIcon,
  SolidInfinityIcon,
  SolidStoreIcon,
  SolidBallShopIcon,
  SolidShareIcon,
  SolidMoreGridIcon,
} from './components/SolidUiIcons';
import { GameProvider, useGame } from './context/GameContext';
import HomeHub from './components/HomeHub';
import GamePlayView from './components/GamePlayView';
import StoreModal from './components/StoreModal';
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
    openModal,
    openStoreModal,
    storeModalTab,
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

  // Soft bubble-pop tick on EVERY button tap across the whole app
  useEffect(() => {
    const onClick = (e) => {
      const el = e.target && e.target.closest ? e.target.closest('button') : null;
      if (el && !el.disabled) soundEngine.playUiClick();
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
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
            TOP ARCADE HEADER (Crisp 52px Golden-Orange Settings + No-Ads + Gold/Gems)
           =================================================================== */}
        {screen !== 'play' && (
          <header
            className={`w-full px-2.5 sm:px-4 md:px-6 py-2 border-b-2 flex items-center justify-between gap-2 shrink-0 ${
              isDark
                ? 'brick-bar-strip border-[#FF8800]/55'
                : 'bg-[#FFFDF8] border-amber-400'
            }`}
          >
            {/* Left/Start Controls: Crisp 52x52 Golden-Orange Settings + No-Ads */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                id="open-settings-btn"
                onClick={() => setSettingsOpen(true)}
                className="w-[48px] h-[48px] sm:w-[52px] sm:h-[52px] btn-golden-square flex items-center justify-center shrink-0"
                title={t.settings}
                aria-label={t.settings}
              >
                <SolidSettingsIcon className="w-7 h-7" color="#A83800" />
              </button>

              {save.noAds || save.vip ? (
                <button
                  onClick={() => openModal('vip')}
                  className="px-2.5 h-[40px] btn-golden-square font-black text-xs flex items-center gap-1 shrink-0 text-[#A83800]"
                >
                  <Crown className="w-4 h-4 text-[#A83800]" />
                  <span>{save.vip ? 'VIP ★' : 'NO ADS'}</span>
                </button>
              ) : (
                <button
                  id="no-ads-top-btn"
                  onClick={() => openModal('vip')}
                  className="px-2 sm:px-3 h-[40px] rounded-[12px] btn-3d btn-3d-red font-black text-[11px] sm:text-xs flex items-center gap-1 shrink-0"
                  title={isAr ? 'إزالة الإعلانات' : 'Remove Ads'}
                >
                  <Ban className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={2.8} />
                  <span className="whitespace-nowrap">{isAr ? 'بلا إعلانات' : 'NO ADS'}</span>
                </button>
              )}
            </div>

            {/* Right/End Crisp Gold & Gems Counters with Golden-Orange (+) Buttons */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              <div
                onClick={() => openStoreModal('gold')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openStoreModal('gold')}
                className={`cursor-pointer flex items-center gap-1 ps-2 pe-0.5 py-0.5 rounded-full border-2 ${
                  isDark
                    ? 'bg-[#192238] border-[#FFE033] text-[#FFE033]'
                    : 'bg-amber-50 border-amber-500 text-amber-900'
                }`}
              >
                <span className="text-sm sm:text-lg leading-none">🪙</span>
                <span className="font-mono font-black text-xs sm:text-base leading-none">
                  {save.coins.toLocaleString()}
                </span>
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full btn-golden-square !rounded-full !border-b-2 flex items-center justify-center shrink-0">
                  <Plus className="w-3.5 h-3.5 text-[#A83800]" strokeWidth={3.5} />
                </span>
              </div>

              <div
                onClick={() => openStoreModal('deals')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && openStoreModal('deals')}
                className={`cursor-pointer flex items-center gap-1 ps-2 pe-0.5 py-0.5 rounded-full border-2 ${
                  isDark
                    ? 'bg-[#192238] border-[#00D4FF] text-[#7CEEFF]'
                    : 'bg-sky-50 border-sky-500 text-sky-900'
                }`}
              >
                <span className="text-sm sm:text-lg leading-none">💎</span>
                <span className="font-mono font-black text-xs sm:text-base leading-none">
                  {save.gems.toLocaleString()}
                </span>
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full btn-golden-square !rounded-full !border-b-2 flex items-center justify-center shrink-0">
                  <Plus className="w-3.5 h-3.5 text-[#A83800]" strokeWidth={3.5} />
                </span>
              </div>
            </div>
          </header>
        )}

        {/* Active Base Screen */}
        {screen === 'play' ? <GamePlayView /> : <HomeHub />}

        {/* ===================================================================
            FIXED FULL-WIDTH BOTTOM GOLDEN-ORANGE DOCK (6 Crisp 52x52 Squares — Zero Blur!)
           =================================================================== */}
        {screen !== 'play' && (
          <nav
            id="bottom-nav-bar"
            className="fixed bottom-0 inset-x-0 w-full z-30 px-2 sm:px-4 md:px-6 pt-3 pb-2.5 brick-bar-strip border-t-2 border-[#FF8800]/65"
          >
            <div className="w-full max-w-2xl mx-auto flex items-center justify-between gap-1.5 sm:gap-2.5">
              {/* 1. Rescue Mode */}
              <button
                id="dock-rescue-btn"
                onClick={() => openModal('rescue')}
                className="relative w-[52px] h-[52px] sm:w-[58px] sm:h-[56px] btn-golden-square flex flex-col items-center justify-center gap-0.5 shrink-0"
              >
                <span className="absolute -top-2.5 inset-x-0 py-0.5 rounded-full bg-[#26140C] border border-[#FF7700] text-[8px] font-mono font-black text-[#FFE033] text-center leading-none">
                  {formatShortTimer(rescueSec)}
                </span>
                <SolidRescueIcon className="w-6 h-6 mt-0.5" color="#A83800" />
                <span className="text-[9px] font-black text-[#A83800] leading-tight whitespace-nowrap">
                  {t.rescue}
                </span>
              </button>

              {/* 2. Endless Mode ∞ */}
              <button
                id="dock-endless-btn"
                onClick={() => startGame('endless', 1)}
                className="relative w-[52px] h-[52px] sm:w-[58px] sm:h-[56px] btn-golden-square flex flex-col items-center justify-center gap-0.5 shrink-0"
              >
                <SolidInfinityIcon className="w-6 h-6" color="#A83800" />
                <span className="text-[9px] font-black text-[#A83800] leading-tight whitespace-nowrap">
                  {isAr ? 'لانهائي' : 'Endless'}
                </span>
              </button>

              {/* 3. Full-Screen 5-Tab Store */}
              <button
                id="dock-store-btn"
                onClick={() => openStoreModal('daily')}
                className={`relative w-[52px] h-[52px] sm:w-[58px] sm:h-[56px] btn-golden-square flex flex-col items-center justify-center gap-0.5 shrink-0 ${
                  storeModalTab && storeModalTab !== 'balls' ? 'ring-2 ring-white' : ''
                }`}
              >
                {freeStoreReady && (
                  <span className="absolute -top-2.5 inset-x-0.5 py-0.5 rounded-full bg-[#DC2626] border border-[#FFE033] text-[8.5px] font-black text-white text-center leading-none">
                    {isAr ? 'مجاناً' : 'FREE'}
                  </span>
                )}
                <SolidStoreIcon className="w-6 h-6" color="#A83800" />
                <span className="text-[9px] font-black text-[#A83800] leading-tight whitespace-nowrap">
                  {t.store}
                </span>
              </button>

              {/* 4. Ball & Gear Shop */}
              <button
                id="dock-shop-btn"
                onClick={() => openStoreModal('balls')}
                className={`relative w-[52px] h-[52px] sm:w-[58px] sm:h-[56px] btn-golden-square flex flex-col items-center justify-center gap-0.5 shrink-0 ${
                  storeModalTab === 'balls' ? 'ring-2 ring-white' : ''
                }`}
              >
                <SolidBallShopIcon className="w-6 h-6" color="#A83800" />
                <span className="text-[9px] font-black text-[#A83800] leading-tight whitespace-nowrap">
                  {isAr ? 'الكور' : 'Balls'}
                </span>
              </button>

              {/* 5. Share Game */}
              <button
                id="dock-share-btn"
                onClick={shareGame}
                className="relative w-[52px] h-[52px] sm:w-[58px] sm:h-[56px] btn-golden-square flex flex-col items-center justify-center gap-0.5 shrink-0"
              >
                <SolidShareIcon className="w-6 h-6" color="#A83800" />
                <span className="text-[9px] font-black text-[#A83800] leading-tight whitespace-nowrap">
                  {t.share}
                </span>
              </button>

              {/* 6. More Modes */}
              <button
                id="dock-more-btn"
                onClick={() => openModal('more')}
                className="relative w-[52px] h-[52px] sm:w-[58px] sm:h-[56px] btn-golden-square flex flex-col items-center justify-center gap-0.5 shrink-0"
              >
                {hasMoreBadge && (
                  <span className="absolute -top-1.5 -end-1 w-4 h-4 rounded-full bg-[#DC2626] border border-[#FFE033] text-[10px] font-black text-white flex items-center justify-center">
                    !
                  </span>
                )}
                <SolidMoreGridIcon className="w-6 h-6" color="#A83800" />
                <span className="text-[9px] font-black text-[#A83800] leading-tight whitespace-nowrap">
                  {t.more}
                </span>
              </button>
            </div>
          </nav>
        )}

        {/* Full-Screen 5-Tab Glossy Arcade Store Modal */}
        <StoreModal />

        {/* All Glossy Arcade Side Modals */}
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
            <div className="px-4 py-2.5 rounded-2xl bg-[#4DFF91] border-2 border-[#052E16] text-[#052E16] font-black text-sm  text-center">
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
