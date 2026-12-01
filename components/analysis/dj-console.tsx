"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { saveDjImage, getDjImage, prepareDjImage } from "@/lib/analysis/dj-images";
import { type DjEvent, type DjKind, type DjPlacement, DEFAULT_DJ_IMAGE_SIZE, DEFAULT_DJ_SOUND_VOLUME, isDjSound, djDuration, playDjSound, preloadDjSounds, djAudioManifest } from "@/lib/analysis/dj-effects";

import { djVisualBank, djSoundBank, djVisuals, isDjRealSound, djRealSoundBank, djRealSounds, type DjVisual, type DjSound, type DjRealSound } from "@/lib/analysis/dj-catalog";

import { djSymbols, isDjSymbol, djSymbolPaths, type DjSymbol } from "@/lib/analysis/dj-symbols";

function SymbolIcon({kind}:{kind:DjSymbol}){
  return <svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">{djSymbolPaths(kind).map((p,i)=><path key={i} d={p.d} fill={p.fill} stroke={p.stroke} strokeWidth={p.width} strokeLinecap="round" strokeLinejoin="round"/>)}</svg>;
}

type Slot = { id: string; label: string; size?: number; placement?: DjPlacement };

const label:Record<DjKind,readonly [string,string]>={image:["Image","Image"],...djVisualBank,...djSoundBank};
const padLabels: Partial<Record<DjKind, readonly [string, string]>> = {
  basketballDribble: ["Dribble basket", "Basketball dribble"],
  ovation: ["Ovation", "Ovation"],
  carBrake: ["Freinage", "Car braking"],
};
const visualsDefault:DjVisual[]=["headline","graffiti","flash"];
const soundsDefault:DjSound[]=["basketballDribble","ovation","carBrake"];
type Setup={volumes:Partial<Record<DjRealSound,number>>;images:string[];visuals:DjVisual[];sounds:DjSound[];placement:Record<string,DjPlacement>;headline:string};

function savedSlots(key:string): Slot[] {
  try { return JSON.parse(localStorage.getItem(key)||"[]") as Slot[]; }
  catch { return []; }
}

function loadSetup(key:string,legacy:Slot[]):Setup {
  const fallback:Setup={
    images:legacy.slice(0,3).map(slot=>slot.id),visuals:visualsDefault,sounds:soundsDefault,
    placement:Object.fromEntries(legacy.map(slot=>[slot.id,{imageSize:slot.size??DEFAULT_DJ_IMAGE_SIZE,...slot.placement}])),
    headline:"", volumes:{},
  };
  try {
    const saved=JSON.parse(localStorage.getItem(key)||"null") as Partial<Setup>|null;
    if(!saved)return fallback;
    const storedSounds = Array.isArray(saved.sounds) ? saved.sounds.slice(0, 3) : fallback.sounds;
    const recordedSounds = storedSounds.filter(isDjRealSound);
    const sounds = recordedSounds.length === storedSounds.length
      ? recordedSounds
      : [...new Set([...recordedSounds, ...soundsDefault])].slice(0, storedSounds.length);
    return {
      images:Array.isArray(saved.images)?saved.images.filter(id=>typeof id==="string").slice(0,3):fallback.images,
      visuals:Array.isArray(saved.visuals)?saved.visuals.filter(kind=>djVisuals.includes(kind)).slice(0,3):fallback.visuals,
      sounds,
      volumes:Object.fromEntries(djRealSounds.flatMap(kind => {
        const volume = saved.volumes?.[kind];
        return typeof volume === "number" && volume >= 0 && volume <= 1 ? [[kind,volume]] : [];
      })),
      placement:saved.placement&&typeof saved.placement==="object"?saved.placement:fallback.placement,
      headline:typeof saved.headline==="string"?saved.headline.slice(0,60):"",
    };
  }
  catch { return fallback; }
}

