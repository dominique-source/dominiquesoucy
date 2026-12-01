import recordings from "@/lib/analysis/dj-recordings.json";
import { isDjRealSound } from "@/lib/analysis/dj-catalog";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ kind: string }> },
) {
  const { kind } = await params;
  if (!isDjRealSound(kind)) return new Response(null, { status: 404 });

  try {
    const response = await fetch(recordings[kind].url, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok || !response.body ||
        !response.headers.get("content-type")?.startsWith("audio/")) {
      return new Response(null, { status: 502 });
    }
    return new Response(response.body, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=86400, s-maxage=604800",
      },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
