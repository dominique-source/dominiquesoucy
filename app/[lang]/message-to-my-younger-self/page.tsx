import { YoungerSelf } from "@/components/younger-self";
import { locale } from "@/lib/i18n";

export const metadata = { title: "Message to My Younger Self" };

export default async function Page({ params }: { params: Promise<{ lang: string }> }) {
  return <YoungerSelf lang={locale((await params).lang)} episode />;
}
