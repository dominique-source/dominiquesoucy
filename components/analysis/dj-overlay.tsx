"use client";

import { useEffect, useRef, useState } from "react";
import { drawDjVisual, type DjEvent } from "@/lib/analysis/dj-effects";
import { getDjImage } from "@/lib/analysis/dj-images";

export function DjOverlay({ event, format }: {event?: DjEvent;format:string}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const asset=event?.kind==="image"?event.asset:undefined;
  const [loaded,setLoaded]=useState<{ asset:string; bitmap:ImageBitmap }>();
  const width=format==="9:16"?540:format==="1:1"?720:960;
  const height=format==="9:16"?960:format==="1:1"?720:540;

  useEffect(()=>{
    if(!asset)return;
    let cancelled=false, bitmap:ImageBitmap|undefined;
    void getDjImage(asset).then(async blob=>{
      if(!blob||cancelled)return;
      const image=await createImageBitmap(blob);
      if(cancelled){image.close();return}
      bitmap=image;
      setLoaded({asset,bitmap:image});
    }).catch(()=>{});
    return()=>{cancelled=true;bitmap?.close()};
  },[asset]);
  useEffect(()=>{
    const ctx=canvas.current?.getContext("2d");
    if(!ctx)return;
    ctx.clearRect(0,0,width,height);
    const bitmap=loaded?.asset===asset&&loaded?.bitmap.width?loaded.bitmap:undefined;
    drawDjVisual(ctx,width,height,event,bitmap);
  },[asset,event,height,loaded,width]);
  return <canvas className="studio-dj-overlay" ref={canvas} width={width} height={height} aria-hidden="true"/>;
}
