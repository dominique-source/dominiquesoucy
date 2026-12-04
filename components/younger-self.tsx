"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import "./younger-self.css";

const title = "Message to My Younger Self";
const assets = "/assets/younger-self";

export function YoungerSelf({ lang, episode = false }: { lang: "fr" | "en"; episode?: boolean }) {
  const fr = lang === "fr";
  return (
    <section id="message-to-my-younger-self" className="younger-self" aria-labelledby="younger-self-title">
      <div className="younger-self-copy">
        {episode && <Link href={`/${lang}#message-to-my-younger-self`}>{fr ? "← Retour à l’accueil" : "← Back to home"}</Link>}
        {episode ? <h1 id="younger-self-title">{title}</h1> : <h2 id="younger-self-title">{title}</h2>}
        <p className="younger-self-note">{fr ? "Une marche dans Saint-Sacrement, du 1387 au jeune Dominique." : "A walk through Saint-Sacrement, from 1387 back to my younger self."}</p>
        {episode && (
          <div style={{ display: "flex", alignItems: "center", gap: "clamp(.7rem, 2vw, 1.25rem)", margin: "0 0 1rem", maxWidth: "38rem" }}>
            <svg aria-hidden="true" viewBox="0 0 180 96" width="180" height="96" style={{ width: "clamp(100px, 15vw, 180px)", height: "auto", flexShrink: 0 }}>
              <defs>
                <linearGradient id="ys-earbud" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#fffdf7"/><stop offset=".52" stopColor="#e6e0d6"/><stop offset="1" stopColor="#99938b"/>
                </linearGradient>
                <linearGradient id="ys-metal" x1="0" y1="0" x2="1" y2=".6">
                  <stop stopColor="#8f8981"/><stop offset=".35" stopColor="#f3eee4"/><stop offset=".7" stopColor="#c0b9ae"/><stop offset="1" stopColor="#77726b"/>
                </linearGradient>
              </defs>
              <g transform="translate(4 24)">
                <rect x="19" y="15" width="9" height="35" rx="4.5" fill="url(#ys-earbud)"/>
                <ellipse cx="19" cy="14" rx="13" ry="10" transform="rotate(-15 19 14)" fill="url(#ys-earbud)"/>
                <ellipse cx="11" cy="13" rx="4.5" ry="2.8" transform="rotate(-30 11 13)" fill="#3b3935"/>
                <rect x="23" y="17" width="2" height="9" rx="1" fill="#a39c93"/>
                <g transform="translate(65 0) scale(-1 1)">
                  <rect x="19" y="15" width="9" height="35" rx="4.5" fill="url(#ys-earbud)"/>
                  <ellipse cx="19" cy="14" rx="13" ry="10" transform="rotate(-15 19 14)" fill="url(#ys-earbud)"/>
                  <ellipse cx="11" cy="13" rx="4.5" ry="2.8" transform="rotate(-30 11 13)" fill="#3b3935"/>
                  <rect x="23" y="17" width="2" height="9" rx="1" fill="#a39c93"/>
                </g>
              </g>
              <g transform="translate(76 3)">
                <path d="M9 53 C4 19 21 4 48 4 S92 20 87 53" fill="none" stroke="#77716a" strokeWidth="10" strokeLinecap="round"/>
                <path d="M9 49 C6 20 22 5 48 5 S90 20 87 49" fill="none" stroke="url(#ys-metal)" strokeWidth="7" strokeLinecap="round"/>
                <path d="M16 36 Q18 12 48 12 Q78 12 80 36" fill="none" stroke="#dfd7ca" strokeWidth="2" opacity=".6"/>
                <g transform="rotate(-18 18 66)">
                  <rect x="4" y="43" width="25" height="42" rx="11" fill="url(#ys-metal)"/>
                  <rect x="21" y="45" width="13" height="38" rx="6.5" fill="#817c73"/>
                  <path d="M12 48 Q8 65 14 77" fill="none" stroke="#f4eee3" strokeWidth="2" opacity=".65"/>
                </g>
                <g transform="rotate(18 78 66)">
                  <rect x="67" y="43" width="25" height="42" rx="11" fill="url(#ys-metal)"/>
                  <rect x="62" y="45" width="13" height="38" rx="6.5" fill="#817c73"/>
                  <path d="M85 48 Q89 65 83 77" fill="none" stroke="#f4eee3" strokeWidth="2" opacity=".65"/>
                </g>
              </g>
            </svg>
            <p style={{ margin: 0, borderInlineStart: "1px solid rgba(244,237,225,.55)", paddingInlineStart: "clamp(.7rem, 2vw, 1.25rem)", font: "italic 400 clamp(1rem, 1.5vw, 1.4rem)/1.35 Georgia, serif", color: "inherit" }}>
              {fr ? "Le port d’écouteurs est recommandé pour écouter cette section." : "Headphones are recommended when listening to this section."}
            </p>
          </div>
        )}
        {episode ? (
          <a href="#carte-des-souvenirs">{fr ? "Explorer la carte des souvenirs ↓" : "Explore the map of memories ↓"}</a>
        ) : (
          <Link href={`/${lang}/message-to-my-younger-self`}>{fr ? "Entrer dans le récit →" : "Explore the story →"}</Link>
        )}
      </div>
      <div className="younger-self-mosaic">
        <div className="younger-self-portrait">
          <Image src={`${assets}/home.webp`} fill sizes="(max-width: 650px) 58vw, 34vw" alt={fr ? "Dominique devant le mur de brique du 1387" : "Dominique by the brick wall at 1387"} />
        </div>
        <div className="younger-self-details">
          {["store", "fence", "park"].map((photo) => (
            <div key={photo}><Image src={`${assets}/${photo}.webp`} fill sizes="(max-width: 650px) 32vw, 18vw" alt="" /></div>
          ))}
        </div>
      </div>
      {episode && <MemoryMap lang={lang} />}
      {episode && (
        <div id="episode-1" className="younger-self-film">
          <h2>{fr ? "Épisode 1" : "Episode 1"}</h2>
          <video controls playsInline preload="metadata" poster={`${assets}/home.webp`} aria-label={`${title} — ${fr ? "Épisode 1" : "Episode 1"}`}>
            <source src={`${assets}/episode-01.mp4`} type="video/mp4" />
            {fr ? "Ton navigateur ne peut pas lire la vidéo." : "Your browser cannot play this video."}
          </video>
        </div>
      )}
    </section>
  );
}

