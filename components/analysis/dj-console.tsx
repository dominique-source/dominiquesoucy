"use client";

import { useEffect, useState } from "react";
import { saveDjImage, getDjImage, prepareDjImage } from "@/lib/analysis/dj-images";
import { type DjEvent, type DjKind, type DjPlacement, DEFAULT_DJ_IMAGE_SIZE, djDuration } from "@/lib/analysis/dj-effects";

type Slot = { id: string; label: string; size?: number; placement?: DjPlacement };
const pads = [
  ["image", "image", "image"],
  ["headline", "graffiti", "flash"],
  ["impact", "woosh", "piw"],
] as const;
const label: Record<DjKind, [string,string]> = {
  image:["Image","Image"],headline:["Texte choc","Headline"],graffiti:["Graffiti","Graffiti"],
  flash:["Flash lime","Lime flash"],impact:["Impact","Impact"],woosh:["Woosh","Woosh"],piw:["Piw piw","Piw piw"],
};
const glyphs=["","","","T","✦","ϟ","✷","»","◉"];

function savedSlots(key:string): Slot[] {
  try { return JSON.parse(localStorage.getItem(key)||"[]") as Slot[]; }
  catch { return []; }
}

function DjThumbnail({ slot }: { slot: Slot }) {
  const [url,setUrl]=useState("");
  useEffect(()=>{
    let disposed=false, objectUrl="";
    void getDjImage(slot.id).then(blob=>{
      if(!blob||disposed)return;
      objectUrl=URL.createObjectURL(blob);setUrl(objectUrl);
    }).catch(()=>{});
    return()=>{disposed=true;if(objectUrl)URL.revokeObjectURL(objectUrl)};
  },[slot.id]);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt="" title={slot.label}/> : <span aria-hidden="true">▧</span>;
}

