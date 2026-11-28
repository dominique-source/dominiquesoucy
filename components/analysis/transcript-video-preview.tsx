"use client";

import { useEffect, useRef, useState } from "react";

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

export function TranscriptVideoPreview({ video, start, end, label, fr }: {
  video: File;
  start: number;
  end: number;
  label: string;
  fr: boolean;
}) {
  const playerRef = useRef<HTMLVideoElement>(null);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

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

  return <div className="studio-transcript-player" aria-label={label}>
    <video ref={playerRef} playsInline preload="metadata" aria-label={label}
      onLoadedMetadata={event => {
        const player = event.currentTarget;
        const length = Math.min(end, player.duration) - start;
        if (!Number.isFinite(length) || length <= 0) { setError(true); return; }
        player.currentTime = start;
        setDuration(length);
      }}
      onTimeUpdate={event => {
        const player = event.currentTarget;
        if (!duration) return;
        const elapsed = Math.max(0, player.currentTime - start);
        if (elapsed >= duration) {
          player.pause();
          if (elapsed > duration) player.currentTime = start + duration;
        }
        setPosition(Math.min(duration, elapsed));
      }}
      onPlay={() => setPlaying(true)}
      onPause={() => setPlaying(false)}
      onError={() => setError(true)}/>
    {error && <p role="alert">{fr ? "Impossible de lire ce bloc vidéo." : "Unable to play this video block."}</p>}
    <div className="studio-transcript-controls">
      <button type="button" className="analysis-secondary" disabled={!duration || error} onClick={() => {
        const player = playerRef.current;
        if (!player) return;
        if (!player.paused) { player.pause(); return; }
        if (player.currentTime < start || player.currentTime >= start + duration) player.currentTime = start;
        void player.play().catch(() => setError(true));
      }}>{playing ? "Pause" : fr ? "Lecture" : "Play"}</button>
      <input type="range" aria-label={fr ? "Position dans le bloc" : "Position in block"}
        min={0} max={duration || 1} step={0.01} value={position} disabled={!duration || error}
        onChange={event => {
          const elapsed = Number(event.currentTarget.value);
          if (playerRef.current) playerRef.current.currentTime = start + elapsed;
          setPosition(elapsed);
        }}/>
      <span>{formatTime(position)} / {formatTime(duration)}</span>
    </div>
  </div>;
}
