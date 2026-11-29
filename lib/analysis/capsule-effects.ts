export const capsuleEffectKinds = [
  "zoom-in", "zoom-in-slow", "reset", "zoom-out-slow", "pan", "text", "contrast", "freeze",
] as const;

export type CapsuleEffect = {
  id: string;
  kind: typeof capsuleEffectKinds[number];
  at: number;
  enabled: boolean;
  text?: string;
  secondText?: string;
  direction?: "left" | "right";
};

const framingKinds = new Set<CapsuleEffect["kind"]>(["zoom-in", "zoom-in-slow", "reset", "zoom-out-slow", "pan"]);
const normal = { zoom: 1, shift: 0 };

export function capsuleEffectFrame(effects: readonly CapsuleEffect[], time: number) {
  const active = effects.filter(effect => effect.enabled && effect.at <= time).sort((a, b) => a.at - b.at);
  let from = normal;
  let target = normal;
  let began = 0;
  let ramp = 0;
  const framingAt = (at: number) => {
    const progress = ramp ? Math.min(1, (at - began) / ramp) : 1;
    return {
      zoom: from.zoom + (target.zoom - from.zoom) * progress,
      shift: from.shift + (target.shift - from.shift) * progress,
    };
  };
  let text = "";
  let freeze: CapsuleEffect | undefined;
  for (const effect of active) {
    const elapsed = time - effect.at;
    if (framingKinds.has(effect.kind)) {
      from = framingAt(effect.at);
      target = effect.kind === "pan" ? { zoom: 1.22, shift: effect.direction === "right" ? .085 : -.085 }
        : effect.kind === "reset" || effect.kind === "zoom-out-slow" ? normal
        : { zoom: 1.23, shift: 0 };
      began = effect.at;
      ramp = effect.kind === "zoom-in-slow" || effect.kind === "zoom-out-slow" ? 1 : 0;
    }
    if (effect.kind === "text" && elapsed < 1.8) text = effect.text?.trim() || "";
    if (effect.kind === "contrast" && elapsed < 3) {
      text = (elapsed < 1.5 ? effect.text : effect.secondText)?.trim() || "";
    }
    if (effect.kind === "freeze" && elapsed < .35) freeze = effect;
  }
  return { ...framingAt(time), text, freeze };
}

export function automaticCapsuleEffects(
  start: number,
  end: number,
  words: readonly { word: string; start: number }[],
  audioOffset: number,
): CapsuleEffect[] {
  const duration = end - start;
  if (!Number.isFinite(duration) || duration < 2 || duration > 600) return [];
  const cues = words.flatMap(word => {
    const at = word.start - audioOffset - start;
    return at > 0 && at < duration && /[.!?…]$/.test(word.word.trim()) ? [at] : [];
  });
  const effects: CapsuleEffect[] = [];
  const add = (kind: CapsuleEffect["kind"], at: number) => {
    const serial = (effects.length + 1).toString(16).padStart(12, "0");
    effects.push({ id: `dea00000-0000-4000-8000-${serial}`, kind, enabled: true, at });
  };
  const spacing = Math.max(5.5, duration / 30);
  for (let beat = Math.min(3, duration / 3); beat <= duration - 1; beat += spacing) {
    const nearest = cues.reduce((best, cue) => Math.abs(cue - beat) < Math.abs(best - beat) ? cue : best, Infinity);
    const at = Math.round((Math.abs(nearest - beat) <= .8 ? nearest : beat) * 10) / 10;
    if (at >= duration - .6) break;
    add(effects.length % 4 === 0 ? "zoom-in" : "zoom-in-slow", at);
    if (at + 2.3 < duration - .35) add(effects.length % 4 === 1 ? "reset" : "zoom-out-slow", Math.round((at + 2.3) * 10) / 10);
  }
  return effects;
}
