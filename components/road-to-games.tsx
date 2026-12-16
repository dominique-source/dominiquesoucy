import { AdaptiveVideo } from "@/components/adaptive-video";
import type { Locale } from "@/lib/i18n";
import styles from "./road-to-games.module.css";

const episodes = [
  {
    url: "https://youtu.be/Dv-Ec1In1Os",
    poster: "/assets/road-to-games/la-croisee.webp",
    season: 1,
    episode: 1,
    title: "École secondaire de la Croisée – Laval",
  },
];

export function RoadToGames({ lang }: { lang: Locale }) {
  const fr = lang === "fr";
  return (
    <section id="road-to-the-games" className={styles.section} aria-labelledby="road-to-the-games-title">
      <h2 id="road-to-the-games-title" className={styles.title}>
        The Road to the <span>PürInstinct Games</span>
      </h2>
      <ul className={styles.rail} data-multiple={episodes.length > 1}
        aria-label={fr ? "Épisodes de la série" : "Series episodes"}
        tabIndex={episodes.length > 1 ? 0 : undefined}>
        {episodes.map((item) => (
          <li key={item.url} className={styles.card}>
            <AdaptiveVideo
              videoUrl={item.url}
              poster={item.poster}
              title={item.title}
              embedLabel={fr ? "Voir l’épisode" : "Watch the episode"}
              lang={lang}
            />
            <div className={styles.caption}>
              <p>{fr ? "Saison" : "Season"} {item.season} · {fr ? "Épisode" : "Episode"} {item.episode}</p>
              <h3>{item.title}</h3>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
