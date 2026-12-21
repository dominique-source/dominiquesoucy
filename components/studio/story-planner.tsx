"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { STORY_LIMIT, STORY_TIME_ZONE, quebecTime, suggestStoryStart } from "@/lib/studio/story-plan";
import { withStoryDraft, type StoryDraft } from "./story-planner-storage";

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

function calendarDate(day: string, offset: number) {
  const date = new Date(day + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

function weekStart(day: string) {
  const weekday = new Date(day + "T12:00:00Z").getUTCDay();
  return calendarDate(day, -((weekday + 6) % 7));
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
  const [week, setWeek] = useState("");
  const [selected, setSelected] = useState("");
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

  function assign(at: string, mediaId: string) {
    const { assets, slots } = latest.current;
    if (!at || at <= quebecTime(new Date()) || !assets.some(asset => asset.id === mediaId)) return;
    if (slots.some(slot => slot.at === at)) {
      setNotice(fr ? "Ce créneau est déjà occupé." : "This slot is already occupied.");
      return;
    }
    change({ slots: [...slots, { at, mediaId }] });
    setNotice("");
    setSelected("");
  }

  function plan() {
    const { assets, slots, start, repeat } = latest.current;
    const now = quebecTime(new Date());
    if (!start || start <= now || !Number.isFinite(Date.parse(start + "Z"))) {
      setNotice(fr ? "Choisis un premier créneau à venir." : "Choose a first slot in the future.");
      return;
    }
    const used = new Set(slots.map(slot => slot.mediaId));
    const occupied = new Set(slots.map(slot => slot.at));
    const pool = assets.filter(asset => !used.has(asset.id));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const filled: StoryDraft["slots"] = [];
    const first = Date.parse(start + "Z");
    for (let i = 0; i < (repeat ? 18 : 42); i++) {
      const at = new Date(first + i * 4 * 3_600_000).toISOString().slice(0, 16);
      if (occupied.has(at)) continue;
      const asset = pool[filled.length] ?? (repeat ? assets[filled.length % assets.length] : undefined);
      if (!asset) break;
      filled.push({ at, mediaId: asset.id, repeat: filled.length >= pool.length });
    }
    change({ slots: [...slots, ...filled] });
    setWeek(weekStart(start.slice(0, 10)));
    setNotice(fr ? `${filled.length} créneau(x) ajouté(s).` : `Added ${filled.length} slot(s).`);
  }

  const media = new Map(draft.assets.map(asset => [asset.id, asset.file]));
  const shownWeek = week || (ready ? weekStart((draft.start || quebecTime(new Date())).slice(0, 10)) : "");
  const scheduledIds = new Set(draft.slots.map(slot => slot.mediaId));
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
            <input type="datetime-local" value={draft.start} disabled={!ready} onChange={event => { setWeek(""); change({ start: event.currentTarget.value }); }}/>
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
            {fr ? "Limiter à 3 jours et répéter au besoin" : "Limit to 3 days and repeat as needed"}
          </label>
          <button type="button" className="stories-button stories-primary" disabled={!ready || !draft.assets.length || !draft.start}
            onClick={plan}>{fr ? "Répartir au hasard · toutes les 4 h" : "Shuffle into slots · every 4 hours"}</button>
        </section>
      </div>
      {notice && <p role="status">{notice}</p>}
      {storageError && <p role="alert">{fr ? "La sauvegarde sur cet appareil est indisponible. Garde cet onglet ouvert." : "Saving on this device is unavailable. Keep this tab open."}</p>}
      {!!draft.assets.length && <section className="stories-media">
        <h2>{fr ? "Médias importés" : "Imported media"}</h2>
        <p>{fr ? "Glisse un média sur l’heure du jour choisi ou clique sur Placer." : "Drag media onto the chosen day’s time field or select Place."}</p>
        <div className="stories-media-grid">
          {draft.assets.map(asset => <article className="stories-card" key={asset.id} draggable
            onDragStart={event => event.dataTransfer.setData("application/x-story-media", asset.id)}>
            <StoryPreview file={asset.file}/>
            <p title={asset.file.name}>{asset.file.name}</p>
            <div className="stories-actions">
              <button type="button" className="stories-button" aria-pressed={selected === asset.id}
                onClick={() => setSelected(selected === asset.id ? "" : asset.id)}>
                {selected === asset.id ? (fr ? "Sélectionné" : "Selected") : (fr ? "Placer" : "Place")}
              </button>
              <button type="button" className="stories-button" onClick={() => {
                if (scheduledIds.has(asset.id) && !window.confirm(fr ? "Retirer aussi ses créneaux du brouillon ?" : "Also remove its scheduled slots from the draft?")) return;
                change({ assets: draft.assets.filter(item => item.id !== asset.id), slots: draft.slots.filter(slot => slot.mediaId !== asset.id) });
              }}>{fr ? "Retirer" : "Remove"}</button>
            </div>
          </article>)}
        </div>
      </section>}
      {shownWeek && <section className="stories-calendar">
        <h2>{fr ? "Calendrier" : "Schedule"} · {draft.slots.length}</h2>
        <p>{fr ? "Heure de Québec · Brouillon à programmer dans Meta" : "Québec time · Draft for Meta scheduling"}</p>
        <div className="stories-actions">
          <a className="stories-button stories-primary" href="https://business.facebook.com/latest/planner" target="_blank" rel="noreferrer">Meta Business Suite ↗</a>
          <button type="button" className="stories-button" onClick={() => {
            const rows = sortedSlots.map(({ slot }) => `${slot.at.replace("T", " ")} · ${media.get(slot.mediaId)?.name ?? ""}${slot.repeat ? (fr ? " · Reprise" : " · Repeat") : ""}`);
            download(new Blob([[targets[draft.destination], STORY_TIME_ZONE, "", ...rows].join("\n")], { type: "text/plain;charset=utf-8" }), "calendrier-stories.txt");
          }}>{fr ? "Télécharger le calendrier" : "Download schedule"}</button>
        </div>
        <div className="stories-actions" style={{ marginBlock: "1rem" }}>
          <button type="button" className="stories-button" onClick={() => setWeek(calendarDate(shownWeek, -7))}>← {fr ? "Semaine précédente" : "Previous week"}</button>
          <button type="button" className="stories-button" onClick={() => setWeek(calendarDate(shownWeek, 7))}>{fr ? "Semaine suivante" : "Next week"} →</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: ".65rem" }}>
          {Array.from({ length: 7 }, (_, offset) => {
            const day = calendarDate(shownWeek, offset);
            const label = new Intl.DateTimeFormat(fr ? "fr-CA" : "en-CA", {
              weekday: "short", month: "short", day: "numeric", timeZone: "UTC",
            }).format(new Date(day + "T12:00:00Z"));
            return <section className="stories-card" key={day}>
              <h3>{label}</h3>
              <form onSubmit={event => {
                event.preventDefault();
                assign(day + "T" + new FormData(event.currentTarget).get("time"), selected);
              }} onDragOver={event => {
                if (event.dataTransfer.types.includes("application/x-story-media")) event.preventDefault();
              }} onDrop={event => {
                event.preventDefault();
                assign(day + "T" + new FormData(event.currentTarget).get("time"), event.dataTransfer.getData("application/x-story-media"));
              }}>
                <label>{fr ? "Heure du créneau" : "Slot time"}
                  <input type="time" name="time" required defaultValue={draft.start.slice(11) || "07:00"}
                    style={{ width: "100%", colorScheme: "dark", padding: ".35rem", marginBottom: ".35rem" }}/>
                </label>
                <button type="submit" className="stories-button" disabled={!selected}>{fr ? "Placer ici" : "Place here"}</button>
              </form>
              {sortedSlots.filter(({ slot }) => slot.at.startsWith(day + "T")).map(({ slot, index }) => {
                const file = media.get(slot.mediaId);
                return <div className="stories-slot-media" key={index} style={{ marginTop: ".7rem" }}>
                  <strong>{slot.at.slice(11)}</strong>
                  <span title={file?.name}>{file?.name}</span>
                  <label>{fr ? "Déplacer" : "Reschedule"}<input type="datetime-local" value={slot.at} onChange={event => {
                    const at = event.currentTarget.value;
                    if (!at || at <= quebecTime(new Date()) || draft.slots.some((row, i) => i !== index && row.at === at)) return;
                    change({ slots: draft.slots.map((row, i) => i === index ? { ...row, at } : row) });
                  }}/></label>
                  <div className="stories-actions">
                    {file && <button type="button" className="stories-button" onClick={() => download(file, file.name)}>{fr ? "Télécharger" : "Download"}</button>}
                    <button type="button" className="stories-button" onClick={() => change({ slots: draft.slots.filter((_, i) => i !== index) })}>{fr ? "Retirer" : "Remove"}</button>
                  </div>
                </div>;
              })}
            </section>;
          })}
        </div>
      </section>}
    </main>
  </div>;
}
