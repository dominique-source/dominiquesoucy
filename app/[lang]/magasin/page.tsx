import Image from "next/image";
import Link from "next/link";
import { locale } from "@/lib/i18n";
import { manifestoSaleConfig } from "@/lib/manifesto-sale";
import "../manifeste/manifesto.css";

type ShopProps = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: ShopProps) {
  return { title: locale((await params).lang) === "fr" ? "Magasin" : "Shop" };
}

export default async function ShopPage({ params }: ShopProps) {
  const lang = locale((await params).lang);
  const fr = lang === "fr";
  const available = Boolean(manifestoSaleConfig());

  return (
    <div className="manifesto">
      <h1>{fr ? "Magasin" : "Shop"}</h1>
      <article className="manifesto-hero manifesto-product">
        <Image
          className="manifesto-cover"
          src="/assets/manifeste/page-1.webp"
          width={651}
          height={973}
          sizes="(max-width: 680px) 55vw, 220px"
          alt={fr ? "Couverture du manifeste Arts sportifs" : "Cover of the Arts Sportifs manifesto"}
        />
        <div className="manifesto-copy">
          <p className="manifesto-kicker">{fr ? "Manifeste · PDF" : "Manifesto · PDF in French"}</p>
          <h2>Arts sportifs</h2>
          <p className="manifesto-subtitle">Transcender le sport</p>
          <p>{fr ? "Une réflexion de Dominique Soucy sur ce que le sport peut transmettre aux jeunes."
            : "Dominique Soucy reflects on what sport can teach young people."}</p>
          <p className="manifesto-status">
            <strong>{fr ? "10 $ CA" : "CA$10"}</strong>
            {!available && (fr ? " · Mise en vente à venir" : " · Available for purchase soon")}
          </p>
          <Link className="manifesto-button" href={`/${lang}/manifeste${available ? "" : "#extrait"}`}>
            {available ? (fr ? "Acheter le manifeste" : "Buy the manifesto")
              : (fr ? "Lire les premières pages" : "Read the opening pages")}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    </div>
  );
}
