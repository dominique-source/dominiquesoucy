export const REEL_LOGO = "dom-soucy-media-bandeau.png";
export const REEL_SAFE_BOTTOM = .25;

export function reelSignatureLines(text: string) {
  const words = text.trim().toLocaleUpperCase().split(/\s+/).filter(Boolean);
  const count = Math.max(1, Math.ceil(words.join(" ").length / 25));
  const lines: string[] = [];
  while (words.length) {
    const remaining = Math.max(1, count - lines.length);
    const target = words.join(" ").length / remaining;
    let line = words.shift()!;
    while (words.length >= remaining && Math.abs(line.length + 1 + words[0].length - target) <= Math.abs(line.length - target)) {
      line += " " + words.shift();
    }
    lines.push(line);
  }
  const longest = Math.max(1, ...lines.map(line => line.length));
  return { lines, size: Math.min(174, 530 / Math.max(1, lines.length), 2100 / longest) };
}
