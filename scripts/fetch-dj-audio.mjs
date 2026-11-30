import {readFile,writeFile,mkdir} from "node:fs/promises";
import {join} from "node:path";
const sources=JSON.parse(await readFile(new URL("./dj-audio-sources.json",import.meta.url),"utf8"));
const dir=join(process.cwd(),"public/assets/studio/dj");
await mkdir(dir,{recursive:true});
const ready={};
const get=url=>fetch(url,{signal:AbortSignal.timeout(15000),headers:{"User-Agent":"DominiqueSoucyStudio/1.0"}});
async function download([kind,source]){
 try{
 let url=source;
 if(source.startsWith("https://freesound.org/")){
 const page=await get(source);if(!page.ok)throw Error("page "+page.status);
 const html=await page.text(),id=source.split("/").filter(Boolean).at(-1);
 const links=html.match(/https:\/\/cdn\.freesound\.org\/previews\/\d+\/\d+_\d+-(?:hq|lq)\.mp3/g)||[];
 const matches=links.filter(x=>x.split("/").at(-1).startsWith(id+"_"));
 url=matches.find(x=>x.endsWith("-hq.mp3"))||matches[0];
 if(!url)throw Error("public preview unavailable");
 }
 const response=await get(url);if(!response.ok)throw Error("audio "+response.status);
 const data=Buffer.from(await response.arrayBuffer());
 if(data.length<1000||data.length>16*1024*1024||!((data[0]===73&&data[1]===68&&data[2]===51)||(data[0]===255&&(data[1]&224)===224)))throw Error("invalid MP3");
 await writeFile(join(dir,kind+".mp3"),data);
 ready[kind]={source,license:"CC0"};
 console.log("[DJ] OK "+kind+" "+data.length+" bytes");
 }catch(e){console.warn("[DJ] unavailable "+kind+": "+e.message);}
}
const entries=Object.entries(sources);
for(let i=0;i<entries.length;i+=8)await Promise.all(entries.slice(i,i+8).map(download));
await writeFile(join(dir,"available.json"),JSON.stringify(ready,null,2));
console.log("[DJ] "+Object.keys(ready).length+"/35 actual MP3 files available");
