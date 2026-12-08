"use client";
import { REEL_LOGO, reelFontSize, reelHeadlineLayout as layout, reelSignatureLines, reelTextWidth } from "./reel-signature";
import { reelBrush, reelStreetMarks } from "./reel-street-marks";
/** Transparent standalone graphics, rendered in local browser memory. */
export type BubblePngInput={
 style:"conversation"|"quote"|"rafale"|"reel";question:string;caption:string;
 journalistName?:string;journalistOutlet?:string;
 widthPercent?:number;
 textSize?:number;
 portraitWidth?:number;
 questionAttribution?:"verified"|"reconstructed";portraitFile?:File|null;
};
export const BUBBLE_PNG_WIDTH=1600, BUBBLE_PNG_HEIGHT=900;
const FONT='"Barlow Condensed","Arial Narrow",Impact,Arial,sans-serif';
function rounded(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number){
 c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);
 c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
 c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);
 c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();
}
function glass(c:CanvasRenderingContext2D,x:number,y:number,w:number,h:number){
 c.save();rounded(c,x,y,w,h,48);c.shadowColor="rgba(204,255,0,.60)";c.shadowBlur=22;
 c.lineWidth=3;c.strokeStyle="#CCFF00";c.stroke();c.shadowBlur=0;
 const g=c.createLinearGradient(x,y,x+w,y+h);
 g.addColorStop(0,"rgba(92,97,105,.94)");g.addColorStop(.24,"rgba(30,33,38,.97)");
 g.addColorStop(.66,"rgba(2,3,4,.98)");g.addColorStop(1,"rgba(33,47,12,.97)");
 rounded(c,x,y,w,h,48);c.fillStyle=g;c.fill();
 rounded(c,x+3,y+3,w-6,h-6,45);c.lineWidth=3;const edge=c.createLinearGradient(x,y,x+w,y+h);edge.addColorStop(0,"#e9ece9");edge.addColorStop(.5,"#73787e");edge.addColorStop(1,"#ccff00");c.strokeStyle=edge;c.stroke();
 c.clip();
 const sheen=c.createLinearGradient(x,y,x+w*.65,y+h*.75);
 sheen.addColorStop(0,"rgba(255,255,255,.34)");
 sheen.addColorStop(.42,"rgba(255,255,255,.06)");
 sheen.addColorStop(1,"rgba(255,255,255,0)");
 c.fillStyle=sheen;c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.76,y);
 c.lineTo(x+w*.13,y+h);c.lineTo(x,y+h);c.closePath();c.fill();
 c.restore();
}
function ribbon(c:CanvasRenderingContext2D,t:string,x:number,y:number,w:number){
 c.save();c.translate(x,y);c.transform(1,0,-.14,1,0,0);
 c.fillStyle="#CCFF00";c.fillRect(0,0,w,77);
 c.font="italic 900 43px "+FONT;c.fillStyle="#080a06";c.textBaseline="middle";
 c.fillText(t,20,38,w-36);c.restore();
}
function fitLines(c:CanvasRenderingContext2D,t:string,w:number,maxLines:number,size:number){
 c.font="italic 750 "+size+"px "+FONT;
 const lines:string[]=[];let line="";
 for(const word of t.replace(/\s+/g," ").trim().split(" ")){
  const next=line?line+" "+word:word;
  if(c.measureText(next).width<=w)line=next;
  else{if(line)lines.push(line);line=word;}

 }
 if(line)lines.push(line);
 return lines.length>maxLines?[]:lines;
}
function writing(c:CanvasRenderingContext2D,t:string,x:number,y:number,w:number,h:number,start:number){
 let size=start,lines:string[]=[];
 for(;size>30;size-=3){
  lines=fitLines(c,t,w,6,size);
  if(lines.length&&lines.length*size*1.15<h&&lines.every(l=>c.measureText(l).width<=w))break;
 }
 if(!lines.length||lines.length*size*1.15>=h)throw Error("BUBBLE_TEXT_TOO_LONG");
 c.fillStyle="#F4F4EF";c.font="italic 750 "+size+"px "+FONT;
 c.textBaseline="top";c.shadowColor="#080808";c.shadowBlur=9;
 lines.forEach((l,i)=>c.fillText(l,x,y+i*size*1.14,w));
 c.shadowBlur=0;
}
async function portrait(c:CanvasRenderingContext2D,file:File,x:number,y:number,w:number,h:number){
 const url=URL.createObjectURL(file),img=new Image();
 try{
  await new Promise<void>((ok,no)=>{img.onload=()=>ok();img.onerror=()=>no(Error("PORTRAIT_READ_FAILED"));img.src=url;});
  c.save();rounded(c,x,y,w,h,24);c.clip();
  const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
  const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
  c.filter="grayscale(1)";c.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);c.filter="none";
  const fade=c.createLinearGradient(x,y,x+w*.7,y);
  fade.addColorStop(0,"rgba(7,8,9,.68)");fade.addColorStop(1,"rgba(7,8,9,0)");
  c.fillStyle=fade;c.fillRect(x,y,w,h);c.restore();
 }finally{URL.revokeObjectURL(url);}
}
export async function createTransparentBubblePng(v:BubblePngInput):Promise<Blob>{
 const content=(v.style==="quote"||v.style==="reel"?v.caption:v.question).trim();
 if(!content)throw Error("BUBBLE_TEXT_REQUIRED");
 const canvas=document.createElement("canvas");
 const textScale=(v.textSize??100)/100;
 const sx = v.style === "reel" ? 1 : (v.widthPercent ?? 100) / 100;
 canvas.width=Math.round(BUBBLE_PNG_WIDTH*sx);canvas.height=BUBBLE_PNG_HEIGHT;
 const c=canvas.getContext("2d");if(!c)throw Error("CANVAS_UNAVAILABLE");
 if(document.fonts?.ready)await document.fonts.ready;
 if(v.style==="reel"){
  const {title,subtitle}=reelSignatureLines(content);
  const displayFont=getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim()||
   (document.body ? getComputedStyle(document.body).getPropertyValue("--font-display").trim() : "");
  const drawLine=(line:string,y:number,maxSize:number,maxWidth:number,fill:string,outline=false)=>{
   c.save();
   c.font=`italic 900 ${reelFontSize(line,maxSize,maxWidth)}px ${displayFont?`${displayFont},`:""} ${FONT}`;
   const width=c.measureText(line).width;
   c.translate(layout.center,y);
   if(width>0)c.scale(reelTextWidth(line,maxWidth)/width,1);
   c.textAlign="center";c.textBaseline="alphabetic";
   if(outline){c.strokeStyle="#0a0a0a";c.lineWidth=13;c.lineJoin="round";c.strokeText(line,0,0);}
   c.fillStyle=fill;c.fillText(line,0,0);c.restore();
  };
  c.save();c.translate(800,440);c.rotate(layout.rotation*Math.PI/180);c.translate(-800,-440);
  drawLine(title,layout.titleBaseline,layout.titleSize,layout.titleWidth,"#f4f4ef",true);
  if(subtitle){
   for(const mark of reelBrush){c.fillStyle=mark.color;c.fill(new Path2D(mark.path));}
   drawLine(subtitle,layout.subtitleBaseline,layout.subtitleSize,layout.subtitleWidth,"#0a0a0a");
  }
  c.restore();
  c.save();
  for(const mark of reelStreetMarks){
   const path=new Path2D(mark.path);
   if("width" in mark){
    c.strokeStyle=mark.color;c.lineWidth=mark.width;
    c.lineCap="round";c.lineJoin="round";c.stroke(path);
   }else{c.fillStyle=mark.color;c.fill(path);}
  }
  c.restore();
  const logo=new Image();
  logo.src=`/assets/studio/${REEL_LOGO}`;
  await logo.decode();
  const {x,y,width,height}=layout.logo;
  const scale=Math.min(width/logo.naturalWidth,height/logo.naturalHeight);
  const w=logo.naturalWidth*scale,h=logo.naturalHeight*scale;
  c.drawImage(logo,x+(width-w)/2,y+(height-h)/2,w,h);
  return await new Promise<Blob>((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error("PNG_ENCODING_FAILED")),"image/png"));
 }
 // No full-canvas paint: the surroundings are truly transparent.
 if(v.style==="rafale"){
  const questions=v.question.split("\n").map(s=>s.trim()).filter(Boolean).slice(0,3);
  const height=questions.length===3?226:questions.length===2?320:560;
  const gap=28,total=questions.length*height+(questions.length-1)*gap;
  questions.forEach((q,i)=>{
   const y=(900-total)/2+i*(height+gap);glass(c,75*sx,y,1450*sx,height);
   ribbon(c,String(i+1).padStart(2,"0"),130*sx,y+36,155*sx);
   writing(c,q,355*sx,y+(height===226?55:120),1110*sx,height-94,(height===226?65:94)*textScale);
  });
 }else{
  glass(c,80*sx,115,1440*sx,660);
  if(v.style==="quote"){
   ribbon(c,"LA RÉPONSE",140*sx,180,475*sx);
   writing(c,"« "+v.caption.trim()+" »",145*sx,323,1290*sx,366,99*textScale);
  }else{
   const verified=v.questionAttribution==="verified";
   ribbon(c,verified?"QUESTION — JOURNALISTE":"QUESTION PROPOSÉE",145*sx,174,760*sx);
   const attribution=[v.journalistName?.trim(),v.journalistOutlet?.trim()].filter(Boolean).join(" / ");
   if(attribution){c.font="italic 700 37px "+FONT;c.fillStyle="#EDEDEB";c.textBaseline="top";c.fillText(attribution,155*sx,285,1230*sx);}
   const hasPhoto=!!v.portraitFile;
   const portraitWidth = v.portraitWidth === undefined ? 265 : 1440*v.portraitWidth/100;
   const portraitLeft = 1437-portraitWidth;
   const textWidth = hasPhoto ? (v.portraitWidth === undefined ? 900 : portraitLeft-205) : 1270;
   writing(c,"« "+v.question.trim()+" »",155*sx,attribution?366:316,textWidth*sx,335,(hasPhoto?71:83)*textScale);
   if(!verified){c.font="italic 700 27px "+FONT;c.fillStyle="#DADEDA";c.fillText("RECONSTITUTION ÉDITORIALE",155*sx,698);}
   if(v.portraitFile)await portrait(c,v.portraitFile,portraitLeft*sx,265,portraitWidth*sx,393);
  }
 }
 return await new Promise<Blob>((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error("PNG_ENCODING_FAILED")),"image/png"));
}
export function downloadBubblePng(blob:Blob,filename:string){
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
 window.setTimeout(()=>URL.revokeObjectURL(url),3000);
}
