export const djVisualBank = {
  headline:["Texte choc","Headline"],graffiti:["Graffiti","Graffiti"],flash:["Flash lime","Lime flash"],
  line:["Trait lime","Lime streak"],underline:["Soulignement","Underline"],circle:["Cercle marqué","Marker circle"],
  cross:["Double croix","Double cross"],arrows:["Flèches","Arrows"],corners:["Coins caméra","Camera corners"],
  burst:["Éclat","Burst"],speed:["Lignes de vitesse","Speed lines"],brackets:["Crochets","Brackets"],
  scratch:["Griffure","Scratch"],crown:["Couronne","Crown"],energy:["Éclair","Lightning"],
  halo:["Halo lime","Lime halo"],frame:["Cadre lime","Lime frame"],dots:["Trame graphique","Halftone"],
  sweep:["Balayage lime","Lime sweep"],stamp:["Tampon","Stamp"],
} as const;

export const djSoundBank = {
  impact:["Impact","Impact"],woosh:["Woosh","Woosh"],piw:["Piw piw","Pew pew"],
  bass:["Basse courte","Bass hit"],boom:["Boom sourd","Low boom"],kick:["Kick","Kick"],
  knock:["Coup sec","Knock"],clap:["Clap","Clap"],snap:["Claquement","Snap"],
  click:["Clic","Click"],tick:["Tic","Tick"],pop:["Pop","Pop"],blip:["Bip court","Blip"],
  bell:["Cloche","Bell"],chime:["Carillon","Chime"],rise:["Montée","Riser"],
  down:["Descente","Downsweep"],zap:["Zap","Zap"],sweepSound:["Souffle rapide","Quick sweep"],shutter:["Déclencheur","Shutter"],
} as const;
export type DjVisual = keyof typeof djVisualBank;
export type DjSound = keyof typeof djSoundBank;
export const djVisuals=Object.keys(djVisualBank) as DjVisual[];
export const djSounds=Object.keys(djSoundBank) as DjSound[];
export const djKinds=["image",...djVisuals,...djSounds] as const;
