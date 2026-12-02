"use client";

import { useEffect, useRef, useState } from "react";
import { getDjImage, saveDjImage } from "@/lib/analysis/dj-images";
import { downloadBubblePng } from "@/lib/analysis/transparent-bubble-png";

const defaults = {story:false, title:"", brightness:105, contrast:108, warmth:12, zoom:100, x:50, y:40, logo:true, episode:true, brush:true};
function loadImage(src:string) {
  const image=new Image();
  image.src=src;
  return image.decode().then(()=>image);
}
function cover(ctx:CanvasRenderingContext2D,image:HTMLImageElement,w:number,h:number,zoom=100,x=50,y=50) {
  const scale=Math.max(w/image.width,h/image.height)*zoom/100;
  ctx.drawImage(image,(w-image.width*scale)*x/100,(h-image.height*scale)*y/100,image.width*scale,image.height*scale);
}

export function ThumbnailEditor({fr,id,title,season,episode,video,onClose}:{
  fr:boolean;id:string;title:string;season:number;episode:number;
  video:HTMLVideoElement|null;onClose:()=>void;
}) {
  const key="ds-thumbnail:"+id;
  const dialog=useRef<HTMLDialogElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const sourceVersion=useRef(0);
  const [settings,setSettings]=useState(()=>{
    const initial={...defaults,title:title.slice(0,100)};
    try{return {...initial,...JSON.parse(localStorage.getItem(key)??"{}")} as typeof initial}
    catch{return initial}
  });
  const [photo,setPhoto]=useState<Blob>();
  const [ready,setReady]=useState(false);
  const [error,setError]=useState("");
  const failed=fr?"Image indisponible. Choisis une autre photo ou un arrêt sur image.":"Image unavailable. Try another photo or paused frame.";
  const w=settings.story?1080:1920,h=settings.story?1920:1080;

  function snapshot() {
    if(!video||video.readyState<2||video.seeking||!video.videoWidth)return Promise.resolve(undefined);
    const frame=document.createElement("canvas");
    const scale=Math.min(1,1920/Math.max(video.videoWidth,video.videoHeight));
    frame.width=Math.round(video.videoWidth*scale);frame.height=Math.round(video.videoHeight*scale);
    const ctx=frame.getContext("2d");
    if(!ctx)return Promise.resolve(undefined);
    ctx.drawImage(video,0,0,frame.width,frame.height);
    return new Promise<Blob|undefined>(resolve=>frame.toBlob(blob=>resolve(blob??undefined),"image/jpeg",.94));
  }
  function usePhoto(blob:Blob) {
    setReady(false);setError("");setPhoto(blob);
    void saveDjImage(key,blob).catch(()=>setError(fr?"La photo est disponible pour cette session seulement.":"Photo available for this session only."));
  }
  useEffect(()=>{
    const modal=dialog.current;
    if (modal && !modal.open) modal.showModal();
    let active=true;
    const version=sourceVersion.current;
    void getDjImage(key).catch(()=>undefined).then(async stored=>{
      const blob=stored??await snapshot();
      if(!active || version!==sourceVersion.current)return;
      if(stored)setPhoto(stored);
      else if(blob)usePhoto(blob);
    }).catch(()=>{if(active)setError(failed)});
    return()=>{active=false};
    // Each capsule mounts a separate editor.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[key]);
  useEffect(()=>{
    try{localStorage.setItem(key,JSON.stringify(settings))}catch{}
    if(!photo)return;
    let active=true;
    const url=URL.createObjectURL(photo);
    void Promise.all([loadImage(url),loadImage("/assets/studio/backdrops/basketball.webp"),
      loadImage("/assets/studio/dom-soucy-media-bandeau.png"),document.fonts.ready]).then(([portrait,gym,logo])=>{
      const ctx=canvas.current?.getContext("2d");
      if(!active||!ctx)return;
      const story=settings.story;
      const font=getComputedStyle(document.body).getPropertyValue("--font-display").trim()||"Impact";
      cover(ctx,gym,w,h);
      ctx.fillStyle="#0009";ctx.fillRect(0,0,w,h);
      const layer=document.createElement("canvas");
      layer.width=story?w:Math.round(w*.60);layer.height=story?Math.round(h*.68):h;
      const p=layer.getContext("2d");
      if(!p)throw Error("CANVAS");
      p.filter=`brightness(${settings.brightness}%) contrast(${settings.contrast}%) sepia(${settings.warmth}%)`;
      cover(p,portrait,layer.width,layer.height,settings.zoom,settings.x,settings.y);
      p.filter="none";
      const fade=story?p.createLinearGradient(0,layer.height*.58,0,layer.height):p.createLinearGradient(layer.width*.65,0,layer.width,0);
      fade.addColorStop(0,"#000");fade.addColorStop(1,"#0000");
      p.globalCompositeOperation="destination-in";p.fillStyle=fade;p.fillRect(0,0,layer.width,layer.height);
      ctx.drawImage(layer,0,0);
      ctx.save();
      ctx.translate(story?65:w*.47,story?h*.60:h*.34);
      ctx.rotate(-.06);
      const lineWidth=story?930:925;
      ctx.fillStyle="#ccff00";ctx.font=`italic 900 38px ${font}, sans-serif`;
      if(settings.episode)ctx.fillText(fr?`SAISON ${season} / ÉPISODE ${episode}`:`SEASON ${season} / EPISODE ${episode}`,0,-38,lineWidth);
      ctx.font=`italic 900 ${story?104:114}px ${font}, sans-serif`;
      const words=settings.title.trim().toLocaleUpperCase().split(/\s+/);
      let lines=[words.join(" ")];
      if(words.length>2&&ctx.measureText(lines[0]).width>lineWidth){
        let split=1;
        while(split<words.length-1&&ctx.measureText(words.slice(0,split+1).join(" ")).width<lineWidth)split++;
        lines=[words.slice(0,split).join(" "),words.slice(split).join(" ")];
      }
      if(settings.title.trim()){
        lines.forEach((line,i)=>{
          const y=i*118;
          const bright=settings.brush&&i===lines.length-1;
          if(bright){
            ctx.fillStyle="#ccff00";
            for(let row=0;row<117;row+=3)ctx.fillRect(-15+row*13%29,y+row-10,lineWidth+16-row*7%23,3);
          }
          ctx.fillStyle=bright?"#0a0a0a":"#f4f4ef";
          ctx.fillText(line,10,y+81,lineWidth-24);
        });
      }
      ctx.restore();
      if(settings.logo){
        const width=story?310:290;
        ctx.drawImage(logo,story?(w-width)/2:w*.66,story?h*.80:h*.73,width,width*logo.height/logo.width);
      }
      setReady(true);
    }).catch(()=>{if(active)setError(failed)});
    return()=>{active=false;URL.revokeObjectURL(url)};
  },[settings,photo,key,w,h,season,episode,fr,failed]);
  function update(patch:Partial<typeof defaults>) {setReady(false);setSettings(previous=>({...previous,...patch}))}
  return <dialog ref={dialog} className="studio-thumbnail-dialog" onClose={onClose} aria-label={fr?"Créer une vignette":"Create a thumbnail"}>
    <header><h2>{fr?"Créer une vignette":"Create a thumbnail"}</h2><form method="dialog"><button className="analysis-secondary">{fr?"Fermer":"Close"}</button></form></header>
    <div className="studio-thumbnail-layout">
      <div className="studio-thumbnail-stage">
        {photo?<canvas ref={canvas} width={w} height={h} aria-label={fr?"Aperçu de la vignette":"Thumbnail preview"}/>:<p>{fr?"Choisis une image de départ.":"Choose a source image."}</p>}
      </div>
      <div className="studio-thumbnail-fields">
        <label>Format<select value={settings.story?"story":"youtube"} onChange={e=>update({story:e.currentTarget.value==="story"})}><option value="youtube">YouTube · 16:9</option><option value="story">Story · 9:16</option></select></label>
        <label>{fr?"Titre":"Title"}<input maxLength={100} value={settings.title} onChange={e=>update({title:e.currentTarget.value})}/></label>
        <button type="button" className="analysis-secondary" onClick={()=>{
          const version=++sourceVersion.current;
          void snapshot().then(blob=>{if(version===sourceVersion.current){if(blob)usePhoto(blob);else setError(failed)}}).catch(()=>setError(failed));
        }}>{fr?"Reprendre l’image de la vidéo":"Capture video frame"}</button>
        <label>{fr?"Importer une photo":"Import a photo"}<input type="file" accept="image/*" onChange={e=>{
          const file=e.currentTarget.files?.[0];
          if(file){++sourceVersion.current;usePhoto(file)}
          e.currentTarget.value="";
        }}/></label>
        <div className="studio-thumbnail-sliders">{([
          ["brightness","Luminosité","Brightness",60,145],["contrast","Contraste","Contrast",75,135],
          ["warmth","Chaleur","Warmth",0,45],["zoom","Zoom","Zoom",100,180],
          ["x","Cadrage horizontal","Horizontal crop",0,100],["y","Cadrage vertical","Vertical crop",0,100],
        ] as const).map(([id,f,en,min,max])=><label key={id}>{fr?f:en} <output>{settings[id]}</output>
          <input type="range" min={min} max={max} value={settings[id]} onChange={e=>update({[id]:Number(e.currentTarget.value)})}/>
        </label>)}</div>
        <div className="studio-thumbnail-toggles">{([["logo","Logo","Logo"],["episode","Épisode","Episode"],["brush","Trait lime","Lime brush"]] as const).map(([id,f,en])=>
          <label key={id}><input type="checkbox" checked={settings[id]} onChange={e=>update({[id]:e.currentTarget.checked})}/>{fr?f:en}</label>)}</div>
        {error&&<p role="alert">{error}</p>}
        <button type="button" className="analysis-primary" disabled={!ready} onClick={()=>canvas.current?.toBlob(blob=>{
          if(blob)downloadBubblePng(blob,`dom-soucy-s${season}-e${episode}-${id.slice(-8)}-${settings.story?"story":"youtube"}.jpg`);
          else setError(failed);
        },"image/jpeg",.92)}>{fr?"Télécharger le JPG":"Download JPG"} · {w} × {h}</button>
      </div>
    </div>
  </dialog>;
}