function toggleChoice<T>(items:readonly T[],selected:T) {
  return items.includes(selected)?items.filter(item=>item!==selected):items.length<3?[...items,selected]:[...items];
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

export function DjConsole({ fr, projectId, capsuleId, time, formatTime, events, disabled, onPad, onToggle, onDelete, onSeek, onResize, onPlaceImage, onEditEvent, onSymbolPlacement, onSoundVolume, symbolsHost }: {
  fr:boolean;projectId:string;capsuleId:string;time:number;formatTime:(time:number)=>string;
  events:readonly DjEvent[];disabled:boolean;onPad:(kind:DjKind,source?:string,placement?:DjPlacement,volume?:number)=>void;
  onToggle:(id:string)=>void;onDelete:(id:string)=>void;onSeek:(time:number)=>void;onResize:(id:string,size:number)=>void;
  onPlaceImage:(asset:string,placement:DjPlacement,pad:string,save:(placement:DjPlacement)=>boolean)=>void;
  onEditEvent:(event:DjEvent,pad?:string,save?:(placement:DjPlacement)=>boolean)=>void;
  onSoundVolume:(id:string,volume:number)=>void;
  symbolsHost: HTMLElement | null;
  onSymbolPlacement:(id:string,placement:DjPlacement)=>void;
}) {
  const legacyKey=`dom-soucy-dj-pads:${projectId}`;
  const bankKey=`dom-soucy-dj-bank:${projectId}`;
  const setupKey=`dom-soucy-dj-setup:${projectId}:${capsuleId}`;
  const [bank,setBank]=useState<Slot[]>([]);
  const [setup,setSetup]=useState<Setup>(()=>loadSetup(setupKey,[]));
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState(false);
  const [openBank,setOpenBank]=useState<"images"|"visuals"|"sounds"|null>(null);
  const [symbolHit,setSymbolHit]=useState<{kind:DjSymbol;at:number}|null>(null);
  const [hit,setHit]=useState<{pad:number;at:number}|null>(null);
  const [available,setAvailable]=useState<string[]>([]);
  const [audioError,setAudioError]=useState("");
  useEffect(()=>{let active=true;void djAudioManifest().then(m=>{if(active)setAvailable(Object.keys(m));}).catch(()=>{if(active)setAudioError(fr?"Banque audio indisponible.":"Audio library unavailable.");});return()=>{active=false};},[fr]);
  const sampleAudio=useRef<AudioContext|null>(null);
  useEffect(()=>{
    let cancelled=false;
    void Promise.resolve().then(()=>{
      if(cancelled)return;
      const legacy=savedSlots(legacyKey);
      const pool=[...savedSlots(bankKey)];
      for(const item of legacy)if(!pool.some(slot=>slot.id===item.id))pool.push(item);
      setBank(pool);
      setSetup(loadSetup(setupKey,legacy));
    });
    return()=>{cancelled=true};
  },[bankKey,legacyKey,setupKey]);
  useEffect(()=>()=>{void sampleAudio.current?.close()},[]);

  function saveSetup(next:Setup) {
    try{localStorage.setItem(setupKey,JSON.stringify(next));setSetup(next);setError(false);return true}
    catch{setError(true);return false}
  }

  const slots=setup.images.map(id=>bank.find(slot=>slot.id===id));
  const pads:Array<Array<DjKind|undefined>>=[
    ["image","image","image"],[setup.visuals[0],setup.visuals[1],setup.visuals[2]],
    [setup.sounds[0],setup.sounds[1],setup.sounds[2]],
  ];
  const saveSlot=(id:string,placement:DjPlacement)=>{
    const current=loadSetup(setupKey,savedSlots(legacyKey));
    return saveSetup({...current,placement:{...current.placement,[id]:placement}});
  };

  const volumeFor = (kind: DjRealSound) => setup.volumes[kind] ?? DEFAULT_DJ_SOUND_VOLUME;
  const volumeSlider = (name:string, volume:number, onChange:(volume:number)=>void) => (
    <label className="studio-dj-volume">
      <span>{Math.round(volume*100)} %</span>
      <input type="range" min={0} max={100} step={1} value={Math.round(volume*100)}
        aria-label={`Volume · ${name}`} onChange={event=>onChange(Number(event.currentTarget.value)/100)}/>
    </label>
  );

  const symbols = <div className="studio-dj-symbols" role="group" aria-label={fr?"Signes visuels":"Visual symbols"}>
      {djSymbols.map(kind=><button key={kind} type="button" className="studio-dj-symbol-pad" title={label[kind][fr?0:1]} aria-label={label[kind][fr?0:1]} disabled={disabled}
        data-hit={symbolHit?.kind===kind&&time>=symbolHit.at&&time<symbolHit.at+djDuration(kind)}
        onClick={()=>{setSymbolHit({kind,at:time});onPad(kind,undefined,{imageSize:30,imageX:.95,imageY:.12});}}><SymbolIcon kind={kind}/></button>)}
    </div>;

  return <section className="studio-dj" aria-label={fr?"Console DJ":"DJ console"}>
    <header className="studio-dj-header">
      <strong>{fr?"CONSOLE DJ":"DJ CONSOLE"}</strong><output>{formatTime(time)}</output>
    </header>
    <label className="analysis-secondary studio-dj-load">
      {loading?(fr?"Chargement…":"Loading…"):(fr?"Charger les images":"Load images")}
      <input type="file" multiple accept="image/*" disabled={loading} aria-label={fr?"Importer des images":"Import images"}
        onChange={async event=>{
          const files=Array.from(event.currentTarget.files??[]);
          event.currentTarget.value="";
          if(!files.length)return;
          setLoading(true);setError(false);
          try{
            const next=await Promise.all(files.map(async file=>{
              const id=crypto.randomUUID();
              await saveDjImage(id,await prepareDjImage(file));
              return {id,label:file.name};
            }));
            const pool=[...savedSlots(bankKey),...savedSlots(legacyKey),...next]
              .filter((slot,index,all)=>all.findIndex(item=>item.id===slot.id)===index);
            localStorage.setItem(bankKey,JSON.stringify(pool));setBank(pool);
            const current=loadSetup(setupKey,savedSlots(legacyKey));
            saveSetup({...current,images:[...current.images,...next.map(slot=>slot.id)].slice(0,3)});
            setOpenBank("images");
          }catch{setError(true)}
          finally{setLoading(false)}
        }}/>
    </label>
    {error&&<p role="alert">{fr?"Impossible de préparer ces images.":"Could not prepare these images."}</p>}
    {!!slots.some(Boolean)&&<details className="studio-dj-pad-prep">
      <summary>{fr?"Placement des images":"Image placement"}</summary>
      {slots.map((slot,i)=>{
        if(!slot)return null;
        const pad=`${label.image[fr?0:1]} 0${i+1}`;
        return <button className="analysis-secondary studio-dj-place" type="button" key={slot.id}
          onClick={()=>onPlaceImage(slot.id,{imageSize:DEFAULT_DJ_IMAGE_SIZE,...setup.placement[slot.id]},pad,
            placement=>saveSlot(slot.id,placement))}>
          <span>{fr?"Préparer":"Set up"} · {pad}</span>
          {setup.placement[slot.id]&&<small>{fr?"✓ Placement enregistré":"✓ Placement saved"}</small>}
        </button>;
      })}
    </details>}
    {setup.visuals.includes("headline")&&<input className="studio-dj-headline" type="text" maxLength={60}
      value={setup.headline} onChange={e=>saveSetup({...setup,headline:e.currentTarget.value})}
      aria-label={fr?"Texte choc":"Headline text"} placeholder={fr?"Ton texte choc":"Your headline"}/>}
    {pads.map((row,rowIndex)=>{
      const section=(["images","visuals","sounds"] as const)[rowIndex];
      const chosen=setup[section];
      return <div className="studio-dj-row" key={rowIndex}>
      <div className="studio-dj-row-label">
        <small>{(fr?["IMAGES","VISUELS","SONS"]:["IMAGES","VISUALS","SOUNDS"])[rowIndex]}</small>
        <button type="button" className="analysis-secondary" aria-expanded={openBank===section}
          onClick={()=>setOpenBank(openBank===section?null:section)}>{fr?"Sélectionner":"Select"} · {chosen.length}/3</button>
      </div>
      {row.map((kind,column)=>{
        const index=rowIndex*3+column, slot=slots[column];
        const name=rowIndex===0?`${label.image[fr?0:1]} 0${column+1}`:kind?label[kind][fr?0:1]:(fr?"Libre":"Empty");
        const padName = kind ? padLabels[kind]?.[fr ? 0 : 1] ?? name : name;
        const source=kind==="image"?slot?.id:kind==="headline"?setup.headline.trim():undefined;
        const active=hit?.pad===index&&time>=hit.at&&kind!==undefined&&time<hit.at+djDuration(kind);
        return <button type="button" className={`studio-dj-pad${kind&&isDjSymbol(kind)?" studio-dj-symbol-pad":""}`} key={index} data-hit={active} aria-label={name} title={name}
          disabled={disabled||!kind||(isDjRealSound(kind)&&!available.includes(kind))||((kind==="image"||kind==="headline")&&!source)}
          onClick={()=>{if(!kind)return;setHit({pad:index,at:time});onPad(kind,source,slot&&kind==="image"?{imageSize:DEFAULT_DJ_IMAGE_SIZE,...setup.placement[slot.id]}:undefined,isDjRealSound(kind)?volumeFor(kind):undefined)}}>
          {kind&&isDjSymbol(kind)?<SymbolIcon kind={kind}/>:<>{rowIndex===0&&slot?<DjThumbnail key={slot.id} slot={slot}/>:<span aria-hidden="true">{rowIndex===0?"▧":rowIndex===1?"✦":"♪"}</span>}<b>{padName}</b></>}
        </button>;
      })}
      {section==="sounds"&&row.map((kind,column)=><div key={column} className="studio-dj-pad-volume">
        {kind&&isDjRealSound(kind)&&volumeSlider(label[kind][fr?0:1],volumeFor(kind),
          volume=>saveSetup({...setup,volumes:{...setup.volumes,[kind]:volume}}))}
      </div>)}
      {openBank===section&&<div className="studio-dj-bank">
        {section!=="sounds"&&<p>{fr?"Choisis jusqu’à trois éléments.":"Choose up to three items."}</p>}
        {section==="images"&&bank.map(item=><button type="button" key={item.id} aria-pressed={setup.images.includes(item.id)}
          disabled={setup.images.length>=3&&!setup.images.includes(item.id)}
          onClick={()=>saveSetup({...setup,images:toggleChoice(setup.images,item.id)})}>
          <DjThumbnail slot={item}/><span>{item.label}</span>
        </button>)}
        {section==="visuals"&&djVisuals.filter(kind=>!isDjSymbol(kind)).map(kind=><button type="button" key={kind} aria-pressed={setup.visuals.includes(kind)}
          disabled={setup.visuals.length>=3&&!setup.visuals.includes(kind)}
          onClick={()=>saveSetup({...setup,visuals:toggleChoice(setup.visuals,kind)})}>{label[kind][fr?0:1]}</button>)}
        {section==="sounds"&&<>
          <p>{available.length}/35 · {fr?"bruitages enregistrés":"recorded effects"}</p>
          {audioError&&<p role="alert">{audioError}</p>}
          <p>{fr?"Choisis jusqu’à trois bruitages.":"Choose up to three recordings."}</p>
          {djRealSounds.map(kind=><div className="studio-dj-sound-option" key={kind}>
            <button type="button" aria-pressed={setup.sounds.includes(kind)} disabled={!available.includes(kind)||(setup.sounds.length>=3&&!setup.sounds.includes(kind))} onClick={()=>saveSetup({...setup,sounds:toggleChoice(setup.sounds,kind)})}>{label[kind][fr?0:1]} · {djRealSoundBank[kind].duration} s</button>
            <button type="button" disabled={!available.includes(kind)} aria-label={fr?`Écouter ${label[kind][0]}`:`Preview ${label[kind][1]}`} onClick={()=>{const audio=sampleAudio.current??=new AudioContext();setAudioError("");void audio.resume().then(()=>preloadDjSounds(audio,[kind])).then(()=>playDjSound(audio,audio.destination,kind,volumeFor(kind))).catch(()=>setAudioError(fr?"Impossible de charger ce son.":"Unable to load sound."));}}>{available.includes(kind)?"▶":"—"}</button>
          </div>)}
        </>}
      </div>}
    </div>})}
    {symbolsHost ? createPortal(symbols, symbolsHost) : symbols}
    {!!events.length && <details className="studio-dj-event-details"><summary>{fr?"Événements DJ":"DJ events"} · {events.length}</summary>
    <div className="studio-dj-events">
      {[...events].sort((a,b)=>a.at-b.at).map(event=>{
        const index=slots.findIndex(slot=>slot?.id===event.asset);
        return <div className="studio-dj-event" key={event.id} data-enabled={event.enabled}>
        <button type="button" onClick={()=>onSeek(event.at)}>{formatTime(event.at)}</button>
        <button type="button" aria-pressed={event.enabled} onClick={()=>onToggle(event.id)}>
          {isDjSymbol(event.kind)?<span className="studio-dj-event-symbol" title={label[event.kind][fr?0:1]} aria-label={label[event.kind][fr?0:1]}><SymbolIcon kind={event.kind}/></span>:event.kind==="image" ? bank.find(slot=>slot.id===event.asset)?.label??label.image[fr?0:1] : label[event.kind][fr?0:1]}
        </button>
        <button type="button" aria-label={fr?"Supprimer l’effet":"Delete effect"} onClick={()=>onDelete(event.id)}>×</button>
        {isDjSound(event.kind)&&volumeSlider(label[event.kind][fr?0:1],event.volume??DEFAULT_DJ_SOUND_VOLUME,
          volume=>onSoundVolume(event.id,volume))}
        {isDjSymbol(event.kind)&&<details className="studio-dj-symbol-controls">
          <summary>{fr?"Position et taille":"Position and size"}</summary>
          {([["imageSize",fr?"Taille":"Size",event.imageSize??30,15,100],["imageX",fr?"Horizontal":"Horizontal",Math.round((event.imageX??.95)*100),0,100],["imageY",fr?"Vertical":"Vertical",Math.round((event.imageY??.12)*100),0,100]] as const).map(([key,name,value,min,max])=><label key={key}>{name}
            <input type="range" min={min} max={max} value={value} onChange={e=>{onSymbolPlacement(event.id,{[key]:Number(e.currentTarget.value)/(key==="imageSize"?1:100)});if(time<event.at||time>=event.at+djDuration(event.kind))onSeek(event.at);}}/>
          </label>)}
        </details>}
        {event.kind==="image"&&event.asset&&<button type="button" className="studio-dj-event-size"
          onClick={()=>onEditEvent(event,index<0?undefined:`${label.image[fr?0:1]} 0${index+1}`,
            index<0?undefined:placement=>saveSlot(event.asset!,placement))}>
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
    </details>}
  </section>;
}
