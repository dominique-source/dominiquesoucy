import React from "react";
import { reelSignatureLines } from "./reel-signature";

export function ReelSignatureArt({ text, logo }: { text: string; logo: string }) {
  const { lead, middle, ribbon } = reelSignatureLines(text);
  return <div style={{ containerType: "inline-size", width: "100%" }}>
    <div style={{
      width: "100%", aspectRatio: "16/9", position: "relative", isolation: "isolate",
      fontFamily: 'Impact, "Arial Narrow", sans-serif', fontStyle: "italic",
      textAlign: "center", lineHeight: .95, fontWeight: 900,
    }}>
      <div style={{
        position: "absolute", inset: "9% 7% auto", transform: "rotate(-6deg)",
        color: "#f4f4ef", textShadow: "0 .45cqw 1.5cqw #080808", overflowWrap: "anywhere",
      }}>
        <div style={{ fontSize: `${Math.min(20, 135 / Math.max(6, lead.length))}cqw` }}>{lead}</div>
        {middle && <div style={{ fontSize: `${Math.min(10, 115 / Math.max(6, middle.length))}cqw` }}>{middle}</div>}
      </div>
      <div aria-hidden="true" style={{
        position: "absolute", top: "18%", left: "3%", color: "#ccff00",
        fontFamily: "cursive", fontSize: "10cqw", transform: "rotate(-18deg)",
      }}>↗</div>
      {ribbon && <div style={{
        position: "absolute", top: "53%", left: "3%", width: "94%", minHeight: "20%",
        padding: "2% 3%", boxSizing: "border-box", transform: "rotate(-6deg)",
        clipPath: "polygon(1% 6%, 100% 0, 98% 90%, 0 100%)",
        background: "#ccff00", color: "#0a0a0a",
        fontSize: `${Math.min(9.5, 155 / Math.max(12, ribbon.length))}cqw`,
      }}>{ribbon}</div>}
      {/* The supplied mark retains its original proportions and colors. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} alt="Dom Soucy Média" style={{
        position: "absolute", width: "27%", bottom: "0", right: "8%", objectFit: "contain",
      }}/>
    </div>
  </div>;
}
