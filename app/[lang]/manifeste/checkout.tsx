"use client";

import { loadStripe } from "@stripe/stripe-js/pure";
import type { StripeEmbeddedCheckout } from "@stripe/stripe-js";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/i18n";

export function ManifestoCheckout({ lang, publishableKey }: { lang: Locale; publishableKey: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState<{ code: string } | null>(null);
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error" | "invalid-code">("idle");
  const fr = lang === "fr";

  useEffect(() => {
    if (!attempt) return;
    const submittedCode = attempt.code;
    const controller = new AbortController();
    let checkout: StripeEmbeddedCheckout | undefined;
    async function mountCheckout() {
      try {
        const stripe = await loadStripe(publishableKey, { locale: lang });
        if (controller.signal.aborted) return;
        if (!stripe) throw new Error("Stripe.js unavailable");
        const instance = await stripe.createEmbeddedCheckoutPage({
          fetchClientSecret: async () => {
            const response = await fetch(`/api/manifeste/checkout?lang=${lang}`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ code: submittedCode }),
              signal: controller.signal,
            });
            if (response.status === 422 && !controller.signal.aborted) {
              setState("invalid-code");
            }
            if (!response.ok) throw new Error("Checkout unavailable");
            const { clientSecret } = await response.json();
            return clientSecret;
          },
        });
        if (controller.signal.aborted || !host.current) {
          instance.destroy();
          return;
        }
        checkout = instance;
        checkout.mount(host.current);
        setState("ready");
      } catch {
        if (!controller.signal.aborted) {
          setState((current) => current === "invalid-code" ? current : "error");
        }
      }
    }
    void mountCheckout();
    return () => {
      controller.abort();
      checkout?.destroy();
    };
  }, [attempt, lang, publishableKey]);

  return (
    <>
      {state !== "ready" && (
        <form className="manifesto-checkout-form" onSubmit={(event) => {
          event.preventDefault();
          setState("loading");
          setAttempt({ code });
        }}>
          <details>
            <summary>{fr ? "J’ai un code promo" : "I have a promo code"}</summary>
            <label htmlFor="manifesto-code">{fr ? "Code promo" : "Promo code"}</label>
            <input id="manifesto-code" value={code} onChange={(event) => setCode(event.target.value)}
              maxLength={40} disabled={state === "loading"} autoComplete="off" />
          </details>
          {state === "invalid-code" && (
            <p role="alert">{fr ? "Ce code promo n’est pas valide." : "This promo code is not valid."}</p>
          )}
          <button type="submit" className="manifesto-button" disabled={state === "loading"}>
            {state === "loading" ? (fr ? "Chargement…" : "Loading…") :
              code.trim() ? (fr ? "Appliquer le code" : "Apply code") :
                (fr ? "Acheter le manifeste · 10 $ CA" : "Buy the manifesto · CA$10")}
          </button>
        </form>
      )}
      {state === "error" && (
        <p role="alert">{fr ? "Le paiement est temporairement indisponible. Réessaie dans un instant." :
          "Checkout is temporarily unavailable. Please try again in a moment."}</p>
      )}
      <div ref={host} className="manifesto-checkout" />
    </>
  );
}
