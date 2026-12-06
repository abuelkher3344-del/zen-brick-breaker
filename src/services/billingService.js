// Clean Google Play Billing Hook (Digital Goods API + Payment Request API)
// Uses live Google Play Billing inside Play Store TWA, with configurable Instant Test Simulation fallback.

import { MONETIZATION_CONFIG } from '../monetization-config';

const { paymentMethod, packageId, playStoreUrl, allowInstantTestSimulation } =
  MONETIZATION_CONFIG.googlePlayBilling;

export async function detectBillingEnvironment() {
  if (typeof window !== 'undefined' && typeof window.getDigitalGoodsService === 'function') {
    try {
      const service = await window.getDigitalGoodsService(paymentMethod);
      if (service) {
        return { mode: 'google_play', service, packageId, playStoreUrl };
      }
    } catch {
      // Fallback gracefully outside Play Store TWA
    }
  }
  return {
    mode: allowInstantTestSimulation ? 'instant_simulation' : 'unavailable',
    service: null,
    packageId,
    playStoreUrl,
  };
}

export async function fetchLocalizedStorePrices(skus) {
  const env = await detectBillingEnvironment();
  if (env.mode !== 'google_play' || !env.service) return {};
  try {
    const details = await env.service.getDetails(skus);
    const map = {};
    for (const item of details || []) {
      if (item?.itemId && item?.price?.value) {
        map[item.itemId] = `${item.price.value} ${item.price.currency || ''}`.trim();
      }
    }
    return map;
  } catch {
    return {};
  }
}

export async function restoreGooglePlayPurchases() {
  const env = await detectBillingEnvironment();
  if (env.mode !== 'google_play' || !env.service || typeof env.service.listPurchases !== 'function') {
    return { ok: false, reason: env.mode, purchases: [] };
  }
  try {
    const purchases = (await env.service.listPurchases()) || [];
    return { ok: true, mode: 'google_play', purchases };
  } catch (err) {
    return { ok: false, reason: 'error', message: err?.message || '', purchases: [] };
  }
}

export async function purchaseStorePack(pack) {
  const env = await detectBillingEnvironment();

  if (env.mode === 'google_play' && env.service && typeof window.PaymentRequest === 'function') {
    try {
      const details = await env.service.getDetails([pack.sku]);
      if (details && details.length > 0) {
        const paymentMethods = [{ supportedMethods: paymentMethod, data: { sku: pack.sku } }];
        const request = new PaymentRequest(paymentMethods);
        const response = await request.show();
        const { purchaseToken } = response.details || {};
        if (!purchaseToken) {
          await response.complete('fail');
          return { ok: false, mode: 'google_play', reason: 'missing_token' };
        }
        const isDurable = pack.type === 'vip' || pack.type === 'noads' || pack.oneTime;
        if (!isDurable && typeof env.service.consume === 'function') {
          await env.service.consume(purchaseToken);
        }
        await response.complete('success');
        return { ok: true, mode: 'google_play', sku: pack.sku, purchaseToken };
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        return { ok: false, cancelled: true, mode: 'google_play', reason: 'cancelled' };
      }
      if (!allowInstantTestSimulation) {
        return { ok: false, mode: 'google_play', reason: 'billing_error', message: err?.message || '' };
      }
    }
  }

  if (allowInstantTestSimulation) {
    await new Promise((r) => setTimeout(r, 260));
    return { ok: true, mode: 'instant_simulation', sku: pack.sku };
  }

  return { ok: false, mode: 'unavailable', reason: 'play_store_required', playStoreUrl };
}
