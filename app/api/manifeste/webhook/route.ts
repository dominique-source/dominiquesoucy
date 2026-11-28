import {
  grantManifestoDownload, manifestoCurrency, manifestoIntegration, manifestoPrice,
  manifestoSaleConfig, manifestoStripe,
} from "@/lib/manifesto-sale";

export async function POST(request: Request) {
  const config = manifestoSaleConfig();
  if (!config) return new Response(null, { status: 503 });
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response(null, { status: 400 });

  let event;
  try {
    event = manifestoStripe(config.stripeKey).webhooks.constructEvent(
      await request.text(), signature, config.webhookSecret,
    );
  } catch {
    return new Response(null, { status: 400 });
  }
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    return new Response(null, { status: 204 });
  }

  const session = event.data.object;
  const orderHash = session.metadata?.manifesto_order;
  const paid = session.payment_status === "paid" && session.amount_total === manifestoPrice;
  const complimentary = session.metadata?.manifesto_offert === "yes" &&
    session.payment_status === "no_payment_required" && session.amount_total === 0 &&
    session.total_details?.amount_discount === manifestoPrice;
  if (session.integration_identifier !== manifestoIntegration ||
      session.status !== "complete" || (!paid && !complimentary) || session.mode !== "payment" ||
      session.livemode !== config.live || session.currency !== manifestoCurrency ||
      session.amount_subtotal !== manifestoPrice || !orderHash || !/^[a-f0-9]{64}$/.test(orderHash)) {
    return new Response(null, { status: 204 });
  }

  try {
    await grantManifestoDownload(config.blobToken, orderHash);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Manifesto delivery unavailable", error instanceof Error ? error.name : "UnknownError");
    return new Response(null, { status: 503 });
  }
}
