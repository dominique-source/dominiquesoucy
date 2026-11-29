"use client";

import { useEffect, useRef, useState } from "react";
import { createTransparentBubblePng, downloadBubblePng } from "@/lib/analysis/transparent-bubble-png";
import { REEL_SAFE_BOTTOM } from "@/lib/analysis/reel-signature";

const WIDTH = 1080;
const HEIGHT = 1920;

export function ReelCoverEditor({ fr, text, getVideo }: {
  fr: boolean;
  text: string;
  getVideo: () => HTMLVideoElement | null;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [square, setSquare] = useState(false);
  const [renderedText, setRenderedText] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!photo || !text.trim()) return;
    let cancelled = false;
    const url = URL.createObjectURL(photo);
    const img = new Image();
    img.src = url;
    async function draw() {
      await img.decode();
      const overlay = await createImageBitmap(await createTransparentBubblePng({ style: "reel", caption: text, question: "" }));
      try {
        if (cancelled) return;
        const ctx = canvas.current?.getContext("2d", { alpha: false });
        if (!ctx) throw Error("CANVAS_UNAVAILABLE");
        const scale = Math.max(WIDTH / img.naturalWidth, HEIGHT / img.naturalHeight);
        const w = img.naturalWidth * scale, h = img.naturalHeight * scale;
        ctx.drawImage(img, (WIDTH - w) / 2, (HEIGHT - h) / 2, w, h);
        const shade = ctx.createLinearGradient(0, HEIGHT * .35, 0, HEIGHT * .78);
        shade.addColorStop(0, "#0a0a0a00");
        shade.addColorStop(1, "#0a0a0ad9");
        ctx.fillStyle = shade;
        ctx.fillRect(0, HEIGHT * .35, WIDTH, HEIGHT * .65);
        const artWidth = WIDTH * .9, artHeight = artWidth * overlay.height / overlay.width;
        ctx.drawImage(overlay, (WIDTH - artWidth) / 2, HEIGHT * (1 - REEL_SAFE_BOTTOM) - artHeight, artWidth, artHeight);
        setRenderedText(text);
      } finally {
        overlay.close();
      }
    }
    void draw().catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; URL.revokeObjectURL(url); };
  }, [photo, text]);

  const setSource = (image: Blob) => { setRenderedText(""); setError(false); setPhoto(image); };
  return <section className="studio-reel-cover" aria-label={fr ? "Couverture Instagram" : "Instagram cover"}>
    <strong>{fr ? "COUVERTURE INSTAGRAM" : "INSTAGRAM COVER"}</strong>
    <p className="analysis-note">{fr
      ? "Pour retrouver le look de la maquette, choisis une photo sans texte incrusté. La couverture reprend ta phrase du Reel."
      : "Choose a photo without embedded text for a clean cover. The cover uses your Reel headline."}</p>
    <div className="studio-reel-cover-actions">
      <label className="analysis-secondary">
        {fr ? "Choisir une photo" : "Choose a photo"}
        <input type="file" accept="image/*" aria-label={fr ? "Photo de couverture" : "Cover photo"} onChange={event => {
          const file = event.currentTarget.files?.[0];
          if (file) setSource(file);
          event.currentTarget.value = "";
        }}/>
      </label>
      <button type="button" className="analysis-secondary" onClick={() => {
        const video = getVideo();
        if (!video || video.readyState < 2 || video.seeking || !video.videoWidth) { setError(true); return; }
        const snapshot = document.createElement("canvas");
        snapshot.width = video.videoWidth;
        snapshot.height = video.videoHeight;
        const ctx = snapshot.getContext("2d");
        if (!ctx) { setError(true); return; }
        ctx.drawImage(video, 0, 0);
        snapshot.toBlob(blob => { if (blob) setSource(blob); else setError(true); }, "image/png");
      }}>{fr ? "Utiliser l’image à l’écran" : "Use current video frame"}</button>
    </div>
    {error && <p role="alert">{fr ? "Choisis une photo ou place la vidéo sur une image lisible." : "Choose a photo or seek to a readable video frame."}</p>}
    <div className="studio-reel-cover-actions" hidden={!photo}>
      <button type="button" className="analysis-secondary" aria-pressed={square} onClick={() => setSquare(!square)}>
        {square ? (fr ? "Voir en 9:16" : "View 9:16") : (fr ? "Voir le carré de la grille" : "View square crop")}
      </button>
      <button type="button" className="analysis-primary" disabled={renderedText !== text || !text.trim() || error} onClick={() => {
        canvas.current?.toBlob(blob => {
          if (blob) downloadBubblePng(blob, "dom-soucy-couverture-reel.png");
          else setError(true);
        }, "image/png");
      }}>{fr ? "Télécharger la couverture" : "Download cover"}</button>
    </div>
    <div hidden={!photo || !text.trim()} className={"studio-reel-cover-frame"+(square?" is-square":"")}>
      <canvas ref={canvas} width={WIDTH} height={HEIGHT} aria-label={fr ? "Aperçu de la couverture" : "Cover preview"}/>
    </div>
  </section>;
}
