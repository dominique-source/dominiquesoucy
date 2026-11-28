import { randomBytes } from "node:crypto";
import { BlobNotFoundError, head } from "@vercel/blob";
import {
  manifestoCurrency, manifestoIntegration, manifestoOrderHash, manifestoPrice,
  manifestoSaleConfig, manifestoStripe,
} from "@/lib/manifesto-sale";

export async function POST(request: Request) {
  const config = manifestoSaleConfig();
  const lang = new URL(request.url).searchParams.get("lang");
  if (!config || (lang !== "fr" && lang !== "en")) {
    return new Response(null, { status: 404 });
  }
  if (request.headers.get("origin") !== config.origin) {
    return new Response(null, { status: 403 });
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !("code" in body) || typeof body.code !== "string") {
    return new Response(null, { status: 400 });
  }
  const submittedCode = body.code.trim();
  const discounted = submittedCode.length > 0;
  if (discounted && submittedCode.toUpperCase() !== config.promoCode.toUpperCase()) {
    return Response.json({ error: "invalid_code" }, { status: 422 });
  }

  try {
    const stripe = manifestoStripe(config.stripeKey);
    const [price, pdf] = await Promise.all([
      stripe.prices.retrieve(config.priceId),
      head(config.pdfPath, { token: config.blobToken }),
    ]);
    if (!price.active || price.type !== "one_time" || price.currency !== manifestoCurrency ||
        price.unit_amount !== manifestoPrice || price.livemode !== config.live ||
        price.custom_unit_amount || pdf.contentType !== "application/pdf") {
      return new Response(null, { status: 503 });
    }

    const order = randomBytes(32).toString("base64url");
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ui_mode: "embedded_page",
      locale: lang,
      return_url: `${config.origin}/${lang}/manifeste/confirmation?commande=${order}`,
      line_items: [{ price: config.priceId, quantity: 1 }],
      adaptive_pricing: { enabled: false },
      integration_identifier: manifestoIntegration,
      ...(discounted && { discounts: [{ promotion_code: config.promotionId }] }),
      metadata: {
        manifesto_order: manifestoOrderHash(order),
        ...(discounted && { manifesto_offert: "yes" }),
      },
    });

    if (!session.client_secret || session.amount_total !== (discounted ? 0 : manifestoPrice)) {
      return new Response(null, { status: 502 });
    }
    return Response.json({ clientSecret: session.client_secret }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("Manifesto Checkout unavailable", error instanceof Error ? error.name : "UnknownError");
    return new Response(null, { status: error instanceof BlobNotFoundError ? 503 : 502 });
  }
}
