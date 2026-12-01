import { djKinds, djSoundBank, djRealSoundBank, isDjRealSound, type DjSound, type DjVisual } from "./dj-catalog";
import recordings from "./dj-recordings.json";
import { isDjSymbol, djSymbolPaths } from "./dj-symbols";
export { djKinds } from "./dj-catalog";
export type DjKind = typeof djKinds[number];
export const DEFAULT_DJ_SOUND_VOLUME = .25;
export type DjEvent = { volume?: number; id: string; at: number; kind: DjKind; enabled: boolean; asset?: string; text?: string; imageSize?: number; imageX?: number; imageY?: number };
export type DjPlacement = Pick<DjEvent, "imageSize" | "imageX" | "imageY">;
export const isDjSound = (kind: DjKind): kind is DjSound => Object.hasOwn(djSoundBank,kind);
export const djDuration = (kind: DjKind) => kind === "image" ? 1 : kind === "headline" ? 1.2 : kind === "flash" ? .12 : isDjSymbol(kind) ? 2 : isDjRealSound(kind) ? djRealSoundBank[kind].duration : isDjSound(kind) ? .38 : .7;

export function activeDjVisual(events: readonly DjEvent[], time: number) {
  return events.reduce<DjEvent | undefined>((active, event) =>
    event.enabled && !isDjSound(event.kind) && time >= event.at && time < event.at + djDuration(event.kind) &&
    (!active || event.at >= active.at) ? event : active, undefined);
}

export function crossedDjSounds(events: readonly DjEvent[], previous: number, time: number) {
  if (time < previous || time - previous > .75) return [];
  return events.filter(event => event.enabled && isDjSound(event.kind) && event.at > previous && event.at <= time);
}

export const DEFAULT_DJ_IMAGE_SIZE = 55;

export function djImageRect(width: number, height: number, imageWidth: number, imageHeight: number, size = DEFAULT_DJ_IMAGE_SIZE, x = .5, y = .5) {
  const scale = Math.min(width / imageWidth, height / imageHeight) * Math.min(100, Math.max(15, size)) / 100;
  const w = imageWidth * scale, h = imageHeight * scale;
  return { x: (width - w) * Math.min(1, Math.max(0, x)), y: (height - h) * Math.min(1, Math.max(0, y)), width: w, height: h };
}

const strokes:Partial<Record<DjVisual,string>>={
  line:"M82 550 Q404 506 925 442",
  underline:"M210 730 Q466 698 804 721 M246 752 Q521 713 741 743",
  circle:"M715 429 C722 251 288 228 251 434 C211 641 642 680 732 479",
  cross:"M180 264 L329 405 M334 256 L181 410 M670 615 L820 751 M821 603 L677 757",
  arrows:"M145 692 Q253 599 422 527 M334 527 L429 524 L392 606 M855 320 Q749 392 609 461 M704 462 L603 464 L645 389",
  corners:"M122 330 V172 H301 M698 172 H879 V330 M879 670 V829 H698 M301 829 H122 V670",
  burst:"M485 140 L500 273 M798 232 L708 334 M926 482 L797 499 M791 767 L714 671 M492 884 L493 749 M189 763 L291 677 M66 489 L213 503 M214 237 L292 332",
  speed:"M54 328 L302 255 M70 411 L231 365 M704 640 L953 562 M779 685 L951 638",
  brackets:"M251 300 H163 V690 H251 M745 300 H837 V690 H745",
  scratch:"M222 685 L418 378 M418 702 L580 357 M582 701 L750 366",
  crown:"M348 330 L327 209 L426 270 L500 164 L568 270 L672 208 L646 331 Z",
  energy:"M559 210 L368 511 H503 L446 776 L660 455 H518 Z",
  frame:"M125 134 L878 147 L867 866 L132 859 Z",
  stamp:"M282 412 L689 336 L732 582 L323 662 Z M399 505 L488 555 L620 432",
};

