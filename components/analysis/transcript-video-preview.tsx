"use client";

import { useEffect, useRef } from "react";

export function TranscriptVideoPreview({ video, start, end, label }: {
  video: File;
  start: number;
  end: number;
  label: string;
}) {
  const playerRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const url = URL.createObjectURL(video);
    const endTime = () => Math.min(end, player.duration);
    const seekToStart = () => {
      if (start < player.duration) player.currentTime = start;
    };
    const replayFromStart = () => {
      if (player.currentTime < start || player.currentTime >= endTime()) seekToStart();
    };
    const enforceRange = () => {
      if (player.currentTime < start) seekToStart();
      if (player.currentTime >= endTime() && start < endTime()) {
        player.pause();
        if (player.currentTime > endTime()) player.currentTime = endTime();
      }
    };

    player.addEventListener("loadedmetadata", seekToStart);
    player.addEventListener("play", replayFromStart);
    player.addEventListener("seeking", enforceRange);
    player.addEventListener("timeupdate", enforceRange);
    player.src = url;
    return () => {
      player.removeEventListener("loadedmetadata", seekToStart);
      player.removeEventListener("play", replayFromStart);
      player.removeEventListener("seeking", enforceRange);
      player.removeEventListener("timeupdate", enforceRange);
      player.pause();
      player.removeAttribute("src");
      player.load();
      URL.revokeObjectURL(url);
    };
  }, [video, start, end]);

  return <video ref={playerRef} controls playsInline preload="metadata" aria-label={label}/>;
}
