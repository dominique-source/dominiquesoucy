export const REEL_LOGO = "dom-soucy-media-bandeau.png";
export const REEL_SAFE_BOTTOM = .25;

export function reelSignatureLines(text: string) {
  const normalized = text.trim().toLocaleUpperCase().replace(/\s+/g, " ");
  const sentences = normalized.match(/^(.+?[.!?])\s+(.+)$/);
  const coaching = normalized.match(/^(ON NE COACH PAS DU BASKETBALL)[,;:]?\s+(ON COACH .+)$/);
  const words = normalized.split(" ").filter(Boolean);
  const split = sentences || coaching;
  const lead = split ? split[1] + (sentences ? "" : ".") : words.slice(0, Math.max(1, Math.floor(words.length / 2))).join(" ");
  const payoff = (split ? split[2] : words.slice(Math.max(1, Math.floor(words.length / 2))).join(" ")).split(" ").filter(Boolean);
  if (payoff.length < 5 && payoff.join(" ").length <= 27) return { lead, ribbon: [payoff.join(" ")].filter(Boolean) };

  const clause = payoff.indexOf("QUI");
  const breakAt = clause >= 2 && clause <= payoff.length - 2 ? clause : Math.ceil(payoff.length / 2);
  return { lead, ribbon: [payoff.slice(0, breakAt).join(" "), payoff.slice(breakAt).join(" ")].filter(Boolean) };
}

export const reelLeadSize = (line: string) => Math.min(175, 2380 / Math.max(8, line.length));
export const reelRibbonSize = (line: string, index: number) =>
  Math.min(index === 0 ? 145 : 110, (index === 0 ? 2360 : 2090) / Math.max(9, line.length));
