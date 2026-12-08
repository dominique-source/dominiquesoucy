"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { track } from "@vercel/analytics";
import Image from "next/image";
import Link from "next/link";
import "./younger-self.css";

const title = "Message to My Younger Self";
const assets = "/assets/younger-self";

const videoMilestones = new WeakMap<HTMLVideoElement, Set<string>>();

function trackPlayback(event: SyntheticEvent<HTMLVideoElement>, episode: string) {
  const video = event.currentTarget;
  const sent = videoMilestones.get(video) ?? new Set<string>();
  videoMilestones.set(video, sent);
  function record(milestone: string) {
    if (sent.has(milestone)) return;
    sent.add(milestone);
    track("younger_self_playback", { episode, milestone });
  }
  if (event.type === "playing") record("started");
  if (!sent.has("started")) return;

  let watched = 0;
  for (let i = 0; i < video.played.length; i++) {
    watched += video.played.end(i) - video.played.start(i);
  }
  if (watched >= 30) record("30_seconds");
  if (Number.isFinite(video.duration) && video.duration > 0) {
    if (watched >= video.duration / 2) record("half");
    if (event.type === "ended" && watched >= video.duration * 0.95) record("completed");
  }
}

export function YoungerSelf({ lang, episode = false }: { lang: "fr" | "en"; episode?: boolean }) {
  const fr = lang === "fr";
  return (
    <section id="message-to-my-younger-self" className={"younger-self ys-v2 "+(episode?"ys-detail":"ys-preview")} aria-labelledby="younger-self-title">
      <div className="younger-self-copy">
        {episode && <Link href={`/${lang}#message-to-my-younger-self`}>{fr ? "← Retour à l’accueil" : "← Back to home"}</Link>}
        <span className="ys-series-label">{fr ? "DOCUMENTAIRE AUTOBIOGRAPHIQUE" : "AUTOBIOGRAPHICAL DOCUMENTARY"}</span>
        {episode ? <h1 id="younger-self-title">{title}</h1> : <h2 id="younger-self-title">{title}</h2>}
        <p className="younger-self-note">{fr ? "Une marche dans Saint-Sacrement, du 1387 au terrain de basket." : "A walk through Saint-Sacrement, from 1387 to the basketball court."}</p>
        <p className="ys-chapter-count"><strong>07</strong> {fr ? "lieux · sept chapitres" : "places · seven chapters"}</p>
        <div className="ys-headphone-note">
            <svg aria-hidden="true" viewBox="0 0 180 96" width="180" height="96">
              <defs>
                <linearGradient id="ys-earbud" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#fffdf7"/><stop offset=".52" stopColor="#e6e0d6"/><stop offset="1" stopColor="#99938b"/>
                </linearGradient>
                <linearGradient id="ys-metal" x1="0" y1="0" x2="1" y2=".6">
                  <stop stopColor="#8f8981"/><stop offset=".35" stopColor="#f3eee4"/><stop offset=".7" stopColor="#c0b9ae"/><stop offset="1" stopColor="#77726b"/>
                </linearGradient>
              </defs>
              <g transform="translate(4 24)">
                <rect x="19" y="15" width="9" height="35" rx="4.5" fill="url(#ys-earbud)"/>
                <ellipse cx="19" cy="14" rx="13" ry="10" transform="rotate(-15 19 14)" fill="url(#ys-earbud)"/>
                <ellipse cx="11" cy="13" rx="4.5" ry="2.8" transform="rotate(-30 11 13)" fill="#3b3935"/>
                <rect x="23" y="17" width="2" height="9" rx="1" fill="#a39c93"/>
                <g transform="translate(65 0) scale(-1 1)">
                  <rect x="19" y="15" width="9" height="35" rx="4.5" fill="url(#ys-earbud)"/>
                  <ellipse cx="19" cy="14" rx="13" ry="10" transform="rotate(-15 19 14)" fill="url(#ys-earbud)"/>
                  <ellipse cx="11" cy="13" rx="4.5" ry="2.8" transform="rotate(-30 11 13)" fill="#3b3935"/>
                  <rect x="23" y="17" width="2" height="9" rx="1" fill="#a39c93"/>
                </g>
              </g>
              <g transform="translate(76 3)">
                <path d="M9 53 C4 19 21 4 48 4 S92 20 87 53" fill="none" stroke="#77716a" strokeWidth="10" strokeLinecap="round"/>
                <path d="M9 49 C6 20 22 5 48 5 S90 20 87 49" fill="none" stroke="url(#ys-metal)" strokeWidth="7" strokeLinecap="round"/>
                <path d="M16 36 Q18 12 48 12 Q78 12 80 36" fill="none" stroke="#dfd7ca" strokeWidth="2" opacity=".6"/>
                <g transform="rotate(-18 18 66)">
                  <rect x="4" y="43" width="25" height="42" rx="11" fill="url(#ys-metal)"/>
                  <rect x="21" y="45" width="13" height="38" rx="6.5" fill="#817c73"/>
                  <path d="M12 48 Q8 65 14 77" fill="none" stroke="#f4eee3" strokeWidth="2" opacity=".65"/>
                </g>
                <g transform="rotate(18 78 66)">
                  <rect x="67" y="43" width="25" height="42" rx="11" fill="url(#ys-metal)"/>
                  <rect x="62" y="45" width="13" height="38" rx="6.5" fill="#817c73"/>
                  <path d="M85 48 Q89 65 83 77" fill="none" stroke="#f4eee3" strokeWidth="2" opacity=".65"/>
                </g>
              </g>
            </svg>
            <p>
              {fr ? "Le port d’écouteurs est recommandé pour écouter cette section." : "Headphones are recommended when listening to this section."}
            </p>
          </div>
        {episode ? (
          <a href="#carte-des-souvenirs">{fr ? "Choisir un souvenir ↓" : "Choose a memory ↓"}</a>
        ) : (
          <Link href={`/${lang}/message-to-my-younger-self#carte-des-souvenirs`}>{fr ? "Agrandir la carte ↗" : "Expand the map ↗"}</Link>
        )}
      </div>
      {episode ? <MemoryMap lang={lang} compact={false} /> : <div className="ys-preview-visuals">
        <div className="ys-feature-portrait"><Image src={assets+"/store.webp"} alt={fr?"Dominique devant l’épicerie Pomerleau":"Dominique outside Pomerleau grocery store"} fill sizes="(max-width: 760px) 90vw, 37vw" /></div>
        <MemoryMap lang={lang} compact={true} />
      </div>}
      {episode && (
        <details id="episode-1" className="younger-self-film"><summary>{fr ? "Regarder l’épisode 1 sans la carte" : "Watch episode 1 without the map"}</summary>
          <video onPlaying={(event) => trackPlayback(event, "01")} onTimeUpdate={(event) => trackPlayback(event, "01")} onEnded={(event) => trackPlayback(event, "01")} controls playsInline preload="metadata" poster={`${assets}/home.webp`} aria-label={`${title} — ${fr ? "Épisode 1" : "Episode 1"}`}>
            <source src={`${assets}/episode-01.mp4`} type="video/mp4" />
            {fr ? "Ton navigateur ne peut pas lire la vidéo." : "Your browser cannot play this video."}
          </video>
        </details>
      )}
    </section>
  );
}

