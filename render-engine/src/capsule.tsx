import React from "react";
import type { CapsuleLayers } from "../../lib/analysis/project";
import {
  AbsoluteFill,Audio,Freeze,Img,OffthreadVideo,Sequence,
  interpolate,spring,staticFile,useCurrentFrame,useVideoConfig,
} from "remotion";

import { capsuleEffectFrame, type CapsuleEffect } from "../../lib/analysis/capsule-effects";

import { ReelSignatureArt } from "../../lib/analysis/reel-signature-art";
import { REEL_LOGO, REEL_SAFE_BOTTOM } from "../../lib/analysis/reel-signature";

export type HdFormat="16:9"|"9:16"|"1:1";
export type HdStyle="journalist"|"rafale"|"quote"|"editorial"|"classic"|"reel"|"none";
type Editing={effects?:CapsuleEffect[];motion:"calm"|"dynamic"|"intense";editorialCues:{start:number;end:number;kind:"question"|"contrast"|"emphasis"|"number";text:string}[];spokenTitle?:{text:string;start:number;end:number};subtitleWords:{word:string;start:number;end:number}[];graphicBreak?:{text:string;start:number;end:number;theme:"lime"|"black"}};
export type HdCapsuleProps={
  editing?:Editing;
  layers?:CapsuleLayers;
  schemaVersion:1; projectId:string;capsuleId:string;title:string;
  start:number;end:number;format:HdFormat;style:HdStyle;
  caption:string;bubble:string;
  journalistName:string;journalistOutlet:string;
  questionAttribution:"verified"|"reconstructed";
  masterAsset:string;foregroundAsset:string;audioAsset:string;
  backgroundAsset:string;portraitAsset:string;
  episodeLabel:string;
  outroAsset?:string;
  outroDurationSeconds?:number;
};

export const sampleProps:HdCapsuleProps={
  schemaVersion:1,projectId:"sample",capsuleId:"sample",title:"La réponse",
  start:0,end:30,format:"16:9",style:"journalist",
  caption:"Ce n'est pas un manque d'intérêt, c'est une question de confiance.",
  bubble:"Pourquoi remet-on ce modèle en question?",
  journalistName:"",journalistOutlet:"",
  questionAttribution:"reconstructed",
  masterAsset:"master.mp4",foregroundAsset:"",audioAsset:"",
  backgroundAsset:"",portraitAsset:"",episodeLabel:"ÉP. 01",
};

export function dimensionsFor(format:HdFormat){
  return format==="9:16"?{width:1080,height:1920}:
    format==="1:1"?{width:1080,height:1080}:{width:1920,height:1080};
}
const lime="#CCFF00";
const font="'Barlow Condensed','Arial Narrow',Arial,sans-serif";
const upper=(v:string)=>v.toLocaleUpperCase("fr-CA");
const titleSize=(value:string,base:number,minimum:number)=>
  Math.max(minimum,base-(Math.max(0,value.length-45)*0.48));
const safe=(name:string)=>Boolean(name)&&/^[a-zA-Z0-9_.-]{1,120}$/.test(name);

function Microphone({size}:{size:number}){
  return <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
    <rect x="13" y="5" width="10" height="18" rx="5" stroke="currentColor" strokeWidth="2.6"/>
    <path d="M8 17c0 6 4 10 10 10s10-4 10-10M18 27v5m-7 0h14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round"/>
  </svg>;
}

function WordMark({vertical,episode}:{vertical:boolean;episode:string}){
  return <div style={{display:"flex",alignItems:"center",gap:vertical?15:23}}>
    <div style={{fontFamily:font,fontWeight:950,color:"#fff",fontSize:vertical?34:35,lineHeight:.83,
      textTransform:"uppercase",letterSpacing:"-.035em"}}>DOMINIQUE<br/>SOUCY</div>
    <div style={{height:55,width:8,background:lime,transform:"skewX(-21deg)"}}/>
    <div style={{fontFamily:font,fontSize:vertical?23:24,color:"#fff",fontStyle:"italic",fontWeight:850,
      lineHeight:1.05}}>LA CONFÉRENCE<br/>DE PRESSE LIVE</div>
    {!vertical&&<div style={{marginLeft:18,fontFamily:font,fontWeight:900,fontSize:24,
      color:"#fff",letterSpacing:2}}>{episode}</div>}
  </div>;
}

