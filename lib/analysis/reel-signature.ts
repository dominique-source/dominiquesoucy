export const REEL_LOGO = "dom-soucy-media-bandeau.png";
export const REEL_SAFE_BOTTOM = .25;

export const reelHeadlineLayout = {
  center: 800,
  titleBaseline: 352,
  titleSize: 405,
  titleWidth: 1290,
  subtitleBaseline: 563,
  subtitleSize: 192,
  subtitleWidth: 1210,
  rotation: -6,
  logo: { x: 508, y: 625, width: 584, height: 274 },
} as const;

export function reelSignatureLines(text: string) {
  const lines = text.toLocaleUpperCase().split(/\r?\n/).map(line => line.trim().replace(/\s+/g, " ")).filter(Boolean);
  if (lines.length > 1) return { title: lines[0], subtitle: lines.slice(1).join(" ") };
  const value = lines[0] ?? "";
  const separated = value.match(/^(.+?)\s+[—–:]\s+(.+)$/) ?? value.match(/^(.+?[.!?])\s+(.+)$/);
  if (separated) return { title: separated[1], subtitle: separated[2] };
  const levels = value.match(/^([DB]1 À D4)[: ]+(.+)$/);
  if (levels) return { title: levels[1], subtitle: levels[2] };
  const words = value.split(" ").filter(Boolean);
  const split = Math.ceil(words.length / 2);
  return { title: words.slice(0, split).join(" "), subtitle: words.slice(split).join(" ") };
}

export function reelFontSize(text: string, max: number, width: number) {
  return Math.min(max, (width * 2.4) / Math.max(1, text.length));
}

export function reelTextWidth(text: string, width: number) {
  return Math.min(width, Math.max(width * .42, text.length * width / 7));
}
