import React from "react";
import { reelSignatureLines } from "./reel-signature";
import { reelGrainPath, reelStreetMarks } from "./reel-street-marks";

export function ReelSignatureArt({ text, logo }: { text: string; logo: string }) {
  const { lead, middle, ribbon } = reelSignatureLines(text);
  return <div style={{ containerType: "inline-size", width: "100%" }}>
    <div style={{
      width: "100%", aspectRatio: "16/9", position: "relative", isolation: "isolate",
      fontFamily: 'Impact, "Arial Narrow", sans-serif', fontStyle: "italic",
      textAlign: "center", lineHeight: .95, fontWeight: 900,
    }}>
      <svg viewBox="0 0 1600 900" aria-hidden="true"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}>
        <path d={reelGrainPath} fill="#f4f4ef" opacity={.55}/>
        {reelStreetMarks.map(mark => <path key={mark.path} d={mark.path}
          fill={"width" in mark ? "none" : mark.color}
          stroke={"width" in mark ? mark.color : "none"}
          strokeWidth={"width" in mark ? mark.width : undefined}
          strokeLinecap="round" strokeLinejoin="round" opacity={mark.opacity}/>)}
      </svg>
      <div style={{
        position: "absolute", inset: "4% 7% auto", transform: "rotate(-8deg)",
        color: "#f4f4ef", textShadow: "0 .55cqw .2cqw #080808, 0 .8cqw 1.5cqw #080808", overflowWrap: "anywhere",
      }}>
        <div style={{ fontSize: `${Math.min(24, 173 / Math.max(6, lead.length))}cqw` }}>{lead}</div>
        {middle && <div style={{ fontSize: `${Math.min(10, 115 / Math.max(6, middle.length))}cqw` }}>{middle}</div>}
      </div>
      {ribbon && <div style={{
        position: "absolute", top: "53%", left: "3%", width: "94%", minHeight: "20%",
        padding: "2% 3%", boxSizing: "border-box", transform: "rotate(-6deg)",
        clipPath: "polygon(0 13%, 7% 7%, 12% 12%, 23% 4%, 38% 8%, 51% 0, 73% 4%, 91% 0, 100% 5%, 98% 39%, 100% 59%, 98% 92%, 87% 89%, 77% 98%, 55% 93%, 41% 100%, 24% 94%, 12% 100%, 0 91%, 2% 60%)",
        background: "repeating-linear-gradient(112deg, transparent 0 9%, #f4ff4629 11%, transparent 14% 19%), #ccff00", color: "#0a0a0a",
        fontSize: `${Math.min(9.5, 155 / Math.max(12, ribbon.length))}cqw`,
      }}>{ribbon}</div>}
      {/* The supplied mark retains its original proportions and colors. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} alt="Dom Soucy Média" style={{
        position: "absolute", width: "32%", bottom: "0", right: "5%", objectFit: "contain",
      }}/>
    </div>
  </div>;
}
