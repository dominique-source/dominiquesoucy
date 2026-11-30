import { session } from "@/lib/studio/auth";
import { locale } from "@/lib/i18n";
import { redirect } from "next/navigation";
import { StoryPlanner } from "@/components/studio/story-planner";
import "./stories.css";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  const lang = locale((await params).lang);
  if (!await session().catch(() => null)) redirect(`/${lang}/studio-live`);
  return <StoryPlanner lang={lang}/>;
}
