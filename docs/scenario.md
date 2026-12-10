# La Sardine Borgne : scénario complet

Document de référence pour l'implémentation. Univers, personnages, lieux et répliques 100 % originaux.
Chaque niveau donne : lieux, personnages, objets, énigmes (avec solution pas à pas), dialogues clés.
Les identifiants entre `backticks` sont des propositions de noms pour le code (`id` de salle, d'objet, de drapeau).

Verbes disponibles dans le moteur : Donner, Ouvrir, Fermer, Prendre, Regarder, Parler à, Utiliser, Pousser, Tirer.

---

## Pitch

Gaspard Lacrevette veut devenir pirate. Problème : depuis dix ans, l'archipel des Bigorneaux appartient à la
**Compagnie Royale des Mers Bien Tenues**, dirigée par la **Baronne Hortense Tampon-Duroc**, qui a rendu la
piraterie… administrative. Il faut une licence, un formulaire en trois exemplaires et un tampon pour avoir le droit
d'aborder un navire. Les vrais pirates ont disparu, ou se sont reconvertis dans la vente de souvenirs.

Le plus grand d'entre eux, le **capitaine Barbe-Grise**, n'est pas mort en mer : il croupit à **Fort-Paperasse**,
condamné pour « piraterie sans licence, récidive, et port de barbe non déclarée ». Il doit trois tournées à
la Mère Trognon, qui n'a jamais oublié une dette de sa vie.

Gaspard va récupérer un navire pourri, recruter l'équipage le plus incompétent des sept mers, apprendre l'escrime
en vers auprès d'un perroquet, vaincre en duel le plus vaniteux des bretteurs, s'évader d'une forteresse de
formulaires et découvrir ce que cache vraiment le légendaire **Trésor des Trois Tournées**.

Ton : absurde, bienveillant, jamais méchant. On se moque de la paperasse, de la vanité et des pirates de pacotille,
pas des gens. Gaspard est naïf mais jamais bête : il a toujours une réplique, souvent à côté de la plaque.

## Les six niveaux en un coup d'œil

| # | Titre | Lieux | Objectif |
|---|-------|-------|----------|
| 1 | La Sardine Borgne | Quai de nuit, taverne | Entrer dans la taverne, boire son premier grog, apprendre le sort de Barbe-Grise |
| 2 | La Vieille Godasse | Quai de jour, capitainerie, marché, chantier naval | Sortir le navire de la fourrière et recruter un équipage |
| 3 | L'Île aux Alexandrins | Plage, théâtre en ruine, phare | Obtenir une épée et apprendre la Botte Rimée |
| 4 | Le Duel du Pont-Levis | Ponton de l'Île Tamponnée, pont-levis | Vaincre le Chevalier de Fendlair à l'épée et à la rime |
| 5 | Fort-Paperasse | Hall, guichets, archives, cachot | Libérer Barbe-Grise grâce à la paperasse elle-même |
| 6 | Le Trésor des Trois Tournées | Crique du Crâne Chauve, grotte, retour à la taverne | Trouver le trésor et vaincre la Baronne |

---

## Personnages

**Gaspard Lacrevette** (héros, `hero`). Jeune, enthousiaste, chemise rayée, bandana puis tricorne. Veut devenir pirate
depuis qu'il a lu un livre sur les pirates (il n'a lu que la couverture). Optimiste à toute épreuve. Texte blanc.

**Bernard** (`doorman`). Le videur de la Sardine Borgne. Une armoire à glace qui ne juge les gens que sur leur chapeau.
Parle peu. Revient au niveau 6.

**La Mère Trognon** (`barkeep`). Patronne de la taverne. Douce comme un agneau qui aurait coulé trois navires.
Elle tient une ardoise de toutes les dettes de l'archipel depuis quarante ans. Texte vert.

**Jambe-de-Bois Lucien** (`lucien`). Vieux pirate qui dort dans la taverne « depuis mardi ». Ancien second de
Barbe-Grise. Ne se réveille que pour des raisons très précises. A une jambe de bois qui le gratte (on ne sait pas
laquelle).

