import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  BALL_SKINS,
  DAILY_MISSIONS_TEMPLATE,
  RESCUE_STEPS,
  TOTAL_STAGES,
  TEXT,
  getTodayDateKey,
} from '../data/gameCatalog';
import { MONETIZATION_CONFIG } from '../monetization-config';
import { soundEngine } from '../services/soundEngine';
import { launchRewardedAd } from '../services/adsService';
import { restoreGooglePlayPurchases } from '../services/billingService';

const SAVE_KEY = 'zbb_save_v3';

function createDefaultSave() {
  const eco = MONETIZATION_CONFIG.startingEconomy;
  return {
    coins: eco.coins,
    gems: eco.gems,
    vip: false,
    vipPlan: '',
    vipDailyClaimDate: '',
    noAds: false,
    starterPackBought: false,
    giftParadeStep: 0, // 0..5
    rescueProgress: 0, // 0..5 completed steps
    rescueUnlockedStep: 1, // 1..5 unlocked to play
    starChestsClaimed: 0,
    freeStoreClaimDate: '',
    shareRewardDate: '',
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
    hapticStrength: 'medium',
    aimSensitivity: 'precise',
    aimControlMode: 'hybrid',
    graphicsQuality: 'high',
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
    const rawBoosters = parsed.boosters || {};
    const migratedSquareBomb =
      typeof rawBoosters.squareBomb === 'number'
        ? rawBoosters.squareBomb
        : (def.boosters.squareBomb || 2) + (rawBoosters.addFive || 0);
    return {
      ...def,
      ...parsed,
      unlockedSkins: Array.from(new Set(['neon_green', ...(parsed.unlockedSkins || [])])),
      equippedSkin: parsed.equippedSkin || 'neon_green',
      boosters: {
        clearRow: rawBoosters.clearRow ?? def.boosters.clearRow,
        doubleBalls: rawBoosters.doubleBalls ?? def.boosters.doubleBalls,
        squareBomb: migratedSquareBomb,
        crossLaser: rawBoosters.crossLaser ?? def.boosters.crossLaser,
      },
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
    if (['home', 'play'].includes(h)) return h;
    if (['daily', 'endless', 'boss', 'rescue_play'].includes(h)) return 'play';
    return 'home';
  });
  const [activeModal, setActiveModal] = useState(() => {
    const h = window.location.hash.replace('#', '').trim();
    if (['rescue', 'parade', 'wheel', 'starter', 'vip', 'more'].includes(h)) return h;
    return null;
  });
  const [storeModalTab, setStoreModalTab] = useState(() => {
    const h = window.location.hash.replace('#', '').trim();
    if (h === 'store' || h === 'store_daily') return 'daily';
    if (h === 'store_deals') return 'deals';
    if (h === 'store_items') return 'items';
    if (h === 'store_gold') return 'gold';
    if (h === 'shop' || h === 'store_balls') return 'balls';
    return null;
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

  // Persist save & sync audio/theme/RTL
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

  // Restore Google Play VIP/NoAds entitlements silently when inside Play TWA
  useEffect(() => {
    restoreGooglePlayPurchases().then((res) => {
      if (!res.ok) return;
      const pids = MONETIZATION_CONFIG.googlePlayBilling.productIds;
      const vipIds = [pids.vipWeekly, pids.vipMonthly, pids.vipYearly];
      const ownsVip = res.purchases.some((p) => vipIds.includes(p.itemId));
      const ownsNoAds = ownsVip || res.purchases.some((p) => p.itemId === pids.noAds);
      if (ownsVip || ownsNoAds) {
        setSave((prev) => {
          const nextSkins = [...prev.unlockedSkins];
          if (ownsVip) {
            for (const s of BALL_SKINS) {
              if (s.vipOnly && !nextSkins.includes(s.id)) nextSkins.push(s.id);
            }
          }
          return { ...prev, vip: prev.vip || ownsVip, noAds: prev.noAds || ownsNoAds, unlockedSkins: nextSkins };
        });
      }
    });
  }, []);

  // Listen to hash navigation (shortcuts & automated QA)
  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace('#', '').trim();
      if (h === 'daily') {
        setActiveModal(null);
        setStoreModalTab(null);
        setPlayConfig((p) => ({ mode: 'daily', stageNum: 1, runId: p.runId + 1 }));
        setScreen('play');
      } else if (h === 'endless') {
        setActiveModal(null);
        setStoreModalTab(null);
        setPlayConfig((p) => ({ mode: 'endless', stageNum: 1, runId: p.runId + 1 }));
        setScreen('play');
      } else if (h === 'boss') {
        setActiveModal(null);
        setStoreModalTab(null);
        setPlayConfig((p) => ({ mode: 'stage', stageNum: 10, runId: p.runId + 1 }));
        setScreen('play');
      } else if (h === 'play') {
        setActiveModal(null);
        setStoreModalTab(null);
        setPlayConfig((p) => ({ mode: 'stage', stageNum: p.stageNum || 1, runId: p.runId + 1 }));
        setScreen('play');
      } else if (['rescue', 'parade', 'wheel', 'starter', 'vip', 'more'].includes(h)) {
        setStoreModalTab(null);
        setScreen('home');
        setActiveModal(h);
      } else if (h === 'store' || h === 'store_daily') {
        setActiveModal(null);
        setStoreModalTab('daily');
      } else if (h === 'store_deals') {
        setActiveModal(null);
        setStoreModalTab('deals');
      } else if (h === 'store_items') {
        setActiveModal(null);
        setStoreModalTab('items');
      } else if (h === 'store_gold') {
        setActiveModal(null);
        setStoreModalTab('gold');
      } else if (h === 'shop' || h === 'store_balls') {
        setActiveModal(null);
        setStoreModalTab('balls');
      } else if (h === 'home' || h === 'stages') {
        setActiveModal(null);
        setStoreModalTab(null);
        setScreen('home');
      } else if (h === 'spin') {
        setStoreModalTab(null);
        setScreen('home');
        setActiveModal('wheel');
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

  const openStoreModal = useCallback((tab = 'daily') => {
    setActiveModal(null);
    setStoreModalTab(tab);
  }, []);

  const closeStoreModal = useCallback(() => {
    setStoreModalTab(null);
  }, []);

  const navigate = useCallback((nextScreen) => {
    if (nextScreen === 'store') {
      setActiveModal(null);
      setStoreModalTab('daily');
      return;
    }
    if (nextScreen === 'shop') {
      setActiveModal(null);
      setStoreModalTab('balls');
      return;
    }
    setActiveModal(null);
    setStoreModalTab(null);
    setScreen(nextScreen === 'stages' ? 'home' : nextScreen);
    window.location.hash = nextScreen;
  }, []);

  const openModal = useCallback((modalName) => {
    setStoreModalTab(null);
    setActiveModal(modalName);
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
  }, []);

  const startGame = useCallback((mode, stageNum = 1, extra = {}) => {
    setActiveModal(null);
    setStoreModalTab(null);
    setPlayConfig((prev) => ({ mode, stageNum, ...extra, runId: prev.runId + 1 }));
    setScreen('play');
    window.location.hash = mode === 'daily' ? 'daily' : mode === 'endless' ? 'endless' : 'play';
  }, []);

  const startRescueGame = useCallback(
    (stepNum) => {
      const stepObj = RESCUE_STEPS.find((s) => s.step === stepNum) || RESCUE_STEPS[0];
      startGame('rescue', stepObj.stageSeed, { rescueStep: stepNum });
    },
    [startGame]
  );

  const activeSkin = useMemo(
    () => BALL_SKINS.find((s) => s.id === save.equippedSkin) || BALL_SKINS[0],
    [save.equippedSkin]
  );

  const totalStarsEarned = useMemo(
    () => Object.values(save.stageStars || {}).reduce((acc, v) => acc + Number(v || 0), 0),
    [save.stageStars]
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

  const applyStoreReward = useCallback(
    (reward, title, flags = {}) => {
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
          vipPlan: flags.vipPlan || prev.vipPlan,
          noAds: prev.noAds || Boolean(reward.noAds) || Boolean(reward.vip),
          starterPackBought: prev.starterPackBought || Boolean(flags.starterPackBought),
          coins: prev.coins + (reward.coins || 0),
          gems: prev.gems + (reward.gems || 0),
          unlockedSkins: nextSkins,
          boosters: nextBoosters,
        };
      });
      soundEngine.playVictory();
      if (title) showToast(title);
    },
    [showToast]
  );

  const completeStage = useCallback(
    ({ stageNum, stars, isBoss, isDaily, isRescue, rescueStep, score }) => {
      setSave((prev) => {
        const mult = prev.vip ? 2 : 1;
        if (isRescue && rescueStep) {
          const stepSpec = RESCUE_STEPS.find((s) => s.step === rescueStep);
          const rwd = stepSpec?.reward || { coins: 200 };
          const nextBoosters = { ...prev.boosters };
          if (rwd.boosters) {
            Object.entries(rwd.boosters).forEach(([k, v]) => {
              nextBoosters[k] = (nextBoosters[k] || 0) + v;
            });
          }
          return {
            ...prev,
            coins: prev.coins + (rwd.coins || 0) * mult,
            gems: prev.gems + (rwd.gems || 0) * mult,
            boosters: nextBoosters,
            rescueProgress: Math.max(prev.rescueProgress, rescueStep),
            rescueUnlockedStep: Math.min(5, Math.max(prev.rescueUnlockedStep, rescueStep + 1)),
            missions: prev.missions.map((m) => (m.id === 'm_stages' ? { ...m, progress: m.progress + 1 } : m)),
          };
        }

        const baseCoins = isDaily ? 250 : isBoss ? 320 : 80 + stars * 30;
        const baseGems = isDaily ? 18 : isBoss ? 15 : stars === 3 ? 4 : 2;
        const nextUnlocked = !isDaily
          ? Math.min(TOTAL_STAGES, Math.max(prev.maxUnlockedStage, stageNum + 1))
          : prev.maxUnlockedStage;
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
    },
    []
  );

  const unlockRescueStepWithAd = useCallback(
    (stepNum) => {
      setSave((prev) => ({
        ...prev,
        rescueUnlockedStep: Math.max(prev.rescueUnlockedStep, stepNum),
      }));
      soundEngine.playVictory();
      showToast(
        save.lang === 'ar'
          ? `تم فتح المرحلة ${stepNum} في وضع الإنقاذ! 🔓`
          : `Rescue Stage ${stepNum} Unlocked! 🔓`
      );
    },
    [save.lang, showToast]
  );

  const advanceGiftParadeStep = useCallback(
    (stepObj) => {
      applyStoreReward(
        stepObj.reward,
        save.lang === 'ar' ? `تم استلام: ${stepObj.descAr} 🎉` : `Claimed: ${stepObj.descEn} 🎉`
      );
      setSave((prev) => ({
        ...prev,
        giftParadeStep: Math.max(prev.giftParadeStep, stepObj.step + 1),
      }));
    },
    [applyStoreReward, save.lang]
  );

  const claimStarChest = useCallback(() => {
    const targetStars = (save.starChestsClaimed + 1) * 15;
    if (totalStarsEarned < targetStars) {
      showToast(
        save.lang === 'ar'
          ? `اجمع ${targetStars - totalStarsEarned} نجمة إضافية لفتح صندوق النجوم!`
          : `Collect ${targetStars - totalStarsEarned} more stars to unlock the Star Chest!`
      );
      return false;
    }
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + 350,
      gems: prev.gems + 12,
      starChestsClaimed: prev.starChestsClaimed + 1,
    }));
    soundEngine.playVictory();
    showToast(save.lang === 'ar' ? 'صندوق النجوم: +350 ذهبي و +12 جوهرة! ⭐' : 'Star Chest: +350 Gold & +12 Gems! ⭐');
    return true;
  }, [save.starChestsClaimed, save.lang, totalStarsEarned, showToast]);

  const claimFreeStoreGift = useCallback(() => {
    const today = getTodayDateKey();
    if (save.freeStoreClaimDate === today) {
      showToast(save.lang === 'ar' ? 'تم استلام هدية اليوم المجانية بالفعل!' : 'Daily free gift already claimed today!');
      return false;
    }
    setSave((prev) => ({
      ...prev,
      freeStoreClaimDate: today,
      boosters: {
        ...prev.boosters,
        doubleBalls: (prev.boosters.doubleBalls || 0) + 2,
      },
    }));
    soundEngine.playPurchaseSuccess();
    showToast(save.lang === 'ar' ? 'هدية اليوم المجانية: +2 مضاعفة الكور ×2 🎁' : 'Today Free Gift: +2 Double Balls 🎁');
    return true;
  }, [save.freeStoreClaimDate, save.lang, showToast]);

  const buyPowerupPackWithGold = useCallback(
    (powerup) => {
      if (save.coins < powerup.packPriceGold) {
        showToast(
          save.lang === 'ar'
            ? `تحتاج ${powerup.packPriceGold} عملة ذهبية — يمكنك الحصول على ذهب من قسم ذهب!`
            : `Need ${powerup.packPriceGold} Gold — visit the Gold tab!`
        );
        return false;
      }
      setSave((prev) => ({
        ...prev,
        coins: prev.coins - powerup.packPriceGold,
        boosters: {
          ...prev.boosters,
          [powerup.key]: (prev.boosters[powerup.key] || 0) + powerup.packQty,
        },
      }));
      soundEngine.playPurchaseSuccess();
      showToast(
        save.lang === 'ar'
          ? `تم شراء +${powerup.packQty} (${powerup.nameAr}) بنجاح! ✨`
          : `Purchased +${powerup.packQty} (${powerup.nameEn})! ✨`
      );
      return true;
    },
    [save.coins, save.lang, showToast]
  );

  const buySinglePowerupWithGold = useCallback(
    (powerup) => {
      const cost = powerup.singlePriceGold || 70;
      if (save.coins < cost) {
        showToast(
          save.lang === 'ar'
            ? `رصيد الذهب غير كافٍ (${cost} 🪙) — شاهد إعلاناً للحصول عليها مجاناً!`
            : `Need ${cost} Gold — or watch an AD for free!`
        );
        return false;
      }
      setSave((prev) => ({
        ...prev,
        coins: prev.coins - cost,
        boosters: {
          ...prev.boosters,
          [powerup.key]: (prev.boosters[powerup.key] || 0) + 1,
        },
      }));
      soundEngine.playPurchaseSuccess();
      showToast(
        save.lang === 'ar'
          ? `تم شراء وتجهيز ${powerup.shortAr} (-${cost} 🪙)`
          : `Bought 1× ${powerup.shortEn} (-${cost} 🪙)`
      );
      return true;
    },
    [save.coins, save.lang, showToast]
  );

  const claimVipDailyPack = useCallback(() => {
    const today = getTodayDateKey();
    if (!save.vip || save.vipDailyClaimDate === today) return false;
    setSave((prev) => ({
      ...prev,
      coins: prev.coins + 100,
      vipDailyClaimDate: today,
      boosters: {
        clearRow: (prev.boosters.clearRow || 0) + 1,
        doubleBalls: (prev.boosters.doubleBalls || 0) + 1,
        squareBomb: (prev.boosters.squareBomb || 0) + 1,
        crossLaser: (prev.boosters.crossLaser || 0) + 1,
      },
    }));
    soundEngine.playVictory();
    showToast(save.lang === 'ar' ? 'هدية VIP اليومية: +100 ذهبي و ×1 كل أداة! 👑' : 'VIP Daily Gift: +100 Gold & 1x All Boosters! 👑');
    return true;
  }, [save.vip, save.vipDailyClaimDate, save.lang, showToast]);

  const shareGame = useCallback(async () => {
    const url = 'https://abuelkher3344-del.github.io/zen-brick-breaker/';
    const title = save.lang === 'ar' ? 'محطم الطوب الذكي — Zen Brick Breaker' : 'Zen Brick Breaker';
    const text =
      save.lang === 'ar'
        ? 'جرّب لعبة محطم الطوب الذكي بأكثر من 3000 مرحلة وتحديات الإنقاذ وعجلة الحظ!'
        : 'Play Zen Brick Breaker with 3,000 stages, Rescue Mode & Lucky Wheel!';
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
      }
    } catch {}

    const today = getTodayDateKey();
    if (save.shareRewardDate !== today) {
      setSave((prev) => ({ ...prev, coins: prev.coins + 150, shareRewardDate: today }));
      soundEngine.playVictory();
      showToast(save.lang === 'ar' ? 'شكراً للمشاركة! حصلت على +150 عملة ذهبية 🎁' : 'Thanks for sharing! +150 Gold Coins 🎁');
    } else {
      showToast(save.lang === 'ar' ? 'تم نسخ رابط اللعبة للمشاركة!' : 'Game link ready to share!');
    }
  }, [save.lang, save.shareRewardDate, showToast]);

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
      const stageUnlocked = Boolean(skin.unlockStage && save.maxUnlockedStage >= skin.unlockStage);
      if (save.unlockedSkins.includes(skin.id) || stageUnlocked) {
        setSave((prev) => ({
          ...prev,
          unlockedSkins: Array.from(new Set([...prev.unlockedSkins, skin.id])),
          equippedSkin: skin.id,
        }));
        soundEngine.playPickup();
        showToast(save.lang === 'ar' ? `تم تفعيل ${skin.nameAr} ✓` : `Equipped ${skin.nameEn} ✓`);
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
        setStoreModalTab(null);
        setActiveModal('vip');
        return false;
      }
      if (skin.currency === 'coins') {
        if (save.coins < skin.price) {
          showToast(save.lang === 'ar' ? 'رصيد الذهب غير كافٍ — تصفّح قسم ذهب!' : 'Not enough Gold — check Gold tab!');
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
      soundEngine.playPurchaseSuccess();
      showToast(save.lang === 'ar' ? `تم شراء وتفعيل ${skin.nameAr}! 🎉` : `Unlocked ${skin.nameEn}! 🎉`);
      return true;
    },
    [save, showToast]
  );

  const upgradeBallPower = useCallback(() => {
    const cost = 250 * save.ballPowerLevel;
    if (save.ballPowerLevel >= 15 || save.coins < cost) {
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
    if (save.starterBallsLevel >= 15 || save.coins < cost) {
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
    showToast(save.lang === 'ar' ? `صندوق اليوم ${nextStreak}: +${coins} ذهبي و +${gems} جوهرة!` : `Day ${nextStreak} Chest: +${coins} Gold & +${gems} Gems!`);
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
      if (save.vip || save.noAds) {
        onReward();
        soundEngine.playVictory();
        showToast(save.lang === 'ar' ? 'بدون إعلانات — تم منح المكافأة فوراً ★' : 'No-Ads Active — Instant Reward ★');
        return;
      }
      launchRewardedAd({
        placement,
        onRewarded: () => {
          onReward();
          soundEngine.playVictory();
        },
        onDismissed: () => {
          showToast(save.lang === 'ar' ? 'تم إغلاق الإعلان مبكراً — لم تُمنح المكافأة.' : 'Ad closed early — no reward granted.');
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
    [save.vip, save.noAds, save.lang, showToast]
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
    activeModal,
    openModal,
    closeModal,
    storeModalTab,
    openStoreModal,
    closeStoreModal,
    playConfig,
    startGame,
    startRescueGame,
    activeSkin,
    totalStarsEarned,
    effectiveBallDamage,
    effectiveStarterBalls,
    incrementMission,
    addCurrency,
    completeStage,
    unlockRescueStepWithAd,
    advanceGiftParadeStep,
    claimStarChest,
    claimFreeStoreGift,
    buyPowerupPackWithGold,
    buySinglePowerupWithGold,
    claimVipDailyPack,
    shareGame,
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
