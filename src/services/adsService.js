// Production Rewarded Ads Architecture (AdMob Rewarded Unit ID + H5 Games Ads + 15s Mandatory Player)

import { MONETIZATION_CONFIG, isConfiguredAdMobUnitId } from '../monetization-config';

export function detectAdsEnvironment() {
  const { rewardedAdUnitId } = MONETIZATION_CONFIG.adMob;
  const hasRealAdMobId = isConfiguredAdMobUnitId(rewardedAdUnitId);

  if (typeof window !== 'undefined' && window.AndroidAdBridge?.showRewarded && hasRealAdMobId) {
    return 'android_admob_bridge';
  }
  if (typeof window !== 'undefined' && typeof window.adBreak === 'function' && MONETIZATION_CONFIG.adMob.h5AdClientId) {
    return 'google_h5_ads';
  }
  return 'rewarded_video_player';
}

/**
 * Triggers a verified Rewarded Ad flow:
 * 1. If a native Android AdMob Rewarded Bridge is attached with a live AdMob Unit ID, delegates to AdMob SDK
 *    and ONLY fires onRewarded when the native SDK calls back with earned=true.
 * 2. If Google H5 Games Ads (adBreak) is active, launches a real H5 reward break and ONLY fires onRewarded on adViewed.
 * 3. Otherwise launches the mandatory full-screen 15-second Rewarded Video Ad Player (never grants early!).
 */
export function launchRewardedAd({ placement, onRewarded, onDismissed, onOpenVideoPlayer }) {
  const mode = detectAdsEnvironment();
  const { rewardedAdUnitId, mandatoryWatchSeconds } = MONETIZATION_CONFIG.adMob;

  if (mode === 'android_admob_bridge') {
    try {
      const callbackId = `__zbbAdCb_${Date.now()}`;
      window[callbackId] = (earned) => {
        delete window[callbackId];
        if (earned) onRewarded({ mode, adUnitId: rewardedAdUnitId });
        else onDismissed?.();
      };
      window.AndroidAdBridge.showRewarded(rewardedAdUnitId, placement, callbackId);
      return;
    } catch {
      // Fall through cleanly to the mandatory 15-second full-screen video player
    }
  }

  if (mode === 'google_h5_ads') {
    try {
      let rewarded = false;
      window.adBreak({
        type: 'reward',
        name: placement,
        beforeReward: (showAdFn) => showAdFn(),
        adViewed: () => {
          rewarded = true;
          onRewarded({ mode });
        },
        adDismissed: () => {
          if (!rewarded) onDismissed?.();
        },
        adBreakDone: (info) => {
          if (!rewarded && info?.breakStatus !== 'dismissed') {
            onOpenVideoPlayer({
              adUnitId: rewardedAdUnitId,
              durationSeconds: mandatoryWatchSeconds,
            });
          }
        },
      });
      return;
    } catch {
      // Fall through cleanly to the mandatory 15-second full-screen video player
    }
  }

  onOpenVideoPlayer({
    adUnitId: rewardedAdUnitId,
    durationSeconds: mandatoryWatchSeconds,
  });
}
