const lime = "#ccff00";

// Coordinates match the 1600 × 900 transparent Reel plate.
export const reelStreetMarks = [
  { color: lime, opacity: .97, path: "M29 456 C35 503 64 550 149 565 M111 532 Q131 549 154 565 L108 581", width: 12 },
  { color: lime, opacity: .9, path: "M108 372 L170 354 L302 321 L259 347 L143 383 Z M130 397 L219 367 L278 361 L226 385 Z" },
] as const;

export const reelGrainPath = Array.from({ length: 90 }, (_, i) => {
  const x = i % 15, y = Math.floor(i / 15);
  const radius = 1 + ((x * 7 + y * 11) % 5) * .42;
  return [ [1135 + x * 23 + (y % 2) * 7, 92 + y * 21],
    [60 + x * 14 + (y % 2) * 5, 360 + y * 17] ].map(([cx, cy]) =>
      `M${cx - radius} ${cy}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 -${radius * 2} 0`).join(" ");
}).join(" ");
