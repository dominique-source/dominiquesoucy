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
        position: "absolute", inset: "6% 6% auto", transform: "rotate(-6deg)",
        color: "#f4f4ef", textShadow: "0 .55cqw .2cqw #080808, 0 .8cqw 1.5cqw #080808", overflowWrap: "anywhere",
      }}>
        <div style={{ fontSize: `${Math.min(22, 154 / Math.max(6, lead.length))}cqw` }}>{lead}</div>
        {middle && <div style={{ fontSize: `${Math.min(10, 115 / Math.max(6, middle.length))}cqw` }}>{middle}</div>}
      </div>
      <div aria-hidden="true" style={{
        position: "absolute", top: "18%", left: "3%", color: "#ccff00",
        fontFamily: "cursive", fontSize: "10cqw", transform: "rotate(-18deg)",
      }}>↗</div>
      <div aria-hidden="true" style={{
        position: "absolute", width: "29%", height: "3%", left: "5%", top: "51%",
        background: "#ccff00", transform: "rotate(-11deg)",
        clipPath: "polygon(0 70%, 32% 24%, 100% 0, 83% 48%, 13% 100%)",
      }}/>
      {ribbon && <div style={{
        position: "absolute", top: "53%", left: "3%", width: "94%", minHeight: "20%",
        padding: "2% 3%", boxSizing: "border-box", transform: "rotate(-6deg)",
        clipPath: "polygon(0 13%, 7% 7%, 12% 12%, 23% 4%, 38% 8%, 51% 0, 73% 4%, 91% 0, 100% 5%, 98% 39%, 100% 59%, 98% 92%, 87% 89%, 77% 98%, 55% 93%, 41% 100%, 24% 94%, 12% 100%, 0 91%, 2% 60%)",
        background: "#ccff00", color: "#0a0a0a",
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
