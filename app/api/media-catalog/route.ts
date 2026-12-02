import {NextResponse} from "next/server";
import {session,sameOrigin} from "@/lib/studio/auth";
import {redis} from "@/lib/studio/store";
import {normalizeYouTubeUrl,publicCatalog,saveOffScript,validCatalog} from "@/lib/media-catalog";
export const dynamic="force-dynamic";
const key="studio:public-media-catalog:v1";
export async function GET(req:Request){try{const admin=new URL(req.url).searchParams.get("admin")==="1";if(admin&&!await session())return NextResponse.json({error:"Unauthorized"},{status:401});const raw=await redis(["GET",key]);const data=raw?JSON.parse(raw):[];if(!validCatalog(data))throw Error("Invalid catalog");return NextResponse.json(admin?data:publicCatalog(data),{headers:{"Cache-Control":"no-store"}})}catch{return NextResponse.json({error:"Unavailable"},{status:503})}}
export async function PUT(req:Request){try{if(!sameOrigin(req)||!await session())return NextResponse.json({error:"Unauthorized"},{status:403});const raw=await req.text();if(raw.length>1000000)return NextResponse.json({error:"Too large"},{status:413});const data=JSON.parse(raw);if(!validCatalog(data))return NextResponse.json({error:"Invalid title or YouTube URL"},{status:400});await redis(["SET",key,JSON.stringify(data.map(x=>({...x,url:normalizeYouTubeUrl(x.url),shorts:x.shorts.map(s=>({...s,url:normalizeYouTubeUrl(s.url)})),...(x.discussion?{discussion:x.discussion.map(s=>({...s,url:normalizeYouTubeUrl(s.url)}))}:{})})))]);return NextResponse.json({ok:true})}catch{return NextResponse.json({error:"Unavailable"},{status:503})}}

export async function PATCH(req: Request) {
  try {
    if (!sameOrigin(req) || !await session()) return NextResponse.json({error:"Unauthorized"}, {status:403});
    const raw = await req.text();
    if (raw.length > 4096) return NextResponse.json({error:"Too large"}, {status:413});
    let payload: unknown;
    try { payload = JSON.parse(raw); }
    catch { return NextResponse.json({error:"Invalid Off Script"}, {status:400}); }
    const entries = [payload];
    if (!validCatalog(entries) || entries[0].kind !== "offscript") {
      return NextResponse.json({error:"Invalid Off Script"}, {status:400});
    }
    const stored = await redis(["GET",key]) as string | null;
    const items = stored ? JSON.parse(stored) : [];
    if (!validCatalog(items)) throw Error("Invalid catalog");
    const next = saveOffScript(items,entries[0]);
    if (!next) return NextResponse.json({error:"Catalog conflict"}, {status:409});
    const swap = "if (redis.call('GET',KEYS[1]) or '') ~= ARGV[1] then return 0 end redis.call('SET',KEYS[1],ARGV[2]) return 1";
    const saved = await redis(["EVAL",swap,1,key,stored??"",JSON.stringify(next)]);
    if (Number(saved)!==1) return NextResponse.json({error:"Catalog changed"}, {status:409});
    return NextResponse.json({ok:true});
  } catch {
    return NextResponse.json({error:"Unavailable"}, {status:503});
  }
}
