"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { captionCues, captionTime, subtitleFile, correctedTextGrid, transcriptSrt } from "./dynamic-captions-data";
import type { CaptionResult, CaptionSettings } from "./dynamic-captions-data";
import styles from "./dynamic-captions.module.css";

const initial: CaptionSettings = {count:3, dynamic:false, uppercase:false, punctuation:true, min:250, max:1800, pause:280, offset:0};
const initialStyle = {font:"Barlow Condensed", weight:900, italic:true, color:"#ccff00", size:52, scaleX:100, scaleY:100, tracking:0, x:50, y:78};
const endpoint = "http://127.0.0.1:8765/jobs";

function download(name: string, content: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], {type}));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function numberField(label: string, value: number, min: number, max: number, onChange: (value:number)=>void) {
  return <label key={label}>{label}<input key={value} type="number" defaultValue={value} min={min} max={max}
    onBlur={event=>{
      const parsed = event.currentTarget.valueAsNumber;
      const next = Number.isFinite(parsed) ? Math.min(max, Math.max(min, Math.round(parsed))) : value;
      event.currentTarget.value = String(next);
      if (next !== value) onChange(next);
    }} onKeyDown={event=>{if(event.key==="Enter")event.currentTarget.blur();}}/></label>;
}

function cache<T>(key: string, value?: T): Promise<T | undefined> {
  return new Promise((resolve, reject) => {
    const opening = indexedDB.open("dom-soucy-captions", 1);
    opening.onupgradeneeded = () => opening.result.createObjectStore("projects");
    opening.onerror = () => reject(opening.error);
    opening.onsuccess = () => {
      const db = opening.result;
      const tx = db.transaction("projects", value === undefined ? "readonly" : "readwrite");
      const projects = tx.objectStore("projects");
      const request = value === undefined ? projects.get(key) : projects.put(value, key);
      tx.oncomplete = () => { db.close(); resolve(value === undefined ? request.result : undefined); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

type Saved = {
  text: string; profile: string; result?: CaptionResult; settings: CaptionSettings;
  typography: typeof initialStyle; audioIdentity?: string;
};

export function DynamicCaptions({ projectId, transcript, timedWords, source, fr }: {
  projectId: string; transcript: string; timedWords: readonly {word:string;start:number;end:number}[]; source?: File | null; fr: boolean;
}) {
  const key = `dynamic-captions:${projectId}`;
  const [file, setFile] = useState<File>();
  const [audioUrl, setAudioUrl] = useState("");
  const [page, setPage] = useState(0);
  const [audioLength, setAudioLength] = useState(0);
  const [time, setTime] = useState(0);
  const [text, setText] = useState("");
  const [token, setToken] = useState("");
  const [profile, setProfile] = useState("fr");
  const [audioIdentity, setAudioIdentity] = useState("");
  const [result, setResult] = useState<CaptionResult>();
  const [settings, setSettings] = useState(initial);
  const [typography, setTypography] = useState(initialStyle);
  const [progress, setProgress] = useState<{step:string; value:number}>();
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<number>();
  const [interval, setIntervalDraft] = useState({start:"",end:""});
  const [ready, setReady] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const wordList = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(()=>{
    if (!playing) return;
    let frame = 0;
    const update = () => {
      if (!audio.current || audio.current.paused) return;
      setTime(audio.current.currentTime * 1000);
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return ()=>cancelAnimationFrame(frame);
  },[playing]);
  const operation = useRef<AbortController>(null);
  const running = !!progress;

  useEffect(()=>{
    let active = true;
    void (async()=>{
      try {
        const saved = await cache<Saved>(key) ?? JSON.parse(localStorage.getItem(key) ?? "null") as Saved | null;
        if (active && saved) {
          setText(saved.text);
          setProfile(saved.profile);
          setResult(saved.result);
          setSettings(saved.settings);
          setTypography(saved.typography);
          setAudioIdentity(saved.audioIdentity ?? "");
        }
      } catch { /* Current session remains usable. */ }
      if (active) setReady(true);
    })();
    return ()=>{ active=false; operation.current?.abort(); };
  },[key]);

  useEffect(()=>{
    if (!ready) return;
    void cache<Saved>(key,{text, profile, result, settings, typography, audioIdentity})
      .catch(()=>setError(fr?"Stockage local indisponible. Exporte le JSON pour garder une copie.":"Local storage unavailable. Export JSON to keep a copy."));
  },[ready,key,text,profile,result,settings,typography,audioIdentity,fr]);

  useEffect(()=>{
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setPlaying(false);
    setAudioLength(0);
    setTime(0);
    return ()=>URL.revokeObjectURL(url);
  },[file]);

  function chooseAudio(chosen?: File) {
    if (!chosen) return;
    if (!/\.(mp3|wav|m4a|mp4|mov|flac|webm)$/i.test(chosen.name) || !chosen.size) {
      setError(fr?"Choisis un fichier audio ou vidéo pris en charge.":"Choose a supported audio or video file.");
      return;
    }
    const identity = JSON.stringify([chosen.name, chosen.size, chosen.lastModified]);
    if (identity !== audioIdentity) setResult(undefined);
    setAudioIdentity(identity);
    setFile(chosen);
    setSelected(undefined);
    setPage(0);
    setError("");
  }

  const current = result && result.transcript === text && result.profile === profile ? result : undefined;
  const cues = useMemo(()=>current ? captionCues(current, settings) : [],[current,settings]);
  const wave = current?.waveform ?? [];
  const pageSize = 150;
  const activeCue = cues.find(cue=>cue.start<=time && time<cue.end);
  const activeWord = current?.words.findIndex(item=>item.start!==null&&item.start<=time&&time<(item.end??0)) ?? -1;
  useEffect(()=>{
    const list = wordList.current;
    if (playing && activeWord >= 0 && Math.floor(activeWord/pageSize) !== page) {
      setPage(Math.floor(activeWord/pageSize));
      return;
    }
    const item = list?.children[activeWord - page*pageSize];
    if (!list || !item || !playing) return;
    const bounds = list.getBoundingClientRect();
    const row = item.getBoundingClientRect();
    if (row.top < bounds.top) list.scrollTop += row.top - bounds.top;
    if (row.bottom > bounds.bottom) list.scrollTop += row.bottom - bounds.bottom;
  },[activeWord,playing,page]);
  const word = selected === undefined ? undefined : current?.words[selected];
  const unmatched = current?.words.filter(item=>item.status==="unmatched").length ?? 0;

  async function synchronize() {
    if (!file || !text.trim() || !token.trim() || running) return;
    const controller = new AbortController();
    operation.current = controller;
    const authorization = `Bearer ${token.trim()}`;
    const request = async (url: string, init?: RequestInit) => {
      const response = await fetch(url,{...init,headers:{Authorization:authorization,...init?.headers},signal:controller.signal,cache:"no-store"});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? response.statusText);
      return data;
    };
    setError("");
    setSelected(undefined);
    setResult(undefined);
    setPage(0);
    setProgress({step:"queued",value:0});
    try {
      setProgress({step:"uploading",value:0});
      const {id} = await request(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({transcript:text, profile})});
      await request(`${endpoint}/${id}/audio`,{method:"POST",body:file});
      while (!controller.signal.aborted) {
        const job = await request(`${endpoint}/${id}`);
        if (job.stage==="error") throw new Error(job.error);
        if (job.stage==="done"){setResult(job.result);return;}
        setProgress({step:job.stage,value:job.progress});
        await new Promise(resolve=>window.setTimeout(resolve,1000));
      }
    } catch (cause) {
      if (controller.signal.aborted) return;
      setError(cause instanceof TypeError ? (fr?"Moteur local inaccessible. Lance le service sur ton Mac et autorise l’accès local dans le navigateur.":"Start the local service and allow local network access in the browser.") : String(cause));
    } finally {
      if (!controller.signal.aborted) setProgress(undefined);
    }
  }

  function seek(ms: number) {
    if (!audio.current || !Number.isFinite(audio.current.duration)) return;
    audio.current.currentTime = Math.max(0,Math.min(audio.current.duration,ms/1000));
    setTime(audio.current.currentTime*1000);
  }

  function fixWord() {
    if (!current || selected === undefined || !word) return;
    const start = Number(interval.start), end = Number(interval.end);
    const before = current.words.slice(0,selected).findLast(item=>item.end!==null)?.end ?? 0;
    const after = current.words.slice(selected+1).find(item=>item.start!==null)?.start ?? current.duration;
    if (!interval.start.trim() || !interval.end.trim() || !Number.isInteger(start) || !Number.isInteger(end) ||
        start < before || end <= start || end > after) {
      setError(fr?"Entre deux millisecondes entières dans l’ordre, sans chevaucher les mots voisins.":"Enter two ordered, whole milliseconds without overlapping neighboring words.");
      return;
    }
    setError("");
    setResult({...current, words:current.words.map((item,index)=>index===selected ? {...item,start,end,status:"manual"} : item)});
  }

  const stage = progress && ({
    uploading:fr?"Transfert au moteur local":"Uploading to local engine", queued:fr?"En attente":"Queued", converting:fr?"Conversion FFmpeg":"FFmpeg conversion",
    aligning:fr?"Alignement MFA":"MFA alignment", reading:fr?"Lecture du TextGrid":"Reading TextGrid",
  }[progress.step] ?? progress.step);

  return <section className={styles.panel} aria-label="Dynamic Captions Studio">
    <h2>Dynamic Captions Studio</h2>
    <p>{fr?"Traite un épisode complet sur ton Mac. Pour les épisodes longs, utilise les repères du projet ou un fichier SRT.":"Process a full episode on your Mac. For long episodes, use project timings or an SRT file."}</p>
    <fieldset disabled={running || !ready}>
      <legend>{fr?"Audio et transcription":"Audio and transcript"}</legend>
      <div className={styles.row}>
        <label>MP3, WAV, M4A, MP4, MOV, FLAC, WebM<input type="file" accept=".mp3,.wav,.m4a,.mp4,.mov,.flac,.webm" onChange={e=>chooseAudio(e.target.files?.[0])}/></label>
        {source&&<button type="button" className="analysis-secondary" onClick={()=>chooseAudio(source)}>{fr?"Reprendre le média du projet":"Use project media"}</button>}
      </div>
      {file&&<p>{file.name}</p>}
      <div className={styles.row}>
        <label>{fr?"Importer la transcription":"Import transcript"} (.txt, .srt)<input type="file" accept=".txt,.srt,text/plain"
          onChange={e=>{const chosen=e.target.files?.[0];if(chosen)void chosen.text().then(value=>{setText(value);}).catch(()=>setError(fr?"Lecture du texte impossible.":"Cannot read the transcript."));}}/></label>
        <button type="button" className="analysis-secondary" disabled={!transcript&&!timedWords.length}
          onClick={()=>{setText(transcriptSrt(timedWords)||transcript);setError("");}}>
          {fr?"Copier la transcription du projet":"Copy the project transcript"}
        </button>
      </div>
      <label>{fr?"Transcription corrigée":"Corrected transcript"}<textarea value={text} onChange={e=>setText(e.target.value)} rows={5}/></label>
      <div className={styles.row}>
        <label>{fr?"Profil MFA":"MFA profile"}<select value={profile} onChange={e=>setProfile(e.target.value)}>
          <option value="fr">{fr?"Français (french_mfa)":"French (french_mfa)"}</option>
          <option value="en">{fr?"Anglais (US ARPA)":"English (US ARPA)"}</option>
        </select></label>
        <label>{fr?"Jeton du moteur local":"Local engine token"}<input type="password" autoComplete="off" value={token} onChange={e=>setToken(e.target.value)}/></label>
        <button type="button" className="analysis-primary" disabled={!file||!text.trim()||!token.trim()}
          onClick={()=>void synchronize()}>{fr?"Synchroniser avec l’audio":"Synchronize with audio"}</button>
      </div>
    </fieldset>
    {progress&&<div role="status">{stage} <progress max={100} value={progress.value}/></div>}
    {error&&<p role="alert" className={styles.error}>{error}</p>}
    {result&&!current&&<p role="status">{fr?"Le texte ou le profil a changé. Relance la synchronisation.":"Transcript or profile changed. Synchronize again."}</p>}
    {audioUrl&&<div className={styles.audio}>
      <audio ref={audio} src={audioUrl} controls preload="metadata"
        onLoadedMetadata={e=>setAudioLength(Math.round(e.currentTarget.duration*1000))}
        onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}
        onTimeUpdate={e=>setTime(e.currentTarget.currentTime*1000)}
        onError={()=>setError(fr?"Le navigateur ne peut pas lire ce fichier. Essaie sa version WAV.":"The browser cannot play this file. Try its WAV version.")}/>
      {wave.length>0&&<svg className={styles.wave} viewBox="0 0 320 48" preserveAspectRatio="none" aria-hidden="true">
        {wave.map((peak,index)=><line key={index} x1={index} x2={index} y1={24-Math.max(1,peak*23)} y2={24+Math.max(1,peak*23)}
          stroke={index/320*audioLength<=time?"#ccff00":"#788067"}/>)}
      </svg>}
      <input type="range" min={0} max={audioLength||1} value={Math.min(time,audioLength)} step={1} onChange={e=>seek(Number(e.target.value))}
        aria-label={fr?"Position dans l’audio":"Position in audio"}/>
      <output>{captionTime(time)} / {captionTime(audioLength)}</output>
    </div>}
    {current&&<>
      <p role="status">{unmatched} {fr?"mot(s) sans repère. Les exports texte chronométrés utilisent uniquement les mots vérifiés par le moteur ou corrigés à la main.":"unaligned word(s). Timed subtitle exports use aligned or manually corrected words."}</p>
      {!!current.failedSegments&&<p role="alert">{current.failedSegments} {fr?"segment(s) sans résultat MFA. Les mots concernés restent sans repère.":"segment(s) without MFA output. Their words remain unaligned."}</p>}
      {current.words.length>pageSize&&<div className={styles.row}>
        <button type="button" className="analysis-secondary" disabled={!page} onClick={()=>{audio.current?.pause();setPage(page-1);}}>←</button>
        <span>{page*pageSize+1}–{Math.min((page+1)*pageSize,current.words.length)} / {current.words.length}</span>
        <button type="button" className="analysis-secondary" disabled={(page+1)*pageSize>=current.words.length} onClick={()=>{audio.current?.pause();setPage(page+1);}}>→</button>
      </div>}
      <div ref={wordList} className={styles.words} aria-label={fr?"Mots de la transcription":"Transcript words"}>
        {current.words.slice(page*pageSize,(page+1)*pageSize).map((item,offset)=>{
          const index = page*pageSize+offset;
          return <button type="button" key={index} disabled={item.status==="punctuation"} aria-pressed={selected===index}
          data-active={index===activeWord} data-missing={item.status==="unmatched"}
          title={item.start===null?(fr?"Sans repère":"Unaligned"):captionTime(item.start)}
          onClick={()=>{setSelected(index);setIntervalDraft({start:item.start?.toString()??"",end:item.end?.toString()??""});if(item.start!==null)seek(item.start);}}>{item.text}</button>; })}
      </div>
      {word&&<div className={styles.row}>
        <strong>{word.text}</strong>
        <label>{fr?"Début (ms)":"Start (ms)"}<input type="number" value={interval.start} onChange={e=>setIntervalDraft({...interval,start:e.target.value})}/></label>
        <label>{fr?"Fin (ms)":"End (ms)"}<input type="number" value={interval.end} onChange={e=>setIntervalDraft({...interval,end:e.target.value})}/></label>
        <button type="button" className="analysis-secondary" onClick={fixWord}>{fr?"Enregistrer le repère":"Save timing"}</button>
      </div>}
      <fieldset><legend>{fr?"Regroupement":"Grouping"}</legend><div className={styles.row}>
        {numberField(fr?"Mots par bloc":"Words per cue",settings.count,1,30,count=>setSettings({...settings,count}))}
        {numberField(fr?"Durée min. (ms)":"Min. duration (ms)",settings.min,0,10000,min=>setSettings({...settings,min}))}
        {numberField(fr?"Durée max. (ms)":"Max. duration (ms)",settings.max,100,10000,max=>setSettings({...settings,max}))}
        {numberField(fr?"Pause naturelle (ms)":"Natural pause (ms)",settings.pause,1,10000,pause=>setSettings({...settings,pause}))}
        {numberField(fr?"Décalage (ms)":"Offset (ms)",settings.offset,-60000,60000,offset=>setSettings({...settings,offset}))}
      </div><div className={styles.checks}>
        {([["dynamic",fr?"Débit automatique":"Automatic pace"],["uppercase",fr?"Majuscules":"Uppercase"],["punctuation",fr?"Ponctuation":"Punctuation"]] as const).map(([prop,label])=>
          <label key={prop}><input type="checkbox" checked={settings[prop]} onChange={e=>setSettings({...settings,[prop]:e.target.checked})}/>{label}</label>)}
      </div></fieldset>
      <fieldset><legend>{fr?"Aperçu typographique":"Typography preview"}</legend>
        <div className={styles.preview}><div style={{left:`${typography.x}%`,top:`${typography.y}%`,color:typography.color,
          fontSize:typography.size,letterSpacing:typography.tracking,transform:`translate(-50%,-50%) scale(${typography.scaleX/100},${typography.scaleY/100})`}}>
          {activeCue?.text ?? (time===0 ? cues[0]?.text : "")}
        </div></div>
        <div className={styles.row}>
          <label>{fr?"Couleur":"Color"}<input type="color" value={typography.color} onChange={e=>setTypography({...typography,color:e.target.value})}/></label>
          {numberField(fr?"Taille (px)":"Size (px)",typography.size,12,150,size=>setTypography({...typography,size}))}
          {numberField("X (%)",typography.x,0,100,x=>setTypography({...typography,x}))}
          {numberField("Y (%)",typography.y,0,100,y=>setTypography({...typography,y}))}
          {numberField(fr?"Échelle H (%)":"Scale H (%)",typography.scaleX,30,220,scaleX=>setTypography({...typography,scaleX}))}
          {numberField(fr?"Échelle V (%)":"Scale V (%)",typography.scaleY,30,220,scaleY=>setTypography({...typography,scaleY}))}
          {numberField(fr?"Espacement (px)":"Tracking (px)",typography.tracking,-6,18,tracking=>setTypography({...typography,tracking}))}
        </div>
      </fieldset>
      <div className={styles.row}>
        <button type="button" className="analysis-secondary" disabled={!cues.length} onClick={()=>download("captions.srt",subtitleFile(cues,false))}>SRT</button>
        <button type="button" className="analysis-secondary" disabled={!cues.length} onClick={()=>download("captions.vtt",subtitleFile(cues,true),"text/vtt")}>VTT</button>
        <button type="button" className="analysis-secondary" onClick={()=>download("alignment.json",JSON.stringify({ ...current, textGrid:undefined, timeUnit:"ms",settings },null,2),"application/json")}>JSON</button>
        <button type="button" className="analysis-secondary" onClick={()=>download("words.csv","word,start_ms,end_ms,status\n"+current.words.map(item=>
          `"${item.text.replaceAll('"','""')}",${item.start??""},${item.end??""},${item.status}`).join("\n"),"text/csv")}>CSV</button>
        <button type="button" className="analysis-secondary" onClick={()=>download("words.TextGrid",correctedTextGrid(current))}>TextGrid</button>
        <button type="button" className="analysis-secondary" onClick={()=>download("mfa-original.TextGrid",current.textGrid)}>{fr?"TextGrid MFA brut":"Raw MFA TextGrid"}</button>
        <button type="button" className="analysis-secondary" onClick={()=>download("caption-style.json",JSON.stringify(typography,null,2),"application/json")}>{fr?"Style JSON":"Style JSON"}</button>
      </div>
    </>}
  </section>;
}