function GlowPanel({children,vertical,style}:{children:React.ReactNode;vertical:boolean;style?:React.CSSProperties}){
  return <div style={{
    position:"relative",borderRadius:vertical?28:36,
    background:"radial-gradient(ellipse at 100% 100%,#536c1950,transparent 45%) padding-box,linear-gradient(145deg,#42464bd9,#131416f5 26%,#08090af5 65%,#262f12e8) padding-box,linear-gradient(145deg,#e9ece9,#73787e 33%,#676c69 56%,#ccff00 90%,#d8ff8a) border-box",
    border:"2px solid transparent",
    boxShadow:"inset 0 1px 12px #ffffff20,4px 6px 20px #bfff0033,0 12px 28px #0009",
    padding:vertical?26:32,boxSizing:"border-box",overflow:"hidden",...style,
  }}>
    <div style={{position:"absolute",pointerEvents:"none",bottom:0,right:0,height:4,width:"82%",
      background:"linear-gradient(90deg,transparent,#CCFF00)",filter:"blur(1px)",
      boxShadow:"0 0 22px #CCFF00"}}/>
    {children}
  </div>;
}

function PresenterMedia({props,vertical}:{props:HdCapsuleProps;vertical:boolean}){
  const frame=useCurrentFrame();
  const fps=30;
  const t=props.start+frame/fps;
  const cue=props.editing?.editorialCues.find(c=>t>=c.start&&t<c.end);
  const amount=props.editing?.motion==="calm"?.08:props.editing?.motion==="intense"?.35:.22;
  const effect=props.editing?.effects?capsuleEffectFrame(props.editing.effects,frame/fps):null;
  const zoom=effect?.zoom??(cue?1+amount*(cue.kind==="question"?.55:cue.kind==="contrast"?.75:1):1);
  const shift=effect?.shift??0;
  const freezeFrame=effect?.freeze?Math.ceil(effect.freeze.at*fps):frame;
  const trimBefore=Math.max(0,Math.round(props.start*fps));
  const durationInFrames=Math.max(1,Math.round((props.end-props.start)*fps));
  const containsForeground=safe(props.foregroundAsset);
  return <>
    <AbsoluteFill style={{background:"radial-gradient(circle at 60% 25%,#30312d 0%,#0a0a0a 72%)"}}>
      {containsForeground&&safe(props.backgroundAsset)?<Img src={staticFile(props.backgroundAsset)} style={{
        width:"100%",height:"100%",objectFit:"cover"}}/>:
        <div style={{position:"absolute",inset:0,opacity:.55,
          background:"repeating-linear-gradient(124deg,transparent 0px,transparent 420px,rgba(204,255,0,.08) 430px,transparent 460px)"}}/>}
    </AbsoluteFill>
    {containsForeground?
      <>
        <AbsoluteFill style={{overflow:"hidden",display:"flex",justifyContent:vertical?"center":"flex-start",
          alignItems:"center"}}>
          <Freeze frame={freezeFrame} active={!!effect?.freeze}><OffthreadVideo src={staticFile(props.foregroundAsset)}
            trimBefore={trimBefore} durationInFrames={durationInFrames} transparent muted
            style={{height:vertical?"75%":"115%",width:vertical?"100%":"68%",objectFit:"contain",
              objectPosition:"center center",transform:`${vertical?"translateY(-12%)":"translateX(-1%)"} translateX(${shift*100}%) scale(${zoom})`}}/></Freeze>
        </AbsoluteFill>
        <Audio src={staticFile(safe(props.audioAsset)?props.audioAsset:"audio.wav")}
          trimBefore={trimBefore} volume={1}/>
      </>:
      <AbsoluteFill style={{overflow:"hidden"}}>
        <Freeze frame={freezeFrame} active={!!effect?.freeze}>
          <OffthreadVideo src={staticFile(props.masterAsset)}
            trimBefore={trimBefore} durationInFrames={durationInFrames} muted={!!props.editing?.effects}
            style={{width:"100%",height:"100%",objectFit:"cover",objectPosition:"center",transform:`translateX(${shift*100}%) scale(${zoom})`}}/>
        </Freeze>
        {props.editing?.effects&&<Audio src={staticFile(props.masterAsset)} trimBefore={trimBefore}/>}
      </AbsoluteFill>
    }
    <AbsoluteFill style={{pointerEvents:"none",background:props.style==="none"?"transparent":vertical?
      "linear-gradient(180deg,transparent 39%,rgba(0,0,0,.2) 57%,rgba(0,0,0,.94) 86%)":
      "linear-gradient(90deg,rgba(0,0,0,.06) 0%,rgba(0,0,0,.08) 41%,rgba(0,0,0,.80) 68%,rgba(0,0,0,.86) 100%)"}}/>
  </>;
}

