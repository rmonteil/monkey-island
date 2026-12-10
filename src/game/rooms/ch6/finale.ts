import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import type { Actor } from '../../../engine/actor';
import { voice } from '../../../engine/actor';
import { envFrom } from '../../../engine/envs';
import { tavern } from '../tavern';
import { FIRE, LAMPS } from '../../art/tavern-lit';
import { createBarkeep, createDoorman } from '../../npcs';
import { createBarbeGrise, createBaronne } from '../../cast/fort';
import { createCachet, createPaulette, createFirmin, createOctave } from '../../cast/crew';
import { createFendlair, createGuard, PLUMES } from '../../cast/tamponnee';
import { setHeroHat } from '../../hero';
import { TAVERN } from '../../music';

/** The Sardine Borgne, packed: the final showdown with the Baronne, won with a rubber stamp. */
const OFF = -80;
const mother = createBarkeep(262, 92);
const lucien = voice('lucienFinale', 160, 84, '#e0b050', 0);
const alexandrin = voice('alexandrinFinale', 0, 0, '#ff6a5a', 0);
const everyone = voice('tousFinale', 160, 50, '#ffffff', 0);
const bernard = createDoorman(OFF, 120);
const barbe = createBarbeGrise(206, 130);
barbe.facing = 'left';
const paulette = createPaulette(240, 136);
const firmin = createFirmin(292, 138);
const octave = createOctave(266, 132);
octave.boxed = false;
const baronne = createBaronne(OFF, 122);
const cachet = createCachet(OFF, 132);
const fendlair = createFendlair(OFF, 118);
const guards = [createGuard('gardeF1', OFF, 120, PLUMES[0], '#f0a0a0'), createGuard('gardeF2', OFF, 136, PLUMES[1], '#f0e080')];
for (const a of [baronne, cachet, fendlair, ...guards]) a.facing = 'right';

const HOME = { baronne: [84, 122], cachet: [112, 132], fendlair: [56, 116], guards: [[28, 120], [36, 138]], bernard: [40, 116] };
const STEP = 16;

function place(a: Actor, [x, y]: number[]): void { a.x = x; a.y = y; }
function stage(): void {
  place(baronne, HOME.baronne); place(cachet, HOME.cachet); place(fendlair, HOME.fendlair);
  guards.forEach((gd, i) => place(gd, HOME.guards[i]));
  place(bernard, HOME.bernard);
}

const state = { ticks: 0 };

/** The guards take one step every two lines; if they reach Gaspard, the scene restarts (nothing is lost). */
async function beat(g: Game): Promise<void> {
  if (!g.flags.finaleStarted || g.flags.confessed) return;
  state.ticks++;
  if (state.ticks % 2) return;
  for (const gd of guards) {
    const dx = g.hero.x - gd.x;
    gd.x += Math.sign(dx) * Math.min(STEP, Math.abs(dx));
  }
  g.sfx('blip');
  if (guards.some((gd) => Math.abs(gd.x - g.hero.x) < 22)) {
    g.shake(0.3);
    await guards[0].say('Au nom de la Compagnie, vous êtes en état d\'arrestation !');
    await g.say('Les gardes me prennent chacun par un bras. Barbe-Grise proteste. La Baronne sourit.');
    await baronne.say('Le dossier est complet. Au cachot, tous les deux.');
    await g.fadeTo(1);
    await g.wait(500);
    stage();
    state.ticks = 0;
    g.hero.x = 170; g.hero.y = 130; g.hero.facing = 'left';
    await g.fadeTo(0);
    await g.say("... Non. Reprenons. Il doit y avoir un moyen de retourner sa paperasse contre elle. Et je n'ai rien perdu.");
  } else if (state.ticks === 2) await g.say('Les gardes avancent d\'un pas. Il faut que je trouve quelque chose, et vite.');
}

/** Wrap a handler so that every exchange moves the guards. */
const timed = (fn: (g: Game) => unknown) => async (g: Game) => { await fn(g); await beat(g); };

