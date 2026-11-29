const lime = "#ccff00";

// Coordinates match the 1600 × 900 transparent Reel plate.
export const reelStreetMarks = [
  { color: lime, opacity: .95, path: "M58 145 Q84 159 105 185 M103 139 L61 186 M64 237 C82 195 155 198 153 234 C151 265 84 283 67 257 C61 249 61 242 64 237 M142 210 C166 160 226 113 308 102 M266 88 L311 100 L278 132", width: 10 },
  { color: lime, opacity: .92, path: "M1462 491 L1490 529 M1498 486 L1457 531 M1496 473 Q1554 421 1534 329 M1507 355 L1534 325 L1556 354", width: 9 },
  { color: lime, opacity: .97, path: "M69 506 L128 480 L215 463 L367 425 L496 406 L436 431 L286 468 L179 502 L89 529 L107 512 Z M101 541 L175 510 L282 477 L370 456 L332 477 L235 504 L143 540 L91 548 Z" },
  { color: "#f4f4ef", opacity: .92, path: "M494 773 Q580 735 684 707 Q594 742 532 791 Q613 756 733 743 M561 790 L690 758", width: 8 },
] as const;

export const reelGrainPath = Array.from({ length: 90 }, (_, i) => {
  const x = i % 15, y = Math.floor(i / 15);
  const radius = 1 + ((x * 7 + y * 11) % 5) * .42;
  return [ [1135 + x * 23 + (y % 2) * 7, 92 + y * 21],
    [60 + x * 14 + (y % 2) * 5, 360 + y * 17] ].map(([cx, cy]) =>
      `M${cx - radius} ${cy}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 -${radius * 2} 0`).join(" ");
}).join(" ");
