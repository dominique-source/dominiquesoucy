"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { STORY_LIMIT, STORY_TIME_ZONE, suggestStoryPlan, suggestStoryStart } from "@/lib/studio/story-plan";
import { withStoryDraft, type StoryAsset, type StoryDraft } from "./story-planner-storage";

const blank: StoryDraft = { assets: [], slots: [], start: "", repeat: false, destination: "instagram" };

function StoryPreview({ file }: { file: File }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const source = URL.createObjectURL(file);
    let active = true;
    queueMicrotask(() => { if (active) setUrl(source); });
    return () => { active = false; URL.revokeObjectURL(source); };
  }, [file]);
  if (!url) return <div className="stories-preview"/>;
  return file.type.startsWith("video/")
    ? <video className="stories-preview" src={url} preload="metadata" muted playsInline controls aria-label={file.name}/>
    // The URL is a local object URL, never sent to Next.js image optimization.
    // eslint-disable-next-line @next/next/no-img-element
    : <img className="stories-preview" src={url} alt={file.name}/>;
}

function download(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function StoryPlanner({ lang }: { lang: "fr" | "en" }) {
  const fr = lang === "fr";
  const [draft, setDraft] = useState(blank);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [notice, setNotice] = useState("");
  const latest = useRef(blank);
  const writes = useRef<Promise<unknown>>(Promise.resolve());
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    void withStoryDraft().then(saved => {
      if (!active) return;
      latest.current = saved ?? { ...blank, start: suggestStoryStart() };
      setDraft(latest.current);
      setReady(true);
    }).catch(() => {
      if (!active) return;
      latest.current = { ...blank, start: suggestStoryStart() };
      setDraft(latest.current);
      setStorageError(true);
      setReady(true);
    });
    return () => { active = false; };
  }, []);

  function change(update: Partial<StoryDraft>) {
    const next = { ...latest.current, ...update };
    latest.current = next;
    setDraft(next);
    writes.current = writes.current.then(() => withStoryDraft(next))
      .then(() => setStorageError(false), () => setStorageError(true));
  }

  function importMedia(input: FileList | File[]) {
    const { assets } = latest.current;
    const files = Array.from(input).filter(file => /^(image|video)\//.test(file.type) && file.size > 0);
    const additions = files.slice(0, STORY_LIMIT - assets.length).map(file => ({ file, id: crypto.randomUUID() }));
    if (additions.length) change({ assets: [...assets, ...additions] });
    if (!files.length) setNotice(fr ? "Choisis des fichiers photo ou vidéo." : "Choose photo or video files.");
    else if (files.length > additions.length) setNotice(fr ? "Limite de 30 médias atteinte." : "30-media limit reached.");
    else setNotice("");
  }

  function plan() {
    if (draft.slots.length && !window.confirm(fr ? "Remplacer le calendrier actuel par de nouveaux créneaux ?" : "Replace the current schedule with new slots?")) return;
    const slots = suggestStoryPlan(draft.assets.map(asset => asset.id), draft.start, draft.repeat);
    if (!slots) { setNotice(fr ? "Choisis une date et une heure valides à Québec." : "Choose a valid date and time in Québec."); return; }
    change({ slots });
    setNotice("");
  }

  const media = new Map(draft.assets.map(asset => [asset.id, asset.file]));
  const scheduledIds = new Set(draft.slots.map(slot => slot.mediaId));
  const reserve = draft.assets.filter(asset => !scheduledIds.has(asset.id));
  const targets = {
    instagram: "Instagram · Dom Soucy Média",
    facebook: "Facebook · Dom Soucy Média",
    both: "Instagram + Facebook · Dom Soucy Média",
  };
  const sortedSlots = draft.slots.map((slot, index) => ({ slot, index })).sort((a, b) => a.slot.at.localeCompare(b.slot.at));

  return <div className="studio-workspace">
    <nav className="studio-workspace-nav" aria-label={fr ? "Navigation du Studio" : "Studio navigation"}>
      <Link href={`/${lang}/studio-live`} className="studio-workspace-brand">DOM SOUCY <b>STUDIO.</b></Link>
      <Link href={`/${lang}/studio-site`} className="studio-workspace-nav-link">{fr ? "ORGANISER LE SITE WEB" : "ORGANIZE WEBSITE"} ↗</Link>
    </nav>
    <main className="studio-workspace-home stories-workspace">
      <h1>{fr ? "PLANIFIER" : "PLAN"} <em>STORIES</em></h1>
      <p className="stories-lead">{fr
        ? "Prépare ton lot, puis programme-le dans Meta Business Suite. La publication directe depuis le Studio attend la connexion Meta."
        : "Prepare your batch, then schedule it in Meta Business Suite. Direct Studio publishing awaits a Meta connection."}</p>
      <div className="stories-tools">
        <section className="stories-import" onDragOver={event => event.preventDefault()}
          onDrop={(event: DragEvent) => { event.preventDefault(); if (ready) importMedia(event.dataTransfer.files); }}>
          <strong>{draft.assets.length} / {STORY_LIMIT}</strong>
          <p>{fr ? "Dépose tes photos ou tes vidéos ici." : "Drop your photos or videos here."}</p>
          <input ref={fileInput} type="file" multiple accept="image/*,video/*" hidden onChange={event => {
            if (event.currentTarget.files) importMedia(event.currentTarget.files);
            event.currentTarget.value = "";
          }}/>
          <button type="button" className="stories-button" disabled={!ready || draft.assets.length >= STORY_LIMIT}
            onClick={() => fileInput.current?.click()}>{fr ? "Importer des médias" : "Import media"}</button>
        </section>
        <section className="stories-settings">
          <label>{fr ? "Premier créneau · Heure de Québec" : "First slot · Québec time"}
            <input type="datetime-local" value={draft.start} disabled={!ready} onChange={event => change({ start: event.currentTarget.value })}/>
          </label>
          <label>{fr ? "Destination prévue" : "Planned destination"}
            <select value={draft.destination} disabled={!ready} onChange={event => {
              const value = event.currentTarget.value;
              if (value === "instagram" || value === "facebook" || value === "both") change({ destination: value });
            }}>
              {Object.entries(targets).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
            </select>
          </label>
          <label className="stories-repeat">
            <input type="checkbox" checked={draft.repeat} disabled={!ready} onChange={event => change({ repeat: event.currentTarget.checked })}/>
            {fr ? "Reprendre en journée si des créneaux restent libres" : "Repeat in daytime if slots remain open"}
          </label>
          <button type="button" className="stories-button stories-primary" disabled={!ready || !draft.assets.length || !draft.start}
            onClick={plan}>{fr ? "Suggérer 3 jours · toutes les 4 h" : "Suggest 3 days · every 4 hours"}</button>
        </section>
      </div>
      {notice && <p role="status">{notice}</p>}
      {storageError && <p role="alert">{fr ? "La sauvegarde sur cet appareil est indisponible. Garde cet onglet ouvert." : "Saving on this device is unavailable. Keep this tab open."}</p>}
      {!!draft.assets.length && <details className="stories-media" open={!draft.slots.length}>
        <summary>{fr ? "Ordre des médias" : "Media order"}</summary>
        <div className="stories-media-grid">
          {draft.assets.map((asset: StoryAsset, index) => <article className="stories-card" key={asset.id}>
            <StoryPreview file={asset.file}/>
            <p title={asset.file.name}>{asset.file.name}</p>
            <div className="stories-actions">
              {[-1, 1].map(delta => <button type="button" className="stories-button" key={delta}
                disabled={index + delta < 0 || index + delta >= draft.assets.length}
                aria-label={delta < 0 ? (fr ? "Monter" : "Move up") : (fr ? "Descendre" : "Move down")}
                onClick={() => {
                  const ordered = [...latest.current.assets];
                  [ordered[index], ordered[index + delta]] = [ordered[index + delta], ordered[index]];
                  change({ assets: ordered });
                }}>{delta < 0 ? "↑" : "↓"}</button>)}
              <button type="button" className="stories-button" onClick={() => {
                if (scheduledIds.has(asset.id) && !window.confirm(fr ? "Retirer aussi ses créneaux du brouillon ?" : "Also remove its scheduled slots from the draft?")) return;
                change({ assets: draft.assets.filter(item => item.id !== asset.id), slots: draft.slots.filter(slot => slot.mediaId !== asset.id) });
              }}>{fr ? "Retirer" : "Remove"}</button>
            </div>
          </article>)}
        </div>
      </details>}
      {!!draft.slots.length && <section className="stories-calendar">
        <h2>{fr ? "Calendrier" : "Schedule"} · {draft.slots.length}</h2>
        <p>{fr ? "Heure de Québec · Brouillon à programmer dans Meta" : "Québec time · Draft for Meta scheduling"}</p>
        <div className="stories-actions">
          <a className="stories-button stories-primary" href="https://business.facebook.com/latest/planner" target="_blank" rel="noreferrer">Meta Business Suite ↗</a>
          <button type="button" className="stories-button" onClick={() => {
            const rows = sortedSlots.map(({ slot }) => `${slot.at.replace("T", " ")} · ${media.get(slot.mediaId)?.name ?? ""}${slot.repeat ? (fr ? " · Reprise" : " · Repeat") : ""}`);
            download(new Blob([[targets[draft.destination], STORY_TIME_ZONE, "", ...rows].join("\n")], { type: "text/plain;charset=utf-8" }), "calendrier-stories.txt");
          }}>{fr ? "Télécharger le calendrier" : "Download schedule"}</button>
        </div>
        <ol>
          {sortedSlots.map(({ slot, index }) => {
            const file = media.get(slot.mediaId);
            return <li key={index}>
              <label>{fr ? "Date et heure" : "Date and time"}<input type="datetime-local" value={slot.at} onChange={event => {
                const at = event.currentTarget.value;
                if (at) change({ slots: draft.slots.map((row, i) => i === index ? { ...row, at } : row) });
              }}/></label>
              <div className="stories-slot-media">
                <span title={file?.name}>{file?.name}</span>
                {slot.repeat && <small>{fr ? "Reprise" : "Repeat"}</small>}
              </div>
              <div className="stories-actions">
                {file && <button type="button" className="stories-button" onClick={() => download(file, file.name)}>{fr ? "Télécharger" : "Download"}</button>}
                <button type="button" className="stories-button" onClick={() => change({ slots: draft.slots.filter((_, i) => i !== index) })}>{fr ? "Retirer le créneau" : "Remove slot"}</button>
              </div>
            </li>;
          })}
        </ol>
        {!!reserve.length && <details className="stories-reserve">
          <summary>{fr ? "En réserve" : "In reserve"} · {reserve.length}</summary>
          {reserve.map(asset => <div key={asset.id}>
            <span>{asset.file.name}</span>
            <button type="button" className="stories-button" onClick={() => change({
              slots: [...draft.slots, { mediaId: asset.id, at: draft.start }],
            })}>{fr ? "Ajouter un créneau" : "Add a slot"}</button>
          </div>)}
        </details>}
      </section>}
    </main>
  </div>;
}
