import { EditorialPortrait } from "./photography";
import Link from "next/link";
import { brand } from "@/lib/brand-copy";
import { dict, type Locale } from "@/lib/i18n";
import { site } from "@/lib/config";
import {
  LanguageToggle,
  StudioForumLink,
} from "./navigation";
export function Header({ lang }: { lang: Locale }) {
  return (
    <header className="site-header">
      <Link
        className="wordmark"
        href={`/${lang}`}
        aria-label={`Dominique Soucy — ${dict(lang).home}`}
      >
        <picture><source media="(max-width: 640px)" srcSet="/assets/logos/05_DS_MEDIA.png" /><img src="/assets/logos/01_DS_Dom_Soucy_Media.png" alt="Dom Soucy Média" style={{width:"clamp(100px, 15vw, 220px)",height:48,objectFit:"contain",objectPosition:"left center"}} /></picture>
      </Link>
      <div className="header-actions">
        <nav className="public-header-nav" aria-label={lang === "fr" ? "Navigation publique" : "Public navigation"}>
          <Link className="shop-header-link" href={`/${lang}/magasin`}>
            {lang === "fr" ? "Magasin" : "Shop"}
          </Link>
          <Link href={`/${lang}/forum`} aria-label="SPORT 2052" title="Vision 2052" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",background:"#ccff00",color:"#101010",padding:"5px 9px",fontWeight:900,fontSize:14,lineHeight:1.2,borderRadius:3,textDecoration:"none",whiteSpace:"nowrap"}}>2052</Link>
          <StudioForumLink lang={lang} />
          <LanguageToggle lang={lang} />
        </nav>
        <Link className="studio-header-link private-studio-link" href={`/${lang}/studio-live`} prefetch={false}>
          <svg viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="2" y="8" width="12" height="10" rx="2" />
            <path d="M5 8V5a3 3 0 016 0v3" />
          </svg>
          <span>{lang === "fr" ? "Studio privé" : "Private studio"}</span>
        </Link>
      </div>
    </header>
  );
}
export function Portrait({
  lang,
  className = "",
  priority = false,
}: {
  lang: Locale;
  className?: string;
  priority?: boolean;
}) {
  return (
    <EditorialPortrait
      lang={lang}
      className={className}
      priority={priority}
      background="light"
    />
  );
}

export function Hero({ lang }: { lang: Locale }) {
  const d = dict(lang);
  const b = brand(lang);
  return (
    <section className="home-hero">
      <div className="hero-composition">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow">
            <span>SPORT</span>
            <i>/</i>
            <span>{lang === "fr" ? "SOCIÉTÉ" : "SOCIETY"}</span>
            <i>/</i>
            <span>{lang === "fr" ? "HUMAIN" : "HUMAN"}</span>
          </p>
          <h1 className="home-title" aria-label="Dominique Soucy">
            DOMINIQUE
            <br />
            <span>
              SOUCY<span className="accent">.</span>
            </span>
          </h1>
          <p className="hero-positioning">{d.positioning}</p>
          <p className="hero-mission">{d.mission}</p>
          <div className="home-actions">
            <Link className="button button-cut" href={`/${lang}/reflexions`}>
              {d.explore}
            </Link>
            <Link className="button button-outline" href={`/${lang}/a-propos`}>
              {d.discover}
            </Link>
          </div>
        </div>
        <div className="hero-photo-wrap">
          <Portrait lang={lang} className="hero-portrait" priority />
          <span className="hero-diagonal" aria-hidden="true" />
        </div>
      </div>
      <div className="hero-colophon">
        <span>{b.originalPerspective}</span>
        <span>DOMINIQUESOUCY.COM</span>
      </div>
    </section>
  );
}
export function AboutPreview({
  lang,
  full = false,
}: {
  lang: Locale;
  full?: boolean;
}) {
  const d = dict(lang);
  return (
    <section className={`about-section ${full ? "full" : ""}`}>
      <Portrait lang={lang} />
      <div>
        <img src="/assets/logos/04_DOMINIQUE_SOUCY_MEDIA.png" alt="Dominique Soucy Média" style={{width:200,maxWidth:"100%",height:"auto",marginBottom:16}} /><p className="eyebrow accent">DOMINIQUE SOUCY / {d.nav["a-propos"]}</p>
        <h2>{d.person}</h2>
        <p className="about-lead">{d.bio}</p>
        {full && <p>{d.bio2}</p>}
        {!full && (
          <Link className="text-link" href={`/${lang}/a-propos`}>
            {d.discover}
          </Link>
        )}
      </div>
    </section>
  );
}
export function PurInstinctBridge({ lang }: { lang: Locale }) {
  const d = dict(lang);
  return (
    <section className="purinstinct v2-bridge">
      <div>
        <p className="eyebrow">PÜRINSTINCT WORLDWIDE</p>
        <span className="bridge-art" aria-hidden="true" />
        <h2>{d.bridge}</h2>
      </div>
      <div>
        <p>{d.bridgeBody}</p>
        {site.purinstinct && (
          <a
            className="text-link"
            href={site.purinstinct}
            target="_blank"
            rel="noopener noreferrer"
          >
            {d.project}
            <span className="sr-only">
              {" "}
              ({lang === "fr" ? "nouvel onglet" : "new tab"})
            </span>
          </a>
        )}
      </div>
    </section>
  );
}
export function Footer({ lang }: { lang: Locale }) {
  const d = dict(lang);
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <Link className="footer-wordmark" href={`/${lang}`}>
          <img src="/assets/logos/03_DOM_SOUCY_MEDIA.png" alt="Dom Soucy Média" style={{width:220,maxWidth:"100%",height:"auto"}} />
        </Link>
        <div>
          <p className="eyebrow">{d.eyebrow}</p>
        </div>
        {site.social.length > 0 && (
          <nav aria-label={lang === "fr" ? "Réseaux sociaux" : "Social media"}>
            {site.social.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {s.name}
                <span className="sr-only">
                  {" "}
                  ({lang === "fr" ? "nouvel onglet" : "new tab"})
                </span>
              </a>
            ))}
          </nav>
        )}
      </div>
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} Dominique Soucy. {d.rights}
        </p>
        <p>{d.relationship}</p>
      </div>
      <p className="legal-placeholder">{d.legal}</p>
    </footer>
  );
}
