import { djRealSoundBank, type DjRealSound } from "./dj-catalog";

// Original procedural Foley: deterministic, offline, shared by preview and export.
export function generateDjSamples(kind: DjRealSound, rate: number): Float32Array {
  const duration = djRealSoundBank[kind].duration;
  const out = new Float32Array(Math.ceil(rate * duration));
  const tau = Math.PI * 2;
  let seed = 2166136261;
  for (const char of kind) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const sin = (x: number) => Math.sin(tau*x);
  const bell = (p: number) => Math.sin(Math.PI * Math.max(0, Math.min(1,p))) ** 2;
  type Frame = {t:number;p:number;n:number;low:number;mid:number;hi:number;wave:number};
  function layer(start:number, length:number, gain:number, f:(a:Frame)=>number) {
    const begin=Math.max(0,Math.round(start*rate)), end=Math.min(out.length,Math.round((start+length)*rate));
    let low=0, mid=0, prev=0;
    for(let i=begin;i<end;i++){
      const t=(i-begin)/rate,p=t/length,n=random()*2-1;
      low += .025*(n-low); mid += .22*(n-mid);
      const hi=n-prev;prev=n;
      const edge=Math.min(1,t/.003,Math.max(0,(length-t)/.008));
      out[i]+=gain*edge*f({t,p,n,low,mid,hi,wave:bell(p)});
    }
  }
  function hit(at:number, len:number, freq:number, gain:number, metallic=false){
    layer(at,len,gain,({t,n,low})=>Math.exp(-t*(metallic?5:21))*(.48*sin(freq*t)+.23*sin((freq*1.78)*t)+.25*n*Math.exp(-t*40)+.25*low));
  }
  function ring(at:number,len:number,hz:number,gain:number){
    layer(at,len,gain,({t,n})=>Math.exp(-t*3.7)*(sin(hz*t)+.48*sin(hz*1.49*t)+.24*sin(hz*2.37*t)+.14*n*Math.exp(-t*70)));
  }
  function claps(count:number, gain:number){
    for(let j=0;j<count;j++){const at=random()*(duration-.12);const amp=(.4+random()*.6)*gain;
      layer(at,.11,amp,({t,n,mid})=>Math.exp(-t*52)*(n*.64+mid*.6)+.28*Math.exp(-Math.abs(t-.028)*95)*n);}
  }
  function crowd(mode:"cheer"|"boo"|"laugh"|"chant"){
    layer(0,duration,.38,({wave,mid,low})=>wave*(mid+low*1.5));
    for(let j=0;j<26;j++){
      const hz=105+random()*240, shift=random()*6.28, at=random()*.35;
      layer(at,duration-at,.10,({t,p,wave,mid})=>{
        const pulse=mode==="laugh"?Math.max(0,sin(t*5.2+shift))*Math.exp(-p*.9):
          mode==="chant"?Math.max(0,sin(t*1.45+.04*j)):mode==="boo"?.75+.25*sin(t*.7+shift):.6+.4*sin(t*1.3+shift);
        const phase=hz*t+1.8*Math.sin(t*5+shift);
        return wave*pulse*(.64*sin(phase)+.30*sin(phase*2)+.19*sin(phase*3)+.22*mid);
      });
    }
    if(mode==="cheer"||mode==="laugh")claps(mode==="cheer"?120:22,.08);
  }
  switch(kind){
    case "carAccelerate":
      layer(0,duration,1,({t,p,low,mid,wave})=>{const ph=43*t+26*t*t+2.2*sin(t*1.2);return wave*(.55*sin(ph)+.26*sin(ph*2)+.13*sin(ph*4)+.55*low+.22*mid);});break;
    case "carBrake":
      layer(0,1.8,1,({t,p,mid,hi,wave})=>wave*(.36*sin(1550*t-310*t*t+2*sin(17*t))+.22*sin(2180*t-390*t*t)+.45*mid+.16*hi)*(1-p*.5));hit(1.5,.4,70,.18);break;
    case "policeSiren": case "emergencySiren":
      layer(0,duration,.9,({t,wave,mid})=>{const speed=kind==="policeSiren"?.78:1.85,ph=850*t-300/(tau*speed)*Math.cos(tau*speed*t);return wave*(.75*sin(ph)+.18*sin(2*ph)+.08*mid);});break;
    case "trainPassing": case "trainStopping":
      layer(0,duration,.9,({t,p,low,mid,wave})=>{const slow=kind==="trainStopping",ph=slow?92*t-9*t*t:112*t-4*t*t;return wave*(.7*low+.5*mid+.34*sin(ph)+.16*sin(ph*2))*(.72+.28*sin(slow?12*t-1.3*t*t:11*t));});
      for(let at=.08;at<duration-.15;at+=kind==="trainStopping"?.12+at*.05:.17)hit(at,.13,105,.22,true);
      if(kind==="trainStopping")layer(.5,3.2,.42,({t,p,wave,mid})=>wave*(.6*sin(1100*t-95*t*t)+mid*.6)*(1-p*.4));break;
    case "basketballDribble":
      for(const [at,g] of [[.12,1],[.63,.86],[1.12,.92],[1.59,.8],[2.06,.96],[2.52,.8]]){layer(at,.29,g,({t,n})=>Math.exp(-t*22)*(.75*sin(94*t-75*t*t)+.3*sin(185*t)+.18*n*Math.exp(-t*45)));}break;
    case "basketballSwish":layer(.12,.64,1,({t,wave,n,hi})=>wave*(.32*n+.45*hi)*(.6+.4*sin(t*32)));break;
    case "arenaCrowd":crowd("cheer");break;
    case "ovation":claps(240,.18);layer(0,duration,.22,({wave,mid})=>wave*mid);break;
    case "crowdBoo":crowd("boo");break;
    case "audienceLaugh":crowd("laugh");break;
    case "crowdChant":crowd("chant");break;
    case "crickets":
      for(let at=.12;at<3.9;at+=.52+random()*.18)for(let j=0;j<3;j++)layer(at+j*.069,.056,.6,({t,wave})=>wave*(sin(4150*t)+.18*sin(4820*t)));break;
    case "doorSlam":hit(.08,.6,87,1);hit(.12,.28,245,.44);break;
    case "explosion": case "thunder":
      layer(.04,duration-.04,1,({t,low,mid,n})=>Math.exp(-t*(kind==="thunder"?1.65:3.1))*(1.3*low+.56*mid+.35*n*Math.exp(-t*13)+.32*sin(44*t-3*t*t)));if(kind==="thunder")hit(.7,1.5,52,.31);break;
    case "micDrop":hit(.18,.6,114,1,true);hit(.44,.34,180,.48,true);hit(.62,.19,256,.22,true);break;
    case "alarmClock":
      for(let at=.04;at<duration-.1;at+=.19)layer(at,.14,.7,({t,wave})=>wave*(sin(1850*t)+.28*sin(3700*t)));break;
    case "boxingBell":ring(.06,1.9,780,1);ring(.40,1.5,780,.65);break;
    case "cashRegister":hit(.04,.24,375,.6,true);ring(.19,.75,1560,.85);ring(.25,.69,2090,.46);break;
    case "recordScratch":layer(.04,.88,1,({t,p,wave,mid,hi})=>wave*(.48*sin(690*t-420*t*t+2*sin(9*t))+.53*mid+.24*hi)*(.7+.3*sin(t*17)));break;
    case "sheepFlock": case "duckQuack":{
      const sheep=kind==="sheepFlock", times=sheep?[.05,.65,1.3,1.95,2.75,3.3]:[.08,.44,.85,1.29];
      for(const at of times){const hz=(sheep?175:310)+random()*75;layer(at,sheep?.72:.29,.85,({t,wave,mid})=>{const ph=hz*t+1.1*sin(t*(sheep?6:13));return wave*(sin(ph)+.45*sin(2*ph)+.22*sin(3*ph)+.15*mid);});}break;}
    case "judgeGavel":hit(.12,.38,192,.93);hit(.62,.38,192,.9);hit(1.1,.43,192,1);break;
    case "cameraBurst":
      for(let at=.12;at<2.8;at+=.24+random()*.12){hit(at,.07,650,.7);hit(at+.039,.07,1200,.4);}break;
    case "courtSneakers":
      for(const at of [.11,.72,1.25,1.79,2.35])layer(at,.34,.8,({t,wave,mid,hi})=>wave*(.55*sin(2200*t-1150*t*t+1.2*sin(t*18))+.32*mid+.16*hi));break;
    case "schoolBell":for(let at=.03;at<2.8;at+=.13)ring(at,.33,1060,.42);break;
    case "drumRoll":
      for(let at=.04;at<3.7;at+=.062)layer(at,.12,.32+at*.1,({t,n,mid})=>Math.exp(-t*36)*(.6*n+.3*mid+.24*sin(185*t)));hit(3.71,.28,130,.9);break;
    case "coffeeSip":layer(.15,1.45,.8,({t,wave,mid,low,hi})=>wave*(mid*.6+low*.4+hi*.1+.13*sin(420*t+8*sin(t*9)))*(.65+.35*sin(t*11)));hit(1.65,.25,110,.13);break;
    case "airplaneTakeoff":layer(0,duration,1,({t,p,low,mid,wave})=>wave*(.95*low+.65*mid+.25*sin(85*t+12*t*t)+.14*sin(230*t+18*t*t))*(.5+p));break;
    case "toiletFlush":layer(.04,3.9,1,({t,p,low,mid,hi,wave})=>wave*(.85*low+.7*mid+.15*hi+.18*sin(83*t+2*sin(9*t)))*(.65+.35*sin(t*7))*(1-.4*p));break;
    case "gameBuzzer":layer(.08,1.8,.9,({t,p})=>Math.min(1,p*25,(1-p)*20)*(.7*sin(132*t)+.4*sin(264*t)+.22*sin(396*t)+.11*sin(660*t)));break;
    case "glassShatter":
      hit(.07,.19,1730,.85,true);
      for(let j=0;j<36;j++){const at=.08+random()*1.4,hz=1800+random()*3500;layer(at,.18+random()*.16,.32*(1-at/2),({t,n})=>Math.exp(-t*17)*(sin(hz*t)+.35*n));}break;
    case "clockTick":for(let at=.12;at<duration;at+=.52)hit(at,.075,Math.round(at*2)%2?1500:970,.8);break;
    default: { const exhaustive: never = kind; throw new Error("Unknown sound: "+exhaustive); }
  }
  let peak=0;
  for(const v of out)peak=Math.max(peak,Math.abs(v));
  const scale=.46/Math.max(peak,.001),fade=Math.max(1,Math.round(rate*.015));
  for(let i=0;i<out.length;i++)out[i]*=scale*Math.min(1,i/fade,(out.length-1-i)/fade);
  return out;
}
