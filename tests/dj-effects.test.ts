import assert from "node:assert/strict";
import test from "node:test";
import { activeDjVisual, crossedDjSounds, djImageRect, type DjEvent } from "../lib/analysis/dj-effects";

const event = (kind: DjEvent["kind"], at: number, enabled = true): DjEvent =>
  ({ id: crypto.randomUUID(), kind, at, enabled });

test("DJ visuals follow the playhead, with the last triggered visual in front",()=>{
  const image=event("image",1);
  const flash=event("flash",1.2);
  const disabled=event("graffiti",1.23,false);
  const events=[image,flash,disabled,event("impact",1.1)];
  assert.equal(activeDjVisual(events,.99),undefined);
  assert.equal(activeDjVisual(events,1),image);
  assert.equal(activeDjVisual(events,1.24),flash);
  assert.equal(activeDjVisual(events,1.4),image);
  assert.equal(activeDjVisual(events,2),undefined);
});

test("DJ sound triggers once across each playback interval, including at frame zero",()=>{
  const first=event("impact",0);
  const other=event("woosh",2);
  const events=[first,other,event("piw",2,false),event("flash",2)];
  assert.deepEqual(crossedDjSounds(events,-.001,0),[first]);
  assert.deepEqual(crossedDjSounds(events,0,.02),[]);
  assert.deepEqual(crossedDjSounds(events,1.99,2.02),[other]);
  assert.deepEqual(crossedDjSounds(events,1,2.02),[]);
  assert.deepEqual(crossedDjSounds(events,2.02,1.99),[]);
});

test("DJ images keep their aspect ratio and leave the underlying video visible",()=>{
  assert.deepEqual(djImageRect(720,1280,1200,600),{x:162,y:541,width:396,height:198});
  assert.deepEqual(djImageRect(720,1280,1200,600,100),{x:0,y:460,width:720,height:360});
  assert.deepEqual(djImageRect(720,1280,720,1280,50),{x:180,y:320,width:360,height:640});
});

test("DJ placement is normalized and stays fully within the frame",()=>{
  assert.deepEqual(djImageRect(720,1280,720,1280,50,1,0),{x:360,y:0,width:360,height:640});
  assert.deepEqual(djImageRect(720,1280,720,1280,50,-1,2),{x:0,y:640,width:360,height:640});
});

test("the DJ bank exposes 35 recordings and legacy sounds", async()=>{
  const {djSounds,djVisuals,djKinds}=await import("../lib/analysis/dj-catalog");
  const {isDjSound}=await import("../lib/analysis/dj-effects");
  assert.equal(djSounds.length,55);
  assert.equal(djVisuals.length,32);
  assert.equal(new Set(djKinds).size,88);
  assert.ok(djSounds.every(isDjSound));
  assert.ok(djVisuals.every(kind=>!isDjSound(kind)));
  assert.ok(djVisuals.every(kind=>activeDjVisual([event(kind,1)],1.01)?.kind===kind));
  assert.ok(djSounds.every(kind=>crossedDjSounds([event(kind,1)],.99,1.01)[0]?.kind===kind));
});


test("editorial recording catalog has 35 unique bilingual sound names", async () => {
  const {djRealSoundBank,djRealSounds,djLegacySounds}=await import("../lib/analysis/dj-catalog");
  assert.equal(djRealSounds.length,35);
  assert.equal(new Set(djRealSounds.map(kind=>djRealSoundBank[kind].label[0])).size,35);
  assert.ok(djRealSounds.every(kind=>djRealSoundBank[kind].duration>0));
  assert.ok(djRealSounds.every(kind=>!djLegacySounds.some(legacy=>String(legacy)===kind)));
});


test("all 35 generated sounds are distinct, deterministic, audible and peak limited", async()=>{
 const {djRealSounds,djRealSoundBank}=await import("../lib/analysis/dj-catalog");
 const {generateDjSamples}=await import("../lib/analysis/dj-generated");
 const hashes=new Set<string>();
 for(const kind of djRealSounds){const rate=16000,a=generateDjSamples(kind,rate);assert.equal(a.length,rate*djRealSoundBank[kind].duration);let peak=0,energy=0;for(const v of a){assert.ok(Number.isFinite(v));peak=Math.max(peak,Math.abs(v));energy+=v*v;}assert.ok(peak>.2&&peak<.47);assert.ok(energy/a.length>1e-5);assert.equal(a[0],0);assert.equal(a.at(-1),0);const hash=Array.from(a.filter((_,i)=>i%733===0)).join(",");assert.ok(!hashes.has(hash));hashes.add(hash);assert.deepEqual(a,generateDjSamples(kind,rate));}
});


test("twelve graphic-only symbols are timed and included in the visual catalog",async()=>{
 const {djSymbols,djSymbolPaths,isDjSymbol}=await import("../lib/analysis/dj-symbols");
 const {djVisuals}=await import("../lib/analysis/dj-catalog");
 const {djDuration}=await import("../lib/analysis/dj-effects");
 assert.equal(djSymbols.length,12);
 for(const kind of djSymbols){assert.ok(isDjSymbol(kind)&&djVisuals.includes(kind));assert.ok(djSymbolPaths(kind).length>0);assert.equal(djDuration(kind),2);const e=event(kind,1);assert.equal(activeDjVisual([e],2.9),e);assert.equal(activeDjVisual([e],3),undefined);}
});
