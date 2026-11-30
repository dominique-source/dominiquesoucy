// Shared, transparent vector artwork for the console and video renderer.
type SymbolPath = { d: string; fill: string; stroke?: string; width?: number };
export const djSymbolBank = {
  symbolStop: { label: ["Arrêt","Stop"], paths: [{"d":"M31 4H69L96 31V69L69 96H31L4 69V31Z","fill":"#EF2020","stroke":"#fff","width":4},{"d":"M32 58V36Q32 29 39 33V48V25Q39 18 46 23V46V19Q50 11 55 19V46V26Q62 19 65 27V57L75 46Q85 42 81 53L67 77Q50 94 37 76Z","fill":"#fff"}] },
  symbolWarning: { label: ["Attention","Warning"], paths: [{"d":"M50 7Q53 4 56 10L96 83Q99 90 91 90H9Q1 90 5 83L44 10Q47 4 50 7Z","fill":"#FFD52B","stroke":"#111","width":3},{"d":"M50 29V56","fill":"none","stroke":"#111","width":10},{"d":"M50 71h.01","fill":"none","stroke":"#111","width":10}] },
  symbolBan: { label: ["Interdiction","Prohibited"], paths: [{"d":"M50 8A42 42 0 1 1 49.9 8Z","fill":"none","stroke":"#FF3030","width":11},{"d":"M21 21L79 79","fill":"none","stroke":"#FF3030","width":11}] },
  symbolCheck: { label: ["Validation","Check"], paths: [{"d":"M50 7A43 43 0 1 1 49.9 7Z","fill":"#58D64D"},{"d":"M25 49L43 68L76 32","fill":"none","stroke":"#111","width":10}] },
  symbolError: { label: ["Erreur","Error"], paths: [{"d":"M50 7A43 43 0 1 1 49.9 7Z","fill":"#FF3030"},{"d":"M33 33L67 67M67 33L33 67","fill":"none","stroke":"#fff","width":10}] },
  symbolQuestion: { label: ["Interrogation","Question"], paths: [{"d":"M50 7A43 43 0 1 1 49.9 7Z","fill":"#CCFF00"},{"d":"M34 34Q34 21 50 21Q67 21 67 35Q67 44 53 51L50 61","fill":"none","stroke":"#111","width":9},{"d":"M50 76h.01","fill":"none","stroke":"#111","width":10}] },
  symbolThumbUp: { label: ["Approbation","Thumbs up"], paths: [{"d":"M8 44H24V88H8Z","fill":"#fff","stroke":"#111","width":3},{"d":"M28 44L43 28L47 10Q60 5 62 22L60 39H83Q94 39 91 51L84 80Q82 88 71 88H28Z","fill":"#fff","stroke":"#111","width":3}] },
  symbolThumbDown: { label: ["Désapprobation","Thumbs down"], paths: [{"d":"M8 12H24V56H8Z","fill":"#fff","stroke":"#111","width":3},{"d":"M28 56L43 72L47 90Q60 95 62 78L60 61H83Q94 61 91 49L84 20Q82 12 71 12H28Z","fill":"#fff","stroke":"#111","width":3}] },
  symbolFlag: { label: ["Drapeau rouge","Red flag"], paths: [{"d":"M20 92V9","fill":"none","stroke":"#fff","width":7},{"d":"M23 12Q42 2 59 13Q75 24 91 13V59Q75 70 59 59Q42 48 23 59Z","fill":"#FF3030","stroke":"#A00000","width":2}] },
  symbolPause: { label: ["Pause","Pause"], paths: [{"d":"M50 7A43 43 0 1 1 49.9 7Z","fill":"#fff","stroke":"#111","width":3},{"d":"M33 28H44V72H33ZM56 28H67V72H56Z","fill":"#111"}] },
  symbolIdea: { label: ["Idée","Idea"], paths: [{"d":"M33 74V64Q12 48 22 28Q31 9 50 9Q70 9 79 28Q88 49 67 64V74Z","fill":"#FFD52B","stroke":"#111","width":3},{"d":"M35 81H65M40 90H60","fill":"none","stroke":"#fff","width":6},{"d":"M50 0V4M6 20L13 25M94 20L87 25M6 58L13 54M94 58L87 54","fill":"none","stroke":"#FFD52B","width":5}] },
  symbolLightning: { label: ["Éclair","Lightning"], paths: [{"d":"M54 3L15 55H46L36 97L87 36H56L69 3Z","fill":"#CCFF00","stroke":"#111","width":3}] },
} as const;
export type DjSymbol = keyof typeof djSymbolBank;
export const djSymbols = Object.keys(djSymbolBank) as DjSymbol[];
export const isDjSymbol = (kind:string):kind is DjSymbol => Object.hasOwn(djSymbolBank,kind);
export const djSymbolPaths = (kind:DjSymbol):readonly SymbolPath[] => djSymbolBank[kind].paths;
