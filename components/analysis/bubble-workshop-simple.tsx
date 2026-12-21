"use client";

import { cleanCapsuleLayers, type CapsuleLayers } from "@/lib/analysis/project";
import { useEffect, useRef, useState } from "react";
import { bubbleBounds, defaultBubbleLayout, type BubbleLayout } from "@/lib/analysis/bubble-layout";
import { reviewAfterTimingChange, type StudioProject } from "@/lib/analysis/project";
import { defaultChroma } from "@/lib/analysis/chroma-key";
import { createDraftsFromAnalysis } from "@/lib/analysis/capsule-drafts";
import { buildHdRenderManifest, hdManifestFilename } from "@/lib/analysis/hd-render-manifest";
import { automaticCapsuleEffects, capsuleEffectFrame, capsuleEffectKinds, type CapsuleEffect } from "@/lib/analysis/capsule-effects";
import { ThumbnailEditor } from "./thumbnail-editor";
import { ReelCoverEditor } from "./reel-cover-editor";
import { ReelSignatureArt } from "@/lib/analysis/reel-signature-art";
import { REEL_LOGO } from "@/lib/analysis/reel-signature";
import { DjConsole } from "./dj-console";
import { isDjSymbol } from "@/lib/analysis/dj-symbols";
import { DjOverlay } from "./dj-overlay";
import { activeDjVisual, crossedDjSounds, isDjSound, playDjSound, preloadDjSounds, type DjEvent, type DjPlacement, DEFAULT_DJ_IMAGE_SIZE } from "@/lib/analysis/dj-effects";
import { getDjImage } from "@/lib/analysis/dj-images";
import { renderLocalMp4 } from "./local-mp4";
import { createTransparentBubblePng,downloadBubblePng } from "@/lib/analysis/transparent-bubble-png";

const effectNames: Record<CapsuleEffect["kind"], [string, string]> = {
  "zoom-in": ["Zoom avant sec", "Quick punch-in"],
  "zoom-in-slow": ["Zoom avant progressif", "Slow punch-in"],
  reset: ["Retour au plan normal", "Return to normal framing"],
  "zoom-out-slow": ["Zoom arrière progressif", "Slow pull-back"],
  pan: ["Recadrage latéral", "Side reframing"],
  text: ["Mot ou phrase clé", "Key word or short phrase"],
  contrast: ["Contraste en deux temps", "Two-part contrast"],
  freeze: ["Arrêt sur image", "Freeze frame"],
};

type Capsule = StudioProject["capsules"][number];
type Style = "conversation" | "quote" | "rafale" | "reel" | "none";
type Format = Capsule["format"];
type Props = {
  lang: "fr" | "en";
  project: StudioProject;
  master?: File;
  view: "editing" | "export";
  onReviewClips: () => void;
  onOpenExport: () => void;
  onChange: (patch: Partial<StudioProject>) => void;
  onEvent: (type: StudioProject["events"][number]["type"], message: string,
    status?: StudioProject["events"][number]["status"]) => void;
};

const reporters=[
  {id:"marie-eve-gagnon",name:"Marie-Ève Gagnon",beat:"Société / Éducation"},
  {id:"julie-martin",name:"Julie Martin",beat:"Société"},
  {id:"marc-tremblay",name:"Marc Tremblay",beat:"Économie"},
  {id:"anne-richard",name:"Anne Richard",beat:"Éducation"},
  {id:"sofia-mendes",name:"Sofia Mendes",beat:"Culture"},
  {id:"malik-laurent",name:"Malik Laurent",beat:"Sport et performance"},
  {id:"naomi-diallo",name:"Naomi Diallo",beat:"Jeunesse"},
  {id:"alex-nguyen",name:"Alex Nguyen",beat:"Innovation"},
] as const;
function builtinReporter(capsule?: Capsule) {
  return capsule?.questionAttribution!=="verified" ? reporters.find(r=>r.name===capsule?.journalistName) : undefined;
}
function TimeField({value,onChange}:{value:number;onChange:(v:number)=>number}){
 const format=(v:number)=>{const n=Math.max(0,Math.round(v*10)/10);return String(Math.floor(n/60)).padStart(2,"0")+":"+String(Math.floor(n%60)).padStart(2,"0")+(n%1? "."+Math.round(n%1*10):"")};
 const [draft,setDraft]=useState(format(value));
 useEffect(()=>setDraft(format(value)),[value]);
 const commit=()=>{const m=draft.trim().match(/^(\d+):([0-5]?\d)(?:[.,](\d{1,3}))?$/);if(m){const n=Number(m[1])*60+Number(m[2])+Number("0."+(m[3]||"0"));if(n!==value&&n<=7200){setDraft(format(onChange(n)));return;}}setDraft(format(value));};
 return <input type="text" inputMode="text" placeholder="02:39.8" spellCheck={false}
   style={{display:"block",boxSizing:"border-box",width:"100%",minHeight:40,padding:".45rem .65rem",marginTop:".3rem",border:"1px solid #89975a",borderRadius:6,background:"#1c2116",color:"inherit",fontVariantNumeric:"tabular-nums"}}
   value={draft} onChange={e=>setDraft(e.target.value)} onBlur={commit} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();e.currentTarget.blur();}}}/>;
}
function reporterUrl(id:string){return "/assets/studio/reporters/"+id+".png"}
const options: {style:Style;number:string;fr:string;en:string}[] = [
  {style:"none",number:"00",fr:"SANS BULLE",en:"NO BUBBLE"},
  {style:"conversation",number:"01",fr:"QUESTION JOURNALISTE",en:"JOURNALIST QUESTION"},
  {style:"quote",number:"02",fr:"CITATION PERCUTANTE",en:"POWERFUL QUOTE"},
  {style:"reel",number:"03",fr:"REEL SIGNATURE",en:"SIGNATURE REEL"},
];

function BubbleVisual({fr,style,question,caption,mini=false,attribution="reconstructed",journalistName="",journalistOutlet="",portraitUrl=""}:{fr:boolean;style:Style;question:string;caption:string;mini?:boolean;attribution?:"verified"|"reconstructed";journalistName?:string;journalistOutlet?:string;portraitUrl?:string}){
  if(style==="reel")return <ReelSignatureArt text={caption} logo={`/assets/studio/${REEL_LOGO}`}/>;
  if(style==="none")return mini?<div className="ds-bubble-none-label">{fr?"VIDÉO ÉPURÉE":"CLEAN VIDEO"}</div>:null;
  const lines = question.split("\n").map(v=>v.trim()).filter(Boolean).slice(0,3);
  const previewQuestion = question.trim() || (fr?"Votre question apparaîtra ici":"Your question appears here");
  const previewQuote = caption.trim() || (fr?"Votre citation apparaîtra ici":"Your quote appears here");
  return <div className={"ds-bubble-graphic ds-bubble-"+style+(mini?" mini":"")}>
    {style==="conversation"?<div className="ds-bubble-glass ds-bubble-journalist-glass">
      <div className={"ds-bubble-journalist-layout"+(portraitUrl?" has-portrait":"")}>
        <div className="ds-bubble-journalist-body">
          <div className="ds-bubble-ribbon"><span aria-hidden="true">◉</span> {attribution==="verified"?(fr?"QUESTION — JOURNALISTE":"JOURNALIST QUESTION"):(fr?"QUESTION — PROPOSÉE":"SUGGESTED QUESTION")}</div>
          {(journalistName||journalistOutlet)&&<div className="ds-bubble-attribution">
            {journalistName||(fr?"Journaliste":"Journalist")}{journalistOutlet&&<span> / {journalistOutlet}</span>}
          </div>}
          <strong data-length={previewQuestion.length>120?"long":"short"}>« {previewQuestion} »</strong>
          {attribution==="reconstructed"&&<small>{fr?"RECONSTITUTION ÉDITORIALE":"EDITORIAL RECONSTRUCTION"}</small>}
        </div>
        {portraitUrl&&<div className="ds-bubble-journalist-portrait" aria-hidden="true">
          {portraitUrl?<img src={portraitUrl} alt=""/>:<span className="ds-bubble-portrait-icon">◉</span>}
        </div>}
      </div>    </div>:style==="quote"?<div className="ds-bubble-glass">
      <div className="ds-bubble-ribbon">{mini?(fr?"CITATION CHOC":"POWERFUL QUOTE"):(fr?"LA RÉPONSE":"THE ANSWER")}</div>
      <strong className="ds-bubble-quote-text" data-length={previewQuote.length>100?"long":"short"}>« {previewQuote} »</strong>
    </div>:<div className="ds-bubble-rafale">
      {(lines.length?lines:fr?["Votre première question","Votre deuxième question","Votre troisième question"]:
        ["Your first question","Your second question","Your third question"])
        .map((line,i)=><div className="ds-bubble-glass" key={i}>
          <b>{String(i+1).padStart(2,"0")}</b><strong>{line.slice(0,130)}</strong>
        </div>)}
    </div>}
  </div>;
}

function workshopStyle(capsule?:Capsule):Style {
  return capsule?.style==="conversation"||capsule?.style==="rafale"||capsule?.style==="reel"||capsule?.style==="none"?capsule.style:"quote";
}

function hasBubbleText(capsule:Capsule, enabled = capsule.layers?.bubble) {
  if (!enabled) return true;
  const style=workshopStyle(capsule);
  const text=(style==="reel"?capsule.reelText??capsule.title:style==="quote"?capsule.caption:capsule.bubble).trim();
  return style==="none" || (text.length>0 && (style==="rafale"?text.split("\n").filter(s=>s.trim()).length<=3&&text.split("\n").every(s=>s.length<=100):text.length<=180));
}

function hasValidTiming(capsule:Capsule,duration:number) {
  return capsule.start>=0&&capsule.end>capsule.start&&capsule.end<=duration&&capsule.end-capsule.start<=600;
}

