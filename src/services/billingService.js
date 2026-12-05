// Production Google Play Billing Service (Digital Goods API + Payment Request API)
// Strictly disables free sandbox unlocks: purchases ONLY complete through verified Google Play Billing.

import { MONETIZATION_CONFIG } from '../monetization-config';

const { paymentMethod, packageId, playStoreUrl } = MONETIZATION_CONFIG.googlePlayBilling;

export async function detectBillingEnvironment() {
  if (typeof window !== 'undefined' && typeof window.getDigitalGoodsService === 'function') {
    try {
      const service = await window.getDigitalGoodsService(paymentMethod);
      if (service) {
        return { mode: 'google_play', service, packageId, playStoreUrl };
      }
    } catch {
      // Running in regular browser or Play Billing service unavailable
    }
  }
  return { mode: 'unavailable', service: null, packageId, playStoreUrl };
}

/**
 * Fetches localized Google Play prices for all configured SKUs when running inside Play TWA.
 */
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

/**
 * Restores active non-consumable / subscription purchases (such as VIP Pass) from Google Play.
 */
export async function restoreGooglePlayPurchases() {
  const env = await detectBillingEnvironment();
  if (env.mode !== 'google_play' || !env.service || typeof env.service.listPurchases !== 'function') {
    return { ok: false, reason: 'play_store_required', purchases: [] };
  }
  try {
    const purchases = (await env.service.listPurchases()) || [];
    return { ok: true, mode: 'google_play', purchases };
  } catch (err) {
    return { ok: false, reason: 'error', message: err?.message || '', purchases: [] };
  }
}

/**
 * Executes a real Google Play Billing purchase via Digital Goods API + PaymentRequest.
 * NEVER grants free currency or VIP when Google Play Billing is unavailable.
 */
export async function purchaseStorePack(pack) {
  const env = await detectBillingEnvironment();

  if (env.mode !== 'google_play' || !env.service || typeof window.PaymentRequest !== 'function') {
    return {
      ok: false,
      mode: 'unavailable',
      reason: 'play_store_required',
      playStoreUrl,
    };
  }

  try {
    const details = await env.service.getDetails([pack.sku]);
    if (!details || details.length === 0) {
      return {
        ok: false,
        mode: 'google_play',
        reason: 'sku_not_configured',
        sku: pack.sku,
      };
    }

    const paymentMethods = [{ supportedMethods: paymentMethod, data: { sku: pack.sku } }];
    const request = new PaymentRequest(paymentMethods);
    const response = await request.show();
    const { purchaseToken } = response.details || {};

    if (!purchaseToken) {
      await response.complete('fail');
      return { ok: false, mode: 'google_play', reason: 'missing_token' };
    }

    // Consume consumable items (coins, gems, bundles) so players can repurchase them.
    // Non-consumable / subscription VIP Pass stays owned for automatic restoration.
    if (pack.type !== 'vip' && typeof env.service.consume === 'function') {
      await env.service.consume(purchaseToken);
    }

    await response.complete('success');
    return { ok: true, mode: 'google_play', sku: pack.sku, purchaseToken };
  } catch (err) {
    if (err?.name === 'AbortError') {
      return { ok: false, cancelled: true, mode: 'google_play', reason: 'cancelled' };
    }
    return {
      ok: false,
      mode: 'google_play',
      reason: 'billing_error',
      message: err?.message || 'Google Play Billing error',
    };
  }
}
