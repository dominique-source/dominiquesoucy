"use client";

import { useEffect, useRef } from "react";
import { drawDjVisual, type DjEvent } from "@/lib/analysis/dj-effects";
import { getDjImage } from "@/lib/analysis/dj-images";

export function DjOverlay({ event, format }: {event?: DjEvent;format:string}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const width=format==="9:16"?540:format==="1:1"?720:960;
  const height=format==="9:16"?960:format==="1:1"?720:540;
  useEffect(()=>{
    const ctx=canvas.current?.getContext("2d");
    if(!ctx)return;
    let cancelled=false;
    ctx.clearRect(0,0,width,height);
    if(event?.kind!=="image"){
      drawDjVisual(ctx,width,height,event);
      return;
    }
    if(event.asset)void getDjImage(event.asset).then(async blob=>{
      if(!blob||cancelled)return;
      const image=await createImageBitmap(blob);
      try { if(!cancelled)drawDjVisual(ctx,width,height,event,image); }
      finally { image.close(); }
    }).catch(()=>{});
    return()=>{cancelled=true};
  },[event,width,height]);
  return <canvas className="studio-dj-overlay" ref={canvas} width={width} height={height} aria-hidden="true"/>;
}
