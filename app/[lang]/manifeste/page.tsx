import Image from "next/image";
import Link from "next/link";
import { locale } from "@/lib/i18n";
import { manifestoSaleConfig } from "@/lib/manifesto-sale";
import { ManifestoCheckout } from "./checkout";
import "./manifesto.css";

export const metadata = { title: "Arts sportifs — Transcender le sport" };

const assets = "/assets/manifeste";
const excerptPdf = `${assets}/arts-sportifs-extrait.pdf`;

const pages = [
  { width: 651, height: 973, fr: "Couverture", en: "Cover" },
  { width: 552, height: 838, fr: "Page de titre", en: "Title page" },
  { width: 1332, height: 973, fr: "Dédicace et ouverture", en: "Dedication and opening" },
  { width: 1332, height: 973, fr: "Témoignages", en: "Testimonials" },
];

export default async function ManifestoPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = locale((await params).lang);
  const fr = lang === "fr";
  const checkout = manifestoSaleConfig();
  const excerpt = fr ? "Lire les premières pages" : "Read the opening pages";

  return (
    <article className="manifesto">
      <Link className="manifesto-back" href={`/${lang}#parcours`}>
        {fr ? "← 30 ans sur le terrain" : "← 30 years on the field"}
      </Link>
      <div className="manifesto-hero">
        <Image className="manifesto-cover" src={`${assets}/page-1.webp`}
          width={651} height={973} sizes="(max-width: 680px) 68vw, 296px"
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
        <div className="manifesto-excerpt-header">
          <div>
            <h2 id="manifesto-excerpt-title">{excerpt}</h2>
            <p>{fr ? "Les quatre premières pages en accès libre." : "Read the first four pages for free, in French."}</p>
          </div>
          <a className="manifesto-button" href={excerptPdf}>
            {fr ? "Ouvrir l’extrait PDF" : "Open the PDF preview"}
            <span aria-hidden="true">↗</span>
          </a>
        </div>
        <blockquote className="manifesto-opening" lang="fr">
          <p><strong>Arts Sportifs, c’est d’abord un père qui sent l’urgence d’agir devant la réalité qu’il perçoit.</strong></p>
          <p>Je suis à la recherche d’outils me permettant, en tant que parent, d’aider à l’éducation de mes enfants. Il faut dire qu’on m’a dit à répétition, depuis 5 ans&nbsp;: «&nbsp;Tes enfants vont être dans le basket, c’est certain, avec des parents comme toi et ta femme&nbsp;»… Pas nécessairement. Comme parent, je cherche à transmettre des valeurs intangibles à mes enfants. Évidemment, j’aimerais bien que le sport en fasse partie; mais dans sa forme actuelle, je ne suis pas convaincu que le sport corresponde à ces valeurs. Je ne souhaite surtout pas me réveiller dans 10 ans, quand mon aînée aura 14 ans, et réaliser que le système sportif dans lequel elle gravite est complètement inadéquat.</p>
          <p>J’ai le sentiment d’urgence.</p>
          <p>Voici Arts Sportifs.</p>
        </blockquote>
        <ol className="manifesto-pages">
          {pages.map((page, index) => {
            const number = index + 1;
            const label = fr ? page.fr : page.en;
            return (
              <li key={number}>
                <a href={`${excerptPdf}#page=${number}`}
                  aria-label={fr ? `Lire la page ${number} dans le PDF — ${label}` : `Read page ${number} in the PDF — ${label}`}>
                  <Image src={`${assets}/page-${number}.webp`} width={page.width} height={page.height}
                    sizes="(max-width: 480px) 85vw, (max-width: 900px) 42vw, 260px" alt="" />
                  <span>{number} · {label}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </section>
    </article>
  );
}
