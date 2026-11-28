import Link from "next/link";
import { locale } from "@/lib/i18n";
import { hasManifestoDownload, manifestoSaleConfig } from "@/lib/manifesto-sale";
import "../manifesto.css";

export const metadata = {
  title: "Arts sportifs — Téléchargement / Download",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function ManifestoConfirmation({ params, searchParams }: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ commande?: string | string[] }>;
}) {
  const lang = locale((await params).lang);
  const fr = lang === "fr";
  const config = manifestoSaleConfig();
  const { commande } = await searchParams;
  const order = typeof commande === "string" && /^[A-Za-z0-9_-]{43}$/.test(commande) ? commande : null;
  const ready = config && order &&
    await hasManifestoDownload(config.blobToken, order).catch(() => false);
  const pending = order && config && !ready;

  return (
    <article className="manifesto">
      <Link className="manifesto-back" href={`/${lang}/manifeste`}>
        {fr ? "← Retour au manifeste" : "← Back to the manifesto"}
      </Link>
      <h1>{fr ? "Arts sportifs" : "Arts Sportifs"}</h1>
      {ready ? (
        <>
          <p>{fr ? "Ta commande est confirmée. Le PDF est prêt." : "Your order is confirmed. Your PDF is ready."}</p>
          <a className="manifesto-button" href={`/api/manifeste/download?commande=${order}`}>
            {fr ? "Télécharger le PDF" : "Download the PDF"}
          </a>
        </>
      ) : (
        <>
          <p>{pending ?
            (fr ? "Le paiement n’est pas encore confirmé. Vérifie de nouveau dans un instant." :
              "Payment hasn’t been confirmed yet. Check again in a moment.") :
            (fr ? "Le téléchargement est offert après le paiement." : "The download is available after payment.")}</p>
          {pending && <a className="manifesto-button" href={`?commande=${order}`}>
            {fr ? "Vérifier le paiement" : "Check payment"}
          </a>}
        </>
      )}
    </article>
  );
}
