import React, { useEffect } from 'react';
import {
  Home,
  Grid,
  Sparkles,
  ShoppingBag,
  Disc,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Settings,
  Globe,
} from 'lucide-react';
import { GameProvider, useGame } from './context/GameContext';
import HomeHub from './components/HomeHub';
import StagesView from './components/StagesView';
import GamePlayView from './components/GamePlayView';
import BallShopView from './components/BallShopView';
import StoreVipView from './components/StoreVipView';
import DailySpinView from './components/DailySpinView';
import RewardedAdModal from './components/RewardedAdModal';
import SettingsModal from './components/SettingsModal';
import { soundEngine } from './services/soundEngine';

function GameShell() {
  const {
    save,
    t,
    screen,
    navigate,
    toggleTheme,
    toggleLang,
    toggleSound,
    setSettingsOpen,
    toast,
  } = useGame();

  const isDark = save.theme === 'dark';

  // Unlock Web Audio & Ambient Music gracefully on first player tap
  useEffect(() => {
    const unlock = () => {
      soundEngine.ensureContext();
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  return (
    <div
      className={`h-full w-full flex justify-center transition-colors duration-300 ${
        isDark ? 'bg-[#121929] text-white' : 'bg-[#EAE3D2] text-[#182234]'
      }`}
    >
      <div
        className={`w-full max-w-[460px] h-full flex flex-col relative overflow-hidden shadow-2xl ${
          isDark ? 'bg-[#1B2438]' : 'bg-[#FAF7F0]'
        }`}
      >
        {/* Crisp High-Contrast Top Currency & Pro Settings Bar */}
        {screen !== 'play' && (
          <header
            className={`px-3.5 py-3 border-b flex items-center justify-between gap-2 shrink-0 ${
              isDark ? 'bg-[#1B2438] border-white/10' : 'bg-[#FAF7F0] border-slate-300/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('store')}
                className={`px-3 py-1.5 rounded-full border text-sm font-black font-mono flex items-center gap-1.5 shadow-sm ${
                  isDark ? 'bg-[#263450] border-white/15 text-[#FFD45C]' : 'bg-white border-slate-300 text-amber-700'
                }`}
              >
                <span>🪙</span>
                <span>{save.coins.toLocaleString()}</span>
              </button>
              <button
                onClick={() => navigate('store')}
                className={`px-3 py-1.5 rounded-full border text-sm font-black font-mono flex items-center gap-1.5 shadow-sm ${
                  isDark ? 'bg-[#263450] border-white/15 text-[#C7B6FF]' : 'bg-white border-slate-300 text-indigo-700'
                }`}
              >
                <span>💎</span>
                <span>{save.gems.toLocaleString()}</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={toggleSound}
                className={`p-2 rounded-xl border ${isDark ? 'bg-[#263450] border-white/15' : 'bg-white border-slate-300'}`}
                title="Sound"
                aria-label="Sound"
              >
                {save.soundEnabled && (save.sfxVolume ?? 0.85) > 0 ? (
                  <Volume2 className="w-4 h-4 text-[#43E6BA]" />
                ) : (
                  <VolumeX className="w-4 h-4 opacity-50" />
                )}
              </button>
              <button
                onClick={toggleTheme}
                className={`p-2 rounded-xl border ${isDark ? 'bg-[#263450] border-white/15' : 'bg-white border-slate-300'}`}
                title={isDark ? t.cozyLight : t.cozyDark}
                aria-label="Theme"
              >
                {isDark ? <Sun className="w-4 h-4 text-[#FFD45C]" /> : <Moon className="w-4 h-4 text-[#6F54E8]" />}
              </button>
              <button
                onClick={toggleLang}
                className={`px-2.5 py-1.5 rounded-xl border text-xs font-black flex items-center gap-1 ${
                  isDark ? 'bg-[#263450] border-white/15' : 'bg-white border-slate-300'
                }`}
                aria-label="Language"
              >
                <Globe className="w-3.5 h-3.5 text-[#43E6BA]" />
                <span>{save.lang === 'ar' ? 'EN' : 'ع'}</span>
              </button>
              <button
                id="open-settings-btn"
                onClick={() => setSettingsOpen(true)}
                className={`p-2 rounded-xl border ${isDark ? 'bg-[#263450] border-white/15 text-[#FFAC63]' : 'bg-white border-slate-300 text-slate-700'} active:scale-95 transition`}
                title={t.settings}
                aria-label={t.settings}
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          </header>
        )}

        {/* Active Screen */}
        {screen === 'play' && <GamePlayView />}
        {screen === 'home' && <HomeHub />}
        {screen === 'stages' && <StagesView />}
        {screen === 'shop' && <BallShopView />}
        {screen === 'store' && <StoreVipView />}
        {screen === 'spin' && <DailySpinView />}

        {/* Larger, Crisp Bottom Navigation Bar */}
        {screen !== 'play' && (
          <nav
            className={`absolute bottom-0 inset-x-0 px-2 py-2.5 border-t grid grid-cols-5 gap-1 backdrop-blur-md ${
              isDark ? 'bg-[#1D273D]/95 border-white/15' : 'bg-white/95 border-slate-300'
            }`}
          >
            {[
              { id: 'home', icon: Home, label: t.home },
              { id: 'stages', icon: Grid, label: t.stages },
              { id: 'shop', icon: Sparkles, label: t.shop },
              { id: 'store', icon: ShoppingBag, label: t.store },
              { id: 'spin', icon: Disc, label: t.spin },
            ].map((item) => {
              const Icon = item.icon;
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`flex flex-col items-center justify-center py-1.5 rounded-2xl transition ${
                    active ? 'bg-[#43E6BA]/25 text-[#43E6BA]' : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  <Icon className="w-5 h-5 mb-0.5" strokeWidth={2.3} />
                  <span className="text-[11px] font-black truncate max-w-full">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Pro Settings Modal */}
        <SettingsModal />

        {/* Full-Screen 15s Mandatory Rewarded Video Ad Player */}
        <RewardedAdModal />

        {/* Crisp Toast Notification */}
        {toast && (
          <div className="pointer-events-none absolute top-16 inset-x-4 z-50 flex justify-center animate-gentle-pop">
            <div className="px-4 py-2.5 rounded-2xl bg-[#43E6BA] text-[#0B241D] font-black text-sm shadow-xl text-center">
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