**Le capitaine Barbe-Grise** (`barbegrise`). Légende de l'archipel, prisonnier à Fort-Paperasse. Barbe
gigantesque dans laquelle il range des choses (une boussole, un biscuit, une souris nommée Hubert). Grandiloquent,
sentimental, très mauvaise mémoire des chiffres.

**La Baronne Hortense Tampon-Duroc** (`baronne`). Antagoniste. Dirige la Compagnie Royale des Mers Bien Tenues.
Monocle, perruque poudrée en forme de classeur, un tampon encreur à la ceinture comme une épée. Ne dit jamais « non »,
dit « dossier incomplet ». Secret honteux révélé au niveau 6.

**Le Chevalier Valère de Fendlair** (`fendlair`). Champion de la Baronne, meilleur bretteur de l'archipel.
Pourpoint violet, moustache cirée, une rose entre les dents qu'il retire pour parler. Ne se bat qu'en vers, et
considère qu'une riposte qui ne rime pas est une insulte à l'art. Vaniteux, mais beau joueur.

**Monsieur Cachet** (`cachet`). Employé de la capitainerie (niveau 2) puis de Fort-Paperasse (niveau 5) : c'est le
même homme, muté entre-temps (« promotion latérale »). Moustache triste, manchettes de lustrine. Il adore les règles
et déteste qu'on les respecte trop, car ça lui donne du travail.

**Alexandrin** (`alexandrin`). Perroquet de l'Île aux Alexandrins. Ne parle qu'en vers de douze syllabes, qu'il
compte sur ses griffes. Ancien partenaire d'entraînement d'un maître d'armes disparu. Rejoint Gaspard au niveau 3.

**L'équipage** (recruté au niveau 2) :
- **Firmin** (`firmin`), cuisinier qui a peur de l'eau. Ne monte à bord qu'avec des bottes, un parapluie et une
  bouée. Fait une soupe de poisson qui sert aussi de colle.
- **Paulette** (`paulette`), cartographe, n'a absolument aucun sens de l'orientation. Ses cartes sont superbes et
  toutes fausses. Elle tient la carte à l'envers « pour voir l'autre côté ».
- **Octave** (`octave`), mime. Ne dit jamais un mot (ses bulles affichent « … » et Gaspard commente ses gestes).
  Indispensable lors du duel final du niveau 4.

---

## Niveau 1 : La Sardine Borgne

*Port-Bigorneau, la nuit. Le niveau existe déjà dans le prototype (quai `dock`, taverne `tavern`). On garde tout,
on remplace seulement la carte « Fin du prototype » par l'accroche de l'histoire.*

### Lieux

- **Quai de nuit** (`dock`) : enseigne, porte de la taverne gardée par Bernard, tonneau, corde, poteau avec la mouette
  dans le tricorne, galion au mouillage, phare.
- **Taverne** (`tavern`) : cheminée, portrait de Barbe-Grise, Jambe-de-Bois Lucien endormi, comptoir de la Mère Trognon.

### Objets

| id | nom | où | usage |
|----|-----|----|-------|
| `herring` | hareng saur | tonneau (Ouvrir) | Donner à la mouette |
| `rope` | corde | au sol, quai | Utiliser avec le tricorne (lasso) |
| `hat` | tricorne | poteau | Utiliser pour le porter (Bernard laisse entrer) |
| `coin` | pièce de huit | dans le tricorne | Donner à la Mère Trognon |
| `grog` | chope de grog | Mère Trognon | Utiliser (boire), déclenche la fin du niveau |
| `ardoise` | ardoise de la Mère Trognon | Mère Trognon, fin du niveau | Preuve de la dette de Barbe-Grise (niveaux 5 et 6) |
| `titre` | titre de propriété de la Vieille Godasse | Mère Trognon, fin du niveau | Réclamer le navire (niveau 2) |

### Énigme (existante)

