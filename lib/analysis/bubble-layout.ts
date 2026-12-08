export type BubbleLayout = { x: number; y: number; width: number; size: number; textSize?: number; portraitWidth?: number };
export type BubbleFormat = "16:9" | "9:16" | "1:1";

export function defaultBubbleLayout(format: BubbleFormat): BubbleLayout {
  return format === "16:9"
    ? { x: 25, y: 73, width: 100, size: 100 }
    : { x: 50, y: 68, width: 100, size: 100 };
}

export function bubbleBounds(layout: BubbleLayout, format: BubbleFormat, aspect: number) {
  const frameAspect = format === "16:9" ? 16 / 9 : format === "9:16" ? 9 / 16 : 1;
  const baseWidth = format === "16:9" ? 0.43 : format === "9:16" ? 0.86 : 0.68;
  const w = Math.min(0.98, 0.98 * aspect / frameAspect, baseWidth * layout.width * layout.size / 10000);
  const h = w * frameAspect / aspect;
  const clamp = (value: number, half: number) => Math.max(half + .01, Math.min(1 - half - .01, value / 100)) - half;
  return { x: clamp(layout.x, w / 2), y: clamp(layout.y, h / 2), w, h };
}
