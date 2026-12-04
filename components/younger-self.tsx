import Image from "next/image";
import Link from "next/link";
import "./younger-self.css";

const title = "Message to My Younger Self";
const assets = "/assets/younger-self";

export function YoungerSelf({ lang, episode = false }: { lang: "fr" | "en"; episode?: boolean }) {
  const fr = lang === "fr";
  return (
    <section id="message-to-my-younger-self" className="younger-self" aria-labelledby="younger-self-title">
      <div className="younger-self-copy">
        {episode && <Link href={`/${lang}#message-to-my-younger-self`}>{fr ? "← Retour à l’accueil" : "← Back to home"}</Link>}
        {episode ? <h1 id="younger-self-title">{title}</h1> : <h2 id="younger-self-title">{title}</h2>}
        <p className="younger-self-note">{fr ? "Une marche dans Saint-Sacrement, du 1387 au jeune Dominique." : "A walk through Saint-Sacrement, from 1387 back to my younger self."}</p>
        {episode && (
          <div style={{ display: "flex", alignItems: "center", gap: "clamp(.7rem, 2vw, 1.25rem)", margin: "0 0 1rem", maxWidth: "38rem" }}>
            <svg aria-hidden="true" viewBox="0 0 180 96" width="180" height="96" style={{ width: "clamp(100px, 15vw, 180px)", height: "auto", flexShrink: 0 }}>
              <defs>
                <linearGradient id="ys-earbud" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#fffdf7"/><stop offset=".52" stopColor="#e6e0d6"/><stop offset="1" stopColor="#99938b"/>
                </linearGradient>
                <linearGradient id="ys-metal" x1="0" y1="0" x2="1" y2=".6">
                  <stop stopColor="#8f8981"/><stop offset=".35" stopColor="#f3eee4"/><stop offset=".7" stopColor="#c0b9ae"/><stop offset="1" stopColor="#77726b"/>
                </linearGradient>
              </defs>
              <g transform="translate(4 24)">
                <rect x="19" y="15" width="9" height="35" rx="4.5" fill="url(#ys-earbud)"/>
                <ellipse cx="19" cy="14" rx="13" ry="10" transform="rotate(-15 19 14)" fill="url(#ys-earbud)"/>
                <ellipse cx="11" cy="13" rx="4.5" ry="2.8" transform="rotate(-30 11 13)" fill="#3b3935"/>
                <rect x="23" y="17" width="2" height="9" rx="1" fill="#a39c93"/>
                <g transform="translate(65 0) scale(-1 1)">
                  <rect x="19" y="15" width="9" height="35" rx="4.5" fill="url(#ys-earbud)"/>
                  <ellipse cx="19" cy="14" rx="13" ry="10" transform="rotate(-15 19 14)" fill="url(#ys-earbud)"/>
                  <ellipse cx="11" cy="13" rx="4.5" ry="2.8" transform="rotate(-30 11 13)" fill="#3b3935"/>
                  <rect x="23" y="17" width="2" height="9" rx="1" fill="#a39c93"/>
                </g>
              </g>
              <g transform="translate(76 3)">
                <path d="M9 53 C4 19 21 4 48 4 S92 20 87 53" fill="none" stroke="#77716a" strokeWidth="10" strokeLinecap="round"/>
                <path d="M9 49 C6 20 22 5 48 5 S90 20 87 49" fill="none" stroke="url(#ys-metal)" strokeWidth="7" strokeLinecap="round"/>
                <path d="M16 36 Q18 12 48 12 Q78 12 80 36" fill="none" stroke="#dfd7ca" strokeWidth="2" opacity=".6"/>
                <g transform="rotate(-18 18 66)">
                  <rect x="4" y="43" width="25" height="42" rx="11" fill="url(#ys-metal)"/>
                  <rect x="21" y="45" width="13" height="38" rx="6.5" fill="#817c73"/>
                  <path d="M12 48 Q8 65 14 77" fill="none" stroke="#f4eee3" strokeWidth="2" opacity=".65"/>
                </g>
                <g transform="rotate(18 78 66)">
                  <rect x="67" y="43" width="25" height="42" rx="11" fill="url(#ys-metal)"/>
                  <rect x="62" y="45" width="13" height="38" rx="6.5" fill="#817c73"/>
                  <path d="M85 48 Q89 65 83 77" fill="none" stroke="#f4eee3" strokeWidth="2" opacity=".65"/>
                </g>
              </g>
            </svg>
            <p style={{ margin: 0, borderInlineStart: "1px solid rgba(244,237,225,.55)", paddingInlineStart: "clamp(.7rem, 2vw, 1.25rem)", font: "italic 400 clamp(1rem, 1.5vw, 1.4rem)/1.35 Georgia, serif", color: "inherit" }}>
              {fr ? "Le port d’écouteurs est recommandé pour écouter cette section." : "Headphones are recommended when listening to this section."}
            </p>
          </div>
        )}
        {episode ? (
          <a href="#episode-1">{fr ? "▶ Regarder l’épisode 1" : "▶ Watch episode 1"}</a>
        ) : (
          <Link href={`/${lang}/message-to-my-younger-self`}>{fr ? "Entrer dans le récit →" : "Explore the story →"}</Link>
        )}
      </div>
      <div className="younger-self-mosaic">
        <div className="younger-self-portrait">
          <Image src={`${assets}/home.webp`} fill sizes="(max-width: 650px) 58vw, 34vw" alt={fr ? "Dominique devant le mur de brique du 1387" : "Dominique by the brick wall at 1387"} />
        </div>
        <div className="younger-self-details">
          {["store", "fence", "park"].map((photo) => (
            <div key={photo}><Image src={`${assets}/${photo}.webp`} fill sizes="(max-width: 650px) 32vw, 18vw" alt="" /></div>
          ))}
        </div>
      </div>
      {episode && (
        <div id="episode-1" className="younger-self-film">
          <h2>{fr ? "Épisode 1" : "Episode 1"}</h2>
          <video controls playsInline preload="metadata" poster={`${assets}/home.webp`} aria-label={`${title} — ${fr ? "Épisode 1" : "Episode 1"}`}>
            <source src={`${assets}/episode-01.mp4`} type="video/mp4" />
            {fr ? "Ton navigateur ne peut pas lire la vidéo." : "Your browser cannot play this video."}
          </video>
        </div>
      )}
    </section>
  );
}
