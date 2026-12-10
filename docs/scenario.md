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

*La suite (niveaux 2 à 6) est ajoutée au fur et à mesure.*
