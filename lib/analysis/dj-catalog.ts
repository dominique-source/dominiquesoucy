export const djVisualBank = {
  headline:["Texte choc","Headline"],graffiti:["Graffiti","Graffiti"],flash:["Flash lime","Lime flash"],
  line:["Trait lime","Lime streak"],underline:["Soulignement","Underline"],circle:["Cercle marqué","Marker circle"],
  cross:["Double croix","Double cross"],arrows:["Flèches","Arrows"],corners:["Coins caméra","Camera corners"],
  burst:["Éclat","Burst"],speed:["Lignes de vitesse","Speed lines"],brackets:["Crochets","Brackets"],
  scratch:["Griffure","Scratch"],crown:["Couronne","Crown"],energy:["Éclair","Lightning"],
  halo:["Halo lime","Lime halo"],frame:["Cadre lime","Lime frame"],dots:["Trame graphique","Halftone"],
  sweep:["Balayage lime","Lime sweep"],stamp:["Tampon","Stamp"],
  symbolStop: ["Arrêt","Stop"],
  symbolWarning: ["Attention","Warning"],
  symbolBan: ["Interdiction","Prohibited"],
  symbolCheck: ["Validation","Check"],
  symbolError: ["Erreur","Error"],
  symbolQuestion: ["Interrogation","Question"],
  symbolThumbUp: ["Approbation","Thumbs up"],
  symbolThumbDown: ["Désapprobation","Thumbs down"],
  symbolFlag: ["Drapeau rouge","Red flag"],
  symbolPause: ["Pause","Pause"],
  symbolIdea: ["Idée","Idea"],
  symbolLightning: ["Éclair","Lightning"],
} as const;

export const djLegacySoundBank = {
  impact:["Impact","Impact"],woosh:["Woosh","Woosh"],piw:["Piw piw","Pew pew"],
  bass:["Basse courte","Bass hit"],boom:["Boom sourd","Low boom"],kick:["Kick","Kick"],
  knock:["Coup sec","Knock"],clap:["Clap","Clap"],snap:["Claquement","Snap"],
  click:["Clic","Click"],tick:["Tic","Tick"],pop:["Pop","Pop"],blip:["Bip court","Blip"],
  bell:["Cloche","Bell"],chime:["Carillon","Chime"],rise:["Montée","Riser"],
  down:["Descente","Downsweep"],zap:["Zap","Zap"],sweepSound:["Souffle rapide","Quick sweep"],shutter:["Déclencheur","Shutter"],
} as const;
// Recorded Foley and field recordings used in the Studio.
export const djRealSoundBank = {
  carAccelerate: { label: ["Voiture qui accélère", "Car accelerating"], duration: 3 },
  carBrake: { label: ["Freinage brusque – pneus qui crissent", "Car braking – tire squeal"], duration: 2 },
  policeSiren: { label: ["Sirène de police", "Police siren"], duration: 4 },
  trainPassing: { label: ["Train qui passe à grande vitesse", "Train passing at speed"], duration: 5 },
  trainStopping: { label: ["Train qui freine et s’arrête", "Train braking to a stop"], duration: 4 },
  basketballDribble: { label: ["Ballon de basketball qui dribble", "Basketball dribbling"], duration: 3 },
  basketballSwish: { label: ["Ballon qui traverse le filet (swish)", "Basketball swish"], duration: 1 },
  arenaCrowd: { label: ["Foule en délire dans un aréna", "Arena crowd cheering"], duration: 5 },
  ovation: { label: ["Applaudissements nourris – ovation", "Standing ovation"], duration: 5 },
  crowdBoo: { label: ["Foule qui hue", "Crowd booing"], duration: 4 },
  audienceLaugh: { label: ["Public qui éclate de rire", "Audience laughing"], duration: 4 },
  crickets: { label: ["Grillons – silence embarrassant", "Crickets – awkward silence"], duration: 4 },
  doorSlam: { label: ["Porte qui claque", "Door slam"], duration: 1 },
  explosion: { label: ["Explosion", "Explosion"], duration: 2 },
  micDrop: { label: ["Micro qui tombe au sol (mic drop)", "Microphone drop"], duration: 2 },
  alarmClock: { label: ["Réveil qui sonne", "Alarm clock"], duration: 3 },
  boxingBell: { label: ["Cloche de combat de boxe", "Boxing bell"], duration: 2 },
  emergencySiren: { label: ["Sirène d’urgence", "Emergency siren"], duration: 4 },
  cashRegister: { label: ["Caisse enregistreuse (cha-ching)", "Cash register"], duration: 1 },
  thunder: { label: ["Coup de tonnerre", "Thunderclap"], duration: 3 },
  recordScratch: { label: ["Vinyle qui dérape (record scratch)", "Record scratch"], duration: 1 },
  sheepFlock: { label: ["Troupeau de moutons", "Flock of sheep"], duration: 4 },
  duckQuack: { label: ["Canard qui cancane", "Duck quacking"], duration: 2 },
  judgeGavel: { label: ["Marteau de juge", "Judge’s gavel"], duration: 2 },
  cameraBurst: { label: ["Rafale d’appareils photo", "Camera shutter burst"], duration: 3 },
  courtSneakers: { label: ["Chaussures qui grincent sur un parquet", "Sneakers squeaking on hardwood"], duration: 3 },
  schoolBell: { label: ["Cloche d’école", "School bell"], duration: 3 },
  drumRoll: { label: ["Roulement de tambour", "Drum roll"], duration: 4 },
  coffeeSip: { label: ["Bruit de quelqu’un qui sirote son café", "Coffee sipping"], duration: 2 },
  airplaneTakeoff: { label: ["Avion qui décolle", "Airplane takeoff"], duration: 5 },
  toiletFlush: { label: ["Chasse d’eau de toilette", "Toilet flush"], duration: 4 },
  gameBuzzer: { label: ["Klaxon de fin de match", "End-of-game buzzer"], duration: 2 },
  crowdChant: { label: ["Foule qui scande un nom", "Crowd chanting a name"], duration: 5 },
  glassShatter: { label: ["Verre qui se fracasse", "Glass shattering"], duration: 2 },
  clockTick: { label: ["Horloge qui fait tic-tac", "Clock ticking"], duration: 4 },
} as const;
export const djRealSounds = Object.keys(djRealSoundBank) as (keyof typeof djRealSoundBank)[];
export type DjRealSound=keyof typeof djRealSoundBank;
export type DjVisual=keyof typeof djVisualBank;
export const djSoundBank={...djLegacySoundBank,...Object.fromEntries(djRealSounds.map(kind=>[kind,djRealSoundBank[kind].label])) as Record<DjRealSound,readonly [string,string]>};
export type DjSound=keyof typeof djSoundBank;
export const djVisuals=Object.keys(djVisualBank) as DjVisual[];
export const djLegacySounds=Object.keys(djLegacySoundBank) as (keyof typeof djLegacySoundBank)[];
export const djSounds=Object.keys(djSoundBank) as DjSound[];
export const djKinds=["image",...djVisuals,...djSounds] as const;
export const isDjRealSound=(kind:string):kind is DjRealSound=>Object.hasOwn(djRealSoundBank,kind);
