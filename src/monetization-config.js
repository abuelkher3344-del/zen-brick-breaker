// ============================================================================
// Zen Brick Breaker (محطم الطوب الذكي) — Production Monetization & Ads Config
// ============================================================================
// Edit ONLY this file when pasting your live Google Play Console Product IDs
// and Google AdMob Ad Unit IDs prior to release.
// ============================================================================

export const MONETIZATION_CONFIG = {
  // Natural starting balance for every new player (NO free VIP or demo boosts)
  startingEconomy: {
    coins: 200,
    gems: 10,
    boosters: {
      clearRow: 2,
      doubleBalls: 2,
      crossLaser: 2,
      addFive: 2,
    },
  },

  // Google Play Billing (Digital Goods API via Trusted Web Activity)
  googlePlayBilling: {
    packageId: 'io.github.abuelkher3344_del.zenbrickbreaker',
    playStoreUrl:
      'https://play.google.com/store/apps/details?id=io.github.abuelkher3344_del.zenbrickbreaker',
    paymentMethod: 'https://play.google.com/billing',
    // Strictly FALSE in production: paid packs & VIP are NEVER unlocked for free outside Play Billing
    allowFreeSandboxFallback: false,
    // Replace or verify these exact Product IDs (SKUs) inside Google Play Console > Monetize > Products
    productIds: {
      vipPass: 'zbb_vip_pass',
      starterBundle: 'zbb_starter_bundle',
      coins3000: 'zbb_coins_3000',
      gems200: 'zbb_gems_200',
    },
  },

  // Google AdMob & H5 Games Ads Configuration
  adMob: {
    // Paste your real Google AdMob App ID & Ad Unit IDs here before enabling live AdMob mediation
    appId: 'ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX',
    rewardedAdUnitId: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
    interstitialAdUnitId: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
    bannerAdUnitId: 'ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX',
    // Google AdSense / H5 Games Ads client ID (optional web fallback)
    h5AdClientId: '',
    // Mandatory full-screen watch duration (in seconds) before any Rewarded Ad unlocks its reward
    mandatoryWatchSeconds: 15,
    // Rewarded Ad placements registry
    placements: {
      homeFreeReward: 'home_free_reward',
      storeFreeCoinsPack: 'store_free_coins_pack',
      dailySpinBonus: 'daily_spin_bonus',
      victoryDoubleCoins: 'victory_double_coins',
      gameoverRevive: 'gameover_revive',
      boosterRefill: 'booster_refill',
    },
  },
};

export function isConfiguredAdMobUnitId(unitId) {
  return (
    typeof unitId === 'string' &&
    /^ca-app-pub-\d{16}\/\d{10}$/.test(unitId.trim())
  );
}
