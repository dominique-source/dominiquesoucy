import { get } from "@vercel/blob";
import { hasManifestoDownload, manifestoSaleConfig } from "@/lib/manifesto-sale";

export async function GET(request: Request) {
  const config = manifestoSaleConfig();
  const order = new URL(request.url).searchParams.get("commande");
  const headers = { "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" };

  try {
    if (!config || !order || !await hasManifestoDownload(config.blobToken, order)) {
      return new Response(null, { status: 404, headers });
    }
    const file = await get(config.pdfPath, { access: "private", token: config.blobToken });
    if (file?.statusCode !== 200) return new Response(null, { status: 503, headers });

    return new Response(file.stream, { headers: {
      ...headers,
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Manifeste-Arts-Sportifs.pdf"',
      "X-Content-Type-Options": "nosniff",
    } });
  } catch (error) {
    console.error("Manifesto download unavailable", error instanceof Error ? error.name : "UnknownError");
    return new Response(null, { status: 503, headers });
  }
}