// Apple Maps links preserve the user-supplied locations. Coordinates are provisional.
type Memory = {fr:string;en:string;lat:number;lon:number;x:number;y:number;photo:string;map:string;video?:string;upcomingEpisode?:number;storyFr?:string;storyEn?:string};
const memories: Memory[] = [
  { fr:"Le 1387", en:"The 1387", lat:46.79350, lon:-71.25525, x:80,y:83, photo:"home", map:"q9w2jEkEgqPDMp", video:assets+"/episode-01.mp4", storyFr:"Message à moi-même (à 12 ans) — Part 1.", storyEn:"Message to my 12-year-old self — Part 1." },
  { fr:"La quincaillerie", en:"The hardware store", lat:46.79425,lon:-71.25610,x:85,y:42,photo:"quincaillerie.jpeg",map:"L0xwGmCLnJ_Q~6",video:"/api/younger-self/episode-02",storyFr:"Message à moi-même — Épisode 2.",storyEn:"Message to My Younger Self — Episode 2." },
  { fr:"L’école — La grille", en:"The school — The fence",lat:46.79424,lon:-71.25676,x:33,y:78,photo:"fence",map:"N6N-sMjK-EXPvH" },
  { fr:"Le Pomerleau", en:"Pomerleau",lat:46.79410,lon:-71.25585,x:58,y:58,photo:"store",map:"awcXr1xVwnw1SE" },
  { fr:"La patinoire", en:"The ice rink",lat:46.79602,lon:-71.2577,x:15,y:48,photo:"patinoire.jpeg",map:"iVPCsnJ0n47yXg" },
  { fr:"L’ancien terrain de basketball", en:"The old basketball court",lat:46.79606,lon:-71.25796,x:18,y:22,photo:"basketball.jpeg",map:"9dThXNS96AJ5cK" },
  { fr:"Le skatepark", en:"The skatepark",lat:46.79628,lon:-71.25751,x:54,y:22,photo:"park",map:"4f4GXUjuMH36Dx" },
];
const tileZoom=18, mapWidth=1400, mapHeight=1100;
function mercator(lat:number,lon:number){
  const scale=256*2**tileZoom;
  return [(lon+180)/360*scale,(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2*scale];
}
const center=mercator(46.79490,-71.25664);
const mapLeft=center[0]-mapWidth/2,mapTop=center[1]-mapHeight/2;
const tiles=Array.from({length:Math.ceil((mapLeft+mapWidth)/256)-Math.floor(mapLeft/256)},(_,i)=>Math.floor(mapLeft/256)+i).flatMap(x=>Array.from({length:Math.ceil((mapTop+mapHeight)/256)-Math.floor(mapTop/256)},(_,i)=>({x,y:Math.floor(mapTop/256)+i})));
function point(m:typeof memories[number]){const p=mercator(m.lat,m.lon);return [(p[0]-mapLeft)/mapWidth*100,(p[1]-mapTop)/mapHeight*100];}
const memoryNo = (i: number) => String(i + 1).padStart(2, "0");

function MemoryMap({lang, compact}: {lang: "fr" | "en";compact:boolean}) {
  const fr = lang === "fr";
  const [active, setActive] = useState(0);
  const book = useRef<HTMLDialogElement>(null);
  const [focus,setFocus]=useState<number|null>(null);
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
  const chapter = memories[active];
  const videoStatus = (m: Memory) => {
    if (m.video) return fr ? "Vidéo disponible" : "Video available";
    if (m.upcomingEpisode) return fr ? `Épisode ${m.upcomingEpisode} à venir` : `Episode ${m.upcomingEpisode} coming soon`;
    return fr ? "Vidéo à venir" : "Video coming soon";
  };
  function open(i: number) {
    setActive(i);
    if (book.current && !book.current.open) book.current.showModal();
  }
  function select(i:number){
    if(compact)return;
    if(timer.current)clearTimeout(timer.current);
    setFocus(i);
    timer.current=setTimeout(()=>{open(i);setFocus(null);timer.current=null},window.matchMedia("(prefers-reduced-motion: reduce)").matches?0:450);
  }
  useEffect(()=>{
    if(!compact){
      const match=window.location.hash.match(/^#souvenir-0([1-7])$/);
      if(match){setActive(Number(match[1])-1);book.current?.showModal();}
    }
    return ()=>{if(timer.current)clearTimeout(timer.current)};
  },[compact]);
  const focal=focus===null?null:point(memories[focus]);
  const chapterHref=(i:number)=>`/${lang}/message-to-my-younger-self#souvenir-${memoryNo(i)}`;
  const photoPath = (photo:string) => assets+"/"+(photo.endsWith(".jpeg")?photo:photo+".webp");
  const thumb = (m: typeof memories[number]) => m.photo
    ? <span className="ys-memory-thumb"><Image src={photoPath(m.photo)} alt="" fill sizes="140px"/></span>
    : <span className="ys-memory-thumb ys-memory-empty">{fr ? "Photo à venir" : "Photo coming"}</span>;
  return (
    <section className="ys-memory" id="carte-des-souvenirs" aria-labelledby="ys-memory-heading">
      <div className="ys-map-frame">
        <div className="ys-map-canvas" style={focal?{transformOrigin:focal[0]+"% "+focal[1]+"%",transform:"scale(1.55)"}:undefined}>
          <div className="ys-real-tiles" aria-hidden="true">{tiles.map(t=><img key={t.x+":"+t.y} src={`https://tile.openstreetmap.org/${tileZoom}/${t.x}/${t.y}.png`} alt="" width={256} height={256} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" style={{left:(t.x*256-mapLeft)/mapWidth*100+"%",top:(t.y*256-mapTop)/mapHeight*100+"%",width:256/mapWidth*100+"%",height:256/mapHeight*100+"%"}}/>)}</div>
          {compact&&<Link className="ys-map-surface-link" aria-label={fr?"Agrandir la carte":"Expand the map"} href={`/${lang}/message-to-my-younger-self#carte-des-souvenirs`}/>}
          <svg className="ys-map-lines" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
            {memories.map(m=>{const p=point(m);return <g key={m.map}><line x1={p[0]*10} y1={p[1]*10} x2={m.x*10} y2={m.y*10} stroke="#eee8dd" strokeWidth="1.4" vectorEffect="non-scaling-stroke" strokeDasharray="3 4"/><circle cx={p[0]*10} cy={p[1]*10} r="6" fill={m.video ? "#ccff00" : "#eee8dd"} stroke="#161412" strokeWidth="2" vectorEffect="non-scaling-stroke"/></g>})}
          </svg>
          {memories.map((m,i)=>{
            const inner=<>{thumb(m)}{m.video&&<span className="ys-pin-play" aria-hidden="true"><svg viewBox="0 0 12 12" fill="currentColor"><path d="M4 2.5 10 6 4 9.5Z"/></svg></span>}<span className="ys-pin-caption"><b>{memoryNo(i)}</b> {m[lang]}</span>{!compact&&<span className="ys-pin-status">{videoStatus(m)}</span>}</>;
            const style={left:m.x+"%",top:m.y+"%"};
            const pinClass = "ys-memory-pin" + (m.video ? " ys-video-ready" : m.upcomingEpisode ? " ys-video-upcoming" : "");
            const label=memoryNo(i)+" — "+m[lang]+" — "+videoStatus(m);
            return compact?<Link key={m.map} href={chapterHref(i)} className={pinClass} style={style} aria-label={label} title={videoStatus(m)}>{inner}</Link>:<button key={m.map} type="button" className={pinClass} style={style} onClick={()=>select(i)} aria-label={label} title={videoStatus(m)}>{inner}</button>;
          })}
        </div>
        <div className="ys-map-heading"><span>QUÉBEC · CANADA</span><strong>Saint-Sacrement</strong></div>
        {compact&&<Link className="ys-map-expand" href={`/${lang}/message-to-my-younger-self#carte-des-souvenirs`} aria-label={fr?"Agrandir la carte":"Expand the map"}>⤢</Link>}
        <div className="ys-map-foot"><span>{fr?"Repères provisoires":"Approximate markers"}</span><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a></div>
      </div>
      <div className="ys-chapter-strip" aria-label={fr?"Les sept chapitres":"The seven chapters"}>
        {memories.map((m,i)=>{const inner=<><span>{memoryNo(i)}</span><span>{m[lang]}</span><span aria-hidden="true">↗</span></>;return compact?<Link key={m.map} href={chapterHref(i)} className="ys-chapter-link">{inner}</Link>:<button key={m.map} type="button" className="ys-chapter-link" onClick={()=>select(i)}>{inner}</button>})}
      </div>
      {!compact&&<p className="ys-map-disclaimer">{fr?"Les rues et bâtiments proviennent d’OpenStreetMap. Les positions des repères sont provisoires ; les liens Apple Plans sont disponibles dans chaque chapitre.":"Streets and buildings come from OpenStreetMap. Marker positions are approximate; Apple Maps links are available in each chapter."}</p>}
      {!compact && <dialog ref={book} onClose={()=>book.current?.querySelector("video")?.pause()} className="ys-memory-dialog" onClick={e=>{if(e.target===e.currentTarget)book.current?.close()}} aria-label={fr ? "Chapitre du récit" : "Story chapter"}>
        <article key={active} className="ys-memory-book">
          <button className="ys-memory-close" type="button" onClick={()=>book.current?.close()} aria-label={fr ? "Fermer le livre" : "Close the book"}>×</button>
          <div className="ys-memory-left"><span className="ys-kicker">{fr ? "CHAPITRE" : "CHAPTER"} {memoryNo(active)} / 07</span><h3>{chapter[lang]}</h3>{chapter.photo ? <div className="ys-book-photo"><Image src={photoPath(chapter.photo)} alt={chapter[lang]} fill sizes="(max-width: 700px) 85vw, 45vw"/></div> : <div className="ys-book-photo ys-memory-empty">{fr ? "Photographie originale à ajouter" : "Original photograph to be added"}</div>}<small>SAINT-SACREMENT · QUÉBEC</small></div>
          <div className="ys-memory-right"><span className="ys-kicker">MESSAGE TO MY YOUNGER SELF</span><h3>{fr ? "Le récit." : "The story."}</h3><p>{(fr?chapter.storyFr:chapter.storyEn) ?? (fr ? "Le récit de ce chapitre sera ajouté ici." : "This chapter’s story will be added here.")}</p>
            {chapter.video ? <video onPlaying={(event) => trackPlayback(event, memoryNo(active))} onTimeUpdate={(event) => trackPlayback(event, memoryNo(active))} onEnded={(event) => trackPlayback(event, memoryNo(active))} controls playsInline preload="none" poster={chapter.photo?photoPath(chapter.photo):undefined} src={chapter.video} aria-label={chapter[lang]}/> : <div className="ys-memory-player">▷<small>{fr ? "Vidéo ou narration à venir" : "Video or narration coming"}</small></div>}
            <p className="ys-listen">{fr ? "Écouteurs recommandés." : "Headphones recommended."}</p><a href={"https://maps.apple/p/"+chapter.map} target="_blank" rel="noopener noreferrer">{fr ? "Voir le lieu dans Apple Plans ↗" : "View location in Apple Maps ↗"}</a>
            <nav aria-label={fr?"Navigation du livre":"Book navigation"}><button type="button" disabled={active===0} onClick={()=>open(active-1)}>← {fr?"Précédent":"Previous"}</button><button type="button" onClick={()=>book.current?.close()}>{fr?"Carte":"Map"}</button><button type="button" disabled={active===memories.length-1} onClick={()=>open(active+1)}>{fr?"Suivant":"Next"} →</button></nav>
          </div>
        </article>
      </dialog>}
      <style>{`
        .ys-memory{grid-column:1/-1;min-width:0;margin-block:1rem 2rem;color:#eeeae0;font-family:Arial,sans-serif}
        .ys-memory-top{display:flex;justify-content:space-between;gap:1rem;align-items:end;margin-bottom:1.4rem}.ys-kicker{font:10px Arial,sans-serif;letter-spacing:.18em;color:#aaa69b}.ys-memory h2,.ys-memory h3{font:italic 400 clamp(2rem,4vw,4rem)/1 Georgia,serif;letter-spacing:-.045em;margin:.35em 0;color:inherit;text-transform:none}.ys-memory-top p{font:italic 17px Georgia,serif;margin:0;color:#c9c4b8}.ys-memory-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(230px,300px);gap:14px}.ys-memory-map{position:relative;isolation:isolate;overflow:hidden;min-height:570px;aspect-ratio:1.5;background:#252523;border:1px solid #50504c}.ys-memory-map>svg{position:absolute;inset:0;width:100%;height:100%}.ys-memory button{cursor:pointer;font:inherit;border:0}.ys-memory button:focus-visible,.ys-memory a:focus-visible{outline:2px solid #a69d8b;outline-offset:3px}.ys-memory-pin{position:absolute;transform:translate(-50%,-50%);z-index:2;width:clamp(68px,9vw,120px);background:#e9e4d9;color:#222;padding:5px;box-shadow:0 4px 15px #0009;text-align:left;transition:transform .2s}.ys-memory-pin:hover,.ys-memory-pin:focus-visible{transform:translate(-50%,-50%) scale(1.08);z-index:5}.ys-memory-pin:after{content:"";position:absolute;left:50%;bottom:-9px;width:1px;height:9px;background:#eee}.ys-memory-pin>span:last-child{display:block;font:12px/1.2 Georgia,serif;margin-top:5px}.ys-memory-thumb{position:relative;display:block;overflow:hidden;height:65px;width:100%;background:#373632;filter:grayscale(1)}.ys-memory-thumb img{object-fit:cover;object-position:center 65%}.ys-memory-empty{display:grid;place-items:center;text-align:center;font:italic 11px Georgia,serif;color:#bfbab0;background:#373632}.ys-map-note{position:absolute;bottom:10px;left:10px;background:#161614db;padding:6px;color:#c8c3ba;font-size:10px}.ys-memory-index{background:#211f1c;border:1px solid #494640;padding:20px;min-width:0}.ys-memory-index h3{font-size:32px;margin:.4em 0 .6em}.ys-memory-row{width:100%;display:flex;align-items:center;text-align:left;gap:10px;padding:10px 0;background:transparent;color:inherit;border-top:1px solid #494640!important}.ys-memory-row:hover{background:#36342e}.ys-memory-row>span:first-child,.ys-memory-row>span:last-child{font:11px Arial;color:#aaa69b}.ys-memory-row>.ys-memory-thumb{width:52px;height:43px;flex-shrink:0}.ys-memory-row>span:nth-child(3){flex:1;font:16px/1.2 Georgia,serif}
        .ys-memory-dialog{border:0;padding:0;background:transparent;max-width:min(1050px,calc(100% - 30px));max-height:calc(100% - 30px);width:100%;color:#24211d;overflow:auto}.ys-memory-dialog::backdrop{background:#080808e8}.ys-memory-book{position:relative;display:grid;grid-template-columns:1fr 1fr;min-height:500px;animation:ys-book-open .5s ease-out;transform-origin:center}.ys-memory-left,.ys-memory-right{padding:clamp(20px,4vw,42px);min-width:0}.ys-memory-left{background:linear-gradient(90deg,#e9e3d7 94%,#c7bfb1);border-right:1px solid #b7b0a3}.ys-memory-right{background:linear-gradient(90deg,#cfc7b8,#eee8dc 5%);display:flex;flex-direction:column}.ys-memory-book .ys-kicker,.ys-memory-book small{color:#686257}.ys-memory-book h3{font-size:clamp(30px,4vw,52px);margin:.4em 0}.ys-memory-book p{font:18px/1.4 Georgia,serif;margin:8px 0 16px}.ys-book-photo{position:relative;height:clamp(240px,43vh,400px);background:#d4cdbf;margin-bottom:12px;overflow:hidden;color:#655e52}.ys-book-photo img{object-fit:contain;filter:grayscale(1)}.ys-memory-close{position:absolute;right:12px;top:8px;z-index:3;background:transparent;color:#24211d;font-size:29px!important;line-height:1}.ys-memory-right video{height:min(42vh,360px);width:100%;background:#151515;object-fit:contain}.ys-memory-player{display:grid;place-content:center;text-align:center;min-height:180px;background:#171715;color:#eeeae0;font-size:38px}.ys-memory-player small{font-size:13px;color:#ccc}.ys-memory-right .ys-listen{font:italic 14px Georgia;margin:13px 0 0}.ys-memory-right>a{font-size:12px;min-height:35px}.ys-memory-right nav{display:flex;justify-content:space-between;gap:8px;margin-top:auto;padding-top:15px;border-top:1px solid #bdb4a5}.ys-memory-right nav button{background:none;color:#24211d;font-size:12px;padding:8px 0}.ys-memory-right nav button:disabled{opacity:.3;cursor:default}@keyframes ys-book-open{from{opacity:0;transform:perspective(1200px) rotateY(-12deg) scale(.94)}to{opacity:1;transform:none}}
        @media(max-width:900px){.ys-memory-layout{grid-template-columns:1fr}.ys-memory-map{min-height:480px}.ys-memory-index{display:grid;grid-template-columns:1fr 1fr;column-gap:15px}.ys-memory-index>.ys-kicker,.ys-memory-index>h3{grid-column:1/-1}.ys-memory-pin{width:90px}.ys-memory-thumb{height:50px}}@media(max-width:550px){.ys-memory-top{align-items:start;flex-direction:column}.ys-memory-map{aspect-ratio:auto;min-height:480px}.ys-memory-pin{width:65px;padding:3px}.ys-memory-pin>span:last-child{font-size:9px}.ys-memory-pin .ys-memory-thumb{height:38px}.ys-memory-index{grid-template-columns:1fr}.ys-memory-book{grid-template-columns:1fr}.ys-memory-left{border-right:0;border-bottom:1px solid #b7b0a3}.ys-memory-right{min-height:360px}.ys-memory-right video{height:320px}.ys-memory-close{background:#e9e3d7;border-radius:50%;width:32px;height:32px}}@media(prefers-reduced-motion:reduce){.ys-memory-book,.ys-memory-pin{animation:none;transition:none}}

        .younger-self.ys-v2{display:grid;grid-template-columns:minmax(230px,.8fr) minmax(0,1.55fr);align-items:center;gap:clamp(20px,4vw,60px);background:#121211;color:#f0ebe1;padding:clamp(22px,5vw,72px)}
        .ys-v2.ys-detail{grid-template-columns:minmax(0,1fr)}.ys-detail .younger-self-copy{max-width:850px}.ys-v2 .younger-self-copy :is(h1,h2){font-size:clamp(2.7rem,5.1vw,5.8rem);line-height:1;letter-spacing:-.045em}.ys-series-label{display:block;font:10px/1.5 Arial,sans-serif;letter-spacing:.16em;color:#a5a198;margin-top:16px}.ys-chapter-count{display:flex;align-items:center;gap:13px;color:#aaa69b;font:13px Arial,sans-serif;margin:14px 0}.ys-chapter-count strong{font:italic 44px/1 Georgia,serif;color:#eee8dd}
        .ys-v2 .ys-memory{grid-column:auto;min-width:0;margin:0;scroll-margin-top:90px}.ys-map-frame{position:relative;isolation:isolate;overflow:hidden;aspect-ratio:1400/1100;background:#232322;border:1px solid #4c4942;box-shadow:0 24px 65px #0006}.ys-map-canvas{position:absolute;inset:0;transition:transform .45s cubic-bezier(.2,.65,.25,1)}.ys-real-tiles{position:absolute;inset:0;overflow:hidden;filter:grayscale(1) invert(1) brightness(.75) contrast(1.24);opacity:.84;background:#e8e8e8}.ys-real-tiles img{position:absolute;display:block;max-width:none!important;object-fit:fill}.ys-map-frame:after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;box-shadow:inset 0 0 65px 7px #09090990}.ys-map-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}.ys-map-surface-link{position:absolute;inset:0;z-index:1}.ys-map-heading{position:absolute;top:14px;left:16px;z-index:4;pointer-events:none;padding:10px 14px;background:#10100fe8;box-shadow:0 5px 25px #0005}.ys-map-heading span{display:block;color:#b9b5ac;font:9px Arial,sans-serif;letter-spacing:.16em}.ys-map-heading strong{display:block;font:italic 26px Georgia,serif;margin-top:3px}.ys-map-foot{position:absolute;bottom:0;left:0;right:0;z-index:6;display:flex;justify-content:space-between;gap:5px;background:#121211e8;padding:5px 8px;font:10px Arial;color:#ccc5b8}.ys-map-foot a{min-height:0!important;font-size:10px}.ys-map-expand{position:absolute;right:12px;top:12px;z-index:5;display:grid!important;place-items:center;width:44px;height:44px;min-height:44px;background:#161514ef;border:1px solid #78736c;text-decoration:none!important;font-size:26px}
        .ys-v2 .ys-memory-pin{z-index:3;width:clamp(74px,10vw,138px);padding:4px;background:#171614;color:#eee8dd;border:1px solid #827d71!important;box-shadow:0 8px 25px #0009;text-decoration:none!important;min-height:0;transition:transform .2s;transform:translate(-50%,-50%)}.ys-v2 .ys-memory-pin:hover,.ys-v2 .ys-memory-pin:focus-visible{transform:translate(-50%,-50%) scale(1.1);z-index:5}.ys-v2 .ys-memory-pin:after{display:none}.ys-v2 .ys-memory-thumb{height:clamp(48px,7vw,105px)}.ys-v2 .ys-memory-thumb img{object-position:center 70%}.ys-v2 .ys-memory-pin .ys-pin-caption{font:12px/1.2 Georgia,serif;padding:3px 2px}.ys-pin-caption b{font:10px Arial;color:#b7b1a4}.ys-v2 .ys-memory-empty{background:#262522;color:#c3bdb3}.ys-detail .ys-memory-pin{width:clamp(100px,13vw,175px)}.ys-detail .ys-memory-thumb{height:clamp(70px,9vw,130px)}
        .ys-chapter-strip{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 16px;margin-top:12px}.ys-v2 .ys-chapter-link{display:flex;align-items:center;gap:8px;color:#eee8dd;background:none;border-top:1px solid #37352f!important;padding:10px 2px;min-height:44px;text-align:left;text-decoration:none;font:14px/1.25 Georgia,serif}.ys-chapter-link span:first-child,.ys-chapter-link span:last-child{font:10px Arial;color:#a7a196}.ys-chapter-link span:nth-child(2){flex:1}.ys-chapter-link:hover{background:#282622}.ys-detail .ys-chapter-strip{grid-template-columns:repeat(3,minmax(0,1fr))}.ys-map-disclaimer{font:12px/1.5 Arial;color:#aaa69b;margin:12px 0}.ys-v2 .younger-self-film{grid-column:1/-1}.ys-v2 .younger-self-film summary{cursor:pointer;font:16px Georgia;margin-bottom:14px;color:#ddd7cb}
        @media(max-width:850px){.younger-self.ys-v2{grid-template-columns:1fr}.ys-v2 .ys-memory-pin{width:clamp(70px,13vw,125px)}.ys-map-heading strong{font-size:22px}.ys-detail .ys-chapter-strip{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:520px){.ys-map-frame{aspect-ratio:1400/1350}.ys-map-heading{padding:6px 8px;top:8px;left:8px}.ys-map-heading strong{font-size:17px}.ys-map-heading span{font-size:8px}.ys-v2 .ys-memory-pin{width:60px;padding:2px}.ys-v2 .ys-memory-thumb{height:37px}.ys-v2 .ys-memory-pin .ys-pin-caption{font-size:0;text-align:center;padding:2px}.ys-v2 .ys-pin-caption b{font-size:10px}.ys-map-foot{font-size:8px}.ys-map-foot a{font-size:8px}.ys-chapter-strip{gap:0 8px}.ys-v2 .ys-chapter-link{font-size:12px}.ys-map-expand{width:34px;height:34px;min-height:34px;font-size:20px}}
        @media(prefers-reduced-motion:reduce){.ys-map-canvas{transition:none}}


        .younger-self.ys-v2.ys-preview{grid-template-columns:minmax(0,1fr) minmax(0,1.7fr);gap:clamp(16px,2.5vw,40px);padding:clamp(18px,3vw,44px) clamp(18px,4vw,64px);align-items:center}
        .ys-preview .younger-self-copy{display:block;min-width:0;max-width:100%}
        .ys-preview .ys-series-label{margin:0;font-size:10px}
        .ys-preview .younger-self-copy h2{margin:.22em 0;font-size:clamp(2.1rem,3.55vw,4.4rem);max-width:16ch;line-height:1}
        .ys-preview .younger-self-note{margin:12px 0;font:italic clamp(15px,1.45vw,21px)/1.35 Georgia,serif;max-width:30ch}
        .ys-preview .ys-chapter-count{margin:8px 0;font-size:12px}.ys-preview .ys-chapter-count strong{font-size:30px}.ys-preview .younger-self-copy>a{font-size:13px;min-height:36px}
        .ys-preview-visuals{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(8px,1.25vw,20px);align-items:stretch;min-width:0;height:clamp(220px,23vw,345px)}
        .ys-feature-portrait{position:relative;min-width:0;min-height:0;overflow:hidden;background:#151515}
        .ys-feature-portrait img{object-fit:cover;object-position:35% 54%;filter:grayscale(1)}
        .ys-preview .ys-memory{height:100%;min-height:0}.ys-preview .ys-map-frame{height:100%;aspect-ratio:auto;box-shadow:none}
        .ys-preview .ys-memory-pin{width:clamp(30px,3.9vw,60px);padding:2px}
        .ys-preview .ys-memory-thumb{height:clamp(22px,2.8vw,42px)}
        .ys-preview .ys-pin-caption{font-size:0!important;text-align:center;padding:1px!important}.ys-preview .ys-pin-caption b{font-size:9px}
        .ys-preview .ys-map-heading{padding:5px 8px;top:6px;left:6px}.ys-preview .ys-map-heading strong{font-size:clamp(12px,1.25vw,19px)}.ys-preview .ys-map-heading span{font-size:8px}
        .ys-preview .ys-map-expand{top:6px;right:6px;width:32px;height:32px;min-height:32px;font-size:18px}.ys-preview .ys-map-foot,.ys-preview .ys-map-foot a{font-size:8px}
        .ys-preview .ys-chapter-strip{display:none}
        @media(max-width:760px){.younger-self.ys-v2.ys-preview{grid-template-columns:1fr;gap:12px;padding:20px 16px}.ys-preview .younger-self-copy h2{font-size:clamp(2rem,7vw,3.25rem);max-width:none}.ys-preview .younger-self-note{margin:8px 0}.ys-preview .ys-chapter-count{display:inline-flex;margin:0 12px 0 0}.ys-preview .younger-self-copy>a{min-height:36px}.ys-preview-visuals{height:clamp(155px,45vw,250px);grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:8px}.ys-preview .ys-memory-pin{width:clamp(24px,7vw,45px);padding:1px}.ys-preview .ys-memory-thumb{height:clamp(15px,4.5vw,30px)}.ys-preview .ys-pin-caption b{font-size:8px}.ys-preview .ys-map-heading span{display:none}.ys-preview .ys-map-heading strong{font-size:12px}.ys-preview .ys-map-foot>span{display:none}}

        .ys-headphone-note{display:flex;align-items:center;gap:clamp(10px,1.6vw,22px);margin:12px 0 16px;max-width:38rem}
        .ys-headphone-note>svg{width:clamp(100px,15vw,180px);height:auto;flex-shrink:0}
        .ys-headphone-note>p{margin:0;border-inline-start:1px solid #f4ede188;padding-inline-start:clamp(10px,1.6vw,22px);font:italic 400 clamp(1rem,1.5vw,1.4rem)/1.35 Georgia,serif;color:inherit}
        .ys-preview .ys-headphone-note{gap:10px;margin:10px 0 4px;max-width:32rem}
        .ys-preview .ys-headphone-note>svg{width:clamp(78px,8vw,120px)}
        .ys-preview .ys-headphone-note>p{padding-inline-start:10px;font:italic 400 clamp(12px,1.1vw,17px)/1.3 Georgia,serif}
        @media(max-width:760px){.ys-preview .ys-headphone-note{margin:8px 0}.ys-preview .ys-headphone-note>svg{width:82px}.ys-preview .ys-headphone-note>p{font-size:13px}}

        /* Documentary cover: real photograph, soft edges, live map. */
        .younger-self.ys-v2.ys-preview{grid-template-columns:minmax(0,.39fr) minmax(0,1fr);gap:0;padding:clamp(20px,3vw,48px) clamp(20px,3vw,48px);background:#121211}
        .ys-preview .younger-self-copy{position:relative;z-index:3;padding-right:clamp(8px,1vw,18px)}
        .ys-preview .younger-self-copy h2{font-size:clamp(2.25rem,3.65vw,5.3rem);max-width:15ch}
        .ys-preview-visuals{position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(0,1.17fr) minmax(0,1fr);align-items:center;gap:clamp(8px,1vw,18px);height:clamp(360px,36vw,640px);min-width:0;overflow:hidden;background:#121211}
        .ys-preview .ys-feature-portrait{position:relative;inset:auto;width:100%;height:100%;min-width:0;overflow:hidden;pointer-events:none;background:transparent;
          -webkit-mask-image:linear-gradient(to right,transparent 0%,#000 19%,#000 87%,transparent 100%),linear-gradient(to bottom,transparent 0%,#000 7%,#000 83%,transparent 100%);
          -webkit-mask-composite:source-in;
          mask-image:linear-gradient(to right,transparent 0%,#000 19%,#000 87%,transparent 100%),linear-gradient(to bottom,transparent 0%,#000 7%,#000 83%,transparent 100%);
          mask-composite:intersect;
        }
        .ys-preview .ys-feature-portrait img{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;object-fit:contain;object-position:center center;clip-path:none;filter:grayscale(1)}
        .ys-preview .ys-memory{position:relative;inset:auto;width:100%;height:auto;min-width:0;z-index:2}
        .ys-preview .ys-map-frame{height:auto;aspect-ratio:1400/1100;border:1px solid #383632;box-shadow:none}
        .ys-preview .ys-map-heading{left:8px}
        @media(min-width:1500px){.ys-preview .ys-memory-pin{width:clamp(52px,4vw,82px)}.ys-preview .ys-memory-thumb{height:clamp(35px,3vw,60px)}}
        @media(max-width:900px){.younger-self.ys-v2.ys-preview{grid-template-columns:1fr;gap:14px}.ys-preview-visuals{height:clamp(300px,52vw,480px)}.ys-preview .younger-self-copy h2{max-width:none}}
        @media(max-width:520px){.ys-preview-visuals{grid-template-columns:1fr;height:auto;gap:8px;overflow:visible}.ys-preview .ys-feature-portrait{height:340px}.ys-preview .ys-memory{height:auto}.ys-preview .ys-memory-pin{width:clamp(34px,10vw,52px)}.ys-preview .ys-memory-thumb{height:clamp(22px,7vw,34px)}}

        /* Quiet editorial treatment: available video, no continuous animation. */
        .ys-v2 .ys-memory-pin.ys-video-ready{border:2px solid #ccff00!important;box-shadow:0 0 0 2px #0a0a0a,0 5px 20px #000b;z-index:4}
        .ys-v2 .ys-memory-pin .ys-pin-play{position:absolute;display:grid;place-items:center;top:5px;right:5px;width:23px;height:23px;border:1px solid #ccff00;border-radius:50%;background:#ccff00;color:#0a0a0a;z-index:2;pointer-events:none}
        .ys-pin-play svg{width:14px;height:14px;display:block}
        .ys-v2 .ys-memory-pin .ys-pin-status{display:block;font:10px/1.2 Arial,sans-serif;letter-spacing:.015em;padding:1px 2px 3px;color:#9a958c}
        .ys-v2 .ys-video-ready .ys-pin-status{color:#ccff00;font-weight:700}
        @media(min-width:521px){.ys-detail .ys-memory-pin{width:clamp(86px,11vw,166px)}.ys-detail .ys-memory-thumb{height:clamp(53px,7.3vw,112px)}}
        .ys-v2 .ys-memory-pin.ys-video-upcoming{border-color:#ad9871!important}
        .ys-v2 .ys-memory-pin.ys-video-upcoming::after{display:block;top:7px;right:7px;bottom:auto;left:auto;width:7px;height:7px;border-radius:50%;background:#d9bd85;box-shadow:0 0 0 3px #171614;pointer-events:none}
        .ys-v2 .ys-video-upcoming .ys-pin-status{color:#e0c89a}
        .ys-preview .ys-memory-pin.ys-video-upcoming::after{top:4px;right:4px;width:5px;height:5px}
        .ys-preview .ys-memory-pin .ys-pin-play{width:17px;height:17px;top:3px;right:3px}
        .ys-preview .ys-pin-play svg{width:11px;height:11px}
        @media(max-width:520px){.ys-v2 .ys-memory-pin .ys-pin-status{font-size:7px;line-height:1.15;padding:1px 0 2px}.ys-v2 .ys-memory-pin .ys-pin-play{width:16px;height:16px;top:2px;right:2px}.ys-pin-play svg{width:10px;height:10px}}
      `}</style>
    </section>
  );
}