const memories = [
  { fr: "Le 1387", en: "The 1387", x: 77, y: 76, photo: "home", map: "q9w2jEkEgqPDMp" },
  { fr: "La quincaillerie", en: "The hardware store", x: 67, y: 52, photo: "", map: "L0xwGmCLnJ_Q~6" },
  { fr: "L’école — La grille", en: "The school — The fence", x: 48, y: 44, photo: "fence", map: "N6N-sMjK-EXPvH" },
  { fr: "Le Pomerleau", en: "Pomerleau", x: 43, y: 70, photo: "store", map: "awcXr1xVwnw1SE" },
  { fr: "La patinoire", en: "The ice rink", x: 25, y: 36, photo: "", map: "iVPCsnJ0n47yXg" },
  { fr: "L’ancien terrain de basketball", en: "The old basketball court", x: 12, y: 18, photo: "", map: "9dThXNS96AJ5cK" },
  { fr: "Le skatepark", en: "The skatepark", x: 36, y: 15, photo: "park", map: "4f4GXUjuMH36Dx" },
];
const memoryNo = (i: number) => String(i + 1).padStart(2, "0");

function MemoryMap({lang}: {lang: "fr" | "en"}) {
  const fr = lang === "fr";
  const [active, setActive] = useState(0);
  const book = useRef<HTMLDialogElement>(null);
  const chapter = memories[active];
  function open(i: number) {
    setActive(i);
    if (book.current && !book.current.open) book.current.showModal();
  }
  const thumb = (m: typeof memories[number]) => m.photo
    ? <span className="ys-memory-thumb"><Image src={assets + "/" + m.photo + ".webp"} alt="" fill sizes="140px"/></span>
    : <span className="ys-memory-thumb ys-memory-empty">{fr ? "Photo à venir" : "Photo coming"}</span>;
  return (
    <section className="ys-memory" id="carte-des-souvenirs" aria-labelledby="ys-memory-heading">
      <div className="ys-memory-top"><div><span className="ys-kicker">SAINT-SACREMENT · QUÉBEC · 07</span><h2 id="ys-memory-heading">{fr ? "La carte des souvenirs." : "The map of memories."}</h2></div><p>{fr ? "Choisis un lieu pour ouvrir le livre." : "Choose a place to open the book."}</p></div>
      <div className="ys-memory-layout">
        <div className="ys-memory-map" aria-label={fr ? "Carte illustrative de Saint-Sacrement" : "Illustrative map of Saint-Sacrement"}>
          <svg viewBox="0 0 900 620" preserveAspectRatio="none" aria-hidden="true">
            <defs><pattern id="ys-blocks" width="115" height="95" patternUnits="userSpaceOnUse"><rect width="115" height="95" fill="#282825"/>{[10,32,54,76,98].map((x,i)=><g key={x}><rect x={x} y="13" width={13+i%3*2} height="23" fill="#42423e"/><rect x={x} y="51" width="15" height="27" fill="#393936"/></g>)}<path d="M0 0H115M0 0V95" stroke="#686860" strokeWidth="8"/></pattern></defs>
            <rect width="900" height="620" fill="#262624"/>
            <g transform="rotate(-29 450 310)">
              <rect x="-400" y="-400" width="1700" height="1500" fill="url(#ys-blocks)"/>
              <rect x="100" y="-10" width="285" height="240" rx="8" fill="#343733" stroke="#72766a"/>
              <path d="M110 50Q225 130 370 55M170 0Q280 170 180 220" stroke="#85867b" strokeDasharray="3 6" fill="none"/>
              <path d="M-400 255H1300M-400 545H1300M590 -400V1100" stroke="#74746d" strokeWidth="14"/>
              <g fill="#b5b4a9" fontSize="12" fontFamily="Arial" letterSpacing="1"><text x="405" y="252">BOUL. DE L’ENTENTE</text><text x="530" y="356">RUE GARNIER</text><text x="270" y="449">RUE FRONTENAC</text><text x="310" y="542">CHEMIN SAINTE-FOY</text><text x="480" y="620">RUE MARIE-ROLLET</text><text x="590" y="160" transform="rotate(90 590 160)">AV. MARGUERITE-BOURGEOYS</text><text x="140" y="115" fontSize="15">PARC SAINT-SACREMENT</text></g>
            </g>
            <polyline points={memories.map(m => (m.x*9)+","+(m.y*6.2)).join(" ")} stroke="#e1ddd2" strokeWidth="2.5" strokeDasharray="5 7" fill="none" strokeLinecap="round"/>
          </svg>
          {memories.map((m,i)=><button key={m.map} type="button" className="ys-memory-pin" style={{left:m.x+"%",top:m.y+"%"}} onClick={()=>open(i)} aria-label={memoryNo(i)+" — "+m[lang]}>{thumb(m)}<span><b>{memoryNo(i)}</b> {m[lang]}</span></button>)}
          <span className="ys-map-note">{fr ? "Carte artistique · positions et tracé indicatifs" : "Artistic map · approximate positions and route"}</span>
        </div>
        <aside className="ys-memory-index"><span className="ys-kicker">{fr ? "TABLE DES MATIÈRES" : "CONTENTS"}</span><h3>{fr ? "Sept chapitres." : "Seven chapters."}</h3>{memories.map((m,i)=><button key={m.map} type="button" className="ys-memory-row" onClick={()=>open(i)}><span>{memoryNo(i)}</span>{thumb(m)}<span>{m[lang]}</span><span aria-hidden="true">↗</span></button>)}</aside>
      </div>
      <dialog ref={book} className="ys-memory-dialog" onClick={e=>{if(e.target===e.currentTarget)book.current?.close()}} aria-label={fr ? "Chapitre du récit" : "Story chapter"}>
        <article key={active} className="ys-memory-book">
          <button className="ys-memory-close" type="button" onClick={()=>book.current?.close()} aria-label={fr ? "Fermer le livre" : "Close the book"}>×</button>
          <div className="ys-memory-left"><span className="ys-kicker">{fr ? "CHAPITRE" : "CHAPTER"} {memoryNo(active)} / 07</span><h3>{chapter[lang]}</h3>{chapter.photo ? <div className="ys-book-photo"><Image src={assets+"/"+chapter.photo+".webp"} alt={chapter[lang]} fill sizes="(max-width: 700px) 85vw, 45vw"/></div> : <div className="ys-book-photo ys-memory-empty">{fr ? "Photographie originale à ajouter" : "Original photograph to be added"}</div>}<small>SAINT-SACREMENT · QUÉBEC</small></div>
          <div className="ys-memory-right"><span className="ys-kicker">MESSAGE TO MY YOUNGER SELF</span><h3>{fr ? "Le récit." : "The story."}</h3><p>{active===0 ? (fr ? "Message à moi-même (à 12 ans) — Part 1." : "Message to my 12-year-old self — Part 1.") : (fr ? "Le récit de ce chapitre sera ajouté ici." : "This chapter’s story will be added here.")}</p>
            {active===0 ? <video controls playsInline preload="none" poster={assets+"/home.webp"} src={assets+"/episode-01.mp4"} aria-label={fr?"Épisode 1":"Episode 1"}/> : <div className="ys-memory-player">▷<small>{fr ? "Vidéo ou narration à venir" : "Video or narration coming"}</small></div>}
            <p className="ys-listen">{fr ? "Écouteurs recommandés." : "Headphones recommended."}</p><a href={"https://maps.apple/p/"+chapter.map} target="_blank" rel="noopener noreferrer">{fr ? "Voir le lieu dans Apple Plans ↗" : "View location in Apple Maps ↗"}</a>
            <nav aria-label={fr?"Navigation du livre":"Book navigation"}><button type="button" disabled={active===0} onClick={()=>open(active-1)}>← {fr?"Précédent":"Previous"}</button><button type="button" onClick={()=>book.current?.close()}>{fr?"Carte":"Map"}</button><button type="button" disabled={active===memories.length-1} onClick={()=>open(active+1)}>{fr?"Suivant":"Next"} →</button></nav>
          </div>
        </article>
      </dialog>
      <style>{`
        .ys-memory{grid-column:1/-1;min-width:0;margin-block:1rem 2rem;color:#eeeae0;font-family:Arial,sans-serif}
        .ys-memory-top{display:flex;justify-content:space-between;gap:1rem;align-items:end;margin-bottom:1.4rem}.ys-kicker{font:10px Arial,sans-serif;letter-spacing:.18em;color:#aaa69b}.ys-memory h2,.ys-memory h3{font:italic 400 clamp(2rem,4vw,4rem)/1 Georgia,serif;letter-spacing:-.045em;margin:.35em 0;color:inherit;text-transform:none}.ys-memory-top p{font:italic 17px Georgia,serif;margin:0;color:#c9c4b8}.ys-memory-layout{display:grid;grid-template-columns:minmax(0,1fr) minmax(230px,300px);gap:14px}.ys-memory-map{position:relative;isolation:isolate;overflow:hidden;min-height:570px;aspect-ratio:1.5;background:#252523;border:1px solid #50504c}.ys-memory-map>svg{position:absolute;inset:0;width:100%;height:100%}.ys-memory button{cursor:pointer;font:inherit;border:0}.ys-memory button:focus-visible,.ys-memory a:focus-visible{outline:2px solid #a69d8b;outline-offset:3px}.ys-memory-pin{position:absolute;transform:translate(-50%,-50%);z-index:2;width:clamp(68px,9vw,120px);background:#e9e4d9;color:#222;padding:5px;box-shadow:0 4px 15px #0009;text-align:left;transition:transform .2s}.ys-memory-pin:hover,.ys-memory-pin:focus-visible{transform:translate(-50%,-50%) scale(1.08);z-index:5}.ys-memory-pin:after{content:"";position:absolute;left:50%;bottom:-9px;width:1px;height:9px;background:#eee}.ys-memory-pin>span:last-child{display:block;font:12px/1.2 Georgia,serif;margin-top:5px}.ys-memory-thumb{position:relative;display:block;overflow:hidden;height:65px;width:100%;background:#373632;filter:grayscale(1)}.ys-memory-thumb img{object-fit:cover;object-position:center 65%}.ys-memory-empty{display:grid;place-items:center;text-align:center;font:italic 11px Georgia,serif;color:#bfbab0;background:#373632}.ys-map-note{position:absolute;bottom:10px;left:10px;background:#161614db;padding:6px;color:#c8c3ba;font-size:10px}.ys-memory-index{background:#211f1c;border:1px solid #494640;padding:20px;min-width:0}.ys-memory-index h3{font-size:32px;margin:.4em 0 .6em}.ys-memory-row{width:100%;display:flex;align-items:center;text-align:left;gap:10px;padding:10px 0;background:transparent;color:inherit;border-top:1px solid #494640!important}.ys-memory-row:hover{background:#36342e}.ys-memory-row>span:first-child,.ys-memory-row>span:last-child{font:11px Arial;color:#aaa69b}.ys-memory-row>.ys-memory-thumb{width:52px;height:43px;flex-shrink:0}.ys-memory-row>span:nth-child(3){flex:1;font:16px/1.2 Georgia,serif}
        .ys-memory-dialog{border:0;padding:0;background:transparent;max-width:min(1050px,calc(100% - 30px));max-height:calc(100% - 30px);width:100%;color:#24211d;overflow:auto}.ys-memory-dialog::backdrop{background:#080808e8}.ys-memory-book{position:relative;display:grid;grid-template-columns:1fr 1fr;min-height:500px;animation:ys-book-open .5s ease-out;transform-origin:center}.ys-memory-left,.ys-memory-right{padding:clamp(20px,4vw,42px);min-width:0}.ys-memory-left{background:linear-gradient(90deg,#e9e3d7 94%,#c7bfb1);border-right:1px solid #b7b0a3}.ys-memory-right{background:linear-gradient(90deg,#cfc7b8,#eee8dc 5%);display:flex;flex-direction:column}.ys-memory-book .ys-kicker,.ys-memory-book small{color:#686257}.ys-memory-book h3{font-size:clamp(30px,4vw,52px);margin:.4em 0}.ys-memory-book p{font:18px/1.4 Georgia,serif;margin:8px 0 16px}.ys-book-photo{position:relative;height:clamp(240px,43vh,400px);background:#d4cdbf;margin-bottom:12px;overflow:hidden;color:#655e52}.ys-book-photo img{object-fit:contain;filter:grayscale(1)}.ys-memory-close{position:absolute;right:12px;top:8px;z-index:3;background:transparent;color:#24211d;font-size:29px!important;line-height:1}.ys-memory-right video{height:min(42vh,360px);width:100%;background:#151515;object-fit:contain}.ys-memory-player{display:grid;place-content:center;text-align:center;min-height:180px;background:#171715;color:#eeeae0;font-size:38px}.ys-memory-player small{font-size:13px;color:#ccc}.ys-memory-right .ys-listen{font:italic 14px Georgia;margin:13px 0 0}.ys-memory-right>a{font-size:12px;min-height:35px}.ys-memory-right nav{display:flex;justify-content:space-between;gap:8px;margin-top:auto;padding-top:15px;border-top:1px solid #bdb4a5}.ys-memory-right nav button{background:none;color:#24211d;font-size:12px;padding:8px 0}.ys-memory-right nav button:disabled{opacity:.3;cursor:default}@keyframes ys-book-open{from{opacity:0;transform:perspective(1200px) rotateY(-12deg) scale(.94)}to{opacity:1;transform:none}}
        @media(max-width:900px){.ys-memory-layout{grid-template-columns:1fr}.ys-memory-map{min-height:480px}.ys-memory-index{display:grid;grid-template-columns:1fr 1fr;column-gap:15px}.ys-memory-index>.ys-kicker,.ys-memory-index>h3{grid-column:1/-1}.ys-memory-pin{width:90px}.ys-memory-thumb{height:50px}}@media(max-width:550px){.ys-memory-top{align-items:start;flex-direction:column}.ys-memory-map{aspect-ratio:auto;min-height:480px}.ys-memory-pin{width:65px;padding:3px}.ys-memory-pin>span:last-child{font-size:9px}.ys-memory-pin .ys-memory-thumb{height:38px}.ys-memory-index{grid-template-columns:1fr}.ys-memory-book{grid-template-columns:1fr}.ys-memory-left{border-right:0;border-bottom:1px solid #b7b0a3}.ys-memory-right{min-height:360px}.ys-memory-right video{height:320px}.ys-memory-close{background:#e9e3d7;border-radius:50%;width:32px;height:32px}}@media(prefers-reduced-motion:reduce){.ys-memory-book,.ys-memory-pin{animation:none;transition:none}}
      `}</style>
    </section>
  );
}