export function BubbleWorkshopSimple({lang,project,master,view,onReviewClips,onOpenExport,onChange,onEvent}:Props){
  const fr=lang==="fr";
  const capsules=project.capsules;
  const current=capsules.find(c=>c.id===project.selectedCapsuleId)||capsules[0];
  const [thumbnailOpen,setThumbnailOpen]=useState(false);
  const [fitConsole, setFitConsole] = useState(true);
  const [symbolsHost, setSymbolsHost] = useState<HTMLDivElement | null>(null);
  const [effectKind,setEffectKind]=useState<CapsuleEffect["kind"]>("zoom-in");
  const effectsList=useRef<HTMLDivElement>(null);
  const freezeCanvas=useRef<HTMLCanvasElement>(null);
  const freezeKey=useRef("");
  const [playTime,setPlayTime]=useState(0);
  const [trimDrag,setTrimDrag]=useState<{point:"start"|"end";offset:number}|null>(null);
  const trimDragRef=useRef<typeof trimDrag>(null);
  const [imageEditor,setImageEditor]=useState<{
    clipId:string;asset:string;placement:DjPlacement;eventId?:string;pad?:string;saveSlot?:(placement:DjPlacement)=>boolean;
  }|null>(null);
  const djAudio=useRef<AudioContext|null>(null);
  const djPrevious=useRef(-.001);
  const djPlayed=useRef(new Set<string>());
  useEffect(()=>()=>{void djAudio.current?.close()},[]);
  const [previewPlaying,setPreviewPlaying]=useState(false);
  const [previewUrl,setPreviewUrl]=useState("");
  const [mediaDuration,setMediaDuration]=useState(0);
  const [info,setInfo]=useState("");
  const [portraits,setPortraits]=useState<Record<string,File>>({});
  async function portraitFor(capsule:Capsule):Promise<File|null>{
    const reporter=builtinReporter(capsule);
    if(!reporter)return portraits[capsule.id]||null;
    const response=await fetch(reporterUrl(reporter.id));
    if(!response.ok)throw Error("REPORTER_PORTRAIT_UNAVAILABLE");
    return new File([await response.blob()],reporter.id+".png",{type:"image/png"});
  }
  const journalistPhoto=current?portraits[current.id]||null:null;
  const [rendering,setRendering]=useState<{id:string;progress:number}|null>(null);
  const [outputs,setOutputs]=useState<Record<string,{url:string;filename:string}>>({});
  const outputUrls=useRef<string[]>([]);
  const [publication,setPublication]=useState<Record<string,{date:string;platform:string}>>({});
  useEffect(()=>()=>{outputUrls.current.forEach(url=>URL.revokeObjectURL(url))},[]);
  const [journalistPhotoUrl,setJournalistPhotoUrl]=useState("");
  const editorRef=useRef<HTMLTextAreaElement|null>(null);
  const videoRef=useRef<HTMLVideoElement|null>(null);

  useEffect(()=>{
    if(!journalistPhoto){setJournalistPhotoUrl("");return}
    const url=URL.createObjectURL(journalistPhoto);
    setJournalistPhotoUrl(url);
    return()=>URL.revokeObjectURL(url);
  },[journalistPhoto]);
  const editBubble=()=>{
    setFitConsole(false);
    requestAnimationFrame(() => {
      editorRef.current?.scrollIntoView({behavior:"smooth",block:"center"});
      editorRef.current?.focus();
    });
  };

  useEffect(()=>{
    setMediaDuration(0);
    if(!master)return;
    const url=URL.createObjectURL(master);
    setPreviewUrl(url);
    return()=>{URL.revokeObjectURL(url);setPreviewUrl("")};
  },[master]);

  useEffect(()=>{
    const player=videoRef.current;
    player?.pause();
    if(player&&current){
      const seek=()=>{if(current.start<player.duration){try{player.currentTime=current.start}catch{}}};
      if(player.readyState>=1)seek();
      else player.addEventListener("loadedmetadata",seek,{once:true});
      return()=>player.removeEventListener("loadedmetadata",seek);
    }
  },[current?.id,current?.start,previewUrl,view,mediaDuration]);

  function update(patch:Partial<Capsule>){
    if(!current)return;
    setOutputs(old=>{const next={...old};delete next[current.id];return next});
    onChange({capsules:capsules.map(c=>c.id===current.id?{
      ...c,...patch,status:"draft" as const,
      review:c.review==="approved"?"pending":reviewAfterTimingChange(c,patch),
      timingSource:("start" in patch||"end" in patch)?"manual" as const:c.timingSource,
      keying:{...defaultChroma,enabled:false},background:"original" as const,
    }:c)});
    setInfo("");
  }

  function generate(){
    const drafts=createDraftsFromAnalysis(project);
    if(!drafts.length){
      setInfo(fr?"Toutes les propositions disponibles sont déjà créées.":"All available proposals already exist.");
      return;
    }
    onChange({capsules:[...capsules,...drafts.map(c=>({
      ...c,keying:{...defaultChroma,enabled:false},background:"original" as const,
    }))],selectedCapsuleId:drafts[0].id,stage:"editing"});
    onEvent("analysis",fr?`${drafts.length} capsules préparées pour les bulles`:`${drafts.length} clips prepared for graphics`,"success");
    setInfo(fr?"Les extraits sont prêts. Choisis maintenant une bulle.":"Clips are ready. Choose your bubbles.");
  }

  function createManual(){
    if(capsules.length>=40)return;
    const c:Capsule={
      id:crypto.randomUUID(),title:(fr?"Capsule ":"Clip ")+String(capsules.length+1).padStart(2,"0"),
      start:0,end:Math.min(20,project.timeline.duration),format:project.format,style:"quote",caption:"",bubble:"",
      background:"original",keying:{...defaultChroma,enabled:false},
      textPosition:"bottom",status:"draft",timingSource:"unmatched",origin:"manual",
    };
    onChange({capsules:[...capsules,c],selectedCapsuleId:c.id,stage:"editing"});
  }

  const selectedStyle=workshopStyle(current);
  const layers = current?.layers ?? cleanCapsuleLayers;
  const effectsFor=(capsule:Capsule)=>capsule.effects??automaticCapsuleEffects(
    capsule.start,capsule.end,project.timedWords,project.timeline.offsets.audio,
  );
  const effects=current?effectsFor(current):[];
  const orderedEffects=[...effects].sort((a,b)=>a.at-b.at);
  const framing=capsuleEffectFrame(effects,playTime-(current?.start??0));
  const format:Format=current?.format||project.format;
  const savedLayout=selectedStyle==="none"?undefined:current?.bubbleLayouts?.[format]?.[selectedStyle];
  const [dragPosition,setDragPosition]=useState<Pick<BubbleLayout,"x"|"y">|null>(null);
  const bubbleDrag=useRef<{x:number;y:number;startX:number;startY:number;width:number;height:number;moved:boolean}|null>(null);
  const layout={...(savedLayout??defaultBubbleLayout(format)),...dragPosition};
  const arranged=Boolean(savedLayout)||format==="16:9";
  const setBubbleLayout=(patch:Partial<BubbleLayout>)=>{
    if(!current||selectedStyle==="none")return;
    update({bubbleLayouts:{...current.bubbleLayouts,[format]:{...current.bubbleLayouts?.[format],[selectedStyle]:{...layout,...patch}}}});
  };
  const [previewGraphic,setPreviewGraphic]=useState<{key:string;url:string}>();
  const previewGraphicKey=`${current?.id??"demo"}:${format}:${selectedStyle}`;
  useEffect(()=>()=>{if(previewGraphic)URL.revokeObjectURL(previewGraphic.url)},[previewGraphic]);
  const previewCaption=selectedStyle==="reel"?current?.reelText??current?.title??"":current?.caption??"";
  const previewQuestion=current?.bubble??"";
  const previewReporter=builtinReporter(current);
  const photoSource=previewReporter?reporterUrl(previewReporter.id):"";
  const journalistName=current?.journalistName;
  const journalistOutlet=current?.journalistOutlet;
  const questionAttribution=current?.questionAttribution;
  const {width:bubbleWidth,textSize,portraitWidth}=layout;
  useEffect(()=>{
    if(!layers.bubble||selectedStyle==="none")return;
    let canceled=false;
    void (async()=>{
      let portraitFile=journalistPhoto;
      if(selectedStyle==="conversation"&&photoSource){
        const response=await fetch(photoSource);
        if(!response.ok)throw Error("REPORTER_PORTRAIT_UNAVAILABLE");
        portraitFile=new File([await response.blob()],"reporter.png",{type:"image/png"});
      }
      const graphic=await createTransparentBubblePng({style:selectedStyle,
        question:previewQuestion.trim()||(fr?"Votre question apparaîtra ici":"Your question will appear here"),
        caption:previewCaption.trim()||(fr?"Votre texte apparaîtra ici":"Your text will appear here"),
        widthPercent:bubbleWidth,textSize,portraitWidth,
        journalistName,journalistOutlet,questionAttribution,portraitFile:selectedStyle==="conversation"?portraitFile:null});
      if(canceled)return;
      const url=URL.createObjectURL(graphic);
      const image=new Image();
      image.src=url;
      try{
        await image.decode();
        if(canceled)URL.revokeObjectURL(url);
        else setPreviewGraphic({key:previewGraphicKey,url});
      }catch(error){
        URL.revokeObjectURL(url);
        throw error;
      }
    })().catch(()=>{});
    return()=>{canceled=true};
  },[layers.bubble,selectedStyle,previewGraphicKey,fr,previewQuestion,previewCaption,bubbleWidth,textSize,portraitWidth,photoSource,journalistPhoto,journalistName,journalistOutlet,questionAttribution]);
  const graphicAspect=1600/900*(selectedStyle==="reel"?1:bubbleWidth/100);
  const bubbleBox=bubbleBounds(layout,format,graphicAspect);
  const timeValid=!!current&&hasValidTiming(current,project.timeline.duration);
  const previewDuration=timeValid&&current&&mediaDuration>0
    ?Math.max(0,Math.min(current.end,mediaDuration)-current.start):0;
  const sourceEnd=Math.min(project.timeline.duration,mediaDuration||Infinity);
  const trimStart=current?.start??0;
  const trimEnd=current&&current.end>trimStart
    ? Math.min(current.end,sourceEnd)
    : Math.min(trimStart+20,sourceEnd);
  const minEnd=trimStart+.1;
  const maxEnd=Math.min(sourceEnd,trimStart+600);
  const minStart=Math.max(0,trimEnd-600);
  const maxStart=trimEnd-.1;
  const displayedStart=trimDrag?.point==="start"?Math.min(maxStart,Math.max(minStart,trimStart+trimDrag.offset/10)):trimStart;
  const displayedEnd=trimDrag?.point==="end"?Math.min(maxEnd,Math.max(minEnd,trimEnd+trimDrag.offset/10)):trimEnd;

  function seekTrimFrame(time:number){
    const player=videoRef.current;
    if(!player||player.readyState<1)return;
    player.pause();
    player.currentTime=Math.min(time,Math.max(0,player.duration-.001));
    setPlayTime(player.currentTime);
  }

  function moveTrimPoint(point:"start"|"end",time:number,commit=true){
    if(!current||!Number.isFinite(time)||sourceEnd<.1)return current?.[point]??0;
    const min=point==="start"?minStart:minEnd;
    const max=point==="start"?sourceEnd-.1:maxEnd;
    if(max<min)return current[point];
    const next=Math.round(Math.min(max,Math.max(min,time))*1000)/1000;
    seekTrimFrame(next);
    if(commit&&(next!==current[point]||current.end<=current.start)){
      const end=Math.round((trimEnd-next)*1000)<100 ? Math.min(sourceEnd,next+20) : trimEnd;
      update(point==="start"?{start:next,end}:{end:next});
    }
    return next;
  }

  const previewElapsed=current?Math.min(previewDuration,Math.max(0,playTime-current.start)):0;
  const djEvents=current?.djEvents;
  const editingImage=imageEditor?.clipId===current?.id?imageEditor:null;
  const djVisual:DjEvent|undefined=editingImage?{
    id:editingImage.asset,kind:"image",at:0,enabled:true,asset:editingImage.asset,...editingImage.placement,
  }:activeDjVisual(djEvents??[],previewElapsed);
  const currentStart=current?.start??0;
  useEffect(()=>{
    if(!previewPlaying)return;
    let frame=0;
    const tick=()=>{
      const player=videoRef.current;
      if(!player||player.paused)return;
      const now=Math.max(0,player.currentTime-currentStart);
      const audio=djAudio.current;
      if(!player.seeking&&audio?.state==="running"){
        for(const event of crossedDjSounds(djEvents??[],djPrevious.current,now)){
          if(isDjSound(event.kind)&&!djPlayed.current.has(event.id)){
            try{playDjSound(audio,audio.destination,event.kind,event.volume);}catch{setInfo(fr?"Enregistrement non chargé.":"Recording not loaded.");}
            djPlayed.current.add(event.id);
          }
        }
      }
      if(now<djPrevious.current-.02)djPlayed.current.clear();
      djPrevious.current=now;
      setPlayTime(player.currentTime);
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(frame);
  },[previewPlaying,currentStart,djEvents]);
  const seekDj=(time:number)=>{
    const player=videoRef.current;
    if(!player||time>=previewDuration)return;
    player.pause();
    djPlayed.current.clear();
    djPrevious.current=time-.001;
    player.currentTime=currentStart+time;
    setPlayTime(player.currentTime);
  };
  const currentEffect=orderedEffects.findLast(effect=>effect.at<=previewElapsed);
  const currentEffectId=currentEffect?.id;
  useEffect(()=>{
    const list=effectsList.current;
    const row=list?.querySelector<HTMLElement>('[data-current="true"]');
    if(!list||!row)return;
    const outer=list.getBoundingClientRect(),inner=row.getBoundingClientRect();
    if(inner.top<outer.top)list.scrollTop-=outer.top-inner.top;
    else if(inner.bottom>outer.bottom)list.scrollTop+=inner.bottom-outer.bottom;
  },[current?.id,currentEffectId]);
  const clipTime=(seconds:number)=>{
    const tenths=Math.round(seconds*10);
    return `${Math.floor(tenths/600)}:${(tenths%600/10).toFixed(1).padStart(4,"0")}`;
  };
  const textValid=!!current&&hasBubbleText(current);

  const reviewLabels=fr?{pending:"À valider",approved:"Approuvée",rejected:"Rejetée"}:
    {pending:"Needs review",approved:"Approved",rejected:"Rejected"};

  function reviewClip(review:NonNullable<Capsule["review"]>){
    if(!current||review==="approved"&&(!timeValid||!textValid))return;
    onChange({capsules:capsules.map(c=>c.id===current.id?{...c,review}:c)});
    setInfo("");
  }

  const [exportingPng,setExportingPng]=useState(false);
  async function exportTransparentPng(){
    if(!current||!hasBubbleText(current,true)||exportingPng||selectedStyle==="none")return;
    setExportingPng(true);setInfo("");
    try{
      const blob=await createTransparentBubblePng({
        style:selectedStyle,question:current.bubble,caption:selectedStyle==="reel"?current.reelText??current.title:current.caption,
        journalistName:current.journalistName,
        journalistOutlet:current.journalistOutlet,
        questionAttribution:current.questionAttribution,
        portraitFile:selectedStyle==="conversation"?await portraitFor(current):null,
        widthPercent:bubbleWidth,textSize,portraitWidth,
      });
      downloadBubblePng(blob,"dom-soucy-bulle-"+selectedStyle+"-"+current.id.slice(0,8)+".png");
      setInfo(fr?"Bulle PNG transparente téléchargée : glisse-la directement sur ta piste vidéo dans Premiere.":"Transparent PNG downloaded: drag it directly onto your Premiere timeline.");
      onEvent("export",fr?"Bulle PNG transparente exportée localement":"Transparent bubble PNG exported locally","success");
    }catch(error){
      setInfo(fr?"Impossible de créer le PNG. Vérifie le texte et la photo, puis réessaie.":"PNG creation failed. Check the text and photo, then retry.");
      onEvent("error","Export PNG impossible : "+(error instanceof Error?error.message:"UNKNOWN"),"failure");
    }finally{setExportingPng(false)}
  }

  function exportPlan(capsule:Capsule){
    const styleForExport=workshopStyle(capsule);
    if(capsule.layers?.bubble&&styleForExport!=="none"&&(capsule.bubbleLayouts?.[capsule.format]?.[styleForExport])){
      setInfo(fr?"Utilise le bouton MP4 du Studio pour conserver le placement de la bulle.":"Use Studio MP4 to preserve bubble placement.");
      return;
    }
    if(capsule.djEvents?.some(event=>event.enabled&&event.at<capsule.end-capsule.start)){
      setInfo(fr?"Utilise l’export MP4 du Studio pour inclure les effets de la console DJ.":"Use the Studio MP4 export to include DJ console effects.");
      return;
    }
    if(capsule.review!=="approved"||!hasValidTiming(capsule,project.timeline.duration)||!hasBubbleText(capsule))return;
    const style=workshopStyle(capsule);
    const reporter=style==="conversation"?builtinReporter(capsule):undefined;
    const hasPortrait=style==="conversation"&&(!!reporter||!!portraits[capsule.id]);
    try{
      const manifest=buildHdRenderManifest(project,{
        ...capsule,
        style, layers:capsule.layers ?? cleanCapsuleLayers,
        keying:{...defaultChroma,enabled:false},background:"original",
      },{transparentForeground:false,reporterPortrait:hasPortrait,editing:{motion:"calm",editorialCues:[],subtitleWords:[],effects:effectsFor(capsule)}});
      if(reporter)manifest.portraitAsset=reporter.id+".png";
      const url=URL.createObjectURL(new Blob([JSON.stringify(manifest,null,2)],{type:"application/json"}));
      const link=document.createElement("a");link.href=url;link.download=hdManifestFilename(capsule);
      document.body.appendChild(link);link.click();link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),1500);
      setInfo(reporter?(fr?"Instructions HD téléchargées. Le portrait fictif est inclus dans la banque du moteur local à jour.":"HD instructions downloaded. The fictional portrait is included in the updated local renderer."):hasPortrait?
        (fr?"Instructions téléchargées. Pour conserver la photo au rendu HD, copie également son fichier sous le nom reporter.png dans le moteur local.":"Instructions downloaded. To keep the journalist photo in the HD render, copy it as reporter.png into the local render folder."):
        (fr?"Instructions HD téléchargées. Le moteur local sur ton Mac les appliquera à master.mp4.":"HD render instructions downloaded. The local Mac renderer applies them to master.mp4."));
    }catch{
      setInfo(fr?"Cette capsule n'a pas encore de repères temporels valides.":"This clip has no valid time range yet.");
    }
  }

  async function exportVideo(capsule:Capsule){
    if(rendering||!master||!hasValidTiming(capsule,project.timeline.duration)||!hasBubbleText(capsule))return;
    setInfo("");setRendering({id:capsule.id,progress:0});
    const url=URL.createObjectURL(master);
    const video=document.createElement("video");video.playsInline=true;video.preload="auto";video.src=url;
    try{
      await new Promise<void>((resolve,reject)=>{
        const timeout=window.setTimeout(()=>reject(Error("MEDIA_TIMEOUT")),15000);
        video.onloadeddata=()=>{clearTimeout(timeout);resolve()};
        video.onerror=()=>{clearTimeout(timeout);reject(Error("MEDIA_NOT_READY"))};
        video.load();
      });
      const style=workshopStyle(capsule);
      const exportLayout=style==="none"?undefined:capsule.bubbleLayouts?.[capsule.format]?.[style]??
        (capsule.format==="16:9"?defaultBubbleLayout(capsule.format):undefined);
      let graphic:ImageBitmap|undefined;
      const images=new Map<string,ImageBitmap>();
      const dj=(capsule.djEvents??[]).filter(event=>event.enabled&&event.at<capsule.end-capsule.start);
      try{
        for(const event of dj){
          if(event.kind!=="image"||!event.asset||images.has(event.asset))continue;
          const image=await getDjImage(event.asset);
          if(!image)throw Error(fr?"Une image DJ est introuvable sur cet appareil.":"A DJ image is missing on this device.");
          images.set(event.asset,await createImageBitmap(image));
        }
        if(capsule.layers?.bubble && style!=="none")graphic=await createImageBitmap(await createTransparentBubblePng({style,widthPercent:exportLayout?.width,textSize:exportLayout?.textSize,portraitWidth:exportLayout?.portraitWidth,question:capsule.bubble,caption:style==="reel"?capsule.reelText??capsule.title:capsule.caption,journalistName:capsule.journalistName,journalistOutlet:capsule.journalistOutlet,questionAttribution:capsule.questionAttribution,portraitFile:style==="conversation"?await portraitFor(capsule):null}));
        const blob=await renderLocalMp4({nodes:{main:video},offsets:{audio:0,enhanced:0,main:0,vertical:0,secondary:0},audioSource:"main",cuts:[],fallback:"main",duration:video.duration,start:capsule.start,end:capsule.end,format:capsule.format,visual:{style, layers:capsule.layers ?? cleanCapsuleLayers, liveLabel:fr?"EN DIRECT":"LIVE", background:"original",caption:"",bubble:"",textPosition:"bottom",keying:{...defaultChroma,enabled:false},graphic,bubbleLayout:exportLayout,effects:effectsFor(capsule)},dj:{events:dj,images},onProgress:progress=>setRendering({id:capsule.id,progress})});
        const filename=hdManifestFilename(capsule).replace(/\.json$/,".mp4");
        const result=URL.createObjectURL(blob);outputUrls.current.push(result);
        setOutputs(old=>({...old,[capsule.id]:{url:result,filename}}));
        setInfo(fr?"MP4 prêt : télécharge-le puis prépare sa publication.":"MP4 ready: download it and prepare publication.");
        onEvent("export",filename,"success");
      }finally{graphic?.close();for(const image of images.values())image.close()}
    }catch(error){
      const hasDj=capsule.djEvents?.some(event=>event.enabled&&event.at<capsule.end-capsule.start);
      const message=hasDj?(fr?"Rendu MP4 impossible. ":"MP4 render unavailable. "):
        (fr?"Rendu navigateur impossible. Essaie le moteur HD local. ":"Browser render unavailable. Try the local HD engine. ");
      setInfo(message+(error instanceof Error?error.message:""));
    }
    finally{video.pause();video.removeAttribute("src");video.load();URL.revokeObjectURL(url);setRendering(null)}
  }
  function exportCalendar(c:Capsule){
    const plan=publication[c.id];if(!plan?.date||!outputs[c.id])return;
    const date=new Date(plan.date);if(!Number.isFinite(date.getTime()))return;
    const stamp=(d:Date)=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
    const clean=(s:string)=>s.replace(/[\r\n]/g," ").replace(/\\/g,"\\\\").replace(/[,;]/g,m=>"\\"+m);
    const body=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//DOM SOUCY MEDIA//Publication//FR","BEGIN:VEVENT","UID:"+crypto.randomUUID()+"@dominiquesoucy.com","DTSTAMP:"+stamp(new Date()),"DTSTART:"+stamp(date),"SUMMARY:"+clean("Publier sur "+plan.platform+" : "+c.title),"DESCRIPTION:"+clean("Publication manuelle. Fichier : "+outputs[c.id].filename),"END:VEVENT","END:VCALENDAR"].join("\r\n");
    const url=URL.createObjectURL(new Blob([body],{type:"text/calendar"}));const a=document.createElement("a");a.href=url;a.download="publication-"+c.id.slice(0,8)+".ics";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  const validList=capsules.filter(c=>c.end>c.start&&c.end<=project.timeline.duration);
  return <><section hidden={view!=="editing"} id="studio-capsule-workshop" className="analysis-panel studio-bubble-lab">
    <div className="studio-bubble-lab-heading">
      <div>
        <p className="analysis-kicker">DOM SOUCY MEDIA / {fr?"ATELIER GRAPHIQUE":"GRAPHIC LAB"}</p>
        <h2>{fr?"CRÉER MES BULLES.":"BUILD MY BUBBLES."}</h2>
        <p>{fr?"Ta vidéo est déjà montée dans Premiere. Ici, on ajoute nos bulles et le montage dynamique.":"Your video is already edited in Premiere. Here, we add our graphics and dynamic editing."}</p>
      </div>
      <span>{capsules.length} / 40 {fr?"CAPSULES":"CLIPS"}</span>
    </div>
    {!capsules.length&&<div className="studio-bubble-lab-empty">
      <strong>{fr?"LES BULLES SONT PRÊTES À ESSAYER":"BUBBLES READY TO TRY"}</strong>
      <p>{fr?"Voici nos trois premières animations disponibles. Après l'analyse IA, choisis ton extrait et clique sur le visuel que tu préfères.":"Here are our three available animations. After AI analysis, choose a clip and click the visual you like."}</p>
      {!!project.analysis?.moments.length&&<button type="button" className="analysis-primary studio-bubble-lab-big" onClick={generate}>
        {fr?"✦ CRÉER MES CAPSULES AVEC L’IA":"✦ CREATE MY CLIPS WITH AI"}
      </button>}
      {!project.analysis?.moments.length&&<p className="analysis-note">{fr?"Lance d'abord l'analyse pour obtenir les extraits réels. Tu peux quand même regarder les modèles ci-dessous.":"First run analysis for real clips. You can still look at the templates below."}</p>}
    </div>}

    {!!capsules.length&&<div className="studio-bubble-strip">
      <strong>{fr?"1. CHOISIS TON EXTRAIT":"1. CHOOSE YOUR CLIP"}</strong>
      <div className="studio-bubble-strip-scroll">
        {capsules.map((c,i)=><button type="button" key={c.id}
          data-origin={c.origin}
          className={c.id===current?.id?"active":""}
          aria-pressed={c.id===current?.id}
          onClick={()=>onChange({selectedCapsuleId:c.id})}>
          <span>{String(i+1).padStart(2,"0")}</span>
          <strong>{c.title}</strong>
          <small>{c.origin==="manual"?(fr?"Manuelle · ":"Manual · "):""}{reviewLabels[c.review??"pending"]}{!hasValidTiming(c,project.timeline.duration)&&
            (fr?" · Repères à vérifier":" · Check timing")}</small>
        </button>)}
      </div>
      {!!project.analysis?.moments.length&&capsules.length<40&&<button type="button" className="analysis-secondary"
        onClick={generate}>{fr?"+ AJOUTER LES PROPOSITIONS MANQUANTES":"+ ADD MISSING SUGGESTIONS"}</button>}
    </div>}

    {current && !fitConsole && <button type="button" className="analysis-secondary studio-fit-open"
      onClick={() => setFitConsole(true)}>{fr?"Ouvrir la console plein écran":"Open full-screen console"}</button>}
    <div className={`studio-bubble-lab-grid${view === "editing" && current && fitConsole ? " studio-fit-console" : ""}`}
      onKeyDown={event => { if (event.key === "Escape" && fitConsole) setFitConsole(false); }}>
        {current && fitConsole && <header className="studio-fit-toolbar">
          <select aria-label={fr?"Choisir une capsule":"Choose a clip"} value={current.id}
            onChange={event => onChange({selectedCapsuleId: event.currentTarget.value})}>
            {capsules.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          {!!info && <span role="status">{info}</span>}
          <button type="button" className="analysis-secondary" onClick={() => setFitConsole(false)}>
            {fr?"Retour à l’atelier":"Back to workshop"}
          </button>
        </header>}
        {current&&<aside className="studio-effects-side"><section className="studio-effects-panel" aria-label={fr?"Effets de la capsule":"Clip effects"}>
          <strong>{fr?"EFFETS DE LA CAPSULE":"CLIP EFFECTS"}</strong>
          <details className="studio-effect-manual"><summary>{fr?"Ajout manuel":"Manual effects"}</summary>
          <div className="studio-effects-bank">
            <select aria-label={fr?"Banque d’effets":"Effect library"} value={effectKind}
              onChange={e=>setEffectKind(e.currentTarget.value as CapsuleEffect["kind"])}>
              {capsuleEffectKinds.map(kind=><option key={kind} value={kind}>{effectNames[kind][fr?0:1]}</option>)}
            </select>
            <button type="button" className="analysis-secondary" disabled={!timeValid||effects.length>=80}
              onClick={()=>update({effects:[...effects,{id:crypto.randomUUID(),kind:effectKind,enabled:true,
                at:Math.round(Math.min(previewElapsed,Math.max(0,current.end-current.start-.1))*10)/10}]})}>
              {fr?"Ajouter à":"Add at"} {clipTime(previewElapsed)}
            </button>
          </div>
          </details>
          {!effects.length&&<p className="analysis-note">{fr?"Aucun effet sur cet extrait.":"No effects on this clip."}</p>}
          <div ref={effectsList} className="studio-effects-list">{orderedEffects.map(effect=>{
            const patch=(value:Partial<CapsuleEffect>)=>update({effects:effects.map(item=>item.id===effect.id?{...item,...value}:item)});
            return <div className="studio-effect-row" key={effect.id}
              data-current={currentEffect?.id===effect.id} data-enabled={effect.enabled}>
              <button type="button" className="analysis-secondary" disabled={!previewDuration||effect.at>=previewDuration}
                onClick={()=>{
                  const player=videoRef.current;
                  if(!player)return;
                  player.pause();
                  player.currentTime=current.start+effect.at;
                  setPlayTime(player.currentTime);
                }}>{clipTime(effect.at)}</button>
              <button type="button" className="studio-effect-toggle" aria-pressed={effect.enabled}
                onClick={()=>patch({enabled:!effect.enabled})}>{effectNames[effect.kind][fr?0:1]}</button>
              <button type="button" className="analysis-secondary"
                aria-label={fr?`Retirer ${effectNames[effect.kind][0]}`:`Remove ${effectNames[effect.kind][1]}`}
                onClick={()=>update({effects:effects.filter(item=>item.id!==effect.id)})}>×</button>
              {(effect.kind==="text"||effect.kind==="contrast")&&<input className="studio-effect-detail" type="text" maxLength={60}
                aria-label={fr?"Texte de l’effet":"Effect text"} value={effect.text??""}
                placeholder={fr?"Texte court":"Short text"} onChange={e=>patch({text:e.currentTarget.value})}/>}
              {effect.kind==="contrast"&&<input className="studio-effect-detail" type="text" maxLength={60}
                aria-label={fr?"Deuxième texte":"Second text"} value={effect.secondText??""}
                placeholder={fr?"Deuxième idée":"Second idea"} onChange={e=>patch({secondText:e.currentTarget.value})}/>}
              {effect.kind==="pan"&&<select className="studio-effect-detail" aria-label={fr?"Direction":"Direction"}
                value={effect.direction??"left"} onChange={e=>patch({direction:e.currentTarget.value as "left"|"right"})}>
                <option value="left">{fr?"Gauche":"Left"}</option><option value="right">{fr?"Droite":"Right"}</option>
              </select>}
            </div>;
          })}</div>
        </section>
        <fieldset className="studio-capsule-layers">
          <legend>{fr?"Habillage vidéo":"Video overlays"}</legend>
          {([
            ["brand","Dom Soucy Média","Dom Soucy Media"],
            ["live","En direct","Live"],
            ["name","Dominique Soucy","Dominique Soucy"],
            ["bubble","Bulle","Bubble"],
          ] as const).map(([key,labelFr,labelEn]) => <label key={key}>
            <input type="checkbox" checked={layers[key]} onChange={event => {
              const next: CapsuleLayers = {...layers, [key]:event.currentTarget.checked};
              update({layers:next, ...(key === "bubble" && next.bubble && selectedStyle === "none" ? {style:"quote" as const} : {})});
            }}/>
            <span>{fr?labelFr:labelEn}</span>
          </label>)}
        </fieldset>
        </aside>}
      <div className="studio-bubble-video-side">
        <strong className="studio-preview-heading">{fr?"Aperçu vidéo":"Video preview"}</strong>
        {mediaDuration>0&&<p className="analysis-note">{fr?"Vidéo source : ":"Source video: "}{Math.floor(mediaDuration/60)}:{String(Math.floor(mediaDuration%60)).padStart(2,"0")}{Math.abs(mediaDuration-project.timeline.duration)>2&&(fr?" · Durée différente du projet : vérifie le fichier source.":" · Project duration differs: check source file.")}</p>}
        {current&&current.end>current.start&&mediaDuration>0&&current.end>mediaDuration&&<p role="alert">{fr?"Cet extrait dépasse la vidéo chargée. Importe le master complet.":"This clip exceeds the loaded video. Import the full master."}</p>}
        <div className="studio-preview-stage">
        <div className={"studio-bubble-preview format-"+format.replace(":","-")+(selectedStyle==="reel"?" studio-reel-preview":"")} style={{overflow:"hidden"}}>
          {previewUrl?<video ref={videoRef} src={previewUrl} playsInline preload="metadata"
            style={{transform:`translateX(${framing.shift*100}%) scale(${framing.zoom})`}}
            onPlay={()=>setPreviewPlaying(true)} onPause={()=>setPreviewPlaying(false)}
            onSeeking={e=>{djPlayed.current.clear();djPrevious.current=e.currentTarget.currentTime-currentStart-.001}}
            onTimeUpdate={e=>{
              const player=e.currentTarget;
              const end=current?current.start+previewDuration:0;
              if(current&&previewDuration&&!player.paused&&player.currentTime>=end){
                player.pause();
                if(player.currentTime>end)player.currentTime=end;
              }
              const frozen=capsuleEffectFrame(effects,player.currentTime-(current?.start??0)).freeze;
              const snapshot=freezeCanvas.current;
              const key=frozen?`${current?.id}:${frozen.id}`:"";
              if(key&&key!==freezeKey.current&&snapshot&&player.videoWidth&&player.readyState>=2){
                snapshot.width=player.videoWidth;snapshot.height=player.videoHeight;
                snapshot.getContext("2d")?.drawImage(player,0,0);
              }
              freezeKey.current=key;
              setPlayTime(player.currentTime);
            }}
            onLoadedMetadata={e=>{const duration=e.currentTarget.duration;if(Number.isFinite(duration)&&duration>0)setMediaDuration(duration)}}/>:<div className="studio-bubble-no-video">
            <span>▶</span>
            <strong>{fr?"TA VIDÉO PREMIERE ICI":"YOUR PREMIERE VIDEO HERE"}</strong>
            <small>{fr?"Importe ton MP4 pour voir les bulles par-dessus.":"Import your MP4 to see the bubbles on top."}</small>
          </div>}
          <canvas className="studio-effect-freeze" ref={freezeCanvas} aria-hidden="true"
            hidden={!framing.freeze||!previewUrl}
            style={{transform:`translateX(${framing.shift*100}%) scale(${framing.zoom})`}}/>
          {framing.text&&<div className="studio-effect-text" aria-hidden="true">{framing.text}</div>}
          {(layers.brand || layers.live)&&<div className="studio-bubble-video-top" aria-hidden="true">
            {layers.brand && <b>DOM SOUCY <em>MEDIA.</em></b>}
            {layers.live && <span>● {fr?"EN DIRECT":"LIVE"}</span>}
          </div>}
          {layers.bubble&&selectedStyle!=="none"&&<button type="button" className="studio-bubble-video-graphics studio-bubble-click-to-edit"
            key={current?.id||"demo"} onClick={event=>{if(!bubbleDrag.current?.moved)editBubble();bubbleDrag.current=null;}}
            style={arranged||dragPosition?{left:`${bubbleBox.x*100}%`,top:`${bubbleBox.y*100}%`,width:`${bubbleBox.w*100}%`,
              height:`${bubbleBox.h*100}%`,right:"auto",bottom:"auto",maxHeight:"none",touchAction:"none"}:{touchAction:"none"}}
            onPointerDown={event=>{
              if(!current||!event.isPrimary||event.button!==0)return;
              const frame=event.currentTarget.parentElement?.getBoundingClientRect();
              if(!frame)return;
              const bounds=event.currentTarget.getBoundingClientRect();
              const x=(bounds.left+bounds.width/2-frame.left)/frame.width*100;
              const y=(bounds.top+bounds.height/2-frame.top)/frame.height*100;
              bubbleDrag.current={x,y,startX:event.clientX,startY:event.clientY,width:frame.width,height:frame.height,moved:false};
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={event=>{
              const drag=bubbleDrag.current;
              if(!drag||!event.currentTarget.hasPointerCapture(event.pointerId))return;
              const dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;
              if(!drag.moved&&Math.hypot(dx,dy)<4)return;
              drag.moved=true;
              setDragPosition({x:Math.max(0,Math.min(100,drag.x+dx/drag.width*100)),y:Math.max(0,Math.min(100,drag.y+dy/drag.height*100))});
            }}
            onPointerUp={event=>{
              const drag=bubbleDrag.current;
              if(drag?.moved)setBubbleLayout({
                x:Math.max(0,Math.min(100,drag.x+(event.clientX-drag.startX)/drag.width*100)),
                y:Math.max(0,Math.min(100,drag.y+(event.clientY-drag.startY)/drag.height*100)),
              });
              setDragPosition(null);
            }}
            onPointerCancel={()=>{bubbleDrag.current=null;setDragPosition(null);}}
            title={fr?"Cliquer pour modifier le texte de cette bulle":"Click to edit this bubble's text"}
            aria-label={fr?"Modifier le texte de la bulle affichée":"Edit the displayed bubble text"}>
            {(arranged||dragPosition)&&previewGraphic?.key===previewGraphicKey?<img src={previewGraphic.url} alt="" draggable={false} style={{width:"100%",height:"100%",objectFit:"contain"}}/>:<BubbleVisual fr={fr} style={selectedStyle} question={current?.bubble||""}
              caption={selectedStyle==="reel"?current?.reelText??current?.title??"":current?.caption||""} attribution={current?.questionAttribution}
              journalistName={current?.journalistName||""}
              journalistOutlet={current?.journalistOutlet||""}
              portraitUrl={builtinReporter(current)?reporterUrl(builtinReporter(current)!.id):journalistPhotoUrl}/>}
          </button>}
          {layers.name&&<div className="studio-bubble-video-bottom" aria-hidden="true"><b> / </b> DOMINIQUE SOUCY</div>}
          <DjOverlay event={djVisual} format={format} fr={fr}
            onAdjust={editingImage?placement=>setImageEditor({...editingImage,placement}):undefined}/>
        </div>
        </div>
        {current&&<fieldset key={current.id} style={{minWidth:0,margin:".75rem 0",padding:".75rem",border:"1px solid #75863c",borderRadius:8}}>
          <legend>{fr?"Découpage de la séquence":"Clip trimming"}</legend>
          <div className="studio-bubble-timing" style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%, 14rem), 1fr))",gap:".75rem"}}>
            {(["start","end"] as const).map(point=>{
              const name=point==="start"?(fr?"Début":"Start"):(fr?"Fin":"End");
              const time=point==="start"?trimStart:trimEnd;
              return <div key={point} style={{minWidth:0}}>
                <strong>{name}</strong>
                <div role="group" aria-label={name} style={{display:"flex",gap:".35rem",marginTop:".35rem"}}>
                  {[-10,10].map(step=><button key={step} type="button" className="analysis-secondary"
                    aria-label={`${name} ${step>0?"+10":"−10"} s`}
                    onClick={()=>moveTrimPoint(point,time+step)}>{step>0?"+10":"−10"} s</button>)}
                </div>
              </div>;
            })}
          </div>
          {(["start","end"] as const).map(point=>{
            const isStart=point==="start";
            const base=isStart?trimStart:trimEnd;
            const min=isStart?minStart:minEnd;
            const max=isStart?maxStart:maxEnd;
            const offset=trimDrag?.point===point?trimDrag.offset:0;
            const adjust=(step:number,commit=true)=>moveTrimPoint(point,Math.min(max,Math.max(min,base+step/10)),commit);
            return <div key={point} style={{marginTop:".85rem"}}>
              <label style={{display:"block"}}>
                {isStart?(fr?"Ajuster le début au dixième":"Fine-tune the start"):(fr?"Ajuster la fin au dixième":"Fine-tune the end")}
                <input type="range" min={-100} max={100} step={1} value={offset}
                  disabled={max<min}
                  aria-valuetext={clipTime(Math.max(0,isStart?displayedStart:displayedEnd))}
                  style={{display:"block",width:"100%",margin:".45rem 0 0",accentColor:"#ccff00",touchAction:"none"}}
                  onChange={event=>adjust(Number(event.currentTarget.value))}
                  onPointerDown={event=>{
                    if(event.button!==0||trimDragRef.current)return;
                    event.preventDefault();
                    event.currentTarget.focus();
                    event.currentTarget.setPointerCapture(event.pointerId);
                    trimDragRef.current={point,offset:0};
                  }}
                  onPointerMove={event=>{
                    if(trimDragRef.current?.point!==point||!event.currentTarget.hasPointerCapture(event.pointerId))return;
                    const rect=event.currentTarget.getBoundingClientRect();
                    const step=Math.max(-100,Math.min(100,Math.round((event.clientX-rect.left-8)/Math.max(1,rect.width-16)*200-100)));
                    const next={point,offset:step};
                    trimDragRef.current=next;
                    setTrimDrag(next);
                    adjust(step,false);
                  }}
                  onPointerUp={event=>{
                    const drag=trimDragRef.current;
                    if(drag?.point!==point||!event.currentTarget.hasPointerCapture(event.pointerId))return;
                    trimDragRef.current=null;
                    setTrimDrag(null);
                    adjust(drag.offset,drag.offset!==0);
                  }}
                  onLostPointerCapture={()=>{
                    if(trimDragRef.current?.point!==point)return;
                    trimDragRef.current=null;
                    setTrimDrag(null);
                    seekTrimFrame(base);
                  }}/>
              </label>
              <div aria-hidden="true" style={{height:10,marginInline:8,position:"relative",
                backgroundImage:"repeating-linear-gradient(90deg, #e9eddc77 0 1px, transparent 1px 100%), repeating-linear-gradient(90deg, #e9eddc 0 1px, transparent 1px 100%)",
                backgroundSize:"0.5% 45%, 5% 100%",backgroundRepeat:"repeat-x",backgroundPosition:"left top"}}>
                <span style={{position:"absolute",left:"50%",height:"100%",width:2,background:"#ccff00"}}/>
              </div>
              <div aria-hidden="true" style={{display:"flex",justifyContent:"space-between",fontSize:".75rem"}}>
                <span>−10 s</span><span>0</span><span>+10 s</span>
              </div>
            </div>;
          })}
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%, 8rem), 1fr))",gap:".75rem",marginTop:".8rem"}}>
            <label>{fr?"Début (min:s)":"Start (min:s)"}
              <TimeField value={displayedStart} onChange={value=>moveTrimPoint("start",value)}/>
            </label>
            <label>{fr?"Fin (min:s)":"End (min:s)"}
              <TimeField value={displayedEnd} onChange={value=>moveTrimPoint("end",value)}/>
            </label>
            <label>{fr?"Durée totale (min:s)":"Total duration (min:s)"}
              <TimeField value={Math.max(0,displayedEnd-displayedStart)}
                onChange={value=>Math.max(0,moveTrimPoint("end",trimStart+value)-trimStart)}/>
            </label>
          </div>
          <button type="button" className="analysis-secondary" style={{marginTop:".6rem"}}
            disabled={!previewDuration} onClick={()=>{
              const player=videoRef.current;
              if(!player)return;
              seekTrimFrame(trimStart+Math.max(0,previewDuration-3));
              void player.play().catch(()=>setInfo(fr?"Impossible de lire l’aperçu.":"Unable to play the preview."));
            }}>{fr?"Écouter les 3 dernières secondes":"Play the last 3 seconds"}</button>
        </fieldset>}
        {current&&layers.bubble&&selectedStyle!=="none"&&<details className="studio-bubble-placement">
          <summary>{fr?"Placement de la bulle":"Bubble placement"} · {format}</summary>
          <div className="studio-dj-placement-tools">
          <p>{fr?"Glisse la bulle dans l’aperçu ou ajuste les curseurs.":"Drag the bubble in the preview or use the sliders."}</p>
          {([
            ["width",fr?"Largeur de la bulle":"Bubble width",75,130,100],["size",fr?"Échelle de la bulle":"Bubble scale",50,140,100],
            ...(selectedStyle!=="reel"?[["textSize",fr?"Taille du texte":"Text size",75,160,100] as const]:[]),
            ...(selectedStyle==="conversation"&&(photoSource||journalistPhoto)?[["portraitWidth",fr?"Largeur du portrait":"Portrait width",14,40,18] as const]:[]),
            ["x",fr?"Position horizontale":"Horizontal position",0,100,50],
            ["y",fr?"Position verticale":"Vertical position",0,100,50],
          ] as const).map(([key,label,min,max,fallback])=><label key={key}>{label} · {Math.round(layout[key]??fallback)}%
            <input type="range" min={min} max={max} step={1} value={layout[key]??fallback}
              onChange={event=>setBubbleLayout({[key]:Number(event.currentTarget.value)})}/>
          </label>)}
          <button type="button" className="analysis-secondary" onClick={()=>setBubbleLayout({...defaultBubbleLayout(format),textSize:undefined,portraitWidth:undefined})}>
            {fr?"Rétablir le placement":"Reset placement"}
          </button>
          </div>
        </details>}
        {editingImage&&<div className="studio-dj-placement-tools">
          {editingImage.pad&&<strong>{fr?"Pad":"Pad"} · {editingImage.pad}</strong>}
          <p>{fr?"Glisse l’image pour la placer. Tire le coin bleu pour changer sa taille.":"Drag the image to position it. Pull the blue corner to resize."}</p>
          <label>{fr?"Taille":"Size"} · {editingImage.placement.imageSize??DEFAULT_DJ_IMAGE_SIZE}%
            <input type="range" min={15} max={100} step={1} value={editingImage.placement.imageSize??DEFAULT_DJ_IMAGE_SIZE}
              onChange={e=>setImageEditor({...editingImage,placement:{...editingImage.placement,imageSize:Number(e.currentTarget.value)}})}/>
          </label>
          {editingImage.saveSlot&&<button type="button" className="analysis-primary" onClick={()=>{
            if(!editingImage.saveSlot?.(editingImage.placement))return;
            if(editingImage.eventId)update({djEvents:(djEvents??[]).map(event=>
              event.id===editingImage.eventId?{...event,...editingImage.placement}:event)});
            setImageEditor(null);
            setInfo(fr?"Placement enregistré sur le pad pour les prochains déclenchements.":"Placement saved to the pad for future triggers.");
          }}>{fr?`Enregistrer sur ${editingImage.pad}`:`Save to ${editingImage.pad}`}</button>}
          {editingImage.eventId&&<button type="button" className="analysis-secondary" onClick={()=>{
            update({djEvents:(djEvents??[]).map(event=>
              event.id===editingImage.eventId?{...event,...editingImage.placement}:event)});
            setImageEditor(null);
          }}>{fr?"Cette apparition seulement":"This appearance only"}</button>}
          <button type="button" className="analysis-secondary" onClick={()=>setImageEditor(null)}>
            {fr?"Annuler":"Cancel"}
          </button>
        </div>}
        {previewUrl&&current&&<div className="studio-transcript-controls">
          <button type="button" className="analysis-secondary" disabled={!previewDuration||!!editingImage} onClick={()=>{
            const player=videoRef.current;
            if(!player)return;
            if(!player.paused){player.pause();return}
            if(player.currentTime<current.start||player.currentTime>=current.start+previewDuration){
              player.currentTime=current.start;
            }
            if(djEvents?.some(event=>isDjSound(event.kind))){
              const audio=djAudio.current??=new AudioContext();
              void audio.resume().then(()=>preloadDjSounds(audio,(djEvents??[]).filter(e=>e.enabled).map(e=>e.kind).filter(isDjSound))).then(()=>player.play()).catch(()=>setInfo(fr?"Impossible de charger les sons ou l’aperçu.":"Unable to load sounds or preview."));
              return;
            }
            void player.play().catch(()=>setInfo(fr?"Impossible de lire l’aperçu.":"Unable to play the preview."));
          }}>{previewPlaying?"Pause":fr?"Lecture":"Play"}</button>
          <input type="range" aria-label={fr?"Position dans la capsule":"Position in capsule"}
            min={0} max={previewDuration||1} step="any" value={previewElapsed} disabled={!previewDuration}
            onChange={e=>{
              const player=videoRef.current;
              if(!player)return;
              player.currentTime=current.start+Number(e.currentTarget.value);
              setPlayTime(player.currentTime);
            }}/>
          <span>{clipTime(previewElapsed)} / {clipTime(previewDuration)}</span>
        </div>}
        {current&&<button type="button" className="analysis-secondary" onClick={()=>{
          videoRef.current?.pause();setThumbnailOpen(true);
        }}>{fr?"Créer une vignette":"Create a thumbnail"}</button>}
        {view==="editing"&&current&&thumbnailOpen&&<ThumbnailEditor key={current.id} fr={fr}
          id={`${project.id}:${current.id}`} title={current.title} season={project.season} episode={project.episode}
          video={videoRef.current} onClose={()=>setThumbnailOpen(false)}/>}
        {previewDuration>0&&!!djEvents?.some(event=>event.kind==="image"&&event.at<previewDuration)&&
          <div className="studio-dj-image-track" aria-label={fr?"Images sur la ligne de lecture":"Images on the timeline"}>
            {djEvents.filter(event=>event.kind==="image"&&event.at<previewDuration).map(event=><button type="button"
              key={event.id} style={{left:`${event.at/previewDuration*100}%`}} data-enabled={event.enabled}
              aria-label={fr?`Voir l’image à ${clipTime(event.at)}`:`View image at ${clipTime(event.at)}`}
              title={clipTime(event.at)} onClick={()=>seekDj(event.at)}>▧</button>)}
          </div>}
        <p className="analysis-note">{fr?
          "Clique directement sur la bulle pour modifier son texte. Cet aperçu reprend les dégradés, reflets et contours lime de nos maquettes. Le moteur HD produit les mouvements définitifs.":
          "Interactive graphic preview. Final animation is generated by the local HD renderer and may differ slightly."}</p>
        <div className="studio-bubble-choice-side">
        <strong>{fr?"3. CHOISIS TA BULLE":"3. CHOOSE YOUR BUBBLE"}</strong>
        <div className="studio-bubble-gallery">
          {(selectedStyle==="rafale"?[...options,{style:"rafale" as const,number:"",fr:"RAFALE DE QUESTIONS",en:"QUESTION BURST"}]:options).map(item=><button type="button" key={item.style}
            className={current&&selectedStyle===item.style?"selected":""}
            aria-pressed={!!current&&selectedStyle===item.style}
            onClick={()=>current?update({style:item.style, layers:{...layers,bubble:item.style!=="none"}, ...(item.style==="reel"?{format:"9:16" as const}:{})}):setInfo(fr?
              "Lance d'abord l'analyse pour choisir un modèle sur un extrait.":"Analyze your video first to select a model for a clip.")}>
            <div className={"studio-bubble-gallery-art"+(item.style==="reel"?" studio-reel-gallery-art":"")}>
              <BubbleVisual fr={fr} style={item.style}
                question={item.style==="rafale"?(fr?"Pourquoi maintenant?\nQu'est-ce qui doit changer?\nEt après?":"Why now?\nWhat needs to change?\nWhat comes next?"):
                  (fr?"Pourquoi remettre le sport en question?":"Why rethink sport?")}
                caption={item.style==="reel"?(fr?"D1 à D4\nOn classe qui ?":"D1 to D4\nWho are we ranking?"):(fr?"Il faut commencer par la base.":"We have to start with the basics.")} mini/>
            </div>
            <span><b>{item.number}</b> {fr?item.fr:item.en}</span>
            {current&&selectedStyle===item.style&&<small>✓ {fr?"CHOISIE":"SELECTED"}</small>}
          </button>)}
        </div>
      </div>
      </div>
      {current&&<aside className="studio-dj-side">
        <DjConsole key={`${project.id}:${current.id}`} fr={fr} projectId={project.id} capsuleId={current.id} time={previewElapsed}
          symbolsHost={symbolsHost} formatTime={clipTime} events={djEvents??[]} disabled={!!editingImage||!previewDuration||previewElapsed>=previewDuration||(djEvents?.length??0)>=80}
          onSeek={seekDj}
          onToggle={id=>update({djEvents:(djEvents??[]).map(event=>event.id===id?{...event,enabled:!event.enabled}:event)})}
          onDelete={id=>update({djEvents:(djEvents??[]).filter(event=>event.id!==id)})}
          onResize={(id,imageSize)=>update({djEvents:(djEvents??[]).map(event=>event.id===id?{...event,imageSize}:event)})}
          onSymbolPlacement={(id,placement)=>update({djEvents:(djEvents??[]).map(event=>event.id===id?{...event,...placement}:event)})}
          onPlaceImage={(asset,placement,pad,saveSlot)=>{
            const player=videoRef.current;
            if(!player){setInfo(fr?"Charge la vidéo pour placer l’image.":"Load the video to position the image.");return}
            player.pause();
            player.scrollIntoView({block:"nearest"});
            setImageEditor({clipId:current.id,asset,placement,pad,saveSlot});
          }}
          onEditEvent={(event,pad,saveSlot)=>{
            if(!event.asset||!videoRef.current)return;
            seekDj(event.at);
            videoRef.current.scrollIntoView({block:"nearest"});
            setImageEditor({clipId:current.id,asset:event.asset,eventId:event.id,pad,saveSlot,placement:{
              imageSize:event.imageSize,imageX:event.imageX,imageY:event.imageY,
            }});
          }}
          onSoundVolume={(id,volume)=>update({djEvents:(djEvents??[]).map(event=>event.id===id?{...event,volume}:event)})}
          onPad={(kind,source,placement,volume)=>{
            const player=videoRef.current;
            if(!player||player.seeking)return;
            const elapsed=Math.max(0,player.currentTime-current.start);
            if(elapsed>=previewDuration)return;
            const event:DjEvent={id:crypto.randomUUID(),kind,at:Math.floor(elapsed*1000)/1000,enabled:true,
              ...(kind==="image"?{asset:source,...placement}:kind==="headline"?{text:source}:isDjSymbol(kind)?placement??{}:isDjSound(kind)?{volume}:{})};
            if(isDjSound(kind)){
              const sound=kind;
              const audio=djAudio.current??=new AudioContext();
              djPlayed.current.add(event.id);
              void audio.resume().then(()=>preloadDjSounds(audio,[sound])).then(()=>playDjSound(audio,audio.destination,sound,volume)).catch(()=>setInfo(fr?"Impossible de charger ce son.":"Unable to load sound."));
            }
            setPlayTime(player.currentTime);
            update({djEvents:[...(djEvents??[]),event]});
          }}/>
      </aside>}
      {current && (<section className="studio-symbol-section studio-symbol-dock">
          <strong>{fr?"Icônes":"Icons"}</strong>
          <div ref={setSymbolsHost}/>
        </section>)}

    </div>

    {current&&<div className="studio-bubble-editor-simple">
      <strong>{fr?"4. PERSONNALISE LE MESSAGE":"4. CUSTOMIZE THE MESSAGE"}</strong>
      {selectedStyle!=="none"&&<label>{selectedStyle==="reel"?(fr?"LA PHRASE DU REEL":"REEL HEADLINE"):selectedStyle==="quote"?(fr?"LA CITATION AFFICHÉE":"DISPLAYED QUOTE"):
        selectedStyle==="rafale"?(fr?"UNE QUESTION PAR LIGNE (MAX. 3)":"ONE QUESTION PER LINE (MAX 3)"):
        fr?"LA QUESTION AFFICHÉE":"DISPLAYED QUESTION"}
        <textarea ref={editorRef} rows={selectedStyle==="rafale"?4:2} maxLength={selectedStyle==="rafale"?300:selectedStyle==="reel"?120:180}
          value={selectedStyle==="reel"?current.reelText??current.title:selectedStyle==="quote"?current.caption:current.bubble}
          placeholder={selectedStyle==="reel"?(fr?"Ex. D1 à D4\nOn classe qui ?":"E.g. D1 to D4\nWho are we ranking?"):selectedStyle==="quote"?(fr?"Choisis la phrase à mettre en valeur…":"Choose the quote…"):
            fr?"Écris la question qui apparaît dans la bulle…":"Type the question for this bubble…"}
          onChange={e=>update(selectedStyle==="reel"?{reelText:e.target.value}:selectedStyle==="quote"?{caption:e.target.value}:{bubble:e.target.value})}/>
      </label>}
      {selectedStyle==="reel"&&<ReelCoverEditor key={current.id} fr={fr}
        text={current.reelText??current.title} getVideo={()=>videoRef.current}/>}
      {selectedStyle==="conversation"&&<div className="studio-bubble-journalist-editor">
        <strong>{fr?"PHOTO ET IDENTIFICATION DU JOURNALISTE (FACULTATIF)":"JOURNALIST PHOTO AND DETAILS (OPTIONAL)"}</strong>
        <div className="studio-fictional-roster">
          <strong>{fr?"BANQUE DE JOURNALISTES FICTIFS":"FICTIONAL JOURNALIST LIBRARY"}</strong>
          <p className="analysis-note">{fr?"Choisis un personnage : son portrait et son nom sont associés à cette capsule. Aucun import nécessaire.":"Choose a character: the portrait and name are assigned to this clip. No import needed."}</p>
          <div className="studio-fictional-roster-grid">{reporters.map(r=><button type="button" key={r.id} aria-pressed={builtinReporter(current)?.id===r.id} onClick={()=>{setPortraits(old=>{const next={...old};delete next[current.id];return next});update({journalistName:r.name,journalistOutlet:current.journalistOutlet&&current.journalistOutlet!=="Personnage fictif"?current.journalistOutlet:"Journaliste fictif",questionAttribution:"reconstructed"});}}><img src={reporterUrl(r.id)} alt=""/><b>{r.name}</b><small>{r.beat} · {fr?"Fictif":"Fictional"}</small></button>)}</div>
        </div>
        <div className="studio-bubble-journalist-identity">
          <label>{fr?"Nom du journaliste":"Journalist name"}
            <input value={current.journalistName||""} maxLength={100}
              placeholder={fr?"Nom réel, si vérifié":"Real name, if verified"}
              onChange={e=>update({journalistName:e.target.value})}/>
          </label>
          <label>{fr?"Média":"Outlet"}
            <input value={current.journalistOutlet||""} maxLength={100}
              placeholder={fr?"Organisation, si vérifiée":"Organization, if verified"}
              onChange={e=>update({journalistOutlet:e.target.value})}/>
          </label>
        </div>
        <label className="studio-bubble-portrait-upload">
          <span>{fr?"AJOUTER UNE PHOTO (PNG)":"ADD PHOTO (PNG)"}</span>
          <input type="file" accept="image/png" onChange={e=>{
            const file=e.currentTarget.files?.[0];
            if(!file)return;
            if(file.type!=="image/png"||file.size>8_000_000){
              setInfo(fr?"Photo PNG de 8 Mo maximum.":"PNG photo up to 8 MB.");
              return;
            }
            setPortraits(old=>({...old,[current.id]:file}));
            if(builtinReporter(current))update({journalistName:"",journalistOutlet:"",questionAttribution:"reconstructed"});
          }}/>
        </label>
        {journalistPhoto&&<button type="button" className="analysis-secondary" onClick={()=>{
          const url=URL.createObjectURL(journalistPhoto);
          const link=document.createElement("a");link.href=url;link.download="reporter.png";
          document.body.appendChild(link);link.click();link.remove();
          window.setTimeout(()=>URL.revokeObjectURL(url),1500);
        }}>{fr?"↓ TÉLÉCHARGER LA PHOTO POUR LE RENDU HD":"↓ DOWNLOAD PHOTO FOR HD RENDER"}</button>}
        {journalistPhoto&&<p className="analysis-note">{fr?
          "La photo apparaît ici. Pour l'export HD local, il faudra aussi fournir son fichier sous le nom reporter.png. Les portraits ne sont pas envoyés sur Vercel.":
          "Photo previews here. The local HD renderer also needs the file named reporter.png. Portraits are not uploaded to Vercel."}</p>}
      </div>}
            {selectedStyle!=="quote"&&selectedStyle!=="none"&&<p className="analysis-note">
        {fr?"Les questions imaginées par l’IA restent identifiées comme des reconstitutions. Ne présente jamais une question inventée comme une vraie intervention journalistique.":"AI-generated questions are marked as reconstructions and must not be presented as real journalist statements."}
      </p>}
      <div className="studio-bubble-format-controls" role="group" aria-label={fr?"Format vidéo":"Video format"}>
        {(["16:9","9:16","1:1"] as Format[]).map(v=><button type="button" key={v}
          aria-pressed={format===v} className={format===v?"active":""}
          onClick={()=>update({format:v})}>{v}</button>)}
      </div>
      <details className="studio-simple-details"><summary>{fr?"OPTIONS AVANCÉES":"ADVANCED OPTIONS"}</summary>
        {selectedStyle!=="quote"&&selectedStyle!=="none"&&<label>{fr?"Origine de la question":"Question source"}
          <select value={current.questionAttribution||"reconstructed"}
            onChange={e=>update({questionAttribution:e.target.value as "reconstructed"|"verified"})}>
            <option value="reconstructed">{fr?"Question reconstituée (IA)":"Reconstructed question (AI)"}</option>
            <option value="verified" disabled={!!builtinReporter(current)}>{fr?"Question enregistrée et vérifiée":"Recorded, verified question"}</option>
          </select>
        </label>}
      </details>
      {!timeValid&&<p className="studio-bubble-warning">{fr?
        "L’IA n’a pas trouvé un début et une fin fiables. Tu peux voir la bulle, mais le rendu sera bloqué jusqu’à correction des repères sous l’aperçu.":
        "AI has not found reliable start/end points. You can preview the bubble, but rendering is blocked until timestamps below the preview are fixed."}</p>}
      {!textValid&&<p className="studio-bubble-warning">{fr?"Écris un texte court : 180 caractères maximum, ou 3 questions de 100 caractères. La vidéo garde son audio complet.":"Use a short text: 180 characters maximum, or 3 questions of 100 characters. The full video audio remains intact."}</p>}
      <div className="studio-clip-review">
      <p role="status"><strong>{current.title}</strong><span>{reviewLabels[current.review??"pending"]}</span></p>
      <div className="studio-clip-review-actions">
        {current.review==="approved"?<button type="button" className="analysis-primary"
          onClick={onOpenExport}>{fr?"ALLER AUX EXPORTS →":"OPEN EXPORTS →"}</button>:
          <button type="button" className="analysis-primary" disabled={!timeValid||!textValid}
            onClick={()=>reviewClip("approved")}>{fr?"APPROUVER POUR EXPORTATION":"APPROVE FOR EXPORT"}</button>}
        {current.review!=="rejected"&&<button type="button" className="analysis-secondary"
          onClick={()=>reviewClip("rejected")}>{fr?"REJETER L’EXTRAIT":"REJECT CLIP"}</button>}
        {(current.review==="approved"||current.review==="rejected")&&<button type="button" className="analysis-secondary"
          onClick={()=>reviewClip("pending")}>{fr?"REMETTRE À VALIDER":"RESET REVIEW"}</button>}
      </div>
      {!timeValid&&<small>{fr?"Vérifie les repères sous l’aperçu avant d’approuver.":"Check timing below the preview before approving."}</small>}
    </div>
      {selectedStyle!=="none"&&<details className="studio-simple-details"><summary>{fr?"TÉLÉCHARGEMENT PNG (FACULTATIF)":"PNG DOWNLOAD (OPTIONAL)"}</summary><div className="studio-bubble-png-action">
        <button type="button" className="analysis-primary studio-bubble-lab-big"
          disabled={!hasBubbleText(current,true)||exportingPng} onClick={()=>{void exportTransparentPng()}}>
          {exportingPng?(fr?"CRÉATION DU PNG…":"CREATING PNG…"):
            fr?"↓ TÉLÉCHARGER LA BULLE EN PNG TRANSPARENT":"↓ DOWNLOAD TRANSPARENT BUBBLE PNG"}
        </button>
        <p className="analysis-note">{fr?
          "Bulle seule en 1600 × 900, fond transparent, sans vidéo. Prête à ajouter dans Premiere Pro. Aucun repère de temps requis.":
          "Standalone 1600 × 900 bubble, transparent background and no video. Ready for Premiere Pro. No timestamps required."}</p>
      </div></details>}
      <details className="studio-simple-details"><summary>{fr?"RENDU VIDÉO HD AUTOMATISÉ (AVANCÉ)":"AUTOMATED HD VIDEO RENDER (ADVANCED)"}</summary>
      <button type="button" className="analysis-primary studio-bubble-lab-big"
        disabled={current.review!=="approved"||!timeValid||!textValid} onClick={()=>exportPlan(current)}>
        {fr?"TÉLÉCHARGER LES INSTRUCTIONS HD":"DOWNLOAD HD INSTRUCTIONS"}
      </button>
      <p className="analysis-note">{fr?
        "Ce bouton télécharge les instructions du moteur HD (.JSON), pas encore le MP4 final. L’assemblage avec la vidéo se fait sur ton Mac, sans retoucher Premiere.":
        "This button downloads HD rendering instructions (.JSON), not the final MP4. Your Mac assembles the video without editing in Premiere."}</p>
      </details>
    </div>}
    {!capsules.length&&<button type="button" className="analysis-secondary" onClick={createManual}>
      {fr?"+ CRÉER UNE CAPSULE MANUELLE (AVANCÉ)":"+ CREATE A MANUAL CLIP (ADVANCED)"}
    </button>}
    {!!info&&<p role="status" className="studio-bubble-notice">{info}</p>}
    {!!capsules.length&&<p className="analysis-note">{fr?
      String(validList.length)+" capsule(s) avec des repères valides. Aucun détourage, arrière-plan ou choix de caméra supplémentaire n'est demandé.":
      String(validList.length)+" clips with valid timing. No keying, background or camera controls are required."}</p>}
  </section>
  <section hidden={view!=="export"} className="analysis-panel studio-step">
    <div className="analysis-panel-head"><h2>{fr?"04 / EXPORTER":"04 / EXPORT"}</h2><span>{fr?"TOUTES LES CAPSULES":"ALL CLIPS"}</span></div>
    <p className="analysis-note">{fr?"MP4 local en temps réel : garde cet onglet ouvert. Pour une qualité HD optimale, utilise Remotion et les instructions JSON.":"Real-time local MP4: keep this tab open. For optimal HD quality, use Remotion and JSON instructions."}</p>
    {capsules.length?<ul className="studio-approved-clips">
      {capsules.map(c=>{
        const ready=c.review==="approved"&&hasValidTiming(c,project.timeline.duration)&&hasBubbleText(c);
        return <li key={c.id}>
          <div><strong>{c.title}</strong><span>{c.format} · {Math.max(0,Math.round(c.end-c.start))} s · {reviewLabels[c.review??"pending"]}</span></div>
          <div style={{display:"grid",gap:8}}>
          {ready?<><button className="analysis-primary" type="button" disabled={!!rendering||!master} onClick={()=>void exportVideo(c)}>{rendering?.id===c.id?`${rendering.progress}%`:fr?"EXPORTER CETTE CAPSULE MP4":"EXPORT THIS CLIP MP4"}</button>
          <button className="analysis-secondary" type="button" onClick={()=>exportPlan(c)}>{fr?"INSTRUCTIONS RENDU HD (JSON)":"HD RENDER INSTRUCTIONS (JSON)"}</button>
          {!master&&<small>{fr?"Réimporte le master local pour le MP4.":"Reimport the local master for MP4."}</small>}
          </>:<button className="analysis-secondary" type="button" onClick={()=>{onChange({selectedCapsuleId:c.id});onReviewClips()}}>{fr?"MODIFIER / APPROUVER":"EDIT / APPROVE"}</button>}
          {outputs[c.id]&&<><a className="analysis-primary" href={outputs[c.id].url} download={outputs[c.id].filename}>{fr?"↓ TÉLÉCHARGER MP4":"↓ DOWNLOAD MP4"}</a>
            <label>{fr?"Plateforme":"Platform"}<select value={publication[c.id]?.platform||"YouTube"} onChange={e=>setPublication(old=>({...old,[c.id]:{date:old[c.id]?.date||"",platform:e.target.value}}))}>{["YouTube","Instagram","Facebook","TikTok","LinkedIn"].map(v=><option key={v}>{v}</option>)}</select></label>
            <label>{fr?"Date de publication":"Publication date"}<input type="datetime-local" value={publication[c.id]?.date||""} onChange={e=>setPublication(old=>({...old,[c.id]:{date:e.target.value,platform:old[c.id]?.platform||"YouTube"}}))}/></label>
            <button className="analysis-secondary" type="button" disabled={!publication[c.id]?.date} onClick={()=>exportCalendar(c)}>{fr?"PLANIFIER DANS MON CALENDRIER (.ICS)":"ADD TO MY CALENDAR (.ICS)"}</button>
            <small>{fr?"Rappel de publication manuelle, pas de publication automatique.":"Manual publishing reminder, not automatic posting."}</small>
          </>}
          </div>
        </li>;
      })}
    </ul>:<p className="analysis-note">{fr?"Approuve un extrait dans Créer les bulles pour le préparer au rendu HD.":
      "Approve a clip in Create Bubbles to prepare it for HD rendering."}</p>}
    <button type="button" className="analysis-secondary" onClick={onReviewClips}>{fr?"← CRÉER LES BULLES":"← CREATE BUBBLES"}</button>
    {view==="export"&&!!info&&<p role="status" className="studio-bubble-notice">{info}</p>}
  </section></>;
}
