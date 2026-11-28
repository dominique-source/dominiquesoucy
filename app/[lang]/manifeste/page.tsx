import Image from "next/image";
import Link from "next/link";
import { locale } from "@/lib/i18n";
import "./manifesto.css";

export const metadata = { title: "Arts sportifs — Transcender le sport" };

const assets = "/assets/manifeste";

const pages = [
  { image: true, width: 651, height: 973, fr: "Couverture", en: "Cover", previewTitle: "ARTS SPORTIFS", preview: "Transcender le sport · Un manifeste écrit par Dominique Soucy." },
  { image: true, width: 552, height: 838, fr: "Page de titre", en: "Title page", previewTitle: "TRANSCENDER LE SPORT", preview: "Écrit par Dominique Soucy, avec la participation de Kadidja Haidara." },
  { image: true, width: 1332, height: 973, fr: "Dédicace et ouverture", en: "Dedication and opening", previewTitle: "L’URGENCE D’AGIR", preview: "Un père, une réflexion sur l’éducation et la place du sport dans la vie des enfants." },
  { image: true, width: 1332, height: 973, fr: "Témoignages", en: "Testimonials", previewTitle: "LES TÉMOIGNAGES", preview: "Des regards de personnes qui ont accompagné et nourri cette réflexion." },
  { image: false, fr: "Table des matières et préface", en: "Contents and foreword", previewTitle: "PRÉFACE", preview: "L’éducation, c’est partout, en tout temps. C’est l’application des connaissances. C’est l’action bien plus que les grandes théories." },
  { image: false, fr: "Prologue", en: "Prologue", previewTitle: "NOUS SOMMES LE CHANGEMENT", preview: "Nous devons reconnecter avec le sport, au-delà de la performance et du paraître." },
  { image: false, fr: "Parcours personnel", en: "Personal journey", previewTitle: "LE PARCOURS", preview: "Le feu intérieur, le désir profond d’apprendre et de s’améliorer. Une histoire personnelle au cœur du manifeste." },
  { image: false, fr: "Chapitre 1 — Définitions et commentaires", en: "Chapter 1 — Definitions and comments", previewTitle: "CHAPITRE 1", preview: "Socrate et Platon disaient du sport qu’il est excellent pour l’être humain. À son origine, le sport avait une cause noble." },
];

