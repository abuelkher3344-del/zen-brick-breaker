import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  BALL_SKINS,
  DAILY_MISSIONS_TEMPLATE,
  TOTAL_STAGES,
  TEXT,
  getTodayDateKey,
} from '../data/gameCatalog';
import { MONETIZATION_CONFIG } from '../monetization-config';
import { soundEngine } from '../services/soundEngine';
import { launchRewardedAd } from '../services/adsService';
import { restoreGooglePlayPurchases } from '../services/billingService';

const SAVE_KEY = 'zbb_save_v2';

function createDefaultSave() {
  const eco = MONETIZATION_CONFIG.startingEconomy;
  return {
    coins: eco.coins, // 200 natural starting coins
    gems: eco.gems,   // 10 natural starting gems
    vip: false,       // Strictly locked until verified Google Play purchase
    unlockedSkins: ['neon_green'],
    equippedSkin: 'neon_green',
    ballPowerLevel: 1,
    starterBallsLevel: 1,
    maxUnlockedStage: 1,
    stageStars: {},
    endlessBest: 0,
    dailyCompletedDate: '',
    lastSpinDate: '',
    spinsUsedToday: 0,
    lastLoginDate: '',
    loginStreak: 0,
    boosters: { ...eco.boosters },
    missionsDate: getTodayDateKey(),
    missions: DAILY_MISSIONS_TEMPLATE.map((m) => ({ id: m.id, progress: 0, claimed: false })),
    theme: 'dark',
    lang: 'ar',
    soundEnabled: true,
    sfxVolume: 0.85,
    musicVolume: 0.35,
    hapticsEnabled: true,
    hapticStrength: 'medium', // off | light | medium | strong
    aimSensitivity: 'precise', // normal | precise | ultra
    aimControlMode: 'hybrid',  // hybrid | forward | slingshot
    graphicsQuality: 'high',   // high | medium | low
  };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw);
    const def = createDefaultSave();
    const today = getTodayDateKey();
    const missionsReset = parsed.missionsDate !== today;
    return {
      ...def,
      ...parsed,
      unlockedSkins: Array.from(new Set(['neon_green', ...(parsed.unlockedSkins || [])])),
      equippedSkin: parsed.equippedSkin === 'pearl' && (parsed.unlockedSkins || []).length <= 1 ? 'neon_green' : parsed.equippedSkin || 'neon_green',
      boosters: { ...def.boosters, ...(parsed.boosters || {}) },
      missionsDate: today,
      missions: missionsReset ? def.missions : parsed.missions || def.missions,
      spinsUsedToday: parsed.lastSpinDate === today ? parsed.spinsUsedToday || 0 : 0,
    };
  } catch {
    return createDefaultSave();
  }
}

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [save, setSave] = useState(loadSave);
  const [screen, setScreen] = useState(() => {
    const h = window.location.hash.replace('#', '').trim();
    if (['home', 'play', 'stages', 'shop', 'store', 'spin'].includes(h)) return h;
    if (['daily', 'endless', 'boss'].includes(h)) return 'play';
    return 'home';
  });
  const [playConfig, setPlayConfig] = useState(() => {
    const h = window.location.hash.replace('#', '').trim();
    if (h === 'daily') return { mode: 'daily', stageNum: 1, runId: 1 };
    if (h === 'endless') return { mode: 'endless', stageNum: 1, runId: 1 };
    if (h === 'boss') return { mode: 'stage', stageNum: 10, runId: 1 };
    return { mode: 'stage', stageNum: 1, runId: 1 };
  });
  const [toast, setToast] = useState(null);
  const [adModal, setAdModal] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Persist save to LocalStorage & sync sound/music/haptics/theme/RTL
  useEffect(() => {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {}
    soundEngine.configure({
      soundEnabled: save.soundEnabled,
      sfxVolume: save.sfxVolume ?? 0.85,
      musicVolume: save.musicVolume ?? 0.35,
      hapticStrength: save.hapticsEnabled === false ? 'off' : save.hapticStrength || 'medium',
    });
    document.documentElement.lang = save.lang;
    document.documentElement.dir = save.lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.classList.toggle('dark', save.theme === 'dark');
  }, [save]);

  // Silently verify Google Play VIP entitlements when running inside Play Store TWA
  useEffect(() => {
    restoreGooglePlayPurchases().then((res) => {
      if (!res.ok) return;
      const vipSku = MONETIZATION_CONFIG.googlePlayBilling.productIds.vipPass;
      if (res.purchases.some((p) => p.itemId === vipSku)) {
        setSave((prev) => {
          if (prev.vip) return prev;
          const nextSkins = [...prev.unlockedSkins];
          for (const s of BALL_SKINS) {
            if (s.vipOnly && !nextSkins.includes(s.id)) nextSkins.push(s.id);
          }
          return { ...prev, vip: true, unlockedSkins: nextSkins };
        });
      }
    });
  }, []);

  // Listen to hash changes (for shortcuts & screenshots)
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace('#', '').trim();
      if (h === 'daily') {
        setPlayConfig((p) => ({ mode: 'daily', stageNum: 1, runId: p.runId + 1 }));
        setScreen('play');
      } else if (h === 'endless') {
        setPlayConfig((p) => ({ mode: 'endless', stageNum: 1, runId: p.runId + 1 }));
        setScreen('play');
      } else if (h === 'boss') {
        setPlayConfig((p) => ({ mode: 'stage', stageNum: 10, runId: p.runId + 1 }));
        setScreen('play');
      } else if (h === 'play') {
        setPlayConfig((p) => ({ mode: 'stage', stageNum: p.stageNum || 1, runId: p.runId + 1 }));
        setScreen('play');
      } else if (['home', 'stages', 'shop', 'store', 'spin'].includes(h)) {
        setScreen(h);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const showToast = useCallback((msg) => {
    setToast({ id: Date.now(), msg });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const navigate = useCallback((nextScreen) => {
    setScreen(nextScreen);
    window.location.hash = nextScreen;
  }, []);

  const startGame = useCallback((mode, stageNum = 1) => {
    setPlayConfig((prev) => ({ mode, stageNum, runId: prev.runId + 1 }));
    setScreen('play');
    window.location.hash = mode === 'daily' ? 'daily' : mode === 'endless' ? 'endless' : 'play';
  }, []);

  const activeSkin = useMemo(
    () => BALL_SKINS.find((s) => s.id === save.equippedSkin) || BALL_SKINS[0],
    [save.equippedSkin]
  );

  const effectiveBallDamage = save.ballPowerLevel + (activeSkin?.bonusPower || 0);
  const effectiveStarterBalls = 10 + (save.starterBallsLevel - 1) * 2;

  const incrementMission = useCallback((missionId, delta = 1) => {
    setSave((prev) => ({
      ...prev,
      missions: prev.missions.map((m) =>
        m.id === missionId ? { ...m, progress: m.progress + delta } : m
      ),
    }));
  }, []);

  const addCurrency = useCallback((coins = 0, gems = 0) => {
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + coins,
      gems: prev.gems + gems,
    }));
  }, []);

  const completeStage = useCallback(({ stageNum, stars, isBoss, isDaily, score }) => {
    setSave((prev) => {
      const mult = prev.vip ? 2 : 1;
      const baseCoins = isDaily ? 250 : isBoss ? 320 : 80 + stars * 30;
      const baseGems = isDaily ? 18 : isBoss ? 15 : stars === 3 ? 4 : 2;
      const nextUnlocked = !isDaily ? Math.min(TOTAL_STAGES, Math.max(prev.maxUnlockedStage, stageNum + 1)) : prev.maxUnlockedStage;
      const prevStars = prev.stageStars[stageNum] || 0;
      return {
        ...prev,
        coins: prev.coins + baseCoins * mult,
        gems: prev.gems + baseGems * mult,
        maxUnlockedStage: nextUnlocked,
        stageStars: !isDaily ? { ...prev.stageStars, [stageNum]: Math.max(prevStars, stars) } : prev.stageStars,
        dailyCompletedDate: isDaily ? getTodayDateKey() : prev.dailyCompletedDate,
        endlessBest: Math.max(prev.endlessBest, score),
        missions: prev.missions.map((m) => (m.id === 'm_stages' ? { ...m, progress: m.progress + 1 } : m)),
      };
    });
  }, []);

  const recordEndlessScore = useCallback((score) => {
    setSave((prev) => ({
      ...prev,
      endlessBest: Math.max(prev.endlessBest, score),
      coins: prev.coins + Math.min(400, Math.floor(score / 12)),
    }));
  }, []);

  const consumeBooster = useCallback((key) => {
    let ok = false;
    setSave((prev) => {
      const qty = prev.boosters[key] || 0;
      if (qty > 0) {
        ok = true;
        return {
          ...prev,
          boosters: { ...prev.boosters, [key]: qty - 1 },
          missions: prev.missions.map((m) => (m.id === 'm_boosters' ? { ...m, progress: m.progress + 1 } : m)),
        };
      }
      if (prev.gems >= 10) {
        ok = true;
        return {
          ...prev,
          gems: prev.gems - 10,
          missions: prev.missions.map((m) => (m.id === 'm_boosters' ? { ...m, progress: m.progress + 1 } : m)),
        };
      }
      return prev;
    });
    return ok;
  }, []);

  const spendGemsForRevive = useCallback(() => {
    if (save.gems < 15) return false;
    setSave((prev) => ({ ...prev, gems: prev.gems - 15 }));
    return true;
  }, [save.gems]);

  const buyOrEquipSkin = useCallback(
    (skin) => {
      if (save.unlockedSkins.includes(skin.id)) {
        setSave((prev) => ({ ...prev, equippedSkin: skin.id }));
        soundEngine.playPickup();
        return true;
      }
      if (skin.vipOnly) {
        if (save.vip) {
          setSave((prev) => ({
            ...prev,
            unlockedSkins: [...prev.unlockedSkins, skin.id],
            equippedSkin: skin.id,
          }));
          soundEngine.playVictory();
          return true;
        }
        showToast(save.lang === 'ar' ? 'هذه الكرة حصرية لأعضاء VIP عبر Google Play!' : 'Exclusive to VIP Pass members via Google Play!');
        return false;
      }
      if (skin.currency === 'coins') {
        if (save.coins < skin.price) {
          showToast(save.lang === 'ar' ? 'رصيد العملات غير كافٍ' : 'Not enough Coins');
          return false;
        }
        setSave((prev) => ({
          ...prev,
          coins: prev.coins - skin.price,
          unlockedSkins: [...prev.unlockedSkins, skin.id],
          equippedSkin: skin.id,
        }));
      } else {
        if (save.gems < skin.price) {
          showToast(save.lang === 'ar' ? 'رصيد الجواهر غير كافٍ' : 'Not enough Gems');
          return false;
        }
        setSave((prev) => ({
          ...prev,
          gems: prev.gems - skin.price,
          unlockedSkins: [...prev.unlockedSkins, skin.id],
          equippedSkin: skin.id,
        }));
      }
      soundEngine.playVictory();
      showToast(save.lang === 'ar' ? `تم فتح وتفعيل ${skin.nameAr}!` : `Unlocked ${skin.nameEn}!`);
      return true;
    },
    [save, showToast]
  );

  const upgradeBallPower = useCallback(() => {
    const cost = 250 * save.ballPowerLevel;
    if (save.ballPowerLevel >= 10 || save.coins < cost) {
      showToast(save.lang === 'ar' ? 'رصيد العملات غير كافٍ للترقية' : 'Not enough Coins');
      return false;
    }
    setSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      ballPowerLevel: prev.ballPowerLevel + 1,
    }));
    soundEngine.playVictory();
    showToast(save.lang === 'ar' ? 'تمت ترقية قوة الضربة!' : 'Ball Power Upgraded!');
    return true;
  }, [save.ballPowerLevel, save.coins, save.lang, showToast]);

  const upgradeStarterBalls = useCallback(() => {
    const cost = 220 * save.starterBallsLevel;
    if (save.starterBallsLevel >= 10 || save.coins < cost) {
      showToast(save.lang === 'ar' ? 'رصيد العملات غير كافٍ للترقية' : 'Not enough Coins');
      return false;
    }
    setSave((prev) => ({
      ...prev,
      coins: prev.coins - cost,
      starterBallsLevel: prev.starterBallsLevel + 1,
    }));
    soundEngine.playVictory();
    showToast(save.lang === 'ar' ? 'تمت إضافة +2 كرة لبداية كل مرحلة!' : '+2 Starter Balls Upgraded!');
    return true;
  }, [save.starterBallsLevel, save.coins, save.lang, showToast]);

  const applyStoreReward = useCallback(
    (reward, title) => {
      setSave((prev) => {
        const nextSkins = [...prev.unlockedSkins];
        if (reward.vip) {
          for (const s of BALL_SKINS) {
            if (s.vipOnly && !nextSkins.includes(s.id)) nextSkins.push(s.id);
          }
        }
        const nextBoosters = { ...prev.boosters };
        if (reward.boosters) {
          Object.entries(reward.boosters).forEach(([k, v]) => {
            nextBoosters[k] = (nextBoosters[k] || 0) + v;
          });
        }
        return {
          ...prev,
          vip: prev.vip || Boolean(reward.vip),
          coins: prev.coins + (reward.coins || 0),
          gems: prev.gems + (reward.gems || 0),
          unlockedSkins: nextSkins,
          boosters: nextBoosters,
        };
      });
      soundEngine.playVictory();
      showToast(title);
    },
    [showToast]
  );

  const claimMission = useCallback(
    (missionId) => {
      const tpl = DAILY_MISSIONS_TEMPLATE.find((m) => m.id === missionId);
      const cur = save.missions.find((m) => m.id === missionId);
      if (!tpl || !cur || cur.claimed || cur.progress < tpl.target) return;
      const mult = save.vip ? 2 : 1;
      setSave((prev) => ({
        ...prev,
        coins: prev.coins + tpl.rewardCoins * mult,
        gems: prev.gems + tpl.rewardGems * mult,
        missions: prev.missions.map((m) => (m.id === missionId ? { ...m, claimed: true } : m)),
      }));
      soundEngine.playVictory();
      showToast(save.lang === 'ar' ? 'تم استلام مكافأة المهمة!' : 'Mission reward claimed!');
    },
    [save.missions, save.vip, save.lang, showToast]
  );

  const claimDailyLoginChest = useCallback(() => {
    const today = getTodayDateKey();
    if (save.lastLoginDate === today) return false;
    const mult = save.vip ? 2 : 1;
    const nextStreak = (save.loginStreak % 7) + 1;
    const coins = (120 + nextStreak * 40) * mult;
    const gems = (5 + nextStreak * 2) * mult;
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + coins,
      gems: prev.gems + gems,
      lastLoginDate: today,
      loginStreak: nextStreak,
    }));
    soundEngine.playVictory();
    showToast(save.lang === 'ar' ? `صندوق اليوم ${nextStreak}: +${coins} عملة و +${gems} جوهرة!` : `Day ${nextStreak} Chest: +${coins} Coins & +${gems} Gems!`);
    return true;
  }, [save.lastLoginDate, save.loginStreak, save.vip, save.lang, showToast]);

  const grantSpinReward = useCallback(
    (seg, usedFreeSpin) => {
      const today = getTodayDateKey();
      setSave((prev) => {
        const nextBoosters = { ...prev.boosters };
        if (seg.reward.booster) {
          nextBoosters[seg.reward.booster] = (nextBoosters[seg.reward.booster] || 0) + (seg.reward.qty || 1);
        }
        return {
          ...prev,
          coins: prev.coins + (seg.reward.coins || 0),
          gems: prev.gems + (seg.reward.gems || 0) - (usedFreeSpin ? 0 : 15),
          boosters: nextBoosters,
          lastSpinDate: today,
          spinsUsedToday: usedFreeSpin ? (prev.lastSpinDate === today ? prev.spinsUsedToday + 1 : 1) : prev.spinsUsedToday,
        };
      });
      soundEngine.playVictory();
      showToast(`${save.lang === 'ar' ? 'ربحت:' : 'Won:'} ${save.lang === 'ar' ? seg.labelAr : seg.labelEn}`);
    },
    [save.lang, showToast]
  );

  const addBooster = useCallback((key, qty = 1) => {
    setSave((prev) => ({
      ...prev,
      boosters: { ...prev.boosters, [key]: (prev.boosters[key] || 0) + qty },
    }));
  }, []);

  const watchRewardedAd = useCallback(
    ({ placement, labelAr, labelEn, onReward }) => {
      // Only verified paid Google Play VIP members skip ads
      if (save.vip) {
        onReward();
        soundEngine.playVictory();
        showToast(save.lang === 'ar' ? 'عضوية VIP بدون إعلانات — تم منح المكافأة ★' : 'VIP No-Ads — Reward Granted ★');
        return;
      }
      launchRewardedAd({
        placement,
        onRewarded: () => {
          onReward();
          soundEngine.playVictory();
        },
        onDismissed: () => {
          showToast(save.lang === 'ar' ? 'لم تكتمل مشاهدة الإعلان — لم تُمنح المكافأة.' : 'Ad dismissed early — no reward granted.');
        },
        onOpenVideoPlayer: ({ adUnitId, durationSeconds }) => {
          setAdModal({
            placement,
            adUnitId,
            durationSeconds,
            label: save.lang === 'ar' ? labelAr : labelEn,
            onGrant: () => {
              setAdModal(null);
              onReward();
              soundEngine.playVictory();
            },
          });
        },
      });
    },
    [save.vip, save.lang, showToast]
  );

  const updateSettings = useCallback((patch) => {
    setSave((p) => ({ ...p, ...patch }));
  }, []);

  const toggleTheme = () => setSave((p) => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }));
  const toggleLang = () => setSave((p) => ({ ...p, lang: p.lang === 'ar' ? 'en' : 'ar' }));
  const toggleSound = () =>
    setSave((p) => ({
      ...p,
      soundEnabled: !p.soundEnabled,
      sfxVolume: !p.soundEnabled && (p.sfxVolume ?? 0) === 0 ? 0.85 : p.sfxVolume,
    }));
  const toggleHaptics = () =>
    setSave((p) => ({
      ...p,
      hapticsEnabled: !p.hapticsEnabled,
      hapticStrength: p.hapticsEnabled ? 'off' : 'medium',
    }));

  const t = TEXT[save.lang] || TEXT.ar;

  const value = {
    save,
    t,
    screen,
    navigate,
    playConfig,
    startGame,
    activeSkin,
    effectiveBallDamage,
    effectiveStarterBalls,
    incrementMission,
    addCurrency,
    completeStage,
    recordEndlessScore,
    consumeBooster,
    addBooster,
    watchRewardedAd,
    adModal,
    setAdModal,
    settingsOpen,
    setSettingsOpen,
    updateSettings,
    spendGemsForRevive,
    buyOrEquipSkin,
    upgradeBallPower,
    upgradeStarterBalls,
    applyStoreReward,
    claimMission,
    claimDailyLoginChest,
    grantSpinReward,
    toggleTheme,
    toggleLang,
    toggleSound,
    toggleHaptics,
    toast,
    showToast,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
