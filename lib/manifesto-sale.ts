import { createHash } from "node:crypto";
import { get, put } from "@vercel/blob";
import StripeClient from "stripe";

export const manifestoPrice = 1000;
export const manifestoCurrency = "cad";
export const manifestoIntegration = "arts_sportifs_qfjtmzrb";

export function manifestoSaleConfig() {
  const {
    MANIFESTO_STRIPE_KEY: stripeKey,
    MANIFESTO_STRIPE_PUBLISHABLE_KEY: publishableKey,
    MANIFESTO_STRIPE_PRICE: priceId,
    MANIFESTO_PROMO_CODE: promoCode,
    MANIFESTO_STRIPE_PROMOTION_ID: promotionId,
    MANIFESTO_STRIPE_WEBHOOK_SECRET: webhookSecret,
    MANIFESTO_BLOB_TOKEN: blobToken,
    MANIFESTO_PDF_PATH: pdfPath,
    MANIFESTO_CHECKOUT_ORIGIN: origin,
  } = process.env;

  if (!stripeKey || !publishableKey || !priceId || !webhookSecret || !blobToken || !pdfPath || !origin || !promoCode || !promotionId?.startsWith("promo_")) {
    return null;
  }
  const mode = /^(?:rk|sk)_(live|test)_/.exec(stripeKey)?.[1];
  if (!mode || !publishableKey.startsWith(`pk_${mode}_`) || !priceId.startsWith("price_")) {
    return null;
  }
  if ((process.env.VERCEL_ENV === "production" && mode !== "live") ||
      (process.env.VERCEL_ENV === "preview" && mode !== "test")) {
    return null;
  }
  const siteOrigin = URL.parse(origin);
  if (!siteOrigin || siteOrigin.origin !== origin ||
      (siteOrigin.protocol !== "https:" && !(mode === "test" && siteOrigin.hostname === "localhost"))) {
    return null;
  }
  return { stripeKey, publishableKey, priceId, promoCode, promotionId, webhookSecret, blobToken, pdfPath, origin, live: mode === "live" };
}

export function manifestoStripe(stripeKey: string) {
  return new StripeClient(stripeKey);
}

export function manifestoOrderHash(order: string) {
  return createHash("sha256").update(order).digest("hex");
}

export async function grantManifestoDownload(blobToken: string, orderHash: string) {
  await put(`manifesto-orders/${orderHash}.json`, '{"paid":true}', {
    access: "private",
    token: blobToken,
    contentType: "application/json",
    allowOverwrite: true,
  });
}

export async function hasManifestoDownload(blobToken: string, order: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(order)) return false;
  const orderHash = manifestoOrderHash(order);
  const grant = await get(`manifesto-orders/${orderHash}.json`, {
    access: "private",
    token: blobToken,
    useCache: false,
  });
  if (grant?.statusCode !== 200) return false;
  await grant.stream.cancel();
  return true;
}
