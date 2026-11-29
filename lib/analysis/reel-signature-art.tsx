import React from "react";
import { reelFontSize, reelHeadlineLayout as layout, reelSignatureLines, reelTextWidth } from "./reel-signature";
import { reelBrush, reelStreetMarks } from "./reel-street-marks";

export function ReelSignatureArt({ text, logo }: { text: string; logo: string }) {
  const { title, subtitle } = reelSignatureLines(text);
  if (!title) return null;
  return <svg viewBox="0 0 1600 900" role="img" aria-label={text}
    style={{ display: "block", width: "100%", height: "auto" }}>
    <g transform={`rotate(${layout.rotation} 800 440)`} fontStyle="italic" fontWeight={900}
      style={{ fontFamily: 'var(--font-display), "Barlow Condensed", Impact, "Arial Narrow", sans-serif' }}>
      <text x={layout.center} y={layout.titleBaseline} textAnchor="middle" fill="#f4f4ef"
        fontSize={reelFontSize(title, layout.titleSize, layout.titleWidth)}
        textLength={reelTextWidth(title, layout.titleWidth)} lengthAdjust="spacingAndGlyphs"
        stroke="#0a0a0a" strokeWidth={13} paintOrder="stroke">{title}</text>
      {!!subtitle && <>
        {reelBrush.map(mark => <path key={mark.color} d={mark.path} fill={mark.color}/>)}
        <text x={layout.center} y={layout.subtitleBaseline} textAnchor="middle" fill="#0a0a0a"
          fontSize={reelFontSize(subtitle, layout.subtitleSize, layout.subtitleWidth)}
          textLength={reelTextWidth(subtitle, layout.subtitleWidth)} lengthAdjust="spacingAndGlyphs">{subtitle}</text>
      </>}
    </g>
    <g aria-hidden="true">
      {reelStreetMarks.map(mark => <path key={mark.path} d={mark.path}
        fill={"width" in mark ? "none" : mark.color}
        stroke={"width" in mark ? mark.color : "none"}
        strokeWidth={"width" in mark ? mark.width : undefined} strokeLinecap="round" strokeLinejoin="round"/>)}
      <image href={logo} {...layout.logo} preserveAspectRatio="xMidYMid meet"/>
    </g>
  </svg>;
}