1. Ouvrir le tonneau : hareng saur.
2. Donner (ou Utiliser) le hareng à la mouette : elle s'envole avec.
3. Prendre la corde, l'utiliser avec le tricorne : Gaspard le récupère au lasso, avec une pièce de huit dedans.
4. Utiliser le tricorne : Gaspard le porte. Bernard le laisse entrer.
5. Donner la pièce à la Mère Trognon : chope de grog.
6. Utiliser le grog : **nouvelle fin de niveau ci-dessous**.

### Nouvelle fin : le hoquet qui réveille Lucien

Après « C'est... délicieusement corrosif. », au lieu de la carte de fin :

> **Gaspard** : HIC !
> *(bruitage énorme, les bouteilles tremblent, Lucien sursaute)*
> **Lucien** : À l'abordage ! Les tonneaux d'abord ! Les femmes et les perroquets ensuite !
> **Lucien** : … Ah. C'est la taverne. Qui c'est qui a hoqueté comme un canon de trente-six ?
> **Gaspard** : Gaspard Lacrevette, futur pirate. Enchanté.
> **Lucien** : Un futur pirate ? Ha ! Y a plus de pirates, petit. Y a que des pirates *agréés*.
> **Lucien** : Depuis que la Baronne Tampon-Duroc a racheté l'archipel, faut une licence pour piller. Avec photo.
> **Gaspard** : Et le capitaine du portrait ? Barbe-Grise ?
> **Lucien** : Pas disparu en mer, petit. Arrêté. « Piraterie sans licence. » Il est au cachot de Fort-Paperasse,
> sur l'Île Tamponnée, depuis dix ans. J'étais son second.
> **Mère Trognon** : Et il me doit toujours trois tournées.
> **Mère Trognon** : Écoute-moi, mon petit. Tu veux être pirate ? Ramène-moi Barbe-Grise.
> **Mère Trognon** : Il m'a laissé son navire en gage, la *Vieille Godasse*. Tiens, voilà le titre de propriété.
> *(Gaspard reçoit `titre`)*
> **Mère Trognon** : Et prends l'ardoise. Qu'il voie bien ce qu'il doit, quand tu le trouveras.
> *(Gaspard reçoit `ardoise`)*
> **Gaspard** : Un navire ! J'ai un navire ! Il est où ?
> **Lucien** : En fourrière. Comme tout le reste. Zzzz…
> *(Lucien se rendort instantanément.)*

Carte : « Fin du niveau 1. Gaspard a un chapeau, un grog dans l'estomac et un navire en fourrière. Le lendemain matin… »

Drapeaux : `level = 2`, `lucienWoke = true`.

### Répliques à ajouter (facultatif, pour enrichir)

- Regarder l'ardoise : « Une ardoise couverte de dettes. « Barbe-Grise : 3 tournées. Depuis 10 ans. Intérêts : beaucoup. » »
- Regarder le titre : « Le titre de propriété de la *Vieille Godasse*. Il y a une tache de grog en forme d'Afrique. »
- Parler à Lucien (après le réveil) : il ronfle, et marmonne « Les rimes… toujours finir sur la bonne rime… ».
  C'est le premier indice de la Botte Rimée (niveau 3).

---

## Niveau 2 : La Vieille Godasse

*Port-Bigorneau, le lendemain matin. Grand soleil, mouettes, odeur de poisson. Objectif : sortir le navire de la
fourrière et réunir un équipage de trois personnes.*

### Lieux

- **Quai de jour** (`dockDay`) : le même décor que `dock`, éclairé de jour. La taverne est fermée (« Fermé pour
  cause de lendemain »). Bernard dort assis sur une caisse, le tricorne de quelqu'un d'autre sur le nez. Sorties vers
  la capitainerie (gauche), le marché (droite) et le chantier naval (au fond, le long du quai).
- **Capitainerie** (`capitainerie`) : petit bureau étouffant de la Compagnie. Un guichet, Monsieur Cachet derrière,
  des piles de dossiers jusqu'au plafond, un tableau à crochets marqué « CLÉS PERDUES » (tous les crochets sont vides),
  une affiche « La piraterie, c'est fini. La paperasse, c'est pour la vie. ».
