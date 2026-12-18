import { Barbershop } from "@/components/barbershop";
import { RoadToGames } from "@/components/road-to-games";
import { Conferences } from "@/components/conferences";
import { ImpactSection } from "@/components/impact-section";
import { PersonalStory } from "@/components/personal-story";
import { YoungerSelf } from "@/components/younger-self";
import { MediaLibrary } from "@/components/media-library";
import { CinematicHero } from "@/components/cinematic-hero";
import { locale, dict } from "@/lib/i18n";
import { pageMetadata, jsonLd } from "@/lib/metadata";
import { site } from "@/lib/config";
import "./home-streamlined.css";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = locale((await params).lang);
  return pageMetadata(
    lang,
    "",
    "Dominique Soucy — " + dict(lang).eyebrow,
    dict(lang).positioning,
  );
}
export default async function Home({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const lang = locale((await params).lang);
  const d = dict(lang);
  const archiveTitle = lang === "fr" ? "30 ans sur le terrain" : "30 years on the field";
  return (
    <div className="home-v2 home-streamlined">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Dominique Soucy",
            url: site.url,
            description: d.bio,
          }),
        }}
      />
      <CinematicHero lang={lang} />
      <MediaLibrary lang={lang} />
      <ImpactSection lang={lang} />
      <Barbershop lang={lang} />
      <Conferences lang={lang} />
      <RoadToGames lang={lang} />
      <YoungerSelf lang={lang} />
      <PersonalStory lang={lang} />
      <section
        id="parcours"
        aria-label={archiveTitle}
        className="home-archive"
      >
        <div className="home-archive-toolbar">
          <span>{archiveTitle}</span>
          <a href="#top" className="home-archive-return">
            <span aria-hidden="true">↑</span>
            {lang === "fr" ? "Retour au site" : "Back to site"}
          </a>
        </div>
        <iframe
          src={`/journey-prototype-v6.html?lang=${lang}`}
          title={archiveTitle}
          loading="lazy"
          className="home-archive-frame"
        />
      </section>
    </div>
  );
}