const readerPages = [
  {
    number: 3, title: "Dédicace et ouverture",
    left: `À Rosalie, Éloi et Adèle. I have a dream, que mes enfants puissent vivre dans un monde où le sport est un outil de développement global de l’être humain dans toute sa splendeur.`,
    right: `Arts Sportifs, c’est d’abord un père qui sent l’urgence d’agir devant la réalité qu’il perçoit.

Je suis à la recherche d’outils me permettant, en tant que parent, d’aider à l’éducation de mes enfants. Il faut dire qu’on m’a dit à répétition, depuis 5 ans : «Tes enfants vont être dans le basket, c’est certain, avec des parents comme toi et ta femme»… Pas nécessairement. Comme parent, je cherche à transmettre des valeurs intangibles à mes enfants. Évidemment, j’aimerais bien que le sport en fasse partie; mais dans sa forme actuelle, je ne suis pas convaincu que le sport corresponde à ces valeurs. Je ne souhaite surtout pas me réveiller dans 10 ans, quand mon aînée aura 14 ans, et réaliser que le système sportif dans lequel elle gravite est complètement inadéquat.

J’ai le sentiment d’urgence.

Voici Arts Sportifs.`,
  },
  {
    number: 4, title: "Témoignages",
    left: `Commentaires sur Pur Instinct et sur Arts Sportifs

Pur instinct est une activité sportive dynamique qui nécessite un répertoire de mouvements/gestes. Courir, sauter, lancer, attraper, frapper l'engin avec un segment du corps, esquiver, etc. En sus, Pur instinct sollicite les habiletés motrices suivantes: agilité, coordination, vitesse, orientation spatio-temporelle, etc. Les fondements du mouvement couronnés par les habiletés motrices sont considérés par les experts en développement à long terme des athlètes, comme les fondements pour l'apprentissage et l'exécution de techniques de base des sports traditionnels. Pur instinct est une activité sportive idéale pour les enfants, les adolescents et les adultes qui se déroule dans un climat de joie et de plaisir.

-Charles H. Cardinal
Consultant en DLTA et planification de l'entraînement

«Le manifeste Arts Sportifs est plus qu’une réflexion sur le sport contemporain. Il est une piste de solution concrète à ses problématiques et un guide pour les athlètes des générations futures; un guide qui transcende le sport».

-Seydou Junior Haïdara

"Une réflexion nécessaire pour quiconque considère le sport comme un véhicule de valeurs, un mode de vie et d'éducation."

-Caroline St-Pierre

"Ce livre est une puissante reconnexion avec une vision du sport à l'état pur. Nous sommes transportés vers plusieurs prises de conscience à propos des raisons de faire du sport et de comment nous le faisons en tant qu'individu et société. Avec Pur Instinct, son sport révolutionnaire, Dominique nous engage à passer à l'action différemment.»

-Mathieu Paradis`,
    right: `Pour moi, le sport, c’est toute ma vie. La victoire, la défaite, le désir de se dépasser et tout donner ce que tu as en dedans… C’est de cette façon que j’ai grandi et que j’ai affronté la vie jusqu’à ce jour. Comme athlète amateur ou professionnel, le football c’était 7 jours sur 7, 12 mois par année. La journée où j’ai pris ma retraite (été 2008), après 18 ans de «carrière», un GRAND vide est apparu. Le genre de « feeling » que je n’avais jamais ressenti. À ce moment, comme jeune retraité (à peine 30 ans), j’étais à la recherche de quelque chose pour remplir ce vide. Je l’ai finalement retrouvé en « PUR INSTINCT ». Ce nouveau mouvement m’a permis de trouver ce que je recherchais. Le dépassement de soi, l’esprit d’équipe, le goût de gagner et également l’occasion de revivre le sentiment de défaite. Pouvoir compétitionner avec des athlètes de haut niveau est primordial dans ma vie, car je retrouve des gens comme moi… Des PURS ATHLÈTES!

- Pascal Masson`,
  },
  {
    number: 5, title: "Table des matières et préface",
    left: `Table des matières

Préface — 4
Prologue — 5

Partie 1: Fondation
Chapitre 1 Définitions et réflexions — 7
Chapitre 2 L’éthique sportive — 9

Partie 2: Écroulement
Chapitre 3 Violence dans le sport. Le sport doit évoluer — 10
Chapitre 4 Les professionnels du sport — 12
Chapitre 5 La face cachée des sports collectifs — 15

Partie 3: Structure
Chapitre 6 La confiance en soi intrinsèque — 16
Chapitre 7 La création du talent — 18
Chapitre 8 Le rôle du joueur, du parent et de l’entraîneur — 21
Chapitre 9 Le sport après 16 ans — 22

Partie 4: Innovation
Chapitre 10 Les trésors japonais — 24
Chapitre 11 Transcender le sport. Les Purathlètes. — 26
Chapitre 12 Innovation sportive : Pur Instinct — 28

Remerciements — 30`,
    right: `Préface

L’éducation, c’est partout, en tout temps. C’est l’application des connaissances. C’est l’action bien plus que les grandes théories. C’est d’agir pour le bien de notre propre vie et celle des autres. En 2014, pour la société, la vision de l’éducation est plutôt une échelle d’années de scolarité à atteindre. Malgré tout, l’école de la vie ramène chaque individu à la réalité, secondaire 3 ou Doctorat en poche. Plus les années avancent, plus on vieillit physiquement. Personne n’y échappe. Et qui continue de grandir? Grandir dans le sens d’évoluer personnellement, d’aller chercher le meilleur de soi-même en tout temps et d’aider les autres. Car nos connaissances et ce que l’on a fait dans le passé, ne valent plus rien si on ne fait rien aujourd’hui. L’éducation, c’est une responsabilité sociale. C’est tout le monde qui est impliqué, pas seulement les professeurs.

Les moteurs d’éducation sont nombreux dans le monde, mais à mon avis, l’un des plus puissants de notre société actuelle est le Sport, avec un grand « S ». Pas juste le sport d’élite, comme on voit aux Jeux Olympiques. Je parle du sport de tous les niveaux, peu importe comment il est pratiqué. Avec la passion qu’il génère à l’intérieur de nous, le sport permet d’apprendre plus efficacement sur nous-mêmes que bien d’autres choses dans notre vie. Dans le sport il y a le jeu, et dans le jeu il y a le plaisir. Et c’est ce plaisir qui est la base d’une éducation saine.

Je revis encore parfaitement la sensation de bien-être qui m’habitait lorsque j’étais sur un terrain de golf, seul devant un coucher de soleil, essayant de jouer le plus de trous possibles avant la noirceur. Je ne voulais jamais que ça finisse. Du plaisir et l’envie de jouer, c’était tout ce qu’il y avait. Pas de coach. Pas de jugement. Pas de violence. Pas de peur. Pas de cellulaire! Souvent, j’en oubliais même le pointage que je jouais. On dirait que le temps s’arrêtait. Il y avait là-dedans quelque chose de spirituel que je ne réalisais pas à ce moment. Je développais une éthique de travail, un sens de l’organisation, une capacité à faire face aux changements, un niveau de persistance élevé, etc. Tout ça en ayant du plaisir. En plus, j’entrais souvent dans la « zone », cet état d’être que tous les sportifs recherche et qui est déjà à l’intérieur de chacun d’entre nous.

Voilà un des joyaux derrière ce Manifeste : le sport Pur Instinct. Il est l’outil utilisé pour éduquer directement dans l’action et se veut un retour aux vrais fondements du sport. C’est un outil puissant pour vivre la « zone ». Ça dépasse le niveau intellectuel. Il faut l’essayer ce sport pour comprendre.

Ce Manifeste, quant à lui, n’est pas un livre ordinaire. Il demande l’esprit ouvert à recevoir un message peu répandu dans la société. C’est une vision du sport pour le futur basé sur des faits. Cette réalité peut même offenser. Afin de nous engager vers un environnement sportif plus sain et plus éducatif, le mouvement Arts Sportifs nous conscientise d’abord avec des observations justes sur notre comportement et notre manière de penser à travers le sport. Puis, il nous lance le grand défi de se responsabiliser individuellement et collectivement face à ce qui est.`,
  },
  {
    number: 6, title: "Prologue",
    left: `Nous sommes le changement. Et pour ce faire, il faut passer à l’action aujourd’hui, pas demain. Nous devons reconnecter avec le sport, au-delà de la performance et du paraître.

La beauté dans ce processus de reconnexion est qu’il n’y a rien à découvrir. Tout est déjà là depuis longtemps...

Mathieu Paradis,

Entraîneur de la PGA du Canada et co-fondateur de Focus Golf.`,
    right: `Prologue

Art sportifs s’adresse principalement aux parents et aux éducateurs. Les éducateurs sont ceux qui nous transmettent des valeurs, et non ceux qui ne font que nous apprendre des choses. Les parents sont les premiers éducateurs des enfants.

Ce manifeste n’est pas une finalité. C’est une réflexion qui a débuté individuellement mais qui vise à inclure la collectivité. Loin d’être statique, cette réflexion se veut dynamique et vivante.

Les sports contemporains ont, selon moi, atteint leur limite. Nous vivons présentement une période sportive pauvre aux niveaux spirituel et philosophique et nous devons sentir l'urgence d'agir pour nos générations à venir et nous-mêmes, afin de redonner au sport son sens profond. Ma réflexion personnelle m’a emmenée, il y a trois ans, à inventer Pur Instinct.

Je suis Dominique Soucy.

Les personnes très proches de moi, comme ma femme, connaissent la grandeur de mon sarcasme, les touches de mon humour noir et mon côté philosophe. Les jeunes que j’ai le privilège d’entraîner me trouvent transparent, direct, drôle parfois, mais surtout, plus ils vieillissent, plus ils comprennent: je suis là pour les aider à progresser, je ne fais pas le travail pour eux. Je ne juge jamais les gens; j’ai une opinion sur leurs remarques et une réponse à leurs questions. Cette réponse, malgré ses apparences, est mûrement réfléchie et c’est pourquoi elle est lancée du tac-o-tac. J’aime réfléchir. Pas au passé. Pas au futur. J’aime réfléchir dans l’ici et le maintenant.

Ce manifeste est un legs à mes enfants (trois à l’heure d’écrire ces mots). Mon histoire personnelle vous est seulement racontée afin de vous aider à mieux comprendre l’origine et les concepts de ce manifeste.

Je suis né en Alberta, d’une mère francophone caucasienne du Nouveau-Brunswick et d’un père anglophone nigérian (du Nigéria et non Niger). Je ne connais pas mon géniteur. Je lui ai parlé, une fois. Je pense que c’était vers l’âge de 5 ans.

Évidemment, Arts Sportifs, ça traite de sport.

Du plus loin que je me souvienne, j’ai toujours été un sportif. Soccer, tennis, judo, water-polo, athlétisme, hockey, volley-ball, baseball. À 10 ans, je suis tombé dans le basket-ball. Aujourd’hui, je joue au squash, je fais du yoga, je commence le ski de fond, et bien sûr, je joue à Pur Instinct, ma création.`,
  },
  {
    number: 7, title: "Parcours personnel",
    left: `À 9 ans, malgré mon aisance, j’ai abandonné le soccer. Je ne voulais pas jouer au soccer avec 11 joueurs sur le terrain, je ne voulais pas occuper une position unique. À 11 ans, malgré mon bon sens du jeu, j’ai décidé d’abandonner le hockey. Je jouais dans une équipe de bas niveau, parce que ma mère n’avait pas de voiture et j’étais contraint de jouer dans la même équipe qu’un de mes amis du quartier pour avoir un transport. Ma mère trouvait que ça coûtait cher et elle n’aimait pas l’ambiance d’aréna, et moi, je ne voulais pas jouer avec les mises en échec, permises à partir de 12 ans, et les batailles qui venaient avec. À cette époque, j’en étais aussi à un moment où je devais faire le choix entre une école privée ou encore, l’école du quartier, qui n’avait pas très bonne réputation à l’époque.

Au secondaire, je me suis lancé dans le basket. Je n’étais pas le meilleur. Ainsi, dès la première année du secondaire, je me suis consacré à des entraînements l’été, grâce à un calendrier sportif que j’avais moi-même créé sur une feuille vierge. Je respectais religieusement mon programme. Souvent seul avec mon ballon, dans la rue ou au parc. Pendant de nombreux étés, ce fut mon refuge personnel.

J’ai été coupé de toutes les équipes «élites» qui existaient. En secondaire 5, je n’ai pas été recruté pour jouer collégial AAA… pas même AA. Apparemment, je n’étais «pas assez athlétique», je lançais mal… Mais ce que les gens ne savaient pas, c’est que j’avais mon feu; le feu qui brûlait en moi à chaque fin de saison; ce désir profond d’apprendre et de m’améliorer. Ce qu’ils ne savaient pas, c’est que j’avais un rêve.

Samuel, une connaissance qui est devenu un très bon ami, m’a vu jouer et m’a proposé de venir tenter ma chance au camp du collège AAA où il jouait. Non seulement j’ai fait l’équipe, mais trois ans plus tard, j’ai été élu meilleur joueur de la province de Québec. Belle ironie.

Par la suite, j’ai préféré l’Université Laval aux États-Unis, principalement à cause de ma copine, aujourd’hui devenue ma femme. J’ai étudié en psychologie le temps d’une session. J’ai complété un certificat dans le domaine, mais j’ai finalement transféré en physiothérapie, au grand bonheur de ma mère, qui souhaitait que son fils ait un « emploi stable ».`,
    right: `À ma 5e année universitaire, j’ai démarré le projet Manipule le jeu. Les profits de la vente de ce DVD, dans lequel on pouvait suivre 300 exercices de dribble, ont servi à construire une maison pour des orphelins d’Ouganda. Seul et autodidacte, j’ai travaillé sur ce projet pendant plus de 400 heures.

Éventuellement, j’ai songé à aller jouer en Europe, au niveau professionnel; j’avais même un agent sportif en France. Cependant, un beau jour, j’ai décidé de laisser tomber mon rêve. Je ne voulais pas, au final, aller faire tourner un ballon sur mon nez en Alaska; ce que je voulais, c’était fonder une famille, me marier, et faire des projets sportifs sociétaux. Ainsi, je suis resté à Québec et j’ai commencé à jouer pour les Kebs, un club de basketball professionnel (ou semi-professionnel) qui démarrait à Québec.

Un an plus tard, je me suis marié. Lors de notre voyage de noces, nous avons passé deux semaines en Espagne, puis deux semaines en Ouganda pour la construction de maisons pour orphelins avec l’organisme Watoto Child Care Ministeries, menant ainsi à bien le projet Manipule le jeu. C’était la première fois que j’utilisais le sport et mes habiletés à des desseins supérieurs; ce fut une épiphanie. À mon retour, j’ai abandonné la pratique de la physiothérapie afin de me consacrer à la profession d'entraîneur de joueurs et de joueuses de basket-ball à mon ancienne école secondaire.

J’ai cessé le basket-ball professionnel à la naissance de ma première fille, Rosalie, en raison des longs voyages qu’une telle carrière imposait. J’ai toujours rêvé d’être un père.

La philosophie Racines sportives provient de mon éducation familiale, de mon éducation sportive, de mon expérience, tant comme entraîneur que comme père. Elle est également influencée de nombreuses lectures et de multiples rencontres avec des amis, des mentors et des connaissances du monde du sport.

Racines sportives, le nom de ma compagnie, c’est une de façon de voir le monde; une façon qui, même si elle est simple en surface, prend sa base dans des réflexions profondes, complexes et diversifiées… comme les racines d’un arbre.

Cet arbre, il a commencé à pousser il y a très longtemps. Pur Instinct et ce manifeste, ce sont ses premiers fruits mûrs prêts à être cueillis.`,
  },
  {
    number: 8, title: "Chapitre 1 — Définitions et commentaires",
    left: `CHAPITRE 1
DÉFINITIONS ET COMMENTAIRES

«Happy? Happy is not a word we think about in a game (...) We are in the middle of a contest, nobody’s happy.»
Gregg Popovich`,
    right: `Socrate et Platon disaient du sport qu’il est excellent pour l’être humain. À son origine, le sport avait, chez les Grecs tout comme chez les Asiatiques à la même époque, une cause noble. Trois causes nobles, pour être plus précis :

1) Le sport doit permettre une amélioration de la forme physique générale et prévenir le vieillissement précoce du squelette et des organes internes. Peu de blessures, pas de commotion cérébrale.

2) Le sport doit permettre une sensation d’euphorie, de plaisir, et par le fait même, diminuer les effets du stress quotidien sur l’être humain.

3) Le sport doit amener l’être humain dans un état quasi second de concentration avancée.

Forme physique

Maintenant, posez-vous la question: est-ce que le sport que pratique mon enfant améliore vraiment sa condition physique? La condition physique englobe plusieurs aspects : force, vitesse, souplesse, endurance. Chez les Grecs, on pratiquait la gymnastique et une amorce d’athlétisme; chez les Chinois, on s’adonnait aux arts martiaux.

Force, vitesse, souplesse, endurance. La plupart des sports modernes sont loin de combiner tous ces éléments comme le faisaient les sports antiques. La lutte, le décathlon, le pentathlon, autant de sports complets, nobles, mais négligés et tombant dans l’oubli. J’ai eu la chance de pratiquer le judo et les apprentissages que j’ai tirés de cet art martial me suivent encore aujourd’hui, tant au niveau éthique que sportif et mental. Dès les premiers cours, on apprend le respect de soi, de l’environnement, des entraîneurs et de l’adversaire.

On estime que pour une partie de football de la NFL qui dure trois heures, le temps réel de jeu est de 11 minutes. 11 minutes! Bien sûr, je comprends que le sport élite, c’est aussi l’entraînement qui vient avec; mais le sport collectif, par nature, devrait être une activité en continu, avec un engagement moteur élevé. Le nombre de touches de balle significatives pour chaque joueur se doit aussi d’être supérieur, pas normal de ne pas toucher à l’objet pendant 5 minutes consécutives.

Au hockey, le temps de glace est compté. Il faut plusieurs minutes aux surfaceuses pour qu’une patinoire soit prête. Ainsi, on joue 20 minutes, on s’assoit 20 minutes, on rejoue 20 minutes, on se rassoit 20 minutes et on joue 20 autres minutes. Une partie dure réellement en moyenne 2 heures 30 minutes. La moyenne de temps de glace de Sidney Crosby est de 22 minutes et 38 secondes par match, et il est le meilleur joueur! Il faut dire qu’à ses débuts, le hockey était très aérobique, mais beaucoup moins rapide et donc, peu spectaculaire et moins vendeur. On a sacrifié l’aspect cardio-vasculaire du sport pour le plaisir des spectateurs… mais pas pour celui des joueurs. En réduisant considérablement le nombre de joueurs par équipe (plus de minutes de jeu par joueur) et en diminuant le temps entre les périodes, la notion d’endurance reprendrait sa place.`,
  },
];