- **Marché aux poissons** (`marche`) : étals, caisses de poissons, un plan de la ville sur un panneau « VOUS ÊTES ICI »,
  la marmite de Firmin, l'étal de cartes de Paulette.
- **Chantier naval / fourrière** (`chantier`) : la *Vieille Godasse* hissée sur cales, couverte d'algues, un énorme
  sabot de fourrière sur le gouvernail. Grille gardée par **Bertrand**, frère jumeau de Bernard. Octave le mime, coincé
  dans sa boîte invisible devant la grille.

### Personnages du niveau

- **Monsieur Cachet** (capitainerie).
- **Bertrand** (`bertrand`), gardien de la fourrière, le même sprite que Bernard avec une casquette. « Mon frère juge
  les chapeaux. Moi, je juge les chaussures. C'est une affaire de famille. »
- **Firmin** (marché), **Paulette** (marché), **Octave** (chantier).

### Objets

| id | nom | où | usage |
|----|-----|----|-------|
| `panneau` | panneau « Vous êtes ici » | marché, Tirer le panneau | Donner à Paulette |
| `carteTerre` | carte de l'archipel (par voie de terre) | Paulette, quand elle rejoint l'équipage | Donner à Firmin |
| `bottes` | bottes de marin en caoutchouc | Firmin, quand il rejoint l'équipage | Utiliser (les porter) pour passer Bertrand |
| `cleInvisible` | clé invisible (probablement) | capitainerie, Prendre le crochet vide | Utiliser avec Octave |
| `planche` | planche vermoulue | chantier, Prendre la coque | Donner à Cachet comme preuve |
| `permis` | permis d'enlèvement d'épave | Cachet | Donner à Bertrand |

`titre` (niveau 1) sert aussi ici.

### Énigmes et solution

L'ordre est libre entre les trois membres d'équipage, mais Firmin dépend de Paulette, et la fourrière dépend de Firmin.

**A. Paulette, la cartographe perdue.**
1. Parler à Paulette : elle vend des cartes magnifiques mais n'en a vendu aucune. Elle cherche le port depuis trois
   jours. « Je suis sûre qu'il est par là. » (Elle montre la terre.)
2. Elle promet de suivre quiconque lui dira *où elle est*.
3. Regarder le plan de la ville : « Un plan avec une flèche « Vous êtes ici ». Ce panneau en sait plus que Paulette. »
4. Tirer le panneau (Prendre : « Il est vissé. Mais pas très bien. ») : `panneau`.
5. Donner le panneau à Paulette : « Je suis ICI ! Ça alors ! Toute ma vie, je me suis demandé. »
   Elle rejoint l'équipage et offre sa plus belle carte : `carteTerre`, qui relie toutes les îles… par la terre.

**B. Firmin, le cuisinier qui a peur de l'eau.**
1. Parler à Firmin : il ferait volontiers la cuisine pour un équipage, mais il ne monte pas sur un bateau. Jamais.
   « L'eau, c'est bon pour la soupe. Et encore, je la fais au vin. »
2. Donner `carteTerre` à Firmin : « On y va par la terre ? Pas une goutte d'eau de tout le voyage ? Alors j'en suis ! »
   Gaspard : « Euh… oui. Absolument. Par la terre. »
3. Il rejoint l'équipage et donne sa paire de bottes de rechange (« Au cas où il pleuvrait sur la terre ») : `bottes`.

**C. Octave, le mime enfermé.**
1. Regarder Octave : « Un mime. Il est enfermé dans une boîte invisible. Ça a l'air très inconfortable. »
2. Parler à Octave : il mime une serrure, une clé qui tourne, puis fait non de la tête, désespéré.
3. Ouvrir Octave : « Je n'ai pas la clé. Ni la boîte, d'ailleurs. »
4. À la capitainerie, Regarder le tableau des clés perdues : tous les crochets sont vides. Prendre le crochet :
   « Il n'y a rien. … Ou alors c'est une clé invisible. » → `cleInvisible`.
