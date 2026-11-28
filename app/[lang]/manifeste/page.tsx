import Image from "next/image";
import Link from "next/link";
import { locale } from "@/lib/i18n";
import { manifestoSaleConfig } from "@/lib/manifesto-sale";
import { ManifestoCheckout } from "./checkout";
import "./manifesto.css";

export const metadata = { title: "Arts sportifs — Transcender le sport" };

const assets = "/assets/journey-v6";

export default async function ManifestoPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = locale((await params).lang);
  const fr = lang === "fr";
  const checkout = manifestoSaleConfig();
  const excerpt = fr ? "Feuilleter un extrait" : "Preview the manifesto";

  return (
    <article className="manifesto">
      <Link className="manifesto-back" href={`/${lang}#parcours`}>
        {fr ? "← 30 ans sur le terrain" : "← 30 years on the field"}
      </Link>
      <div className="manifesto-hero">
        <Image className="manifesto-cover" src={`${assets}/manifeste-couverture.webp`}
          width={296} height={444} sizes="(max-width: 680px) 68vw, 296px"
          alt={fr ? "Couverture originale du manifeste Arts sportifs" : "Original Arts sportifs manifesto cover"} />
        <div className="manifesto-copy">
          <p className="manifesto-kicker">{fr ? "Le manifeste · Édition numérique" : "The manifesto · Digital edition"}</p>
          <h1>Arts sportifs</h1>
          <p className="manifesto-subtitle">Transcender le sport</p>
          <p>{fr ? "Et si on regardait le sport comme une forme d’art?" : "What if we looked at sport as an art form?"}</p>
          <p className="manifesto-credits">
            {fr ? "Écrit par Dominique Soucy" : "Written by Dominique Soucy"}<br />
            {fr ? "Avec la participation de Kadidja Haidara" : "With the participation of Kadidja Haidara"}
          </p>
          {checkout && <ManifestoCheckout lang={lang} publishableKey={checkout.publishableKey} />}
          <a className={checkout ? "manifesto-back" : "manifesto-button"} href="#extrait">{excerpt} <span aria-hidden="true">↓</span></a>
          <p className="manifesto-status">
            <strong>{fr ? "PDF · 10 $ CA" : "PDF · CA$10"}</strong>
            {!checkout && (fr ? " · Mise en vente à venir" : " · Available for purchase soon")}
          </p>
        </div>
      </div>
      <section className="manifesto-excerpt" id="extrait" aria-labelledby="manifesto-excerpt-title">
        <h2 id="manifesto-excerpt-title">{excerpt}</h2>
        <div className="manifesto-pages">
          {[1, 2, 3].map((page) => {
            const src = `${assets}/manifeste-planche-${page}.webp`;
            const label = fr ? `Planche ${page} du manifeste` : `Manifesto storyboard ${page}`;
            return (
              <a key={page} href={src} target="_blank" rel="noreferrer"
                aria-label={fr ? `Agrandir la planche ${page} (nouvel onglet)` : `Enlarge storyboard ${page} (new tab)`}>
                <Image src={src} width={400} height={330} sizes="(max-width: 680px) 85vw, 30vw" alt={label} />
              </a>
            );
          })}
        </div>
      </section>
    </article>
  );
}