mother.hotspot = {
  id: 'trognon', name: 'Mère Trognon', area: { x: 248, y: 56, w: 28, h: 40 },
  walkTo: { x: 252, y: 130 }, face: 'up', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('La Mère Trognon. Elle essuie toujours le même verre. Mais elle a les yeux humides.'),
    talk: timed(async () => {
      await mother.say('Dix ans que je l\'attends, ce vieux crabe. Et voilà qu\'on veut me le reprendre.');
    }),
  },
  giveWith: {
    ardoise: timed(async (g) => {
      if (!g.flags.avisProcessed) return mother.say("Garde-la, mon petit. Elle servira quand il faudra prouver quelque chose. Ça sert toujours, une ardoise.");
      await mother.say('Donne, petit. Je vais lui montrer, moi.');
      g.removeItem('ardoise');
      await mother.say('Monsieur le fonctionnaire. Regardez au dos.');
      await slateProof(g);
    }),
    or: (g) => giveGold(g),
  },
};

cachet.hotspot = {
  id: 'cachet', name: 'Monsieur Cachet', area: { x: 100, y: 76, w: 24, h: 56 },
  walkTo: { x: 136, y: 132 }, face: 'left', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('Monsieur Cachet, qui suit la Baronne partout avec un classeur. Il a l\'air de s\'ennuyer à mourir.'),
    talk: timed(async () => {
      await cachet.say('Je ne traite que les documents tamponnés, c\'est le règlement.');
      await cachet.say("Le règlement, c'est elle qui l'a écrit, d'ailleurs.");
    }),
  },
  giveWith: {
    avis: timed(() => cachet.say('Non tamponné. Je ne peux même pas le regarder. Officiellement, je ne le vois pas.')),
    avisTampon: timed(async (g) => {
      g.removeItem('avisTampon');
      g.flags.avisProcessed = true;
      await cachet.say('Un document tamponné. Je suis obligé de le traiter.');
      await cachet.say('(il lit) « Hortense la Fouine... piraterie sans licence... »');
      await baronne.say('Cachet. Je vous interdis.');
      await cachet.say("Vous ne pouvez pas, madame la Baronne. Article 1 du règlement : un document tamponné doit être traité.");
      await cachet.say("Mais il me faudrait une preuve de récidive. Pour que le dossier soit complet.");
    }),
    ardoise: timed(async (g) => {
      if (!g.flags.avisProcessed) return cachet.say('Une dette privée ? Guichet 34. Il est toujours fermé.');
      g.removeItem('ardoise');
      await slateProof(g);
    }),
    tampon: timed(() => cachet.say("Le tampon du chef de service ! Je ne le prends pas. Je n'en suis pas digne. Tamponnez quelque chose avec.")),
  },
};

baronne.hotspot = {
  id: 'baronne', name: 'la Baronne', area: { x: 70, y: 52, w: 28, h: 70 },
  walkTo: { x: 120, y: 124 }, face: 'left', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('La Baronne Tampon-Duroc. Le plus grand chapeau de l\'archipel, un monocle, et un tampon à la ceinture comme une épée.'),
    talk: timed(async (g) => {
      if (g.flags.confessed) return baronne.say('Laisse-moi, Lacrevette. Je réfléchis à une nouvelle colonne.');
      const i = await g.choose(['Vous êtes Hortense, la mousse de Barbe-Grise ?', 'Pourquoi interdire la piraterie ?', '...']);
      if (i === 0) await baronne.say('Prouvez-le. Avec un document en règle. Ha !');
      if (i === 1) await baronne.say("Parce que c'était le désordre. Pas une colonne, pas une annexe. Maintenant, tout est rangé.");
    }),
  },
  giveWith: {
    avis: timed(async () => {
      await baronne.say('Un avis de recherche ? Document non tamponné. Non recevable.');
      await baronne.say('(Elle me le rend avec un sourire.) Revenez quand vous aurez un tampon. Ha.');
    }),
    avisTampon: timed(() => baronne.say("Tamponné ? ... Je ne traite pas les dossiers, je les signe. Voyez le guichetier.")),
    ardoise: timed(() => baronne.say("Une ardoise de taverne ? Ce n'est pas un document officiel.")),
  },
};

fendlair.hotspot = {
  id: 'fendlair', name: 'Fendlair', area: { x: 44, y: 60, w: 26, h: 58 },
  walkTo: { x: 120, y: 120 }, face: 'left', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('Le Chevalier de Fendlair, sec, mais avec encore un peu d\'algue dans la moustache.'),
    talk: timed(() => fendlair.say('Lacrevette ! Je dois t\'arrêter. Mais je le fais à contrecœur. Et en vers, si tu veux.')),
  },
  giveWith: {
    avis: timed(async (g) => {
      await fendlair.say('Un portrait de la Baronne... en pirate ? Mais elle est... superbe.');
      g.flags.fendlairDoubt = true;
      await g.say('Fendlair regarde les gardes, puis la Baronne. Il hésite, maintenant.');
    }),
    avisTampon: timed(() => fendlair.say('Tamponné, en plus. C\'est le plus beau document que j\'aie jamais vu.')),
  },
};