export default async function ManifestoPage({ params }: { params: Promise<{ lang: string }> }) {
  const lang = locale((await params).lang);
  const fr = lang === "fr";
  const excerpt = fr ? "Lire les 8 premières pages" : "Read the first 8 pages";

  return (
    <article className="manifesto">
      <Link className="manifesto-back" href={`/${lang}#parcours`}>
        {fr ? "← 30 ans sur le terrain" : "← 30 years on the field"}
      </Link>
      <div className="manifesto-hero">
        <Image className="manifesto-cover" src={`${assets}/page-1.webp`}
          width={651} height={973} sizes="(max-width: 680px) 68vw, 296px"
          alt={fr ? "Couverture originale du manifeste Arts sportifs" : "Original Arts sportifs manifesto cover"} />
        <div className="manifesto-copy">
          <p className="manifesto-kicker">{fr ? "Le manifeste · Édition numérique" : "The manifesto · Digital edition"}</p>
          <h1>Arts sportifs</h1>
          <p className="manifesto-subtitle">Transcender le sport</p>
          <p>{fr ? "Et si on regardait le sport comme une forme d’art?" : "What if we looked at sport as an art form?"}</p>
          <p className="manifesto-credits">
            {fr ? "Écrit par Dominique Soucy" : "Written by Dominique Soucy"}<br />
            {fr ? "Avec la participation de Kadidja Haidara" : "With the participation of Kadidja Haidara"}
          </p>
          <a className="manifesto-button" href="#extrait">{excerpt} <span aria-hidden="true">↓</span></a>
          <p className="manifesto-status">
            <strong>{fr ? "PDF · 10 $ CA" : "PDF · CA$10"}</strong>
            {" · "}{fr ? "Mise en vente à venir" : "Available for purchase soon"}
          </p>
        </div>
      </div>
      <section className="manifesto-excerpt" id="extrait" aria-labelledby="manifesto-excerpt-title">
        <div className="manifesto-excerpt-header">
          <div>
            <h2 id="manifesto-excerpt-title">{excerpt}</h2>
            <p>{fr ? "Les huit premières pages du manifeste sont accessibles gratuitement en lecture en ligne." : "The first eight pages are available to read online for free. Original text in French."}</p>
          </div>
          <a className="manifesto-button" href="#lecture">
            {fr ? "Accéder aux 8 pages" : "Read all 8 pages"}
            <span aria-hidden="true">↓</span>
          </a>
        </div>
        <ol className="manifesto-pages">
          {pages.map((page, index) => {
            const number = index + 1;
            const label = fr ? page.fr : page.en;
            return (
              <li key={number}>
                <a href={`#lecture-page-${number}`}
                  aria-label={fr ? `Lire la page ${number} — ${label}` : `Read page ${number} — ${label}`}>
                  {page.image ? (
                    <Image src={`${assets}/page-${number}.webp`} width={page.width!} height={page.height!}
                      sizes="(max-width: 480px) 85vw, (max-width: 900px) 42vw, 260px" alt="" />
                  ) : (
                    <div className="manifesto-page-preview">
                      <small>{String(number).padStart(2, "0")} / ARTS SPORTIFS</small>
                      <strong>{page.previewTitle}</strong>
                      <p>{page.preview}</p>
                      <span className="manifesto-page-read">{fr ? "Lire cette page" : "Read this page"} ↗</span>
                    </div>
                  )}
                  <span>{number} · {label}</span>
                </a>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="manifesto-reader" id="lecture" aria-labelledby="manifesto-reader-title">
        <div className="manifesto-reader-heading">
          <p className="manifesto-kicker">{fr ? "Extrait gratuit" : "Free preview"}</p>
          <h2 id="manifesto-reader-title">{fr ? "Les 8 premières pages" : "The first 8 pages"}</h2>
          <p>{fr ? "Le texte original est présenté en français, dans l’ordre du manifeste." : "Original French text, presented in the order of the manifesto."}</p>
        </div>
        <details className="manifesto-reader-page" id="lecture-page-1" open>
          <summary><span>01</span>{fr ? "Couverture" : "Cover"}</summary>
          <div className="manifesto-reader-cover">
            <Image src={`${assets}/page-1.webp`} width={651} height={973} alt="Couverture du manifeste Arts sportifs" />
          </div>
        </details>
        <details className="manifesto-reader-page" id="lecture-page-2">
          <summary><span>02</span>{fr ? "Page de titre" : "Title page"}</summary>
          <div className="manifesto-reader-cover">
            <Image src={`${assets}/page-2.webp`} width={552} height={838} alt="Page de titre du manifeste Arts sportifs" />
          </div>
        </details>
        {readerPages.map((page) => (
          <details className="manifesto-reader-page" id={`lecture-page-${page.number}`} key={page.number}>
            <summary><span>{String(page.number).padStart(2, "0")}</span>{page.title}</summary>
            <div className="manifesto-reader-spread">
              <div><p>{page.left}</p></div>
              <div><p>{page.right}</p></div>
            </div>
          </details>
        ))}
      </section>
    </article>
  );
}