export function DjConsole({ fr, projectId, time, formatTime, events, disabled, onPad, onToggle, onDelete, onSeek, onResize, onPlaceImage, onEditEvent }: {
  fr:boolean;projectId:string;time:number;formatTime:(time:number)=>string;
  events:readonly DjEvent[];disabled:boolean;onPad:(kind:DjKind,source?:string,placement?:DjPlacement)=>void;
  onToggle:(id:string)=>void;onDelete:(id:string)=>void;onSeek:(time:number)=>void;onResize:(id:string,size:number)=>void;
  onPlaceImage:(asset:string,placement:DjPlacement,pad:string,save:(placement:DjPlacement)=>boolean)=>void;
  onEditEvent:(event:DjEvent,pad?:string,save?:(placement:DjPlacement)=>boolean)=>void;
}) {
  const key=`dom-soucy-dj-pads:${projectId}`;
  const [slots,setSlots]=useState<Slot[]>([]);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState(false);
  const [headline,setHeadline]=useState("");
  const [off,setOff]=useState<number[]>([]);
  const [hit,setHit]=useState<{pad:number;at:number}|null>(null);
  useEffect(()=>{void Promise.resolve().then(()=>setSlots(savedSlots(key)))},[key]);

  function saveSlot(id:string, patch:Partial<Slot>) {
    const stored=savedSlots(key);
    if(!stored.some(slot=>slot.id===id)){setError(true);return false}
    const next=stored.map(item=>item.id===id?{...item,...patch}:item);
    try{
      localStorage.setItem(key,JSON.stringify(next));setSlots(next);setError(false);
      return true;
    }catch{setError(true);return false}
  }

  return <section className="studio-dj" aria-label={fr?"Console DJ":"DJ console"}>
    <header className="studio-dj-header">
      <strong>{fr?"CONSOLE DJ":"DJ CONSOLE"}</strong><output>{formatTime(time)}</output>
    </header>
    <label className="analysis-secondary studio-dj-load">
      {loading?(fr?"Chargement…":"Loading…"):(fr?"Charger les images":"Load images")}
      <input type="file" multiple accept="image/*" disabled={loading} aria-label={fr?"Charger jusqu’à trois images":"Load up to three images"}
        onChange={async event=>{
          const files=Array.from(event.currentTarget.files??[]).slice(0,3);
          event.currentTarget.value="";
          if(!files.length)return;
          setLoading(true);setError(false);
          try{
            const next=await Promise.all(files.map(async file=>{
              const id=crypto.randomUUID();
              await saveDjImage(id,await prepareDjImage(file));
              return {id,label:file.name};
            }));
            const existing=savedSlots(key);
            const bank=existing.length+next.length<=3?[...existing,...next]:[...next,...existing.slice(next.length)].slice(0,3);
            localStorage.setItem(key,JSON.stringify(bank));setSlots(bank);
          }catch{setError(true)}
          finally{setLoading(false)}
        }}/>
    </label>
    {error&&<p role="alert">{fr?"Impossible de préparer ces images.":"Could not prepare these images."}</p>}
    {!!slots.length&&<div className="studio-dj-pad-prep">
      <strong>{fr?"Placement des images":"Image placement"}</strong>
      {slots.map((slot,i)=>{
        const pad=`${label.image[fr?0:1]} 0${i+1}`;
        return <button className="analysis-secondary studio-dj-place" type="button" key={slot.id}
          onClick={()=>onPlaceImage(slot.id,{imageSize:slot.size??DEFAULT_DJ_IMAGE_SIZE,...slot.placement},pad,
            placement=>saveSlot(slot.id,{placement,size:placement.imageSize}))}>
          <span>{fr?"Préparer":"Set up"} · {pad}</span>
          {slot.placement&&<small>{fr?"✓ Placement enregistré":"✓ Placement saved"}</small>}
        </button>;
      })}
    </div>}
    <details className="studio-dj-setup">
      <summary>{fr?"Préparer les pads":"Prepare pads"}</summary>
      <input type="text" maxLength={60} value={headline} onChange={e=>setHeadline(e.currentTarget.value)}
        aria-label={fr?"Texte choc":"Headline text"} placeholder={fr?"Ton texte choc":"Your headline"}/>
      <div>{pads.flat().map((kind,i)=><label key={i}>
        <input type="checkbox" checked={!off.includes(i)} onChange={e=>setOff(e.currentTarget.checked?off.filter(n=>n!==i):[...off,i])}/>
        {i<3?`${label.image[fr?0:1]} 0${i+1}`:label[kind][fr?0:1]}
      </label>)}</div>
    </details>
    {pads.map((row,rowIndex)=><div className="studio-dj-row" key={rowIndex}>
      <small>{(fr?["IMAGES","VISUELS","SONS"]:["IMAGES","VISUALS","SOUNDS"])[rowIndex]}</small>
      {row.map((kind,column)=>{
        const index=rowIndex*3+column, slot=slots[column];
        const name=rowIndex===0?`${label.image[fr?0:1]} 0${column+1}`:label[kind][fr?0:1];
        const source=kind==="image"?slot?.id:kind==="headline"?headline.trim():undefined;
        const active=hit?.pad===index&&time>=hit.at&&time<hit.at+djDuration(kind);
        return <button type="button" className="studio-dj-pad" key={index} data-hit={active}
          disabled={disabled||off.includes(index)||((kind==="image"||kind==="headline")&&!source)}
          onClick={()=>{setHit({pad:index,at:time});onPad(kind,source,kind==="image"?{imageSize:slot?.size??DEFAULT_DJ_IMAGE_SIZE,...slot?.placement}:undefined)}}>
          {rowIndex===0&&slot?<DjThumbnail key={slot.id} slot={slot}/>:<span aria-hidden="true">{glyphs[index]||"▧"}</span>}
          <b>{name}</b>
        </button>;
      })}
    </div>)}
    <div className="studio-dj-events">
      {[...events].sort((a,b)=>a.at-b.at).map(event=>{
        const index=slots.findIndex(slot=>slot.id===event.asset);
        return <div className="studio-dj-event" key={event.id} data-enabled={event.enabled}>
        <button type="button" onClick={()=>onSeek(event.at)}>{formatTime(event.at)}</button>
        <button type="button" aria-pressed={event.enabled} onClick={()=>onToggle(event.id)}>
          {event.kind==="image" ? slots.find(slot=>slot.id===event.asset)?.label??label.image[fr?0:1] : label[event.kind][fr?0:1]}
        </button>
        <button type="button" aria-label={fr?"Supprimer l’effet":"Delete effect"} onClick={()=>onDelete(event.id)}>×</button>
        {event.kind==="image"&&event.asset&&<button type="button" className="studio-dj-event-size"
          onClick={()=>onEditEvent(event,index<0?undefined:`${label.image[fr?0:1]} 0${index+1}`,
            index<0?undefined:placement=>saveSlot(slots[index].id,{placement,size:placement.imageSize}))}>
          {fr?"Placer sur la vidéo":"Position on video"}
        </button>}
        {event.kind==="image"&&<label className="studio-dj-size studio-dj-event-size">
          <span>{fr?"Taille de l’image":"Image size"} <b>{event.imageSize??DEFAULT_DJ_IMAGE_SIZE}%</b></span>
          <input type="range" min={15} max={100} step={1} value={event.imageSize??DEFAULT_DJ_IMAGE_SIZE}
            onChange={e=>{
              if(time<event.at||time>=event.at+djDuration(event.kind))onSeek(event.at);
              onResize(event.id,Number(e.currentTarget.value));
            }}/>
        </label>}
      </div>;})}
    </div>
  </section>;
}
