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
