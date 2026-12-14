import Toolbox from "./toolbox";
import CitizenForum from "./citizen-forum";
import Impact from "./impact";
import Manifesto from "./manifesto";
import Chantiers from "./chantiers";
import Vision from "./vision";
import Link from "next/link";
export const metadata = { title: "SPORT 2052" };
export default async function Forum({params}:{params:Promise<{lang:string}>}) {
 const fr=(await params).lang==="fr";
 const topics=fr?["Sport communautaire","Infrastructures ouvertes","Développement à long terme","Professionnalisation des entraîneurs","Sport scolaire","Technologies et gamification","Gouvernance sportive"]:["Community sport","Open facilities","Long-term development","Professional coaching","School sport","Technology and gamification","Sport governance"];
 return <div style={{background:"#101010",color:"#f4f4ef",padding:"clamp(24px,6vw,90px)",lineHeight:1.6}}>
 <section style={{position:"relative",isolation:"isolate",overflow:"hidden",margin:"calc(-1 * clamp(24px,6vw,90px)) calc(-1 * clamp(24px,6vw,90px)) 48px",minHeight:"min(820px, 88vh)",display:"flex",alignItems:"center",background:"#101010"}}>
 <img src="/sport-2052-hero.webp" alt="" aria-hidden="true" fetchPriority="high" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",objectPosition:"70% center",zIndex:0,display:"block",maxWidth:"none"}}/>
 <div aria-hidden="true" style={{position:"absolute",inset:0,zIndex:1,background:"linear-gradient(90deg,rgba(0,0,0,.90) 0%,rgba(0,0,0,.70) 27%,rgba(0,0,0,.24) 55%,transparent 100%)"}}/>
 <div style={{position:"relative",zIndex:2,width:"100%",maxWidth:1440,margin:"auto",padding:"clamp(28px,6vw,90px)",boxSizing:"border-box"}}>
 <div style={{maxWidth:590}}>
 <p style={{color:"#ccff00",fontSize:13,fontWeight:800,letterSpacing:".06em",margin:"0 0 20px"}}>{fr?"QUÉBEC · 20–22 AOÛT 2027 · DATES PROPOSÉES":"QUÉBEC · AUGUST 20–22, 2027 · PROPOSED DATES"}</p>
 <h1 style={{fontSize:"clamp(70px,10vw,148px)",lineHeight:.92,letterSpacing:"-.045em",fontWeight:900,fontStyle:"italic",margin:"0 0 24px"}}>SPORT<br/>2052<span style={{color:"#ccff00"}}>.</span></h1>
 <h2 style={{fontSize:"clamp(25px,3.2vw,46px)",lineHeight:1.08,fontWeight:900,fontStyle:"italic",margin:"0 0 18px"}}>{fr?"ET SI ON REPENSAIT LE SPORT AU QUÉBEC?":"WHAT IF WE REIMAGINED SPORT IN QUÉBEC?"}</h2>
 <p style={{fontSize:"clamp(16px,1.4vw,20px)",maxWidth:470,margin:"0 0 28px"}}>{fr?"Le grand forum citoyen pour construire ensemble les 25 prochaines années du sport québécois.":"A citizen-led forum to build the next 25 years of sport in Québec together."}</p>
 <div style={{display:"grid",gap:12,maxWidth:430}}>
 <a href="#participer" style={{display:"block",background:"#ccff00",color:"#101010",padding:"16px 20px",fontWeight:900,textDecoration:"none",textAlign:"center"}}>{fr?"PRENDRE PART AU MOUVEMENT":"JOIN THE MOVEMENT"} →</a>
 <a href="#projet" style={{display:"block",border:"1px solid #f4f4ef",background:"rgba(0,0,0,.35)",color:"#f4f4ef",padding:"15px 20px",fontWeight:800,textDecoration:"none",textAlign:"center"}}>{fr?"DÉCOUVRIR LE PROJET":"DISCOVER THE PROJECT"} →</a>
 </div>
 <p style={{borderTop:"1px solid #ffffff55",maxWidth:430,paddingTop:18,marginTop:28,fontSize:14}}>{fr?"Une initiative de":"An initiative by"}<br/><strong>PürInstinct <span style={{color:"#ccff00"}}>×</span> DominiqueSoucy.com</strong></p>
 </div></div></section>
 <Manifesto fr={fr}/>
 <Vision fr={fr}/>
 <Chantiers fr={fr}/>
 <CitizenForum fr={fr}/>
 <Impact fr={fr}/>
 <section id="purinstinct-games" style={{maxWidth:1500,margin:"64px auto"}}><div style={{position:"relative",overflow:"hidden",borderRadius:16}}><img src="/assets/sport-2052-games.png" alt={fr?"Illustration conceptuelle du festival PürInstinct Games à Québec":"Concept illustration of the PürInstinct Games festival in Québec"} loading="lazy" style={{width:"100%",height:"auto",display:"block"}}/></div><div style={{padding:"clamp(20px,4vw,48px) 0",maxWidth:950}}><small style={{color:"#ccff00",fontWeight:800}}>07 — {fr?"LE SPORT EN ACTION":"SPORT IN ACTION"}</small><h2 style={{fontSize:"clamp(38px,6vw,85px)",fontWeight:950,fontStyle:"italic",lineHeight:1,margin:"12px 0"}}>PÜRINSTINCT <span style={{color:"#ccff00"}}>GAMES</span></h2><h3 style={{fontSize:"clamp(22px,3vw,36px)",lineHeight:1.1}}>{fr?"LE SPORT COMMUNAUTAIRE EN ACTION.":"COMMUNITY SPORT IN ACTION."}</h3><p style={{fontSize:19}}>{fr?"Après avoir réfléchi, débattu et partagé des idées, place à l’expérimentation sur le terrain. Les PürInstinct Games proposent cinq zones de compétition et un terrain principal pour réunir les générations autour du sport.":"After sharing ideas and debating, it is time to put them into practice. The PürInstinct Games bring generations together through five competition zones and a main playing field."}</p><a href="https://purinstinctgames.com" style={{display:"inline-block",background:"#ccff00",color:"#101010",fontWeight:900,padding:"15px 22px",borderRadius:6,textDecoration:"none"}}>{fr?"DÉCOUVRIR LES PÜRINSTINCT GAMES":"DISCOVER THE PÜRINSTINCT GAMES"} →</a><p style={{fontSize:13,color:"#aaa"}}>{fr?"Illustration conceptuelle. Lieu et programmation à confirmer.":"Concept illustration. Venue and programme to be confirmed."}</p></div></section>
 <Toolbox fr={fr}/>
 <section id="participer" style={{maxWidth:1100,margin:"auto",padding:"40px 0"}}><h2>{fr?"Participer au mouvement":"Join the movement"}</h2><p>{fr?"Inscriptions, infolettre, bénévolat et partenariats à venir.":"Registration, newsletter, volunteering and partnerships coming soon."}</p></section>
 <footer style={{maxWidth:1100,margin:"auto",borderTop:"1px solid #555",paddingTop:30}}><h2>{fr?"Moins de spectateurs. Plus de pratiquants.":"Fewer spectators. More participants."}</h2><p>PürInstinct × DominiqueSoucy.com</p><Link href={fr?"/fr":"/en"}>{fr?"Retour à l’accueil":"Back home"}</Link></footer></div>;
}
