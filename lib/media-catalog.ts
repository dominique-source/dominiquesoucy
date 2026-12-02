export type Clip={id:string;title:string;url:string;visible:boolean};
export type DiscussionVideo = Clip & { vertical: boolean };
export type Conference=Clip&{shorts:Clip[]; discussion?: DiscussionVideo[]; kind?: "offscript"; vertical?: boolean};
export function normalizeYouTubeUrl(value: string) {
  const input = value.trim();
  return /^(?:(?:www|m)\.)?(?:youtube\.com|youtu\.be)\//i.test(input) ? `https://${input}` : input;
}
export function youtubeId(value:string):string|null {try{const u=new URL(normalizeYouTubeUrl(value));if(u.protocol!=="https:")return null;let id="";if(u.hostname==="youtu.be")id=u.pathname.slice(1).replace(/\/$/,"");else if(["youtube.com","www.youtube.com","m.youtube.com"].includes(u.hostname))id=/^\/watch\/?$/.test(u.pathname)?u.searchParams.get("v")||"":/^\/(shorts|embed|live)\//.test(u.pathname)?u.pathname.split("/")[2]:"";return /^[\w-]{11}$/.test(id)?id:null}catch{return null}}
export function validCatalog(v:unknown):v is Conference[]{const clip=(x:any)=>x&&typeof x.id==="string"&&x.id.length<=80&&typeof x.title==="string"&&x.title.trim().length>0&&x.title.length<=250&&typeof x.url==="string"&&!!youtubeId(x.url)&&typeof x.visible==="boolean";return Array.isArray(v)&&v.length<=200&&v.every(x=>clip(x)&&(x.kind===undefined||(x.kind==="offscript"&&typeof x.vertical==="boolean"&&Array.isArray(x.shorts)&&x.shorts.length===0&&(!x.discussion||x.discussion.length===0)))&&Array.isArray(x.shorts)&&x.shorts.length<=200&&x.shorts.every(clip)&&(x.discussion===undefined||(Array.isArray(x.discussion)&&x.discussion.length<=200&&x.discussion.every((reply:DiscussionVideo)=>clip(reply)&&typeof reply.vertical==="boolean"))))}


export function publicCatalog(items: Conference[]): Conference[] {
  return items.filter(episode=>episode.visible).map(episode=>({
    ...episode,
    shorts:episode.shorts.filter(clip=>clip.visible),
    ...(episode.discussion ? {discussion:episode.discussion.filter(reply=>reply.visible)} : {}),
  }));
}


export function saveOffScript(items: Conference[], entry: Conference): Conference[] | null {
  const normalized = {...entry,url:normalizeYouTubeUrl(entry.url)};
  const existing = items.find(item => item.id === entry.id);
  if (entry.kind !== "offscript" || (existing && existing.kind !== "offscript")) return null;
  return existing
    ? items.map(item => item.id === entry.id ? normalized : item)
    : items.length < 200 ? [normalized, ...items] : null;
}
