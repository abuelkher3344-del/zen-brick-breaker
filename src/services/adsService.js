// Google AdMob / H5 Games Ads (adBreak) Ready Rewarded Ads Architecture with Live Interactive Simulation

/**
 * Checks whether Google H5 Games Ads (window.adBreak) or an Android TWA Native Ad Bridge is present.
 */
export function detectAdsEnvironment() {
  if (typeof window !== 'undefined' && typeof window.adBreak === 'function') {
    return 'google_h5_ads';
  }
  if (typeof window !== 'undefined' && window.AndroidAdBridge?.showRewarded) {
    return 'android_admob_bridge';
  }
  return 'demo_simulation';
}

/**
 * Triggers a live Google H5 / AdMob Rewarded Ad if available.
 * Otherwise signals the UI to run the built-in 3-second interactive Rewarded Ad Preview Simulation.
 */
export function tryNativeRewardedAd({ placement, onRewarded, onFallbackDemo }) {
  const mode = detectAdsEnvironment();

  if (mode === 'google_h5_ads') {
    try {
      window.adBreak({
        type: 'reward',
        name: placement,
        beforeReward: (showAdFn) => showAdFn(),
        adViewed: () => onRewarded({ mode }),
        adDismissed: () => {},
        adBreakDone: (info) => {
          if (info?.breakStatus !== 'viewed') onFallbackDemo();
        },
      });
      return;
    } catch {
      // Fall back gracefully
    }
  }

  if (mode === 'android_admob_bridge') {
    try {
      window.AndroidAdBridge.showRewarded(placement);
      onRewarded({ mode });
      return;
    } catch {}
  }

  onFallbackDemo();
}