function QuestionCard({props,vertical,frame,small=false}:{props:HdCapsuleProps;vertical:boolean;frame:number;small?:boolean}){
  const reveal=spring({frame:frame-(small?10:14),fps:30,config:{damping:17,stiffness:95}});
  const reconstructed=props.questionAttribution==="reconstructed";
  const attribution=props.journalistName.trim()|| (reconstructed?"QUESTION PROPOSÉE PAR IA":"JOURNALISTE");
  const title=props.bubble.trim()||props.title;
  return <GlowPanel vertical={vertical} style={{
    opacity:interpolate(reveal,[0,1],[0,1]),
    transform:`translateY(${interpolate(reveal,[0,1],[50,0])}px) rotate(-1deg)`,
    width:"100%",
  }}>
    <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:vertical?18:24}}>
      <div style={{width:small?42:vertical?58:62,height:small?42:vertical?58:62,
        borderRadius:"50%",background:"#141516",border:`3px solid ${lime}`,
        color:lime,display:"grid",placeItems:"center"}}>
        <Microphone size={small?25:34}/>
      </div>
      <div style={{background:lime,transform:"skewX(-12deg)",padding:small?"5px 12px":"8px 22px"}}>
        <span style={{display:"block",transform:"skewX(12deg)",color:"#090909",fontFamily:font,
          fontWeight:950,fontStyle:"italic",fontSize:small?25:vertical?36:40}}>
          {reconstructed?"QUESTION RECONSTRUITE":"QUESTION — JOURNALISTE"}
        </span>
      </div>
    </div>
    <div style={{display:"flex",alignItems:"stretch",gap:20}}>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontFamily:font,fontSize:vertical?24:small?19:27,
          color:"#e9e9e9",fontStyle:"italic",marginBottom:10}}>
          {attribution}{props.journalistOutlet?` · ${props.journalistOutlet}`:""}
        </div>
        <div style={{fontFamily:font,fontWeight:750,fontStyle:"italic",color:"#fff",
          fontSize:small?29:vertical?titleSize(title,52,30):titleSize(title,57,28),lineHeight:1.06,
          overflowWrap:"anywhere",textShadow:"0 2px 8px #000"}}>
          « {title.slice(0,230)} »
        </div>
      </div>
      {safe(props.portraitAsset)&&<div style={{
        alignSelf:"stretch",width:vertical?116:190,minHeight:vertical?150:260,
        borderRadius:18,overflow:"hidden",border:"2px solid rgba(204,255,0,.7)",
        background:"linear-gradient(135deg,#4b4e4e,#0b0b0c)",
        boxShadow:"0 0 25px rgba(204,255,0,.18)",
      }}>
        <Img src={staticFile(props.portraitAsset)}
          style={{width:"100%",height:"100%",objectFit:"cover",filter:"grayscale(1)",
            maskImage:"linear-gradient(90deg,transparent,#000 20%)"}}/>
      </div>}
    </div>
    {reconstructed&&<div style={{fontFamily:font,fontSize:vertical?19:21,color:"#c8c8c8",
      marginTop:16,letterSpacing:1.1}}>
      RECONSTITUTION ÉDITORIALE — PAS UNE QUESTION ENREGISTRÉE
    </div>}
  </GlowPanel>;
}

function QuoteCard({props,vertical,frame}:{props:HdCapsuleProps;vertical:boolean;frame:number}){
  const motion=spring({frame:frame-8,fps:30,config:{damping:19,stiffness:105}});
  const caption=props.caption.trim()||props.title;
  return <GlowPanel vertical={vertical} style={{
    width:"100%",transform:`translateY(${interpolate(motion,[0,1],[85,0])}px)`,
    opacity:motion,
  }}>
    <div style={{background:lime,width:"fit-content",padding:"7px 20px",
      transform:"skewX(-12deg)",marginBottom:22}}>
      <span style={{transform:"skewX(12deg)",display:"block",fontFamily:font,fontSize:vertical?35:39,
        fontStyle:"italic",fontWeight:950,color:"#070707"}}>LA RÉPONSE</span>
    </div>
    <div style={{fontFamily:font,fontSize:vertical?titleSize(caption,56,29):titleSize(caption,65,30),
      fontWeight:750,fontStyle:"italic",lineHeight:1.06,overflowWrap:"anywhere",
      color:"white",textShadow:"0 2px 6px #000"}}>
      « {caption.slice(0,250)} »
    </div>
  </GlowPanel>;
}