export function drawDjVisual(ctx: CanvasRenderingContext2D, width: number, height: number,
  event: DjEvent | undefined, image?: CanvasImageSource & { width: number; height: number }) {
  if (!event) return;
  ctx.save();
  if (event.kind === "image" && image) {
    const rect = djImageRect(width, height, image.width, image.height, event.imageSize, event.imageX, event.imageY);
    ctx.drawImage(image, rect.x, rect.y, rect.width, rect.height);
  } else if (isDjSymbol(event.kind)) {
    const rect=djImageRect(width,height,100,100,event.imageSize??30,event.imageX??.95,event.imageY??.12);
    ctx.translate(rect.x,rect.y);ctx.scale(rect.width/100,rect.height/100);
    ctx.lineCap="round";ctx.lineJoin="round";
    for(const item of djSymbolPaths(event.kind)){
      const path=new Path2D(item.d);
      if(item.fill!=="none"){ctx.fillStyle=item.fill;ctx.fill(path);}
      if(item.stroke){ctx.strokeStyle=item.stroke;ctx.lineWidth=item.width??3;ctx.stroke(path);}
    }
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
    ctx.fillStyle="#ccff0099";ctx.fillRect(0,0,width,height);
  } else if (event.kind==="halo") {
    const gradient=ctx.createRadialGradient(width*.5,height*.5,width*.13,width*.5,height*.5,Math.max(width,height)*.6);
    gradient.addColorStop(0,"#ccff0000");gradient.addColorStop(1,"#ccff009e");
    ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
  } else if (event.kind==="dots") {
    ctx.fillStyle="#ccff00b0";
    for(let y=0;y<7;y++)for(let x=0;x<7-y;x++){
      ctx.beginPath();ctx.arc(width*(.1+x*.038),height*(.74+y*.024),width*.006,0,Math.PI*2);ctx.fill();
    }
  } else if (event.kind==="sweep") {
    ctx.fillStyle="#ccff0066";ctx.translate(width*.5,height*.5);ctx.rotate(-.16);
    ctx.fillRect(-width*.62,-height*.075,width*1.24,height*.15);
  } else if (event.kind!=="image" && !isDjSound(event.kind)) {
    const shape=strokes[event.kind];
    if(shape){
      ctx.scale(width/1000,height/1000);ctx.strokeStyle="#ccff00";ctx.lineWidth=event.kind==="line"?32:14;
      ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke(new Path2D(shape));
    }
  }
  ctx.restore();
}

const soundTone:Partial<Record<DjSound,[number,number,number,number]>>={
  bass:[66,39,10,.02],boom:[52,26,5,.05],kick:[132,45,17,.10],knock:[291,192,28,.13],
  clap:[171,125,17,.9],snap:[540,387,28,.65],click:[1900,980,53,.4],tick:[2750,2230,67,.14],
  pop:[770,290,24,.045],blip:[870,870,25,.01],bell:[990,994,9,.015],chime:[1320,1320,6,.02],
  rise:[144,720,1,.24],down:[790,89,8,.28],zap:[1530,132,12,.2],sweepSound:[105,320,5,.94],
  shutter:[560,270,16,.71],
};

// Short, original synthesized accents. The same samples feed preview and MP4.
const buffers = new WeakMap<BaseAudioContext, Map<DjSound, AudioBuffer>>();
export async function djAudioManifest():Promise<Record<string,{source:string;license:string}>> {
  return recordings;
}

export async function preloadDjSounds(ctx: BaseAudioContext, kinds: readonly DjSound[]) {
  let cache = buffers.get(ctx);
  if (!cache) {
    cache = new Map();
    buffers.set(ctx, cache);
  }
  const target = cache;
  await Promise.all([...new Set(kinds.filter(isDjRealSound))].map(async kind => {
    if (target.has(kind)) return;
    const response = await fetch(`/assets/dj-recordings/${kind}.mp3`);
    if (!response.ok) throw new Error(`DJ recording unavailable: ${kind}`);
    target.set(kind, await ctx.decodeAudioData(await response.arrayBuffer()));
  }));
}
export function playDjSound(ctx: AudioContext, destination: AudioNode, kind: DjSound, volume = DEFAULT_DJ_SOUND_VOLUME) {
  let cache = buffers.get(ctx);
  if (!cache) { cache = new Map(); buffers.set(ctx,cache); }
  let buffer = cache.get(kind);
  if (!buffer) {
    if (isDjRealSound(kind)) throw new Error(`DJ recording not preloaded: ${kind}`);
    buffer = ctx.createBuffer(1,Math.ceil(ctx.sampleRate*djDuration(kind)),ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    let seed = 8279, low = 0;
    for (let i=0;i<samples.length;i++) {
      const t=i/ctx.sampleRate, p=i/samples.length;
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      low=.84*low+.16*(seed/2147483648-1);
      const tone=soundTone[kind];
      if(tone){
        const [from,to,decay,noise]=tone;
        const phase=2*Math.PI*t*(from+(to-from)*p/2);
        const accent=kind==="bell"||kind==="chime"?.32*Math.sin(phase*1.5):0;
        const envelope=kind==="rise"?Math.sin(Math.PI*p)*p:Math.exp(-decay*t);
        const attack=Math.min(1,p*110), tail=Math.min(1,(1-p)*20);
        samples[i]=.31*((1-noise)*Math.sin(phase)+noise*low*2+accent)*envelope*attack*tail;
        continue;
      }
      samples[i]=kind==="impact" ? .36*Math.sin(2*Math.PI*(95*t-100*t*t))*Math.exp(-14*t)*Math.min(1,p*110)
        : kind==="woosh" ? .38*low*Math.sin(Math.PI*p)**2
        : .22*Math.sin(2*Math.PI*(970*t-1120*t*t))*Math.exp(-9*t)*Math.min(1,p*90);
    }
    cache.set(kind,buffer);
  }
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  gain.gain.value = Math.max(0, Math.min(1, volume));
  source.buffer = buffer;
  source.connect(gain);
  gain.connect(destination);
  source.onended = () => { source.disconnect(); gain.disconnect(); };
  source.start();
  return source;
}
