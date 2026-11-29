export const djKinds = ["image", "headline", "graffiti", "flash", "impact", "woosh", "piw"] as const;
export type DjKind = typeof djKinds[number];
export type DjEvent = { id: string; at: number; kind: DjKind; enabled: boolean; asset?: string; text?: string };
export const djSounds = ["impact", "woosh", "piw"] as const;
export type DjSound = typeof djSounds[number];
export const isDjSound = (kind: DjKind): kind is DjSound => (djSounds as readonly DjKind[]).includes(kind);
export const djDuration = (kind: DjKind) => kind === "image" ? 1 : kind === "headline" ? 1.2 : kind === "graffiti" ? .7 : kind === "flash" ? .16 : .38;

export function activeDjVisual(events: readonly DjEvent[], time: number) {
  return events.reduce<DjEvent | undefined>((active, event) =>
    event.enabled && !isDjSound(event.kind) && time >= event.at && time < event.at + djDuration(event.kind) &&
    (!active || event.at >= active.at) ? event : active, undefined);
}

export function crossedDjSounds(events: readonly DjEvent[], previous: number, time: number) {
  if (time < previous || time - previous > .75) return [];
  return events.filter(event => event.enabled && isDjSound(event.kind) && event.at > previous && event.at <= time);
}

export function drawDjVisual(ctx: CanvasRenderingContext2D, width: number, height: number,
  event: DjEvent | undefined, image?: CanvasImageSource & { width: number; height: number }) {
  if (!event) return;
  ctx.save();
  if (event.kind === "image" && image) {
    const scale = Math.max(width / image.width, height / image.height);
    ctx.drawImage(image, (width-image.width*scale)/2, (height-image.height*scale)/2, image.width*scale, image.height*scale);
  } else if (event.kind === "headline" && event.text) {
    ctx.translate(width*.5,height*.46);
    ctx.rotate(-.055);
    ctx.font = `italic 900 ${Math.floor(width*.145)}px Impact, 'Arial Narrow', sans-serif`;
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.lineWidth=width*.017;ctx.strokeStyle="#0a0a0a";ctx.lineJoin="round";
    ctx.strokeText(event.text.toLocaleUpperCase(),0,0,width*.88);
    ctx.fillStyle="#ccff00";ctx.fillText(event.text.toLocaleUpperCase(),0,0,width*.88);
  } else if (event.kind === "graffiti") {
    ctx.scale(width/1000,height/1000);
    ctx.strokeStyle="#ccff00";ctx.lineWidth=15;ctx.lineCap="round";ctx.lineJoin="round";
    ctx.stroke(new Path2D("M145 610 Q237 696 388 615 Q440 581 484 525 M410 540 L493 516 L471 598 M801 355 L864 420 M866 347 L795 418"));
  } else if (event.kind === "flash") {
    ctx.fillStyle="#f4f4ef55";ctx.fillRect(0,0,width,height);
  }
  ctx.restore();
}

// Short, original synthesized accents. The same samples feed preview and MP4.
const buffers = new WeakMap<BaseAudioContext, Map<DjSound, AudioBuffer>>();
export function playDjSound(ctx: AudioContext, destination: AudioNode, kind: DjSound) {
  let cache = buffers.get(ctx);
  if (!cache) { cache = new Map(); buffers.set(ctx,cache); }
  let buffer = cache.get(kind);
  if (!buffer) {
    buffer = ctx.createBuffer(1,Math.ceil(ctx.sampleRate*djDuration(kind)),ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    let seed = 8279, low = 0;
    for (let i=0;i<samples.length;i++) {
      const t=i/ctx.sampleRate, p=i/samples.length;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      low=.84*low+.16*(seed/2147483648-1);
      samples[i]=kind==="impact" ? .36*Math.sin(2*Math.PI*(95*t-100*t*t))*Math.exp(-14*t)*Math.min(1,p*110)
        : kind==="woosh" ? .38*low*Math.sin(Math.PI*p)**2
        : .22*Math.sin(2*Math.PI*(970*t-1120*t*t))*Math.exp(-9*t)*Math.min(1,p*90);
    }
    cache.set(kind,buffer);
  }
  const source=ctx.createBufferSource();source.buffer=buffer;source.connect(destination);
  source.onended=()=>source.disconnect();
  source.start();
  return source;
}
