export const STORY_LIMIT = 30;
export const STORY_TIME_ZONE = "America/Toronto";
const HOUR = 3_600_000;
const SLOT_COUNT = 18;
const quebecDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: STORY_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

export type StorySlot = { at: string; mediaId: string; repeat?: boolean };
export type StoryDestination = "instagram" | "facebook" | "both";

// Store wall-clock strings to match the time shown in the publishing form.
export const quebecTime = (value: Date) => quebecDate.format(value).replace(" ", "T");

function quebecInstant(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return NaN;
  const wall = Date.parse(value + "Z");
  if (!Number.isFinite(wall)) return NaN;
  let instant = wall;
  for (let attempt = 0; attempt < 4; attempt++) {
    const difference = wall - Date.parse(quebecTime(new Date(instant)) + "Z");
    if (!difference) return instant;
    instant += difference;
  }
  return NaN;
}

export function suggestStoryStart(now = new Date()) {
  const soon = new Date(Math.ceil((now.getTime() + 15 * 60_000) / HOUR) * HOUR);
  const local = quebecTime(soon);
  const hour = Number(local.slice(11, 13));
  if (hour < 8) return local.slice(0, 10) + "T08:00";
  if (hour < 21) return local;
  return quebecTime(new Date(soon.getTime() + 8 * HOUR)).slice(0, 10) + "T08:00";
}

export function suggestStoryPlan(mediaIds: readonly string[], start: string, repeatInDaylight: boolean): StorySlot[] | null {
  const instant = quebecInstant(start);
  if (!Number.isFinite(instant)) return null;
  const slots: StorySlot[] = [];
  const night: string[] = [];
  let original = 0;
  let repeat = 0;
  for (let i = 0; i < SLOT_COUNT; i++) {
    const at = quebecTime(new Date(instant + i * 4 * HOUR));
    const hour = Number(at.slice(11, 13));
    const daylight = hour >= 8 && hour < 21;
    if (original < mediaIds.length) {
      const mediaId = mediaIds[original++];
      slots.push({ at, mediaId });
      if (!daylight) night.push(mediaId);
    } else if (repeatInDaylight && daylight && mediaIds.length) {
      const pool = night.length ? night : mediaIds;
      slots.push({ at, mediaId: pool[repeat++ % pool.length], repeat: true });
    }
  }
  return slots;
}
