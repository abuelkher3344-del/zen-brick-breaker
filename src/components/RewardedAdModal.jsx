import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  X,
  ShieldCheck,
  Volume2,
  VolumeX,
  AlertTriangle,
  Sparkles,
  Tv,
  Lock,
} from 'lucide-react';
import { useGame } from '../context/GameContext';
import { MONETIZATION_CONFIG, isConfiguredAdMobUnitId } from '../monetization-config';
import { soundEngine } from '../services/soundEngine';

const AD_SCENES = [
  {
    badgeAr: 'إعلان مكافآت مموّل',
    badgeEn: 'Sponsored Rewarded Video',
    titleAr: 'قوة التصويب الاحترافي 🎯',
    titleEn: 'Master Precision Ricochets 🎯',
    subAr: 'استخدم الانعكاسات المزدوجة لتحطيم صفوف الطوب والزعماء بضربة واحدة!',
    subEn: 'Use double-bounce trajectories to crush boss shields in a single volley!',
    accentFrom: '#1D4ED8',
    accentTo: '#0F766E',
    icon: '🎯',
  },
  {
    badgeAr: 'تطوير المهارات',
    badgeEn: 'Pro Power-Up Showcase',
    titleAr: 'ليزر متقاطع + مضاعفة الكرات ⚡',
    titleEn: 'Cross Laser + 2× Ball Storm ⚡',
    subAr: 'اجمع العملات والجواهر لترقية قوة الكرة وفتح 16 تصميماً فريداً.',
    subEn: 'Collect coins and gems to upgrade ball power and unlock 16 matte skins.',
    accentFrom: '#6D28D9',
    accentTo: '#BE185D',
    icon: '⚡',
  },
  {
    badgeAr: 'تحدي الزعماء 👑',
    badgeEn: 'Epic Boss Arena 👑',
    titleAr: 'اهزم الزعيم كل 10 مراحل!',
    titleEn: 'Defeat the Boss Every 10 Stages!',
    subAr: 'مكافآت ضخمة من الجواهر والعملات بانتظارك عند إتمام المشاهدة بالكامل.',
    subEn: 'Massive coin & gem chests unlock the moment your video finishes.',
    accentFrom: '#B45309',
    accentTo: '#047857',
    icon: '👑',
  },
];