guards.forEach((gd, i) => {
  gd.hotspot = {
    id: gd.id, name: 'garde', area: { x: 0, y: 0, w: 0, h: 0 },
    verbs: { look: (g) => g.say(i ? 'Un garde. Plume jaune. Il avance.' : 'Un garde. Plume rouge. Il avance aussi.') },
  };
});
// Keep the guards' hotspots on their moving sprites.
for (const gd of guards) Object.defineProperty(gd.hotspot!, 'area', { get: () => ({ x: gd.x - 12, y: gd.y - 56, w: 24, h: 56 }) });

barbe.hotspot = {
  id: 'barbegrise', name: 'Barbe-Grise', area: { x: 190, y: 66, w: 32, h: 64 },
  walkTo: { x: 180, y: 132 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('Barbe-Grise regarde la Baronne comme on regarde une vieille carte : en cherchant où on s\'est trompé.'),
    talk: timed(async (g) => {
      if (g.flags.confessed) return barbe.say('Paie les tournées, moussaillon. Avec la sacoche. Donne-la à Trognon.');
      await barbe.say('Hortense... C\'est elle, j\'en suis sûr. Mais il faudrait le prouver. Avec leurs papiers à eux.');
    }),
  },
};

bernard.hotspot = {
  id: 'bernard', name: 'Bernard', area: { x: 28, y: 56, w: 26, h: 60 },
  walkTo: { x: 70, y: 126 }, face: 'left',
  verbs: { look: (g) => g.say("Bernard. Il s'est écarté devant le chapeau de la Baronne. Il respecte les grands chapeaux."), talk: timed(() => bernard.say('Joli chapeau, celui de la dame. Très réglementaire.')) },
};

/** The slate proves the repeat offence: Hortense's 47 grogs. Then the confession. */
async function slateProof(g: Game): Promise<void> {
  await mother.say('Quarante-sept grogs. Bus dans cette taverne, en pirate, et jamais payés.');
  await cachet.say('Dette de grog non déclarée, en récidive.');
  await g.say("Cachet sourit. Pour la première fois de sa vie, probablement.");
  await cachet.say('Madame la Baronne... votre dossier est complet.');
  g.flags.confessed = true;
  await baronne.say('(Elle s\'effondre sur un tabouret.) Très bien. Oui. C\'était moi. Hortense la Fouine.');
  await baronne.say("Tu m'avais dit que la paperasse, ce n'était pas pour les pirates.");
  await baronne.say("Alors j'ai fait de la paperasse pour qu'il n'y ait plus de pirates. Voilà.");
  await barbe.say('Hortense... ton journal de bord était le plus beau des sept mers.');
  await barbe.say("Je l'ai gardé dix ans dans un coffre. Avec mon trésor.");
  await baronne.say("... C'était ça, le Trésor des Trois Tournées ?");
  await barbe.say('Ça, et de quoi payer mes trois tournées. Je ne suis pas un monstre.');
  await fendlair.say('(sortant un mouchoir) C\'est beau comme un alexandrin.');
  alexandrin.x = g.hero.x + 6; alexandrin.y = g.hero.y - 48;
  await alexandrin.say("C'est beau, mais ça n'en est pas un. Douze pieds, mon ami, pas un pied de moins.");
  for (const gd of guards) gd.facing = 'left';
  await g.say("Les gardes rangent leurs hallebardes. Il ne reste plus qu'une chose à faire : payer les tournées.");
}