5. Utiliser la clé invisible avec Octave : il mime la porte qui s'ouvre, sort, s'étire, et serre la main de Gaspard
   avec effusion. Il mime un marin hissant une voile : il rejoint l'équipage.

**D. Le navire en fourrière.**
1. Parler à Monsieur Cachet. Il exige pour libérer un navire : le titre de propriété, l'acquittement des frais de
   fourrière (« dix ans à une pièce par jour, plus les intérêts, plus les frais de calcul des intérêts ») et un tampon.
   Gaspard n'a pas trois mille six cent cinquante pièces de huit.
2. Cachet, distraitement : « Bien sûr, si c'était une *épave*, ce serait gratuit. Les épaves, ça ne paie rien.
   Ça encombre, c'est tout. »
3. Au chantier, Bertrand bloque la grille : « Avec des chaussures de terrien ? Non. » Utiliser `bottes` :
   « Des bottes de marin ! Voilà un homme qui sait vivre. Entre. »
4. Prendre (ou Pousser) la coque de la *Vieille Godasse* : un morceau entier se détache. `planche`.
   « Oups. Bon, c'est pour la bonne cause. »
5. Donner `titre` puis `planche` à Cachet (l'ordre n'importe pas, il les lui faut tous les deux). Il examine la planche,
   qui s'effrite dans ses mains. « Mais c'est une épave ! » Il tamponne avec plaisir un `permis` :
   « ÉPAVE. Enlèvement autorisé. Et je vous prie de me retirer cette horreur du port avant ce soir. »
   Gaspard : « Avec plaisir, monsieur Cachet. »
6. Donner `permis` à Bertrand : il retire le sabot de fourrière (bruitage métallique).

**E. Le départ.** Quand les trois membres d'équipage ont rejoint (`crewFirmin`, `crewPaulette`, `crewOctave`) et que le
sabot est retiré (`shipFreed`), Utiliser (ou Ouvrir) la *Vieille Godasse* au chantier lance la cinématique de départ.
S'il manque quelqu'un : « Je ne vais pas manœuvrer un trois-mâts tout seul. Il me faut un équipage. Un vrai. Enfin, un
équipage. »

### Dialogues clés

Monsieur Cachet, première rencontre :
> **Cachet** : Bonjour. Vous avez un ticket ?
> **Gaspard** : Un ticket pour quoi ?
> **Cachet** : Pour être reçu. Le distributeur est en panne depuis quatre ans. Je vous reçois quand même, mais je le
> note dans le registre des irrégularités.
> **Gaspard** : Je viens récupérer mon navire. La *Vieille Godasse*.
> **Cachet** : *(il feuillette une pile pendant un temps très long)* Ah. La *Vieille Godasse*. Saisie il y a dix ans
> pour « piraterie sans licence ». C'est un dossier très lourd. *(Il soulève une seule feuille.)* Enfin, sur le principe.

Choix de dialogue avec Cachet :
- « Comment on obtient une licence de pirate ? » → « Il faut le formulaire L-7. Qui s'obtient au guichet des licences.
  Qui est fermé jusqu'à l'obtention de la licence d'ouverture des guichets. » (Gag récurrent, sans issue.)
- « Combien pour récupérer mon navire ? » → les frais de fourrière, et l'indice sur les épaves.
- « Vous aimez votre travail ? » → « J'adore les règles. Ce que je déteste, c'est les gens qui les respectent.
  Ils me donnent des dossiers à traiter. »
- « Au revoir. » → « Prenez un ticket en sortant. Ah non, il est en panne. »

