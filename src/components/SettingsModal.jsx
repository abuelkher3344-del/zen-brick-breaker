import React from 'react';
import {
  X,
  Settings,
  Volume2,
  VolumeX,
  Music,
  Vibrate,
  Crosshair,
  Sparkles,
  Sun,
  Moon,
  Globe,
  Sliders,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { soundEngine } from '../services/soundEngine';

export default function SettingsModal() {
  const { save, settingsOpen, setSettingsOpen, updateSettings, toggleTheme, toggleLang } = useGame();
  if (!settingsOpen) return null;

  const isDark = save.theme === 'dark';
  const isAr = save.lang === 'ar';

  const cardBg = isDark
    ? 'bg-[#1D273D] border-white/15 text-white'
    : 'bg-[#FAF7F0] border-slate-300 text-[#182234]';
  const sectionBg = isDark ? 'bg-[#263450] border-white/10' : 'bg-white border-slate-200';

  const hapticOptions = [
    { id: 'off', ar: 'إيقاف', en: 'Off' },
    { id: 'light', ar: 'خفيف', en: 'Light' },
    { id: 'medium', ar: 'متوسط', en: 'Medium' },
    { id: 'strong', ar: 'قوي', en: 'Strong' },
  ];

  const sensitivityOptions = [
    { id: 'normal', ar: 'عادي', en: 'Normal' },
    { id: 'precise', ar: 'دقيق', en: 'Precise' },
    { id: 'ultra', ar: 'فائق الدقة', en: 'Ultra' },
  ];

  const aimModeOptions = [
    { id: 'hybrid', ar: 'ذكي (أمامي + خلفي)', en: 'Smart (Both)' },
    { id: 'forward', ar: 'توجيه مباشر', en: 'Push Aim' },
    { id: 'slingshot', ar: 'سحب للخلف', en: 'Pull Back' },
  ];

  const graphicsOptions = [
    { id: 'high', ar: 'عالية', en: 'High' },
    { id: 'medium', ar: 'متوسطة', en: 'Medium' },
    { id: 'low', ar: 'توفير البطارية', en: 'Battery' },
  ];

  const sfxPct = Math.round((save.sfxVolume ?? 0.85) * 100);
  const musicPct = Math.round((save.musicVolume ?? 0.35) * 100);

  return (
    <div
      id="pro-settings-modal"
      className="absolute inset-0 z-50 bg-[#0A101E]/80 backdrop-blur-md flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setSettingsOpen(false);
      }}
    >
      <div className={`w-full max-w-md md:max-w-lg max-h-[88%] flex flex-col rounded-3xl border-2 shadow-2xl overflow-hidden animate-gentle-pop ${cardBg}`}>
        {/* Modal Header */}
        <div className={`px-5 py-4 border-b flex items-center justify-between shrink-0 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#43E6BA]/20 text-[#43E6BA] flex items-center justify-center">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black leading-tight">
                {isAr ? 'إعدادات اللعب الاحترافية' : 'Pro Game Settings'}
              </h3>
              <p className="text-[11px] font-bold opacity-70">
                {isAr ? 'الصوتيات • الاهتزاز • التصويب • الرسومات' : 'Audio • Haptics • Aiming • Graphics'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setSettingsOpen(false)}
            className={`p-2 rounded-xl border ${sectionBg} active:scale-95 transition`}
            aria-label="Close Settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Controls */}
        <div className="cozy-scroll flex-1 p-4 space-y-3.5">
          {/* 1. Separate SFX Volume */}
          <div className={`p-3.5 rounded-2xl border space-y-2.5 ${sectionBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black flex items-center gap-2">
                {sfxPct > 0 ? <Volume2 className="w-4 h-4 text-[#43E6BA]" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
                <span>{isAr ? 'صوت المؤثرات (SFX)' : 'Sound Effects (SFX)'}</span>
              </span>
              <span className="text-xs font-mono font-black text-[#43E6BA]">{sfxPct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={sfxPct}
              onChange={(e) => {
                const v = Number(e.target.value) / 100;
                updateSettings({ sfxVolume: v, soundEnabled: v > 0 || (save.musicVolume ?? 0) > 0 });
              }}
              onPointerUp={() => {
                soundEngine.ensureContext();
                soundEngine.playBrickHit(4);
              }}
              className="w-full accent-[#43E6BA] cursor-pointer"
            />
          </div>

          {/* 2. Separate Music Volume */}
          <div className={`p-3.5 rounded-2xl border space-y-2.5 ${sectionBg}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-black flex items-center gap-2">
                <Music className={`w-4 h-4 ${musicPct > 0 ? 'text-[#A88FFF]' : 'opacity-45'}`} />
                <span>{isAr ? 'صوت الموسيقى الهادئة' : 'Ambient Music'}</span>
              </span>
              <span className="text-xs font-mono font-black text-[#A88FFF]">{musicPct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={musicPct}
              onChange={(e) => {
                const v = Number(e.target.value) / 100;
                soundEngine.ensureContext();
                updateSettings({ musicVolume: v, soundEnabled: v > 0 || (save.sfxVolume ?? 0) > 0 });
              }}
              className="w-full accent-[#A88FFF] cursor-pointer"
            />
          </div>

          {/* 3. Haptic Feedback Strength */}
          <div className={`p-3.5 rounded-2xl border space-y-2.5 ${sectionBg}`}>
            <div className="text-xs font-black flex items-center gap-2">
              <Vibrate className="w-4 h-4 text-[#FFAC63]" />
              <span>{isAr ? 'قوة الاهتزاز (Haptic Feedback)' : 'Haptic Feedback Strength'}</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {hapticOptions.map((opt) => {
                const active = (save.hapticStrength || 'medium') === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => {
                      updateSettings({ hapticStrength: opt.id, hapticsEnabled: opt.id !== 'off' });
                      soundEngine.configure({ hapticStrength: opt.id });
                      if (opt.id !== 'off') soundEngine.vibrate(14);
                    }}
                    className={`py-2 px-1 rounded-xl text-[11px] font-black transition ${
                      active
                        ? 'bg-[#FFAC63] text-[#261206] shadow-sm'
                        : isDark
                        ? 'bg-white/8 text-slate-300 hover:bg-white/15'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {isAr ? opt.ar : opt.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Aiming Sensitivity + Control Style */}
          <div className={`p-3.5 rounded-2xl border space-y-3 ${sectionBg}`}>
            <div className="space-y-2">
              <div className="text-xs font-black flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-[#58C8FF]" />
                <span>{isAr ? 'حساسية خط التصويب' : 'Aim Line Sensitivity'}</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {sensitivityOptions.map((opt) => {
                  const active = (save.aimSensitivity || 'precise') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => updateSettings({ aimSensitivity: opt.id })}
                      className={`py-2 px-1.5 rounded-xl text-[11px] font-black transition ${
                        active
                          ? 'bg-[#58C8FF] text-[#0A1E33] shadow-sm'
                          : isDark
                          ? 'bg-white/8 text-slate-300 hover:bg-white/15'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isAr ? opt.ar : opt.en}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-1 border-t border-white/10">
              <div className="text-xs font-black flex items-center gap-2">
                <Sliders className="w-4 h-4 text-[#43E6BA]" />
                <span>{isAr ? 'طريقة سحب التصويب' : 'Aiming Drag Mode'}</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {aimModeOptions.map((opt) => {
                  const active = (save.aimControlMode || 'hybrid') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => updateSettings({ aimControlMode: opt.id })}
                      className={`py-2 px-1 rounded-xl text-[10.5px] font-black transition ${
                        active
                          ? 'bg-[#43E6BA] text-[#0B241D] shadow-sm'
                          : isDark
                          ? 'bg-white/8 text-slate-300 hover:bg-white/15'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isAr ? opt.ar : opt.en}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 5. Graphics Quality */}
          <div className={`p-3.5 rounded-2xl border space-y-2.5 ${sectionBg}`}>
            <div className="text-xs font-black flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FFD45C]" />
              <span>{isAr ? 'جودة الرسومات والمؤثرات' : 'Graphics & Effects Quality'}</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {graphicsOptions.map((opt) => {
                const active = (save.graphicsQuality || 'high') === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => updateSettings({ graphicsQuality: opt.id })}
                    className={`py-2 px-1.5 rounded-xl text-[11px] font-black transition ${
                      active
                        ? 'bg-[#FFD45C] text-[#2A1B04] shadow-sm'
                        : isDark
                        ? 'bg-white/8 text-slate-300 hover:bg-white/15'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {isAr ? opt.ar : opt.en}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Theme & Language Row */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={toggleTheme}
              className={`py-2.5 px-3 rounded-2xl border text-xs font-black flex items-center justify-center gap-2 active:scale-95 transition ${sectionBg}`}
            >
              {isDark ? <Sun className="w-4 h-4 text-[#FFD45C]" /> : <Moon className="w-4 h-4 text-[#6F54E8]" />}
              <span>{isDark ? (isAr ? 'الوضع النهاري' : 'Light Mode') : isAr ? 'الوضع الليلي' : 'Dark Mode'}</span>
            </button>
            <button
              onClick={toggleLang}
              className={`py-2.5 px-3 rounded-2xl border text-xs font-black flex items-center justify-center gap-2 active:scale-95 transition ${sectionBg}`}
            >
              <Globe className="w-4 h-4 text-[#43E6BA]" />
              <span>{isAr ? 'English' : 'العربية'}</span>
            </button>
          </div>
        </div>

        {/* Done Button */}
        <div className={`p-3.5 border-t shrink-0 ${isDark ? 'border-white/10' : 'border-slate-200'}`}>
          <button
            onClick={() => setSettingsOpen(false)}
            className="w-full py-3 rounded-2xl bg-[#43E6BA] text-[#0B241D] font-black text-sm shadow-lg active:scale-95 transition"
          >
            {isAr ? 'حفظ وإغلاق' : 'Save & Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
