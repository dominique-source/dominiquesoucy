import test from "node:test";
import assert from "node:assert/strict";
import { automaticCapsuleEffects, capsuleEffectFrame, type CapsuleEffect } from "../lib/analysis/capsule-effects";

const effect = (kind: CapsuleEffect["kind"], at: number, options?: Partial<CapsuleEffect>): CapsuleEffect =>
  ({ id: crypto.randomUUID(), kind, at, enabled: true, ...options });

test("framing changes remain editable and progressive moves interpolate from the previous framing", () => {
  const effects = [effect("zoom-in-slow", 2), effect("zoom-out-slow", 4), effect("pan", 6, { direction: "right" }), effect("reset", 8)];
  assert.equal(capsuleEffectFrame(effects, 2).zoom, 1);
  assert.ok(capsuleEffectFrame(effects, 2.5).zoom > 1);
  assert.equal(capsuleEffectFrame(effects, 3).zoom, 1.23);
  assert.equal(capsuleEffectFrame(effects, 5).zoom, 1);
  assert.equal(capsuleEffectFrame(effects, 6).shift, .085);
  assert.equal(capsuleEffectFrame(effects, 8).shift, 0);
  assert.equal(capsuleEffectFrame([{ ...effects[0], enabled: false }], 3).zoom, 1);
  assert.equal(capsuleEffectFrame([effect("zoom-in", 1)], 1).zoom, 1.23);
});

test("manual text, contrast and freeze play only within their active windows", () => {
  const freeze = effect("freeze", 4);
  const effects = [effect("text", 1, { text: "Mot clé" }), effect("contrast", 4, { text: "Sport", secondText: "Jeunes" }), freeze];
  assert.equal(capsuleEffectFrame(effects, 1).text, "Mot clé");
  assert.equal(capsuleEffectFrame(effects, 3).text, "");
  assert.equal(capsuleEffectFrame(effects, 4.1).freeze?.id, freeze.id);
  assert.equal(capsuleEffectFrame(effects, 4.5).freeze, undefined);
  assert.equal(capsuleEffectFrame(effects, 5.4).text, "Sport");
  assert.equal(capsuleEffectFrame(effects, 5.5).text, "Jeunes");
  assert.equal(capsuleEffectFrame(effects, 7).text, "");
});

test("automatic cuts are stable, local to the clip and individually reversible", () => {
  const words = [{ word: "Fin.", start: 105.4 }];
  const effects = automaticCapsuleEffects(101, 121, words, 1);
  assert.equal(effects[0].at, 3.4);
  assert.deepEqual(effects, automaticCapsuleEffects(101, 121, words, 1));
  assert.ok(effects.length >= 5);
  assert.ok(effects.every(item => item.at >= 0 && item.at < 20));
  assert.ok(capsuleEffectFrame(effects, 3.5).zoom > 1);
  assert.equal(capsuleEffectFrame(effects.map((item, i) => i === 0 ? { ...item, enabled: false } : item), 3.5).zoom, 1);
  assert.deepEqual(automaticCapsuleEffects(0, 0, [], 0), []);
});
