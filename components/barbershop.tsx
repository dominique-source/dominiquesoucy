"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { AdaptiveVideo } from "@/components/adaptive-video";
import type { Locale } from "@/lib/i18n";
import styles from "./barbershop.module.css";

const episodes = [
  {
    number: 1,
    guest: "Pascal Jobin",
    video: "https://youtu.be/M3kT587KU_o",
    cover: "/assets/barbershop/pascal-jobin.webp",
  },
];

export function Barbershop({ lang }: { lang: Locale }) {
  const [selected, setSelected] = useState(episodes.length - 1);
  const rail = useRef<HTMLUListElement>(null);
  const fr = lang === "fr";
  const episodeLabel = fr ? "Épisode" : "Episode";
  const active = episodes[selected];
  const label = `${episodeLabel} ${active.number} · ${active.guest}`;

  function scrollEpisodes(direction: number) {
    const list = rail.current;
    if (list) list.scrollBy({ left: direction * list.clientWidth * 0.75 });
  }

  return (
    <section id="barbershop" className={styles.section} aria-labelledby="barbershop-title">
      <div className={styles.stage}>
        <h2 id="barbershop-title"><span aria-hidden="true">💈</span> The Barbershop Talk Series</h2>
        <p className={styles.intro}>{fr ? "Un projet sans studio, dans une ambiance ultra-décontractée." : "Conversations outside the studio, in a laid-back setting."}</p>
        <div className={styles.player}>
          <AdaptiveVideo
            key={active.video}
            videoUrl={active.video}
            controlsBelowPoster
            poster={active.cover}
            title={label}
            embedLabel={fr ? "Voir l’épisode" : "Watch the episode"}
            lang={lang}
          />
          <p className={styles.episodeLabel} aria-live="polite">{label}</p>
        </div>
      </div>
      {episodes.length > 1 && (
        <div className={styles.episodes}>
          <div className={styles.toolbar}>
            <h3>{fr ? "Tous les épisodes" : "All episodes"}</h3>
            <div className={styles.arrows}>
              <button type="button" onClick={() => scrollEpisodes(-1)} aria-label={fr ? "Épisodes précédents" : "Previous episodes"}>←</button>
              <button type="button" onClick={() => scrollEpisodes(1)} aria-label={fr ? "Épisodes suivants" : "Next episodes"}>→</button>
            </div>
          </div>
          <ul ref={rail} className={styles.rail}>
            {episodes.map((episode, index) => (
              <li key={episode.video}>
                <button type="button" aria-pressed={index === selected} onClick={() => setSelected(index)}>
                  <Image src={episode.cover} alt="" width={480} height={270} sizes="(max-width: 700px) 65vw, 25vw" />
                  <span>{episodeLabel} {episode.number} · {episode.guest}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