function RafaleCard({props,vertical,frame}:{props:HdCapsuleProps;vertical:boolean;frame:number}){
  const questions=props.bubble.split("\n").map(v=>v.trim()).filter(Boolean).slice(0,3);
  const cards=questions.length?questions:[props.bubble||props.title];
  return <div style={{display:"grid",gap:vertical?20:16}}>
    {cards.map((q,i)=>{
      const reveal=spring({frame:frame-8-i*14,fps:30,config:{damping:18,stiffness:110}});
      return <GlowPanel vertical={vertical} key={i} style={{
        opacity:reveal,transform:`translateX(${interpolate(reveal,[0,1],[80,0])}px)`,
        padding:vertical?26:22,
      }}>
        <div style={{display:"flex",gap:18,alignItems:"flex-start"}}>
          <strong style={{fontFamily:font,fontSize:vertical?44:46,color:"#070707",
            background:lime,padding:"4px 14px",fontStyle:"italic"}}>{String(i+1).padStart(2,"0")}</strong>
          <div style={{fontFamily:font,fontSize:vertical?39:40,lineHeight:1.04,
            fontWeight:900,fontStyle:"italic",color:"white"}}>{q.slice(0,130)}</div>
        </div>
      </GlowPanel>;
    })}
  </div>;
}

const stopWords=new Set("le la les un une des de du et ou à au aux en je tu il elle on nous vous ils elles ce ces se que qui quoi pour par dans est sont a as the a an and or to of in is are you i we it that".split(" "));
function EditorialOverlay({props}:{props:HdCapsuleProps}){
 const frame=useCurrentFrame();const {fps,width,height}=useVideoConfig();const t=props.start+frame/fps;const e=props.editing;if(!e)return null;
 const effect=e.effects?capsuleEffectFrame(e.effects,frame/fps):null;
 if(e.effects)return effect?.text?<AbsoluteFill style={{pointerEvents:"none"}}>
   <div style={{position:"absolute",top:"44%",left:"6%",width:"88%",padding:".35em",
     background:"#0a0a0a",color:lime,textAlign:"center",fontFamily:font,fontWeight:950,
     fontStyle:"italic",fontSize:Math.min(width*.085,height*.09),overflowWrap:"anywhere"}}>
     {upper(effect.text)}
   </div>
 </AbsoluteFill>:null;
 const card=e.graphicBreak;if(card&&t>=card.start&&t<card.end)return <AbsoluteFill style={{background:card.theme==="lime"?lime:"#0a0a0a",color:card.theme==="lime"?"#0a0a0a":"#f4f4ef",justifyContent:"center",alignItems:"center",padding:width*.07,textAlign:"center",fontFamily:font,fontWeight:950,fontStyle:"italic",fontSize:Math.min(width*.14,height*.18),overflowWrap:"anywhere"}}><div style={{position:"absolute",top:"7%",fontSize:width*.035}}>DOM SOUCY MEDIA.</div>{upper(card.text)}</AbsoluteFill>;
 const title=e.spokenTitle;const alpha=title?Math.max(0,Math.min(1,(t-title.start)/.18,(title.end-t)/.22)):0;
 const i=e.subtitleWords.findIndex(w=>t>=w.start&&t<w.end);const first=Math.floor(i/4)*4;const group=i<0?[]:e.subtitleWords.slice(first,first+4);
 return <AbsoluteFill style={{pointerEvents:"none"}}>{title&&alpha>0&&<div style={{position:"absolute",top:"16%",left:"4%",width:"92%",background:"#0a0a0a",color:lime,textAlign:"center",fontFamily:font,fontWeight:950,fontStyle:"italic",fontSize:Math.min(width*.075,height*.085),opacity:alpha,transform:`translateY(${(1-alpha)*12}px)`,overflowWrap:"anywhere"}}>{upper(title.text)}</div>}{group.length>0&&<div style={{position:"absolute",top:"91%",left:"50%",transform:"translate(-50%,-50%)",background:"rgba(0,0,0,.88)",padding:"8px 16px",maxWidth:"90%",width:"max-content",textAlign:"center",fontFamily:"Arial,sans-serif",fontWeight:900,fontSize:Math.min(width*.055,height*.065)}}>{group.map((w,j)=><span key={j} style={{color:first+j===i&&!stopWords.has(w.word.toLowerCase().replace(/[^\p{L}]/gu,""))?lime:"#f4f4ef"}}>{w.word} </span>)}</div>}</AbsoluteFill>;
}

