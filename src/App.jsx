import React from 'react';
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
  Vibrate,
  Globe,
} from 'lucide-react';
import { GameProvider, useGame } from './context/GameContext';
import HomeHub from './components/HomeHub';
import StagesView from './components/StagesView';
import GamePlayView from './components/GamePlayView';
import BallShopView from './components/BallShopView';
import StoreVipView from './components/StoreVipView';
import DailySpinView from './components/DailySpinView';

function GameShell() {
  const {
    save,
    t,
    screen,
    navigate,
    toggleTheme,
    toggleLang,
    toggleSound,
    toggleHaptics,
    toast,
  } = useGame();

  const isDark = save.theme === 'dark';

  return (
    <div
      className={`h-full w-full flex justify-center transition-colors duration-300 ${
        isDark ? 'bg-[#10141D] text-[#F3F1EC]' : 'bg-[#E5DEC9] text-[#232B3B]'
      }`}
    >
      {/* Portrait-Locked Mobile Frame (Edge-to-Edge on Mobile, Centered Handheld on Desktop) */}
      <div
        className={`w-full max-w-[460px] h-full flex flex-col relative overflow-hidden shadow-2xl ${
          isDark ? 'bg-[#161B26]' : 'bg-[#F5F1E8]'
        }`}
      >
        {/* Top Currency & Cozy Controls Bar (hidden during active gameplay for max canvas height) */}
        {screen !== 'play' && (
          <header
            className={`px-3.5 py-2.5 border-b flex items-center justify-between gap-2 shrink-0 ${
              isDark ? 'bg-[#161B26] border-white/5' : 'bg-[#F5F1E8] border-slate-300/60'
            }`}
          >
            {/* Coins & Gems */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => navigate('store')}
                className={`px-2.5 py-1 rounded-full border text-xs font-black font-mono flex items-center gap-1 ${
                  isDark ? 'bg-[#1E2536] border-white/10 text-[#F6D582]' : 'bg-white border-slate-200 text-amber-700'
                }`}
              >
                <span>🪙</span>
                <span>{save.coins.toLocaleString()}</span>
              </button>
              <button
                onClick={() => navigate('store')}
                className={`px-2.5 py-1 rounded-full border text-xs font-black font-mono flex items-center gap-1 ${
                  isDark ? 'bg-[#1E2536] border-white/10 text-[#A99BE8]' : 'bg-white border-slate-200 text-indigo-700'
                }`}
              >
                <span>💎</span>
                <span>{save.gems.toLocaleString()}</span>
              </button>
            </div>

            {/* Audio, Haptics, Cozy Theme & AR/EN Toggles */}
            <div className="flex items-center gap-1">
              <button
                onClick={toggleSound}
                className={`p-1.5 rounded-xl border ${isDark ? 'bg-[#1E2536] border-white/10' : 'bg-white border-slate-200'}`}
                title="Sound"
              >
                {save.soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#7CCBB3]" /> : <VolumeX className="w-3.5 h-3.5 opacity-45" />}
              </button>
              <button
                onClick={toggleHaptics}
                className={`p-1.5 rounded-xl border ${isDark ? 'bg-[#1E2536] border-white/10' : 'bg-white border-slate-200'}`}
                title="Vibration"
              >
                <Vibrate className={`w-3.5 h-3.5 ${save.hapticsEnabled ? 'text-[#F2B28C]' : 'opacity-40'}`} />
              </button>
              <button
                onClick={toggleTheme}
                className={`p-1.5 rounded-xl border ${isDark ? 'bg-[#1E2536] border-white/10' : 'bg-white border-slate-200'}`}
                title={isDark ? t.cozyLight : t.cozyDark}
              >
                {isDark ? <Sun className="w-3.5 h-3.5 text-[#F6D582]" /> : <Moon className="w-3.5 h-3.5 text-[#6972B9]" />}
              </button>
              <button
                onClick={toggleLang}
                className={`px-2 py-1 rounded-xl border text-[11px] font-black flex items-center gap-1 ${
                  isDark ? 'bg-[#1E2536] border-white/10' : 'bg-white border-slate-200'
                }`}
              >
                <Globe className="w-3 h-3 text-[#7CCBB3]" />
                <span>{save.lang === 'ar' ? 'EN' : 'ع'}</span>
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

        {/* Bottom Navigation Bar (shown on menu screens) */}
        {screen !== 'play' && (
          <nav
            className={`absolute bottom-0 inset-x-0 px-2 py-2 border-t grid grid-cols-5 gap-1 backdrop-blur-md ${
              isDark ? 'bg-[#1A202E]/95 border-white/10' : 'bg-white/95 border-slate-200'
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
                    active ? 'bg-[#7CCBB3]/20 text-[#7CCBB3]' : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-0.5" />
                  <span className="text-[10px] font-extrabold truncate max-w-full">{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Cozy Toast Notification */}
        {toast && (
          <div className="pointer-events-none absolute top-14 inset-x-4 z-50 flex justify-center animate-gentle-pop">
            <div className="px-4 py-2 rounded-2xl bg-[#7CCBB3] text-[#14231F] font-black text-xs shadow-xl text-center">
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
