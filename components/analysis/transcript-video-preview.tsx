"use client";

import { useEffect, useRef, useState } from "react";

function formatTime(seconds: number) {
  const tenths = Math.round(seconds * 10);
  return `${Math.floor(tenths / 600)}:${(tenths % 600 / 10).toFixed(1).padStart(4, "0")}`;
}

export function TranscriptVideoPreview({ video, start, end, label, fr, onCreate, canCreate }: {
  video: File;
  start: number;
  end: number;
  label: string;
  fr: boolean;
  onCreate: (start: number, end: number, title: string, sourceDuration: number) => boolean;
  canCreate: boolean;
}) {
  const playerRef = useRef<HTMLVideoElement>(null);
  const [sourceDuration, setSourceDuration] = useState(0);
  const [position, setPosition] = useState(start);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [editing, setEditing] = useState(false);
  const [clipStart, setClipStart] = useState(start);
  const [clipEnd, setClipEnd] = useState(end);
  const [title, setTitle] = useState("");
  const [createError, setCreateError] = useState(false);
  const rangeStart = editing ? 0 : start;
  const rangeEnd = editing ? sourceDuration : Math.min(end, sourceDuration);
  const rangeDuration = Math.max(0, rangeEnd - rangeStart);
  const valid = clipEnd > clipStart && clipEnd <= sourceDuration && clipEnd - clipStart <= 600;

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    const url = URL.createObjectURL(video);
    player.src = url;
    return () => {
      player.pause();
      player.removeAttribute("src");
      player.load();
      URL.revokeObjectURL(url);
    };
  }, [video]);

  const seek = (at: number) => {
    const player = playerRef.current;
    if (!player) return;
    player.pause();
    player.currentTime = Math.max(rangeStart, Math.min(rangeEnd, at));
    setPosition(player.currentTime);
  };

  return <div className="studio-transcript-player studio-transcript-cutter" aria-label={label}>
    <div className="studio-transcript-monitor">
      <video ref={playerRef} playsInline preload="metadata" aria-label={label}
        onLoadedMetadata={event => {
          const player = event.currentTarget;
          const duration = Math.min(7200, player.duration);
          if (!Number.isFinite(duration) || duration <= start) { setError(true); return; }
          player.currentTime = start;
          setSourceDuration(duration);
          setClipEnd(Math.min(end, duration));
        }}
        onTimeUpdate={event => {
          const player = event.currentTarget;
          if (!rangeDuration) return;
          if (player.currentTime >= rangeEnd) {
            player.pause();
            if (player.currentTime > rangeEnd) player.currentTime = rangeEnd;
          }
          setPosition(Math.max(rangeStart, Math.min(rangeEnd, player.currentTime)));
        }}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setError(true)}/>
      {error && <p role="alert">{fr ? "Impossible de lire ce bloc vidéo." : "Unable to play this video block."}</p>}
      <div className="studio-transcript-controls">
        <button type="button" className="analysis-secondary" disabled={!rangeDuration || error} onClick={() => {
          const player = playerRef.current;
          if (!player) return;
          if (!player.paused) { player.pause(); return; }
          if (player.currentTime < rangeStart || player.currentTime >= rangeEnd) player.currentTime = rangeStart;
          void player.play().catch(() => setError(true));
        }}>{playing ? "Pause" : fr ? "Lecture" : "Play"}</button>
        <input type="range" aria-label={editing ? (fr ? "Position dans la vidéo source" : "Source video position") : (fr ? "Position dans le bloc" : "Position in block")}
          min={0} max={rangeDuration || 1} step="any" disabled={!rangeDuration || error}
          value={Math.max(0, Math.min(rangeDuration, position - rangeStart))}
          onChange={event => seek(rangeStart + Number(event.currentTarget.value))}/>
        <span>{formatTime(Math.max(0, position - rangeStart))} / {formatTime(rangeDuration)}</span>
      </div>
    </div>
    <div className="studio-transcript-cut">
      <button type="button" className="analysis-secondary" aria-expanded={editing} disabled={!sourceDuration || error || !canCreate}
        onClick={() => {
          if (editing) seek(start);
          else playerRef.current?.pause();
          setEditing(!editing);
        }}>
        {editing ? (fr ? "Fermer la découpe" : "Close clip editor") : (fr ? "Créer ma propre capsule" : "Create my own clip")}
      </button>
      {!canCreate&&<p>{fr ? "Ce projet contient déjà 40 capsules." : "This project already contains 40 clips."}</p>}
      {editing && <>
        <div className="studio-transcript-jumps">
          <button type="button" className="analysis-secondary" onClick={() => seek(position - 20)}>−20 s</button>
          <button type="button" className="analysis-secondary" onClick={() => seek(position - .1)}>−0,1 s</button>
          <button type="button" className="analysis-secondary" onClick={() => seek(position + .1)}>+0,1 s</button>
          <button type="button" className="analysis-secondary" onClick={() => seek(position + 20)}>+20 s</button>
        </div>
        <label className="studio-transcript-boundary">
          {fr ? "Début" : "Start"} · {formatTime(clipStart)}
          <input type="range" min={0} max={sourceDuration} step="any" value={clipStart}
            onChange={event => { const at = Number(event.currentTarget.value); setClipStart(at); seek(at); }}/>
        </label>
        <button type="button" className="analysis-secondary" onClick={() => setClipStart(position)}>
          {fr ? "Début au curseur" : "Set start at playhead"}
        </button>
        <label className="studio-transcript-boundary">
          {fr ? "Fin" : "End"} · {formatTime(clipEnd)}
          <input type="range" min={0} max={sourceDuration} step="any" value={clipEnd}
            onChange={event => { const at = Number(event.currentTarget.value); setClipEnd(at); seek(at); }}/>
        </label>
        <button type="button" className="analysis-secondary" onClick={() => setClipEnd(position)}>
          {fr ? "Fin au curseur" : "Set end at playhead"}
        </button>
        <label className="studio-transcript-boundary">
          {fr ? "Titre (facultatif)" : "Title (optional)"}
          <input type="text" maxLength={100} value={title} onChange={event => setTitle(event.currentTarget.value)}/>
        </label>
        <p>{fr ? "Durée" : "Duration"} · {formatTime(Math.max(0, clipEnd - clipStart))}</p>
        {!valid && <p role="status">{fr ? "Choisis une fin après le début. Maximum 10 minutes." : "Choose an end after the start. Maximum 10 minutes."}</p>}
        {createError && <p role="alert">{fr ? "La coupe dépasse la durée du projet." : "The cut exceeds the project duration."}</p>}
        <button type="button" className="analysis-primary" disabled={!valid || !canCreate}
          onClick={() => setCreateError(!onCreate(clipStart, clipEnd, title, sourceDuration))}>
          {fr ? "Créer ma capsule" : "Create my clip"}
        </button>
      </>}
    </div>
  </div>;
}
