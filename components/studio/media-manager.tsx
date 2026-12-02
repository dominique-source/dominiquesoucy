"use client";
import {useEffect,useRef,useState} from "react";
import {youtubeId,normalizeYouTubeUrl,saveOffScript,validCatalog,type Clip,type Conference} from "@/lib/media-catalog";
import "../media-library.css";
const blank=():Clip=>({id:crypto.randomUUID(),title:"",url:"",visible:true});
function move<T>(a:T[],i:number,j:number){const b=[...a];if(j<0||j>=b.length)return b;const [v]=b.splice(i,1);b.splice(j,0,v);return b}
export function MediaManager({lang}:{lang:"fr"|"en"}){const fr=lang==="fr";const savedItems=useRef<Conference[]>([]);const [items,setItems]=useState<Conference[]>([]);const [id,setId]=useState("");const [loaded,setLoaded]=useState(false);const [busy,setBusy]=useState(false);const [notice,setNotice]=useState("");const [dirty,setDirty]=useState(false);const [drag,setDrag]=useState<number|null>(null);useEffect(()=>{fetch("/api/media-catalog?admin=1").then(async r=>{if(!r.ok)throw Error();const a=await r.json() as Conference[];savedItems.current=a;setItems(a);setId((a.find(c=>c.kind!=="offscript")??a[0])?.id||"");setLoaded(true)}).catch(()=>setNotice(fr?"Chargement impossible. Recharge la page.":"Unable to load. Reload."))},[fr]);const active=items.find(x=>x.id===id);function change(a:Conference[]){setItems(a);setDirty(true);setNotice("")}function patch(p:Partial<Conference>){change(items.map(x=>x.id===id?{...x,...p}:x))}const selectedOffScript=active?.kind==="offscript"?active:undefined;
const canSaveOffScript=!!selectedOffScript&&validCatalog([selectedOffScript]);
async function publish(){
  if(busy||!loaded||(selectedOffScript?!canSaveOffScript:!validCatalog(items)))return;
  setBusy(true);
  try {
    const r=await fetch("/api/media-catalog",{
      method:selectedOffScript?"PATCH":"PUT",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(selectedOffScript??items),
    });
    if(r.status===409){
      setNotice(fr?"Le catalogue a changé. Réessaie d’enregistrer.":"The catalog changed. Try saving again.");
      return;
    }
    if(!r.ok)throw Error();
    if(selectedOffScript){
      savedItems.current=saveOffScript(savedItems.current,selectedOffScript)??savedItems.current;
      const updated=items.map(item=>item.id===selectedOffScript.id?{...item,url:normalizeYouTubeUrl(item.url)}:item);
      setItems(updated);
      setDirty(JSON.stringify(updated)!==JSON.stringify(savedItems.current));
      setNotice(fr?"Off Script enregistré.":"Off Script saved.");
    }else{
      savedItems.current=items;
      setDirty(false);
      setNotice(fr?"Changements publiés.":"Changes published.");
    }
  }catch{setNotice(fr?"Enregistrement impossible. Réessaie.":"Saving failed. Try again.")}
  finally{setBusy(false)}
}
function renderGroup(offscript:boolean){
  const group=items.filter(c=>(c.kind==="offscript")===offscript);
  function reorder(i:number,j:number){
    if(j<0||j>=group.length)return;
    const a=items.findIndex(c=>c.id===group[i].id),b=items.findIndex(c=>c.id===group[j].id);
    if(a<0||b<0)return;
    const next=[...items];[next[a],next[b]]=[next[b],next[a]];change(next);
  }
  return group.length?group.map((c,i)=><div key={c.id} className={"mc-row "+(c.id===id?"mc-selected":"")}>
    <button type="button" onClick={()=>setId(c.id)}>{c.title||(fr?"Sans titre":"Untitled")}{!offscript?` · ${c.shorts.length} Shorts`:""}</button>
    <button type="button" aria-label={fr?"Monter":"Move up"} disabled={busy||i===0} onClick={()=>reorder(i,i-1)}>↑</button>
    <button type="button" aria-label={fr?"Descendre":"Move down"} disabled={busy||i===group.length-1} onClick={()=>reorder(i,i+1)}>↓</button>
  </div>):<p style={{color:"#aaa",fontSize:"14px"}}>{offscript?(fr?"Aucun Off Script pour le moment.":"No Off Script yet."):(fr?"Aucune conférence pour le moment.":"No conference yet.")}</p>;
}
const fields=(c:Clip,edit:(p:Partial<Clip>)=>void)=><div className="mc-fields"><input aria-label={fr?"Titre":"Title"} placeholder={fr?"Titre affiché":"Display title"} value={c.title} onChange={e=>edit({title:e.target.value})}/><input aria-label="URL YouTube" placeholder="https://www.youtube.com/shorts/..." value={c.url} onChange={e=>edit({url:e.target.value})}/><label><input type="checkbox" checked={c.visible} onChange={e=>edit({visible:e.target.checked})}/> {fr?"Visible sur le site":"Visible on website"}</label></div>;return <main className="mc-shell"><div className="mc-top"><a href={`/${lang}/studio-live`}>← STUDIO</a><a href={`/${lang}#conferences`} target="_blank" rel="noreferrer">{fr?"Voir le site":"View website"} ↗</a><button className="mc-primary" disabled={!loaded||busy||!dirty||(selectedOffScript?!canSaveOffScript:!validCatalog(items))} onClick={publish}>{selectedOffScript?(fr?"ENREGISTRER L’OFF SCRIPT":"SAVE OFF SCRIPT"):(fr?"PUBLIER LES CHANGEMENTS":"PUBLISH CHANGES")}</button></div><h1>{fr?"ORGANISER LE SITE WEB":"ORGANIZE WEBSITE"}</h1><p>{fr?"Conférences / extraits / Off Script / réponses":"Conferences / highlights / Off Script / replies"}</p><p role="status">{notice|| (dirty?(fr?"Modifications non publiées":"Unpublished changes"):"")}</p><div className="mc-grid"><section className="mc-panel">
  <h2>{fr?"MES CONFÉRENCES DE PRESSE":"MY PRESS CONFERENCES"}</h2>
  <p>{fr?"Épisodes, capsules associées et réponses aux commentaires.":"Episodes, associated clips and replies."}</p>
  <button disabled={!loaded||busy||items.length>=200} onClick={()=>{const c:Conference={...blank(),shorts:[]};change([...items,c]);setId(c.id)}}>+ {fr?"Nouvelle conférence":"New conference"}</button>
  {renderGroup(false)}
  <div style={{borderTop:"1px solid #444",marginTop:"24px",paddingTop:"20px"}}>
    <h2>{fr?"MES OFF SCRIPT":"MY OFF SCRIPT VIDEOS"}</h2>
    <p>{fr?"Vidéos spontanées indépendantes. Aucun épisode à choisir.":"Independent spontaneous videos. No episode required."}</p>
    <button className="mc-primary" disabled={!loaded||busy||items.length>=200} onClick={()=>{const c:Conference={...blank(),shorts:[],kind:"offscript",vertical:true};change([c,...items]);setId(c.id)}}>+ {fr?"Ajouter un Off Script":"Add an Off Script"}</button>
    {renderGroup(true)}
  </div>
</section><section className="mc-panel">{active?<fieldset disabled={busy} style={{border:0,padding:0,minWidth:0}}><h2>{active.kind==="offscript"?"OFF SCRIPT":fr?"VIDÉO PRINCIPALE":"MAIN VIDEO"}</h2>{active.kind==="offscript"&&<p>{fr?"Colle ton lien YouTube, indique le titre, puis clique sur Enregistrer l’Off Script. La vidéo apparaîtra dans « La discussion continue » sous Off Script.":"Paste your YouTube link, enter a title and click Save Off Script. The video appears under Off Script in The discussion continues."}</p>}<div className="mc-row">{youtubeId(active.url)&&<img src={`https://i.ytimg.com/vi/${youtubeId(active.url)}/hqdefault.jpg`} alt=""/>}{fields(active,patch)}</div>{selectedOffScript&&!canSaveOffScript&&<p role="status">
  {!selectedOffScript.title.trim()||selectedOffScript.title.length>250
    ? (fr?"Entre un titre de 1 à 250 caractères.":"Enter a title between 1 and 250 characters.")
    : (fr?"Colle un lien YouTube valide (vidéo ou Short).":"Paste a valid YouTube video or Shorts link.")}
</p>}<button onClick={()=>{if(confirm(active.kind==="offscript"?(fr?"Supprimer cet Off Script ?":"Delete this Off Script?"):(fr?"Supprimer cette conférence et ses capsules et réponses associées ?":"Delete this conference and its associated clips and replies?"))){change(items.filter(x=>x.id!==id));setId(items.find(x=>x.id!==id)?.id||"")}}}>{fr?"Supprimer cette vidéo":"Delete this video"}</button>{active.kind==="offscript"?<label><input type="checkbox" checked={active.vertical??true} onChange={e=>patch({vertical:e.target.checked})}/> {fr?"Vidéo verticale (9:16)":"Vertical video (9:16)"}</label>:<><h2>{fr?"CAPSULES ASSOCIÉES":"ASSOCIATED SHORTS"}</h2><button onClick={()=>patch({shorts:[...active.shorts,blank()]})}>+ {fr?"Ajouter une capsule":"Add clip"}</button>{active.shorts.map((c,i)=><div key={c.id} className="mc-row" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(drag!==null)patch({shorts:move(active.shorts,drag,i)});setDrag(null)}}><span draggable onDragStart={()=>setDrag(i)} onDragEnd={()=>setDrag(null)} style={{cursor:"grab"}}>⠿</span>{youtubeId(c.url)&&<img src={`https://i.ytimg.com/vi/${youtubeId(c.url)}/hqdefault.jpg`} alt=""/>}{fields(c,p=>patch({shorts:active.shorts.map(x=>x.id===c.id?{...x,...p}:x)}))}<button disabled={i===0} onClick={()=>patch({shorts:move(active.shorts,i,i-1)})}>↑</button><button disabled={i===active.shorts.length-1} onClick={()=>patch({shorts:move(active.shorts,i,i+1)})}>↓</button><button onClick={()=>patch({shorts:active.shorts.filter(x=>x.id!==c.id)})}>✕</button></div>)}<section className="mc-discussion">
  <h2>{fr?"JE VOUS RÉPONDS — CET ÉPISODE":"REPLIES — THIS EPISODE"}</h2>
  <p>{fr?"Ajoute les liens YouTube des réponses à cette conférence. Elles apparaîtront sous « Je vous réponds » sur le site public.":"Add YouTube links for replies to this episode. They will appear under Replies on the public website."}</p>
  <button type="button" disabled={(active.discussion?.length??0)>=200} onClick={()=>patch({
    discussion:[...(active.discussion??[]),{...blank(),vertical:true}],
  })}>+ {fr?"Ajouter une réponse":"Add a reply"}</button>
  {(active.discussion??[]).map((reply,i)=>{
    const replies=active.discussion??[];
    return <div key={reply.id} className="mc-discussion-item">
      {fields(reply,p=>patch({discussion:replies.map(x=>x.id===reply.id?{...x,...p}:x)}))}
      <div className="mc-discussion-actions">
        <label><input type="checkbox" checked={reply.vertical} onChange={e=>patch({
          discussion:replies.map(x=>x.id===reply.id?{...x,vertical:e.target.checked}:x),
        })}/> {fr?"Vidéo verticale (9:16)":"Vertical video (9:16)"}</label>
        <button type="button" disabled={i===0} aria-label={fr?"Monter la réponse":"Move reply up"}
          onClick={()=>patch({discussion:move(replies,i,i-1)})}>↑</button>
        <button type="button" disabled={i===replies.length-1} aria-label={fr?"Descendre la réponse":"Move reply down"}
          onClick={()=>patch({discussion:move(replies,i,i+1)})}>↓</button>
        <button type="button" aria-label={fr?"Retirer la réponse":"Remove reply"}
          onClick={()=>patch({discussion:replies.filter(x=>x.id!==reply.id)})}>✕</button>
      </div>
    </div>;
  })}
</section></>}</fieldset>:<p>{fr?"Crée une conférence pour commencer.":"Create a conference to begin."}</p>}</section></div><p>{fr?"La première conférence visible apparaît en vedette. Les Off Script sont indépendants des conférences. Chaque vidéo doit avoir un titre et un lien YouTube valide avant publication.":"The first visible conference is featured. Off Script videos are independent from episodes. Every video needs a title and valid YouTube link."}</p></main>}