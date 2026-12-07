const episodeUrl = "https://oya4wkccal4b472l.private.blob.vercel-storage.com/younger-self/episode-02-kyjo82HpKQ2lt54FNc7hISUlEiw592.mp4";

export async function GET(request: Request) {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return new Response(null, { status: 503 });

  const headers = new Headers({ Authorization: `Bearer ${token}` });
  for (const name of ["range", "if-range"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  let video: Response;
  try {
    video = await fetch(episodeUrl, { method: request.method, headers, cache: "no-store" });
  } catch {
    return new Response(null, { status: 502 });
  }
  if (!video.ok && video.status !== 416) {
    await video.body?.cancel();
    return new Response(null, { status: 502 });
  }

  const responseHeaders = new Headers({ "content-type": "video/mp4" });
  for (const name of ["accept-ranges", "content-length", "content-range", "etag", "last-modified"]) {
    const value = video.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  return new Response(video.body, { status: video.status, headers: responseHeaders });
}

export const HEAD = GET;
