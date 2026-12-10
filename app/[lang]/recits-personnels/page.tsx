import {
  PersonalStory,
  personalStoryPath,
  personalStoryTitle,
} from "@/components/personal-story";
import { locale } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props) {
  const lang = locale((await params).lang);
  return pageMetadata(
    lang,
    personalStoryPath,
    personalStoryTitle,
    lang === "fr"
      ? "Un récit personnel de Dominique Soucy."
      : "A personal story by Dominique Soucy.",
  );
}

export default async function PersonalStoriesPage({ params }: Props) {
  return <PersonalStory lang={locale((await params).lang)} dedicated />;
}
