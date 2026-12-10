import Image from "next/image";
import Link from "next/link";
import { AdaptiveVideo } from "@/components/adaptive-video";
import type { Locale } from "@/lib/i18n";
import { videoSource } from "@/lib/video";
import styles from "./personal-story.module.css";

export const personalStoryPath = "/recits-personnels";
const poster = "/assets/personal-stories/raphaelle.webp";
export const personalStoryTitle = "Je me souviens de Raphaëlle.";

export function PersonalStory({
  lang,
  dedicated = false,
}: {
  lang: Locale;
  dedicated?: boolean;
}) {
  const fr = lang === "fr";
  const section = fr ? "Récits personnels" : "Personal stories";
  const videoUrl = dedicated
    ? process.env.PERSONAL_STORY_VIDEO_URL?.trim()
    : undefined;
  const hasVideo = !!videoUrl && !!videoSource(videoUrl);
  const Heading = dedicated ? "h1" : "h2";

  return (
    <section
      id={dedicated ? undefined : "recits-personnels"}
      className={styles.section}
      aria-label={section}
    >
      <div className={styles.layout}>
        <div className={styles.intro}>
          <p className={styles.category}>{section}</p>
          <Heading className={styles.title} lang="fr">
            {personalStoryTitle}
          </Heading>
          {dedicated ? (
            <p className={styles.availability}>
              {hasVideo
                ? fr
                  ? "Un récit de Dominique Soucy."
                  : "A story by Dominique Soucy."
                : fr
                  ? "Vidéo à venir"
                  : "Video coming soon"}
            </p>
          ) : (
            <Link className={styles.link} href={`/${lang}${personalStoryPath}`}>
              {fr ? "Découvrir le récit" : "Explore the story"}{" "}
              <span aria-hidden="true">→</span>
            </Link>
          )}
        </div>
        <div className={styles.media}>
          {hasVideo ? (
            <AdaptiveVideo
              videoUrl={videoUrl}
              title={personalStoryTitle}
              lang={lang}
              poster={poster}
              embedLabel={fr ? "Écouter le récit" : "Watch the story"}
            />
          ) : (
            <Link
              href={`/${lang}${personalStoryPath}`}
              aria-label={personalStoryTitle}
            >
              <Image
                src={poster}
                alt=""
                width={1440}
                height={810}
                sizes="(max-width: 760px) 94vw, 58vw"
                className={styles.poster}
              />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
