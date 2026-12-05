// Google Play Billing (Digital Goods API) Ready Service with Instant Sandbox Demo Fallback

const PLAY_BILLING_METHOD = 'https://play.google.com/billing';

export async function detectBillingEnvironment() {
  if (typeof window !== 'undefined' && typeof window.getDigitalGoodsService === 'function') {
    try {
      const service = await window.getDigitalGoodsService(PLAY_BILLING_METHOD);
      if (service) {
        return { mode: 'google_play', service };
      }
    } catch {
      // Fallback gracefully when running outside Play Store TWA
    }
  }
  return { mode: 'demo_sandbox', service: null };
}

/**
 * Executes a purchase for a SKU via Google Play Billing Digital Goods API if available inside Play TWA,
 * otherwise completes immediately in Free Sandbox Simulation Mode so players can test all packs & VIP Pass.
 */
export async function purchaseStorePack(pack) {
  const env = await detectBillingEnvironment();

  if (env.mode === 'google_play' && env.service && typeof window.PaymentRequest === 'function') {
    try {
      const details = await env.service.getDetails([pack.sku]);
      if (details && details.length > 0) {
        const paymentMethods = [{ supportedMethods: PLAY_BILLING_METHOD, data: { sku: pack.sku } }];
        const request = new PaymentRequest(paymentMethods);
        const response = await request.show();
        const { purchaseToken } = response.details || {};
        if (purchaseToken && pack.type !== 'vip' && typeof env.service.consume === 'function') {
          await env.service.consume(purchaseToken);
        }
        await response.complete('success');
        return { ok: true, mode: 'google_play', sku: pack.sku };
      }
    } catch (err) {
      if (err?.name === 'AbortError') {
        return { ok: false, cancelled: true, mode: 'google_play' };
      }
      // If SKU is not yet activated in Play Console, fall back cleanly to Demo Simulation
    }
  }

  // Sandbox / Demo Mode Simulation
  await new Promise((r) => setTimeout(r, 320));
  return { ok: true, mode: 'demo_sandbox', sku: pack.sku };
}