export default function RewardedAdModal() {
  const { save, adModal, setAdModal, showToast } = useGame();
  const totalSeconds = adModal?.durationSeconds || MONETIZATION_CONFIG.adMob.mandatoryWatchSeconds || 15;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [muted, setMuted] = useState(false);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  const completedChimePlayed = useRef(false);
  const isAr = save.lang === 'ar';

  useEffect(() => {
    if (!adModal) return;
    setSecondsLeft(totalSeconds);
    setShowQuitConfirm(false);
    completedChimePlayed.current = false;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [adModal, totalSeconds]);

  useEffect(() => {
    if (!adModal) return;
    if (secondsLeft === 0 && !completedChimePlayed.current) {
      completedChimePlayed.current = true;
      if (!muted) soundEngine.playPickup();
    }
  }, [adModal, secondsLeft, muted]);

  if (!adModal) return null;

  const elapsed = totalSeconds - secondsLeft;
  const pct = Math.min(100, Math.round((elapsed / totalSeconds) * 100));
  const sceneIdx = Math.min(AD_SCENES.length - 1, Math.floor((elapsed / totalSeconds) * AD_SCENES.length));
  const scene = AD_SCENES[sceneIdx];
  const adCompleted = secondsLeft === 0;
  const adUnitId = adModal.adUnitId || MONETIZATION_CONFIG.adMob.rewardedAdUnitId;
  const isLiveAdMobId = isConfiguredAdMobUnitId(adUnitId);

  const handleCloseTap = () => {
    if (adCompleted) {
      adModal.onGrant();
      return;
    }
    setShowQuitConfirm(true);
  };

  const handleAbandonAd = () => {
    setShowQuitConfirm(false);
    setAdModal(null);
    showToast(
      isAr
        ? 'تم إغلاق الإعلان مبكراً — لم تُمنح المكافأة.'
        : 'Ad closed early — no reward granted.'
    );
  };

  // Circular countdown ring metrics
  const radius = 19;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - elapsed / totalSeconds);

  return (
    <div
      id="rewarded-ad-player"
      className="absolute inset-0 z-50 bg-[#060A13] text-white flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Top Ad Player Control Bar */}
      <div className="px-4 pt-4 pb-3 flex items-center justify-between gap-2 bg-gradient-to-b from-black/85 to-transparent z-20">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFD45C] text-[#1A1202] text-[11px] font-black tracking-wide">
            <Tv className="w-3.5 h-3.5" />
            <span>AD</span>
          </span>
          <span className="text-xs font-extrabold text-slate-200">
            {adCompleted
              ? isAr
                ? '✓ اكتمل الإعلان — المكافأة جاهزة!'
                : '✓ Reward Granted Ready!'
              : isAr
              ? `المكافأة بعد ${secondsLeft} ثانية`
              : `Reward in ${secondsLeft}s`}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setMuted((m) => !m)}
            className="p-2 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 transition"
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-[#43E6BA]" />}
          </button>

          {/* Countdown Ring / Close Button */}
          <button
            onClick={handleCloseTap}
            className="relative w-11 h-11 rounded-full bg-black/65 border border-white/20 flex items-center justify-center active:scale-95 transition"
            aria-label="Close Ad"
          >
            <svg className="w-11 h-11 -rotate-90 absolute inset-0" viewBox="0 0 44 44">
              <circle cx="22" cy="22" r={radius} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="3" />
              <circle
                cx="22"
                cy="22"
                r={radius}
                fill="none"
                stroke={adCompleted ? '#43E6BA' : '#FFD45C'}
                strokeWidth="3"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 0.9s linear' }}
              />
            </svg>
            {adCompleted ? (
              <X className="w-5 h-5 text-[#43E6BA]" strokeWidth={2.8} />
            ) : (
              <span className="text-xs font-black font-mono text-[#FFD45C]">{secondsLeft}</span>
            )}
          </button>
        </div>
      </div>

      {/* Full-Screen Animated Video Ad Showcase Stage */}
      <div className="flex-1 px-5 py-3 flex flex-col items-center justify-center relative">
        <div
          className="w-full max-w-md md:max-w-lg rounded-[28px] p-6 md:p-8 border border-white/20 shadow-2xl relative overflow-hidden text-center space-y-4 transition-all duration-700"
          style={{
            background: `linear-gradient(145deg, ${scene.accentFrom}, ${scene.accentTo})`,
          }}
        >
          {/* Ambient Animated Glow Orbs */}
          <div className="pointer-events-none absolute -top-12 -end-12 w-36 h-36 rounded-full bg-white/15 blur-2xl animate-pulse" />
          <div className="pointer-events-none absolute -bottom-12 -start-12 w-36 h-36 rounded-full bg-[#FFD45C]/25 blur-2xl animate-pulse" />

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/35 border border-white/20 text-[11px] font-black text-white/95">
            <ShieldCheck className="w-3.5 h-3.5 text-[#43E6BA]" />
            <span>{isAr ? scene.badgeAr : scene.badgeEn}</span>
          </div>

          <div className="w-24 h-24 mx-auto rounded-3xl bg-white/15 backdrop-blur-md border-2 border-white/30 flex items-center justify-center text-5xl shadow-xl">
            {scene.icon}
          </div>

          <div className="space-y-1.5">
            <h3 className="text-xl font-black leading-snug text-white drop-shadow">
              {isAr ? scene.titleAr : scene.titleEn}
            </h3>
            <p className="text-xs sm:text-sm font-bold text-white/90 leading-relaxed">
              {isAr ? scene.subAr : scene.subEn}
            </p>
          </div>

          {/* Scene Step Dots */}
          <div className="flex items-center justify-center gap-2 pt-1">
            {AD_SCENES.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  i === sceneIdx ? 'w-7 bg-[#FFD45C]' : i < sceneIdx ? 'w-3 bg-[#43E6BA]' : 'w-2 bg-white/30'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Reward Summary Card */}
        <div className="mt-4 w-full max-w-md md:max-w-lg rounded-2xl bg-[#162033] border border-white/15 p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#FFD45C]/20 border border-[#FFD45C]/45 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-[#FFD45C]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] font-bold text-slate-400">
              {isAr ? 'المكافأة المضمونة بعد انتهاء الإعلان:' : 'Guaranteed Reward on Completion:'}
            </div>
            <div className="text-sm font-black text-white leading-snug mt-0.5">{adModal.label}</div>
          </div>
        </div>

        <div className="mt-2 text-[10px] font-mono text-slate-500 text-center">
          Google AdMob Rewarded ID: {isLiveAdMobId ? adUnitId : 'Ready (monetization-config.js)'}
        </div>
      </div>

      {/* Bottom Mandatory Progress Bar & Locked/Unlocked Claim CTA */}
      <div className="px-5 pb-6 pt-3 bg-gradient-to-t from-black/95 via-[#0B1220]/95 to-transparent space-y-3 z-20">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-black">
            <span className="text-slate-300">
              {adCompleted
                ? isAr
                  ? 'اكتملت المشاهدة الإلزامية (100%)'
                  : 'Mandatory View Completed (100%)'
                : isAr
                ? `جاري عرض الإعلان... متبقي ${secondsLeft} ثانية`
                : `Playing Rewarded Ad... ${secondsLeft}s remaining`}
            </span>
            <span className="font-mono text-[#FFD45C]">{pct}%</span>
          </div>
          <div className="w-full h-3 rounded-full bg-white/15 overflow-hidden border border-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#FFD45C] via-[#FFAC63] to-[#43E6BA] transition-all duration-700"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>
        </div>

        <button
          disabled={!adCompleted}
          onClick={() => adModal.onGrant()}
          className={`w-full py-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 shadow-xl transition ${
            adCompleted
              ? 'bg-gradient-to-l from-[#43E6BA] to-[#1EC79A] text-[#0B241D] active:scale-95'
              : 'bg-white/10 text-slate-400 border border-white/15 cursor-not-allowed'
          }`}
        >
          {adCompleted ? (
            <>
              <CheckCircle2 className="w-5 h-5" />
              <span>{isAr ? 'استلام المكافأة الآن' : 'Claim Reward Now'}</span>
            </>
          ) : (
            <>
              <Lock className="w-4 h-4" />
              <span>
                {isAr
                  ? `انتظر ${secondsLeft} ثانية لفتح المكافأة...`
                  : `Wait ${secondsLeft}s to unlock reward...`}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Early Exit Warning Overlay (Strictly No Reward if Closed Early!) */}
      {showQuitConfirm && !adCompleted && (
        <div className="absolute inset-0 z-30 bg-black/85 backdrop-blur-md flex items-center justify-center p-5">
          <div className="w-full max-w-xs rounded-3xl bg-[#1F2A40] border-2 border-rose-400/50 p-5 text-center space-y-4 shadow-2xl animate-gentle-pop">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h4 className="text-base font-black text-white">
                {isAr ? 'إغلاق الإعلان قبل الانتهاء؟' : 'Close Ad Early?'}
              </h4>
              <p className="text-xs font-semibold text-slate-300 leading-relaxed">
                {isAr
                  ? `إذا أغلقت الإعلان الآن فلن تحصل على المكافأة! متبقي ${secondsLeft} ثانية فقط.`
                  : `You will lose your reward if you close now! Only ${secondsLeft}s remaining.`}
              </p>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => setShowQuitConfirm(false)}
                className="w-full py-3 rounded-2xl bg-[#43E6BA] text-[#0B241D] font-black text-sm active:scale-95 transition"
              >
                {isAr ? 'متابعة المشاهدة واستلام المكافأة' : 'Resume Video for Reward'}
              </button>
              <button
                onClick={handleAbandonAd}
                className="w-full py-2.5 rounded-2xl bg-white/10 hover:bg-rose-500/25 text-rose-300 font-bold text-xs transition"
              >
                {isAr ? 'إغلاق بدون مكافأة' : 'Close Without Reward'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
