import assert from "node:assert/strict";
import test from "node:test";
import { suggestStoryPlan, suggestStoryStart } from "../lib/studio/story-plan";

test("three days yields eighteen slots, with excess media available for reserve", () => {
  const ids = Array.from({ length: 30 }, (_, index) => String(index));
  const slots = suggestStoryPlan(ids, "2026-11-30T08:00", false);
  assert.ok(slots);
  assert.equal(slots.length, 18);
  assert.equal(slots[0].at, "2026-11-30T08:00");
  assert.equal(slots[17].at, "2026-12-03T04:00");
  assert.deepEqual(slots.map(slot => slot.mediaId), ids.slice(0, 18));
});

test("optional repeats fill daytime gaps with stories originally planned overnight", () => {
  const slots = suggestStoryPlan(["overnight"], "2026-12-01T00:00", true);
  assert.ok(slots);
  assert.deepEqual(slots[0], { at: "2026-12-01T00:00", mediaId: "overnight" });
  assert.deepEqual(slots[1], { at: "2026-12-01T08:00", mediaId: "overnight", repeat: true });
  assert.ok(slots.slice(1).every(slot => slot.repeat && Number(slot.at.slice(11, 13)) >= 8));
  assert.equal(suggestStoryPlan(["overnight"], "2026-12-01T00:00", false)?.length, 1);
});

test("Québec schedule handles a DST gap and suggests a future daytime start", () => {
  assert.equal(suggestStoryPlan(["1"], "2026-03-08T02:30", false), null);
  assert.equal(suggestStoryStart(new Date("2026-11-30T02:20:00Z")), "2026-11-30T08:00");
  const slots = suggestStoryPlan(["1", "2"], "2026-03-08T00:00", false);
  assert.equal(slots?.[1].at, "2026-03-08T05:00");
});
