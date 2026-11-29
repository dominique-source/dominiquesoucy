"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { DEFAULT_DJ_IMAGE_SIZE, djImageRect, drawDjVisual, type DjEvent, type DjPlacement } from "@/lib/analysis/dj-effects";
import { getDjImage } from "@/lib/analysis/dj-images";

const clamp = (value:number,min:number,max:number) => Math.min(max,Math.max(min,value));

export function DjOverlay({ event, format, fr, onAdjust }: {
  event?:DjEvent; format:string; fr?:boolean; onAdjust?:(placement:DjPlacement)=>void;
}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const asset=event?.kind==="image"?event.asset:undefined;
  const [loaded,setLoaded]=useState<{ asset:string; bitmap:ImageBitmap }>();
  const drag=useRef<{ x:number;y:number;startX:number;startY:number;size:number;resize:boolean;left:number;top:number }|undefined>(undefined);
  const width=format==="9:16"?540:format==="1:1"?720:960;
  const height=format==="9:16"?960:format==="1:1"?720:540;
  const bitmap=loaded?.asset===asset&&loaded?.bitmap.width?loaded.bitmap:undefined;
  const placement={ imageSize:event?.imageSize??DEFAULT_DJ_IMAGE_SIZE,imageX:event?.imageX??.5,imageY:event?.imageY??.5 };
  const rect=bitmap?djImageRect(width,height,bitmap.width,bitmap.height,placement.imageSize,placement.imageX,placement.imageY):undefined;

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
    drawDjVisual(ctx,width,height,event,bitmap);
  },[bitmap,event,height,width]);

  const begin=(e:PointerEvent<HTMLButtonElement>,resize:boolean)=>{
    if(e.button!==0||!rect)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current={x:e.clientX,y:e.clientY,startX:placement.imageX,startY:placement.imageY,size:placement.imageSize,resize,left:rect.x,top:rect.y};
  };
  const move=(e:PointerEvent<HTMLButtonElement>)=>{
    const state=drag.current,bounds=canvas.current?.getBoundingClientRect();
    if(!state||!bounds||!bounds.width||!bounds.height||!rect||!onAdjust)return;
    const dx=(e.clientX-state.x)/bounds.width,dy=(e.clientY-state.y)/bounds.height;
    if(state.resize&&bitmap){
      const limit=djImageRect(width,height,bitmap.width,bitmap.height,100);
      const widthDelta=dx*width/limit.width,heightDelta=dy*height/limit.height;
      const delta=Math.abs(widthDelta)>Math.abs(heightDelta)?widthDelta:heightDelta;
      const max=100*Math.min((width-state.left)/limit.width,(height-state.top)/limit.height,1);
      const imageSize=clamp(Math.round(state.size+100*delta),15,max);
      const next=djImageRect(width,height,bitmap.width,bitmap.height,imageSize);
      onAdjust({imageSize,imageX:clamp(state.left/Math.max(.001,width-next.width),0,1),
        imageY:clamp(state.top/Math.max(.001,height-next.height),0,1)});
    }else{
      onAdjust({...placement,imageX:clamp(state.startX+dx/Math.max(.001,1-rect.width/width),0,1),
        imageY:clamp(state.startY+dy/Math.max(.001,1-rect.height/height),0,1)});
    }
  };
  const keyMove=(e:KeyboardEvent<HTMLButtonElement>)=>{
    const arrows:Record<string,[number,number]>={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]};
    const delta=arrows[e.key];
    if(!delta||!onAdjust)return;
    e.preventDefault();
    onAdjust({...placement,imageX:clamp(placement.imageX+delta[0],0,1),imageY:clamp(placement.imageY+delta[1],0,1)});
  };
  const stop=()=>{drag.current=undefined};
  return <>
    <canvas className="studio-dj-overlay" ref={canvas} width={width} height={height} aria-hidden="true"/>
    {onAdjust&&rect&&<div className="studio-dj-placement" style={{
      left:`${rect.x/width*100}%`,top:`${rect.y/height*100}%`,
      width:`${rect.width/width*100}%`,height:`${rect.height/height*100}%`,
    }}>
      <button type="button" className="studio-dj-placement-move"
        aria-label={fr?"Déplacer l’image":"Move image"}
        onPointerDown={e=>begin(e,false)} onPointerMove={move} onLostPointerCapture={stop} onKeyDown={keyMove}/>
      <button type="button" className="studio-dj-placement-resize"
        aria-label={fr?"Redimensionner l’image":"Resize image"}
        onPointerDown={e=>begin(e,true)} onPointerMove={move} onLostPointerCapture={stop}
        onKeyDown={e=>{
          if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight"&&e.key!=="ArrowUp"&&e.key!=="ArrowDown")return;
          e.preventDefault();
          onAdjust({...placement,imageSize:clamp(placement.imageSize+(e.key==="ArrowRight"||e.key==="ArrowUp"?1:-1),15,100)});
        }}/>
    </div>}
  </>;
}
