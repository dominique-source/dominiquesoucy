export type CaptionWord = {
  text: string;
  start: number | null;
  end: number | null;
  status: "aligned" | "unmatched" | "punctuation" | "manual";
};
export type CaptionResult = {
  id: string;
  transcript: string;
  duration: number;
  profile: string;
  words: CaptionWord[];
  textGrid: string;
  waveform?: number[];
  segments?: number;
  failedSegments?: number;
};
export type CaptionSettings = {
  count: number; dynamic: boolean; uppercase: boolean; punctuation: boolean;
  min: number; max: number; pause: number; offset: number;
};
export type CaptionCue = { start: number; end: number; text: string };

export function captionCues(result: CaptionResult, settings: CaptionSettings): CaptionCue[] {
  const cues: CaptionCue[] = [];
  const max = Math.max(100, settings.max);
  const min = Math.min(settings.min, max);
  let group: CaptionWord[] = [];
  let groupLimit = settings.count;
  const flush = () => {
    if (!group.length) return;
    const first = group[0].start!;
    const last = group.at(-1)!.end!;
    let line = group.map(word => word.text).join(" ");
    if (!settings.punctuation) line = line.replace(/\p{P}/gu, "");
    if (settings.uppercase) line = line.toLocaleUpperCase(result.profile);
    const start = Math.max(0, first + settings.offset);
    const end = last + settings.offset;
    if (line.trim() && end > start) cues.push({start, end, text:line});
    group = [];
  };

  result.words.forEach((word, index) => {
    if (word.status === "punctuation") {
      if (settings.punctuation && group.length) {
        const last = group.at(-1)!;
        group[group.length - 1] = {...last, text: last.text + word.text};
      }
      return;
    }
    if (word.start === null || word.end === null) { flush(); return; }
    const previous = group.at(-1);
    if (previous && (
      group.length >= groupLimit ||
      word.start - previous.end! >= settings.pause ||
      word.end - group[0].start! > max ||
      (group.length > 1 && previous.end! - group[0].start! >= min && /[.!?…]$/u.test(previous.text))
    )) flush();
    if (!group.length && settings.dynamic) {
      const window = result.words.slice(index, index + 12)
        .filter(item => item.start !== null && item.start < word.start! + 1500);
      groupLimit = Math.max(1, Math.min(settings.count, Math.round(window.length / 2)));
    }
    group.push(word);
  });
  flush();
  return cues.map((cue, index) => {
    const limit = cues[index + 1]?.start ?? result.duration + settings.offset;
    // Respect speech and never make adjacent cues overlap to meet the target.
    return {...cue, end: Math.max(cue.end, Math.min(cue.start + min, limit))};
  });
}

export function captionTime(milliseconds: number, separator = ".") {
  const ms = Math.max(0, Math.round(milliseconds));
  const parts = [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60];
  return parts.map(n => String(n).padStart(2, "0")).join(":") + separator + String(ms % 1000).padStart(3, "0");
}

export function subtitleFile(cues: CaptionCue[], vtt: boolean) {
  const separator = vtt ? "." : ",";
  const body = cues.map((cue, index) =>
    `${vtt ? "" : index + 1 + "\n"}${captionTime(cue.start, separator)} --> ${captionTime(cue.end, separator)}\n${cue.text}`
  ).join("\n\n");
  return (vtt ? "WEBVTT\n\n" : "") + body + "\n";
}

export function correctedTextGrid(result: CaptionResult) {
  const intervals: Array<[number, number, string]> = [];
  let cursor = 0;
  for (const word of result.words) {
    if (word.start === null || word.end === null) continue;
    if (cursor < word.start) intervals.push([cursor, word.start, ""]);
    intervals.push([word.start, word.end, word.text]);
    cursor = word.end;
  }
  if (cursor < result.duration) intervals.push([cursor,result.duration,""]);
  const seconds = (ms: number) => (ms / 1000).toFixed(3);
  const duration = seconds(result.duration);
  return [
    'File type = "ooTextFile"', 'Object class = "TextGrid"', "",
    "xmin = 0", `xmax = ${duration}`, "tiers? <exists>", "size = 1", "item []:",
    '    item [1]:', '        class = "IntervalTier"', '        name = "words"',
    "        xmin = 0", `        xmax = ${duration}`, `        intervals: size = ${intervals.length}`,
    ...intervals.flatMap(([start,end,word], index)=>[
      `        intervals [${index+1}]:`,
      `            xmin = ${seconds(start)}`, `            xmax = ${seconds(end)}`,
      `            text = "${word.replaceAll('"','""')}"`,
    ]),
    "",
  ].join("\n");
}

export function transcriptSrt(words: readonly {word: string; start: number; end: number}[]) {
  const cues: CaptionCue[] = [];
  let current: CaptionCue | undefined;
  for (const entry of words) {
    const start = Math.round(entry.start * 1000);
    const end = Math.round(entry.end * 1000);
    if (!entry.word.trim() || !Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) continue;
    if (!current || ((start - current.end > 1000 || end - current.start > 24000) && start >= current.end)) {
      current = {start, end, text: entry.word};
      cues.push(current);
    } else {
      current.end = Math.max(end, current.end);
      current.text += " " + entry.word;
    }
  }
  return cues.length ? subtitleFile(cues, false) : "";
}
