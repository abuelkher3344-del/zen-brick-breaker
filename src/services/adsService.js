// Clean Rewarded Ads Hook (Google AdMob Bridge + Google H5 Ads + Interactive Video Player Simulation)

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

export function launchRewardedAd({ placement, onRewarded, onDismissed, onOpenVideoPlayer }) {
  const mode = detectAdsEnvironment();
  const { rewardedAdUnitId, simulationWatchSeconds, mandatoryWatchSeconds } = MONETIZATION_CONFIG.adMob;
  const watchSeconds = MONETIZATION_CONFIG.googlePlayBilling.allowInstantTestSimulation
    ? simulationWatchSeconds
    : mandatoryWatchSeconds;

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
    } catch {}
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
            onOpenVideoPlayer({ adUnitId: rewardedAdUnitId, durationSeconds: watchSeconds });
          }
        },
      });
      return;
    } catch {}
  }

  onOpenVideoPlayer({ adUnitId: rewardedAdUnitId, durationSeconds: watchSeconds });
}
