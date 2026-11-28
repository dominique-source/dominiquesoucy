export const REEL_LOGO = "dom-soucy-media-bandeau.png";
export const REEL_SAFE_BOTTOM = .25;

export function reelSignatureLines(text: string) {
  const words = text.trim().toLocaleUpperCase().split(/\s+/).filter(Boolean);
  const leadCount = Math.max(1, Math.ceil(words.length / 4));
  const middleCount = words.length > 4 ? Math.floor(words.length / 4) : 0;
  return {
    lead: words.slice(0, leadCount).join(" "),
    middle: words.slice(leadCount, leadCount + middleCount).join(" "),
    ribbon: words.slice(leadCount + middleCount).join(" "),
  };
}
