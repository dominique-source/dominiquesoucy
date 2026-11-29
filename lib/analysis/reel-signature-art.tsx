import React from "react";
import { reelSignatureLines } from "./reel-signature";

export function ReelSignatureArt({ text, logo }: { text: string; logo: string }) {
  const { lines, size } = reelSignatureLines(text);
  if (!lines.length) return null;
  return <div style={{ containerType: "inline-size", width: "100%" }}>
    <div style={{ width: "100%", aspectRatio: "16/9", position: "relative" }}>
      <div style={{
        position: "absolute", inset: "8% 4% 18%", display: "grid", placeContent: "center",
        border: "1px solid #ccff0099", borderRadius: "3cqw",
        boxShadow: "0 .6cqw 2cqw #0009, inset .2cqw .2cqw #f4f4ef66",
        background: "linear-gradient(125deg,#242625f5,#0a0a0afb 62%,#27340ef7)",
        textAlign: "center", color: "#f4f4ef", font: `italic 900 ${size / 16}cqw/1.04 "Barlow Condensed",Impact,"Arial Narrow",sans-serif`,
        paddingInline: "4%", overflow: "hidden",
      }}>{lines.map((line, index) => <div key={index} style={{
        color: index >= Math.ceil(lines.length / 2) || lines.length === 1 ? "#ccff00" : "#f4f4ef",
        overflowWrap: "anywhere",
      }}>{line}</div>)}</div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} alt="Dom Soucy Média" style={{
        position: "absolute", width: "24%", bottom: "0", right: "8%", objectFit: "contain",
      }}/>
    </div>
  </div>;
}
