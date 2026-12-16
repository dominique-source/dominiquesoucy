import { AdaptiveVideo } from "@/components/adaptive-video";
import type { Locale } from "@/lib/i18n";
import styles from "./conferences.module.css";

const conferences = [
  {
    url: "https://youtu.be/74iuhFPsMRo",
    poster: "/assets/conferences/gerald-fillion-hd.webp",
    venue: "École secondaire Gérald-Fillion",
    title: { fr: "Conférence improvisée", en: "Impromptu talk" },
  },
];

export function Conferences({ lang }: { lang: Locale }) {
  const fr = lang === "fr";
  return (
    <section id="conferences" className={styles.section} aria-labelledby="conferences-title">
      <div className={styles.panel}>
        <header>
          <h2 id="conferences-title">{fr ? "Conférences" : "Talks"}</h2>
          <p>{fr ? "Des échanges avec les jeunes et les gens qui font vivre le sport sur le terrain." : "Conversations with young people and the people who bring sport to life."}</p>
        </header>
        <ul
          className={styles.rail}
          data-multiple={conferences.length > 1}
          tabIndex={conferences.length > 1 ? 0 : undefined}
          aria-label={fr ? "Vidéos des conférences" : "Talk videos"}
        >
          {conferences.map((conference) => (
            <li key={conference.url}>
              <AdaptiveVideo
                videoUrl={conference.url}
                poster={conference.poster}
                title={`${conference.title[lang]} · ${conference.venue}`}
                embedLabel={fr ? "Voir la conférence" : "Watch the talk"}
                lang={lang}
              />
              <p className={styles.venue}>{conference.venue}</p>
              <h3>{conference.title[lang]}</h3>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
