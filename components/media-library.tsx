"use client";
import {useEffect,useState,useRef} from "react";
import {youtubeId,type Conference,type Clip} from "@/lib/media-catalog";
import "./media-library.css";
function Thumbnail({clip,short=false}:{clip:Clip;short?:boolean}){
 const id=youtubeId(clip.url);
 return <img loading="lazy" src={`https://i.ytimg.com/vi/${id}/${short?"hqdefault":"maxresdefault"}.jpg`} alt="" onLoad={e=>{const im=e.currentTarget;if(im.naturalWidth<=120&&!im.src.endsWith("/hqdefault.jpg"))im.src=`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}} onError={e=>{const im=e.currentTarget;if(!im.src.endsWith("/hqdefault.jpg"))im.src=`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}}/>;
}
type Mode="all"|"offscript"|"reply";
export function MediaLibrary({lang}:{lang:"fr"|"en"}){
 const rail=useRef<HTMLDivElement>(null);
 const fr=lang==="fr"; const [items,setItems]=useState<Conference[]>([]);
 const [selected,setSelected]=useState(0); const [playing,setPlaying]=useState<Clip|null>(null);
 const [mode,setMode]=useState<Mode>("all");
 useEffect(()=>{fetch("/api/media-catalog").then(r=>r.ok?r.json():[]).then(setItems).catch(()=>{})},[]);
 useEffect(()=>{if(!playing)return;const close=(e:KeyboardEvent)=>{if(e.key==="Escape")setPlaying(null)};window.addEventListener("keydown",close);return()=>window.removeEventListener("keydown",close)},[playing]);
 const episodes=items.filter(item=>item.kind!=="offscript");
 const active=episodes[selected]??episodes[0];
 const replies=episodes.flatMap(parent=>(parent.discussion??[]).map(clip=>({clip,parent,kind:"reply" as const,vertical:clip.vertical})));
 const posts=[...items.filter(item=>item.kind==="offscript").map(clip=>({clip,parent:null,kind:"offscript" as const,vertical:clip.vertical??true})),...replies];
 const playingPost=posts.find(post=>post.clip===playing);
 const visiblePosts=posts.filter(post=>mode==="all"||post.kind===mode);
 const isVertical=!!playing&&(playingPost?.vertical||episodes.some(episode=>episode.shorts.includes(playing)));
 const tile=(c:Clip,short=false,choose?:()=>void)=><button key={c.id} className={"ml-tile "+(short?"ml-short":"")} aria-label={(fr?"Regarder ":"Watch ")+c.title} onClick={choose||(()=>setPlaying(c))}><div className="ml-poster"><Thumbnail clip={c} short={short}/><div className="ml-play" aria-hidden="true">▶</div></div><span className="ml-title">{c.title}</span></button>;
 function showDiscussion(next:Mode){setMode(next);document.getElementById("media-discussion")?.scrollIntoView({behavior:"smooth",block:"start"})}
 if(!active&&!posts.length)return null;
 return <section className="ml-shell ml-editorial" id="conferences">
  <p className="ml-kicker">DOM SOUCY MÉDIA</p>
  <nav className="ml-formats" aria-label={fr?"Formats médiatiques":"Media formats"}>
   <a className="ml-format-primary" href="#media-episodes" onClick={()=>setMode("all")}>{fr?"Conférences de presse":"Press conferences"}</a>
   <button type="button" onClick={()=>showDiscussion("offscript")}>Off Script</button>
   <button type="button" onClick={()=>showDiscussion("reply")}>{fr?"Je vous réponds":"Your questions, answered"}</button>
  </nav>
  {active&&<div id="media-episodes">
   <div className="ml-feature-layout">
    <div className="ml-main"><button className="ml-feature" onClick={()=>setPlaying(active)} aria-label={(fr?"Regarder ":"Watch ")+active.title}><Thumbnail clip={active}/><div className="ml-feature-shade"/><div className="ml-feature-cta"><b aria-hidden="true">▶</b>{fr?"REGARDER L’ÉPISODE":"WATCH EPISODE"}</div></button></div>
    <div className="ml-feature-text"><span className="ml-kicker">{selected===0?(fr?"À LA UNE / DERNIÈRE CONFÉRENCE":"FEATURED / LATEST CONFERENCE"):(fr?"CONFÉRENCE DE PRESSE":"PRESS CONFERENCE")}</span><h2>{active.title}</h2><button className="ml-watch" onClick={()=>setPlaying(active)}>▶ {fr?"Regarder l’épisode complet":"Watch the full episode"}</button></div>
   </div>
   <div className="ml-rail-heading"><h3>{fr?"LES EXTRAITS DE CET ÉPISODE":"EPISODE HIGHLIGHTS"}</h3><div className="ml-arrows"><button aria-label={fr?"Précédent":"Previous"} onClick={()=>rail.current?.scrollBy({left:-rail.current.clientWidth*.8,behavior:"smooth"})}>‹</button><button aria-label={fr?"Suivant":"Next"} onClick={()=>rail.current?.scrollBy({left:rail.current.clientWidth*.8,behavior:"smooth"})}>›</button></div></div>
   <div className="ml-rail" ref={rail}>{active.shorts.map(c=>tile(c,true))}{!active.shorts.length&&<p className="ml-empty">{fr?"Les extraits seront ajoutés ici.":"Highlights will appear here."}</p>}</div>
   {episodes.length>1&&<><h3>{fr?"TOUTES LES CONFÉRENCES DE PRESSE":"ALL PRESS CONFERENCES"}</h3><div className="ml-rail">{episodes.map((c,i)=>tile(c,false,()=>{setSelected(i);setPlaying(c)}))}</div></>}
  </div>}
  <section className="ml-discussion" id="media-discussion" aria-labelledby="ml-discussion-title">
   <h3 id="ml-discussion-title">{fr?"LA DISCUSSION CONTINUE":"THE DISCUSSION CONTINUES"}</h3>
   <p className="ml-discussion-intro">{fr?"Des réflexions spontanées et des réponses aux questions de la communauté.":"Spontaneous reflections and replies to community questions."}</p>
   <div className="ml-discussion-filters">{(["all","offscript","reply"] as const).map(value=><button key={value} type="button" aria-pressed={mode===value} onClick={()=>setMode(value)}>{value==="all"?(fr?"Tout":"All"):value==="offscript"?"Off Script":fr?"Je vous réponds":"Replies"}</button>)}</div>
   <div className="ml-discussion-grid">{visiblePosts.map(post=><article className="ml-discussion-card" data-vertical={post.vertical} key={post.clip.id}><button type="button" className="ml-discussion-play" onClick={()=>setPlaying(post.clip)} aria-label={(fr?"Regarder ":"Watch ")+post.clip.title}><Thumbnail clip={post.clip} short={post.vertical}/><div className="ml-discussion-copy"><span>{post.kind==="offscript"?"Off Script":fr?"Je vous réponds":"Reply"}</span><strong>{post.clip.title}</strong></div><span className="ml-discussion-icon" aria-hidden="true">▶</span></button>{post.parent&&<button type="button" className="ml-discussion-parent" onClick={()=>setPlaying(post.parent)}>↖ {fr?"Voir l’épisode complet":"Watch the full episode"}</button>}</article>)}</div>
   {!visiblePosts.length&&<p className="ml-empty">{fr?"Les prochaines interventions seront disponibles ici.":"New videos will appear here."}</p>}
  </section>
  {playing&&<div className="ml-modal" role="dialog" aria-modal="true" aria-label={playing.title}><button autoFocus onClick={()=>setPlaying(null)}>{fr?"FERMER ✕":"CLOSE ✕"}</button><iframe className={isVertical?"ml-vertical":""} title={playing.title} referrerPolicy="strict-origin-when-cross-origin" src={`https://www.youtube-nocookie.com/embed/${youtubeId(playing.url)}?autoplay=1&playsinline=1&origin=${encodeURIComponent(window.location.origin)}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen/>{playingPost?.parent&&<button type="button" className="ml-discussion-modal-parent" onClick={()=>setPlaying(playingPost.parent)}>{fr?"Voir l’épisode complet":"Watch the full episode"}</button>}<a href={playing.url} target="_blank" rel="noreferrer">YouTube ↗</a></div>}
 </section>
}
