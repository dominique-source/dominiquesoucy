import Manifesto from "./manifesto";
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
 <section id="projet" style={{maxWidth:1100,margin:"auto",padding:"40px 0",borderTop:"1px solid #555"}}><h2>{fr?"Sept grands chantiers":"Seven key themes"}</h2><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12}}>{topics.map((t,i)=><article key={t} style={{border:"1px solid #555",padding:24}}><span style={{color:"#ccff00"}}>0{i+1}</span><h3>{t}</h3></article>)}</div></section>
 <section style={{maxWidth:1100,margin:"auto",padding:"40px 0"}}><h2>IMPACT 17</h2><p>{fr?"17 minutes pour défendre une idée, suivies d’un échange avec le public. Chercheurs, jeunes, parents, entraîneurs et citoyens : la parole est à vous.":"17 minutes to present an idea, followed by a public discussion."}</p><h2>PürInstinct Games</h2><p>{fr?"Un festival sportif municipal pour expérimenter le sport communautaire. Lieu et programmation à confirmer avec les partenaires.":"A municipal sports festival. Venue and programme to be confirmed."}</p></section>
 <section id="participer" style={{maxWidth:1100,margin:"auto",padding:"40px 0",borderTop:"1px solid #555"}}><h2>{fr?"Le Québec prend la parole":"Québec speaks"}</h2><p>{fr?"Proposez une idée, un texte, une recherche ou une vidéo de cinq minutes. Après modération, la communauté pourra voter et commenter. Les contributions populaires et émergentes nourriront le forum, sans remplacer l’expertise scientifique.":"Submit an idea, text, research or five-minute video. Moderated contributions will inform the forum through community voting and discussion."}</p><p>{fr?"À venir : dépôt de contributions, votes, commentaires, infolettre, candidatures de conférenciers, bénévolat et partenariats. Les inscriptions ne sont pas encore ouvertes.":"Coming soon: submissions, voting, comments, newsletter, speaker applications, volunteering and partnerships. Registration is not yet open."}</p></section>
 <footer style={{maxWidth:1100,margin:"auto",borderTop:"1px solid #555",paddingTop:30}}><h2>{fr?"Moins de spectateurs. Plus de pratiquants.":"Fewer spectators. More participants."}</h2><p>PürInstinct × DominiqueSoucy.com</p><Link href={fr?"/fr":"/en"}>{fr?"Retour à l’accueil":"Back home"}</Link></footer></div>;
}