Départ (cinématique, sur le pont) :
> **Paulette** : *(elle déplie sa carte à l'envers)* Cap sur l'Île Tamponnée ! C'est… par là.
> **Firmin** : Dites, c'est bizarre, cette prairie. Elle bouge.
> **Paulette** : Sur ma carte, c'est une prairie.
> **Firmin** : C'EST DE L'EAU !
> *(Firmin s'enferme dans la cambuse avec son parapluie ouvert.)*
> **Octave** : *(il mime un capitaine qui scrute l'horizon, puis un poisson, puis un naufrage)*
> **Gaspard** : Merci, Octave. Très encourageant.

Carte : « Fin du niveau 2. Trois jours plus tard, la *Vieille Godasse* s'échoue en douceur sur une île qui n'est pas du
tout l'Île Tamponnée. »

---

## Niveau 3 : L'Île aux Alexandrins

*Une petite île tropicale, jadis l'école d'escrime du grand Maître Ambroise Pointevers, bretteur et poète, disparu
depuis longtemps. Objectif : obtenir une épée et apprendre la Botte Rimée, la seule façon de battre le Chevalier de
Fendlair, champion de la Baronne. Ce niveau sert aussi de tutoriel au système de duel (voir niveau 4).*

### Lieux

- **Plage** (`plage`) : la *Vieille Godasse* échouée, un panneau de bois « Île aux Alexandrins. Ici enseigna Maître
  Pointevers. Défense de rimer pauvrement. », Firmin qui fait cuire de la soupe sur un feu de camp (soulagé d'être sur
  la terre ferme), Paulette qui cartographie un crabe, Octave qui mime un château de sable. Chemin vers le théâtre
  (droite) et vers le phare (gauche, sur un rocher).
- **Théâtre en ruine** (`theatre`) : gradins de pierre envahis de lianes, une scène, la statue de Maître Pointevers
  brandissant une vraie épée, une plaque sur le socle (illisible sous la rouille au départ), le trou du souffleur au bord
  de la scène, une vieille affiche de spectacle déchirée, et Alexandrin le perroquet perché sur l'épaule de la statue.
- **Phare** (`phare`) : intérieur rond, escalier en colimaçon, la grande lentille couverte de fientes de mouettes.
  Gertrude, la gardienne, tricote une écharpe de quarante mètres.

### Personnages du niveau

- **Alexandrin**, perroquet, parle uniquement en vers de douze syllabes. Texte rouge.
- **Gertrude** (`gertrude`), gardienne du phare. Aucun navire n'est passé depuis que la Compagnie a détourné les routes
  maritimes. Elle parle aux mouettes, qui l'ignorent.
- L'équipage (Firmin, Paulette, Octave), pour des répliques d'ambiance.

### Objets

| id | nom | où | usage |
|----|-----|----|-------|
| `soupe` | bol de soupe de Firmin | Firmin | Utiliser avec la lentille du phare |
| `burette` | burette d'huile | Gertrude | Utiliser avec la main de la statue |
| `epee` | épée de Maître Pointevers | statue | Indispensable pour le duel (niveau 4) |
| `affiche` | affiche de théâtre | théâtre, Prendre l'affiche | Donner à Firmin |
| `carnet` | carnet de ripostes | Alexandrin | Liste les ripostes apprises (Regarder) |

Les ripostes ne sont pas des objets : ce sont des drapeaux `rime1` à `rime8`. Regarder le `carnet` affiche toutes celles
qui sont connues. Une riposte apprise avant d'avoir le carnet est mémorisée quand même (Gaspard : « Je la note dans
ma tête. Il y a de la place. »). La liste complète des ripostes est au niveau 4.

### Énigmes et solution

1. **La soupe.** Parler à Firmin : il est ravi d'être sur la terre ferme et cuisine. « Ma soupe de poisson ! Elle
   nourrit, elle réchauffe, elle décape. J'ai repeint la cambuse avec, la semaine dernière. » Il donne un bol : `soupe`.
2. **Le phare.** Parler à Gertrude : la lumière du phare ne se voit plus, la lentille est couverte de fientes depuis
   des années, rien ne la nettoie. Utiliser `soupe` avec la lentille : la crasse fond en grésillant, le phare brille de
   nouveau. Gertrude, émue, donne la `burette` (« Pour graisser l'escalier. Mais je ne monte plus, alors. »).
   Elle apprend aussi à Gaspard ce qu'elle crie aux mouettes depuis dix ans : riposte **R4**.
3. **L'épée.** Au théâtre, Prendre l'épée de la statue : « La main de la statue est soudée par la rouille. »
   Utiliser `burette` avec la statue : la main s'ouvre avec un grincement. Prendre l'épée : `epee`.
   La rouille tombée, la plaque du socle est lisible : riposte **R3**, la devise du Maître.
4. **Le perroquet.** Parler à Alexandrin sans épée : il refuse en vers de parler « à un rustre sans lame ». Avec l'épée,
   il accepte d'enseigner. Il donne le `carnet` du Maître, dont la plupart des pages ont été arrachées, et apprend à
   Gaspard sa riposte favorite, **R5**, qu'il récite à propos de lui-même.
5. **Les pages perdues.**
   - Ouvrir le trou du souffleur : une page du carnet, oubliée là par le souffleur. Riposte **R1**.
   - Regarder Firmin : il emballe ses poissons dans une page du carnet. Il refuse de la rendre : « Et j'emballe mes
     poissons dans quoi, moi ? ». Prendre l'affiche au théâtre, la Donner à Firmin : il échange. Riposte **R2**.
6. **Le tutoriel de duel.** Avec R1 à R5 connues, Parler à Alexandrin : « Maintenant, je t'attaque. » Mini-duel contre
   le perroquet (règles complètes au niveau 4, avec seulement les attaques d'Alexandrin ci-dessous et une piste de
   3 cases au lieu de 5). Si Gaspard perd, il recommence sans pénalité. Quand il gagne, Alexandrin rejoint l'équipage
   (« Je viens avec toi, rimailleur. Il faut bien qu'on t'apprenne. ») et se perche sur l'épaule de Gaspard.

Attaques d'Alexandrin pendant le tutoriel (chacune se pare avec la riposte de même rime, voir le tableau du niveau 4) :
- « Je pique ta caboche, en avance, avec art ! » → Haute, R1
- « Je mords à ton nombril comme on croque un croûton ! » → Milieu, R2
- « Je te pince l'orteil comme on pince un pipeau ! » → Basse, R3
- « Je fonds sur ton chapeau d'une aile qui s'aiguise ! » → Haute, R4
- « Je vise ton cœur avec un bec dur et sûr ! » → Milieu, R5

**Le départ.** Revenir à la plage avec Alexandrin : Gertrude, depuis le phare, montre l'horizon. « La seule île qu'on
voit d'ici, celle avec la forteresse en forme de classeur. C'est l'Île Tamponnée. » Paulette retourne sa carte dans le
bon sens, pour la première fois de sa vie. Firmin remonte à bord en pleurant.

### Dialogues clés

Alexandrin, sans épée :
> **Alexandrin** : Je ne parle jamais aux rustres désarmés. Reviens avec un fer, et des vers mieux rimés.
> **Gaspard** : Il a compté sur ses griffes. Douze. Il est sérieux.

Alexandrin, avec l'épée :
> **Alexandrin** : Tiens, la lame du Maître est revenue au jour. Écoute bien, petit : ici, le verbe est lourd.
> **Alexandrin** : Le Chevalier Fendlair ne craint ni fer ni feu. Il ne craint qu'une chose : une rime de mieux.
> **Alexandrin** : Il t'attaque en disant où son coup va frapper. Tu pares avec le corps, et tu réponds en rime.
> **Gaspard** : Ça, ça ne rimait pas.
> **Alexandrin** : C'était pour voir si tu suivais. Tu suis. C'est bien.

Gertrude, quand le phare se rallume :
> **Gertrude** : Il brille ! Il brille ! Dix ans que je n'avais pas vu mon phare de l'extérieur !
> **Gaspard** : Mais… vous êtes à l'intérieur.
> **Gertrude** : Je le sens, voilà tout.
> **Gertrude** : Tiens, prends ma burette. Et retiens ceci, c'est ce que je dis aux mouettes depuis dix ans : *(R4)*

Carte : « Fin du niveau 3. La *Vieille Godasse* met le cap sur l'Île Tamponnée. Pour une fois, dans la bonne direction. »

---

*La suite (niveaux 4 à 6) est ajoutée au fur et à mesure.*
