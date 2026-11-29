import React from "react";
import { reelLeadSize, reelRibbonSize, reelSignatureLines } from "./reel-signature";
import { reelGrainPath, reelStreetMarks } from "./reel-street-marks";

export function ReelSignatureArt({ text, logo }: { text: string; logo: string }) {
  const { lead, ribbon } = reelSignatureLines(text);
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
        position: "absolute", inset: "16% 9% auto", transform: "rotate(-8deg)",
        color: "#f4f4ef", textShadow: "0 .55cqw .2cqw #080808, 0 .8cqw 1.5cqw #080808", overflowWrap: "anywhere",
      }}>
        <div style={{ fontSize: `${reelLeadSize(lead) / 16}cqw` }}>{lead}</div>
      </div>
      {ribbon.length > 0 && <div style={{
        position: "absolute", top: "40%", left: "9%", width: "88%", minHeight: "31%",
        padding: "2% 4%", boxSizing: "border-box", transform: "rotate(-6deg)",
        clipPath: "polygon(0 13%, 7% 7%, 12% 12%, 23% 4%, 38% 8%, 51% 0, 73% 4%, 91% 0, 100% 5%, 98% 39%, 100% 59%, 98% 92%, 87% 89%, 77% 98%, 55% 93%, 41% 100%, 24% 94%, 12% 100%, 0 91%, 2% 60%)",
        background: "repeating-linear-gradient(112deg, transparent 0 9%, #f4ff4629 11%, transparent 14% 19%), #ccff00", color: "#0a0a0a",
        display: "grid", alignContent: "center", gap: ".3cqw",
      }}>{ribbon.map((line, index) => <div key={index} style={{
        fontSize: `${reelRibbonSize(line, index) / 16}cqw`, whiteSpace: "nowrap",
      }}>{line}</div>)}</div>}
      {/* The supplied mark retains its original proportions and colors. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} alt="Dom Soucy Média" style={{
        position: "absolute", width: "27%", bottom: "0", right: "5%", objectFit: "contain",
      }}/>
    </div>
  </div>;
}
