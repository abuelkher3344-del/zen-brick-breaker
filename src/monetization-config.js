// ============================================================================
// Zen Brick Breaker (محطم الطوب الذكي) — Billing & AdMob Monetization Hooks
// ============================================================================
// Clean single-file configuration for Google Play Billing (Digital Goods API)
// and Google AdMob. Set `allowInstantTestSimulation: false` right before final
// production monetization lock to require live Google Play Console SKUs only.
// ============================================================================

export const MONETIZATION_CONFIG = {
  startingEconomy: {
    coins: 450,
    gems: 20,
    boosters: {
      clearRow: 2,
      doubleBalls: 2,
      squareBomb: 2,
      crossLaser: 2,
    },
  },

  googlePlayBilling: {
    packageId: 'io.github.abuelkher3344_del.zenbrickbreaker',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=io.github.abuelkher3344_del.zenbrickbreaker',
    paymentMethod: 'https://play.google.com/billing',
    // Instant Simulation Mode enabled for smooth testing of Store Deals, Gold Packs, VIP & Offers;
    // automatically uses real Google Play Digital Goods API whenever installed from Google Play.
    allowInstantTestSimulation: true,
    productIds: {
      noAds: 'zbb_remove_ads',
      starterPack: 'zbb_starter_pack_200',
      vipWeekly: 'zbb_vip_weekly',
      vipMonthly: 'zbb_vip_monthly',
      vipYearly: 'zbb_vip_yearly',
      giftParadeDeal: 'zbb_parade_special',
      pauseBasicDeal: 'zbb_pause_basic',
      pauseSpecialDeal: 'zbb_pause_special',
      // 3 Official Store Deals (الحزمة الأساسية / حزمة الخبراء / حزمة خاصة)
      dealBasic: 'zbb_deal_basic_2500',
      dealExpert: 'zbb_deal_expert_4500',
      dealSpecial: 'zbb_deal_special_8000',
      // 5 Official Gold Packs (200 / 550 / 1200 / 3900 / 7500)
      gold200: 'zbb_gold_200',
      gold550: 'zbb_gold_550',
      gold1200: 'zbb_gold_1200',
      gold3900: 'zbb_gold_3900',
      gold7500: 'zbb_gold_7500',
      // Legacy / extra SKUs
      coins1000: 'zbb_coins_1000',
      coins3000: 'zbb_coins_3000',
      coins8000: 'zbb_coins_8000',
      gems200: 'zbb_gems_200',
      boosterMega: 'zbb_boosters_mega',
    },
  },

  adMob: {
    appId: 'ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX',
    rewardedAdUnitId: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
    interstitialAdUnitId: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
    bannerAdUnitId: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
    h5AdClientId: '',
    // Fast 5-second simulated countdown for smooth testing (auto-switches to live AdMob SDK when live ID is set)
    simulationWatchSeconds: 5,
    mandatoryWatchSeconds: 15,
    placements: {
      homeFreeReward: 'home_free_reward',
      storeDailyAdGold: 'store_daily_ad_gold',
      storeFreeCoinsPack: 'store_free_coins_pack',
      dailySpinBonus: 'daily_spin_bonus',
      giftParadeAd: 'gift_parade_ad',
      rescueUnlockAd: 'rescue_unlock_ad',
      victoryDoubleCoins: 'victory_double_coins',
      gameoverRevive: 'gameover_revive',
      boosterRefill: 'booster_refill',
    },
  },
};

export function isConfiguredAdMobUnitId(unitId) {
  return typeof unitId === 'string' && /^ca-app-pub-\d{16}\/\d{10}$/.test(unitId.trim());
}