async function giveGold(g: Game): Promise<void> {
  if (!g.flags.confessed) return mother.say("Plus tard, mon petit. Là, on a de la visite.");
  g.removeItem('or');
  g.sfx('coin');
  await mother.say('Trois tournées. Plus quarante-sept grogs.');
  await mother.say('(Elle regarde la Baronne.) Je les mets sur ta note, ma petite. Tu as dix ans pour payer.');
  await baronne.say("C'est tout à fait raisonnable.");
  await cachet.say('Je vais devoir ouvrir un dossier.');
  await mother.say('Et toi, Lacrevette. Tu voulais être pirate ?');
  await barbe.say('Il a récupéré un navire, recruté un équipage, battu Fendlair, déjoué la Compagnie et retrouvé mon trésor.');
  await barbe.say("Moi, j'appelle ça un capitaine.");
  await g.say('Barbe-Grise pose son propre chapeau sur ma tête.');
  setHeroHat(true);
  g.flags.hatWorn = true;
  await bernard.say('Joli chapeau.');
  await baronne.say('Bon. Je suppose qu\'il faut une licence. (Elle sort un formulaire, le regarde... et le déchire.)');
  g.sfx('whoosh');
  await baronne.say('Non. Plus de licence. Hortense la Fouine décrète la piraterie... libre. Mais propre.');
  await g.say('Capitaine Gaspard Lacrevette. Ça sonne bien, non ?');
  g.sfx('hic');
  g.shake(0.3);
  await lucien.say("À l'abordage ! ... Ah. C'est la taverne. J'ai raté quelque chose ?");
  await everyone.say('Non.');
  await lucien.say('Zzzz...');
  await g.wait(800);
  await g.showCard([
    'FIN',
    '',
    'Le capitaine Gaspard Lacrevette et l\'équipage',
    'de la Vieille Godasse sillonnent désormais',
    'l\'archipel des Bigorneaux.',
    'Firmin cuisine (sur la terre ferme), Paulette se',
    'perd (avec méthode), Octave ne dit rien (avec talent).',
    'Et à la Sardine Borgne, l\'ardoise de la Mère',
    'Trognon n\'a jamais été aussi bien tenue.',
  ]);
  await g.completeLevel();
}

async function intro(g: Game): Promise<void> {
  await mother.say('Barbe-Grise ! Vieux crabe ! Dix ans !');
  await g.say('La Mère Trognon pleure de joie. Dans son torchon. Puis elle essuie un verre avec.');
  await barbe.say('Trognon, ma douce, ma terrible. J\'ai tes trois tournées. Et même un peu plus.');
  g.sfx('door');
  await g.wait(500);
  stage();
  await g.say('La porte s\'ouvre. Bernard s\'écarte devant le plus grand chapeau de l\'archipel.');
  await baronne.say('Barbe-Grise. Évadé. Lacrevette, complice. Usurpation de fonction de chef de service.');
  await baronne.say('Gardes, arrêtez-les. Le dossier est complet.');
  await barbe.say('Hortense ? C\'est toi ?');
  g.shake(0.2);
  await baronne.say('(le monocle tombe) ... Il n\'y a pas d\'Hortense ici. Il y a la Baronne Tampon-Duroc.');
  g.flags.finaleStarted = true;
  state.ticks = 0;
  await g.say('Les gardes avancent lentement. Il me faut une preuve. Une vraie. Avec un tampon.');
}

export const tavernFinale: Room = {
  id: 'tavernFinale',
  music: TAVERN,
  paint: tavern.paint,
  drawBack: tavern.drawBack,
  walkable: tavern.walkable,
  depth: tavern.depth,
  figureEnv: (x, y) => envFrom(x, y, [0.2, 0.15, 0.18], [{ dir: [-0.3, -0.4, 0.86], color: [0.1, 0.12, 0.22] }], [
    { ...FIRE, color: [2.4, 1.15, 0.45], radius: 260 },
    ...LAMPS.map((l) => ({ ...l, color: [1.3, 0.85, 0.42] as [number, number, number], radius: 120 })),
  ]),
  actors: [mother, lucien, bernard, barbe, octave, paulette, firmin, fendlair, ...guards, cachet, baronne, alexandrin, everyone],
  enter: async (g) => {
    if (g.flags.finaleStarted) { stage(); state.ticks = 0; return; }
    await intro(g);
  },
  hotspots: [
    {
      id: 'pirate', name: 'Lucien', area: { x: 146, y: 80, w: 28, h: 36 },
      walkTo: { x: 160, y: 122 }, face: 'up',
      verbs: {
        look: (g) => g.say('Lucien dort. Même avec la Baronne dans la pièce. C\'est un talent.'),
        talk: timed(() => lucien.say('Zzzz... les tampons... toujours finir sur le bon tampon... Zzzz...')),
      },
    },
    {
      id: 'door', name: 'porte', area: { x: 6, y: 52, w: 32, h: 56 },
      walkTo: { x: 60, y: 122 }, face: 'left',
      verbs: { look: (g) => g.say('La porte. Bloquée par des gardes, un chevalier, une baronne et un très grand chapeau.') },
    },
  ],
};