const CapsuleBody:React.FC<HdCapsuleProps>=(props)=>{
  const frame=useCurrentFrame();
  const {width,height}=useVideoConfig();
  const vertical=props.format==="9:16";
  const square=props.format==="1:1";
  const showQuestion=props.style==="journalist"||props.style==="classic";
  const showRafale=props.style==="rafale";
  const pad=vertical?55:square?42:68;
  const cardWidth=vertical?"96%":square?"65%":"45%";
  const layers = props.layers ?? {brand:props.style!=="reel",live:props.style!=="reel",name:props.style!=="reel",bubble:true};
  return <AbsoluteFill style={{background:"#080809",color:"#fff"}}>
    <PresenterMedia props={props} vertical={vertical}/>
    {layers.bubble&&props.style==="reel"&&<div style={{
      position:"absolute",left:"7%",width:"86%",bottom:(vertical?REEL_SAFE_BOTTOM:.18)*height,
    }}><ReelSignatureArt text={props.caption} logo={staticFile(REEL_LOGO)}/></div>}
    <AbsoluteFill style={{padding:pad,pointerEvents:"none",
      boxSizing:"border-box",justifyContent:"space-between"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"start"}}>
        {layers.brand ? <WordMark vertical={vertical} episode={props.episodeLabel}/> : <span/>}
        {layers.live && <div style={{background:"rgba(0,0,0,.77)",border:`2px solid ${lime}`,
          borderRadius:28,color:lime,padding:"10px 19px",fontFamily:font,fontSize:vertical?23:27,
          fontWeight:900,fontStyle:"italic",letterSpacing:1.5}}>
          ● EN DIRECT
        </div>}
      </div>
      <div style={{
        display:"flex",justifyContent:vertical?"center":"flex-end",
        alignItems:vertical?"flex-end":"center",flex:1,
        paddingTop:vertical?height*.49:45,
      }}>
        <div style={{width:cardWidth,maxWidth:vertical?width-90:1000}}>
          {!layers.bubble||props.style==="none"||props.style==="reel"?null:showRafale?<RafaleCard props={props} vertical={vertical} frame={frame}/>:
            showQuestion?<QuestionCard props={props} vertical={vertical} frame={frame}/>:
            <QuoteCard props={props} vertical={vertical} frame={frame}/>}
        </div>
      </div>
      {layers.name&&<div style={{fontFamily:font,fontSize:vertical?33:42,fontWeight:900,
        fontStyle:"italic",letterSpacing:1.5,paddingBottom:vertical?36:25}}>
        <span style={{color:lime}}>/</span> DOMINIQUE SOUCY
        <div style={{fontSize:vertical?19:23,fontWeight:700,color:"#ddd",letterSpacing:.5}}>
          EX-ATHLÈTE　/　ENTREPRENEUR　/　CITOYEN
        </div>
      </div>}
    </AbsoluteFill>
    {(!props.layers || layers.name)&&<div style={{position:"absolute",left:0,right:0,bottom:0,height:8,background:lime,
      boxShadow:`0 0 20px ${lime}`}}/>}
    <EditorialOverlay props={props}/>
  </AbsoluteFill>;
};

/**
 * The supplied DOM SOUCY 2s signature plays AFTER the last source-video frame.
 * It is an independent clip with its original AAC audio; the main video's
 * timeline, captions and sound never overlap it.
 */
export const Capsule:React.FC<HdCapsuleProps>=(props)=>{
  const fps=useVideoConfig().fps;
  const contentFrames=Math.max(1,Math.round((props.end-props.start)*fps));
  const outro=props.outroAsset||"";
  const outroFrames=outro?Math.round((props.outroDurationSeconds??2)*fps):0;
  return <AbsoluteFill style={{background:"#000"}}>
    <Sequence from={0} durationInFrames={contentFrames}>
      <CapsuleBody {...props}/>
    </Sequence>
    {outroFrames>0&&<Sequence from={contentFrames} durationInFrames={outroFrames}>
      <AbsoluteFill style={{background:"#000",alignItems:"center",justifyContent:"center"}}>
        <OffthreadVideo src={staticFile(outro)}
          volume={1} style={{width:"100%",height:"100%",objectFit:"contain"}}/>
      </AbsoluteFill>
    </Sequence>}
  </AbsoluteFill>;
};
