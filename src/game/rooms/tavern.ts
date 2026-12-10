import type { Room } from '../../engine/types';
import type { Game } from '../../engine/game';
import { paintTavernLit, FIRE, LAMPS } from '../art/tavern-lit';
import { envFrom } from '../../engine/envs';
import { createBarkeep } from '../npcs';
import { voice } from '../../engine/actor';
import { TAVERN } from '../music';

/** Inside the Sardine Borgne: fireplace, a sleeping pirate, the counter. */

function rect(g: CanvasRenderingContext2D, col: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
}

function paint(): HTMLCanvasElement {
  return paintTavernLit();
}

/** Fire, lantern glow: drawn each frame behind the actors. */
function drawBack(g: CanvasRenderingContext2D, game: Game): void {
  const t = game.time;
  // Logs.
  rect(g, '#2a160c', 80, 103, 28, 3);
  rect(g, '#4a2a14', 82, 102, 12, 2);
  rect(g, '#3a2010', 94, 101, 12, 2);
  // Layered flames: dark red outside, yellow-white core.
  const layers: [string, number, number][] = [['#8a2010', 1, 0], ['#d0481a', 0.8, 1], ['#f08a28', 0.6, 2], ['#fcd060', 0.35, 3], ['#fff4c0', 0.15, 4]];
  for (const [col, scale, k] of layers) {
    g.fillStyle = col;
    for (let i = 0; i < 26; i++) {
      const x = 81 + i;
      const env = Math.sin((i / 26) * Math.PI);
      const flick = Math.sin(t * 9 + i * 0.9 + k) * 0.5 + Math.sin(t * 14 - i * 1.7) * 0.5;
      const h = Math.max(0, Math.round((18 + flick * 5) * env * scale + (scale > 0.5 ? 2 : 0)));
      if (h > 0) g.fillRect(x, 102 - h, 1, h);
    }
  }
  // Sparks.
  g.fillStyle = '#fcd060';
  for (let i = 0; i < 4; i++) {
    const age = (t * 0.7 + i * 0.27) % 1;
    g.fillRect(Math.round(88 + i * 4 + Math.sin(t * 3 + i) * 3), Math.round(90 - age * 22), 1, 1);
  }
  // Hanging lanterns with an iron frame and a flickering flame.
  for (const x of [50, 196, 264]) {
    rect(g, '#1a1418', x + 3, 9, 1, 15);
    rect(g, '#2a2430', x, 23, 8, 2);
    const on = Math.sin(t * 13 + x) > 0.5;
    rect(g, on ? '#fff0b0' : '#fcc864', x + 1, 25, 6, 9);
    rect(g, '#f08a28', x + 1, 32, 6, 2);
    rect(g, '#2a2430', x + 3, 25, 1, 9);
    rect(g, '#2a2430', x, 34, 8, 2);
    rect(g, on ? '#fff' : '#ffe080', x + 4, 28, 1, 2);
  }
  // Snoring "z" above the sleeping pirate.
  const z = (t * 0.8) % 3;
  if (z < 2) {
    const y = Math.round(76 - z * 10), x = Math.round(164 + z * 6);
    const c = '#c8c8d8';
    rect(g, c, x, y, 4, 1); rect(g, c, x + 2, y + 1, 1, 1); rect(g, c, x + 1, y + 2, 1, 1); rect(g, c, x, y + 3, 4, 1);
  }
}

const mother = createBarkeep(262, 92);
/** Jambe-de-Bois Lucien is painted into the background; this is his voice. */
const lucien = voice('lucien', 160, 84, '#e0b050', 0);

/** End of chapter 1: Gaspard's hiccup wakes Lucien, who tells the story. */
export async function lucienWakes(g: Game): Promise<void> {
  g.sfx('hic');
  g.shake(0.6);
  await g.say('HIC !');
  await g.wait(300);
  await lucien.say("À l'abordage ! Les tonneaux d'abord ! Les femmes et les perroquets ensuite !");
  await lucien.say("... Ah. C'est la taverne. Qui c'est qui a hoqueté comme un canon de trente-six ?");
  await g.say('Gaspard Lacrevette, futur pirate. Enchanté.');
  await lucien.say("Un futur pirate ? Ha ! Y a plus de pirates, petit. Y a que des pirates agréés.");
  await lucien.say('Depuis que la Baronne Tampon-Duroc a racheté l\'archipel, faut une licence pour piller. Avec photo.');
  await g.say('Et le capitaine du portrait ? Barbe-Grise ?');
  await lucien.say('Pas disparu en mer, petit. Arrêté. « Piraterie sans licence. »');
  await lucien.say("Il est au cachot de Fort-Paperasse, sur l'Île Tamponnée, depuis dix ans. J'étais son second.");
  await mother.say('Et il me doit toujours trois tournées.');
  await mother.say('Écoute-moi, mon petit. Tu veux être pirate ? Ramène-moi Barbe-Grise.');
  await mother.say('Il m\'a laissé son navire en gage, la Vieille Godasse. Tiens, voilà le titre de propriété.');
  g.addItem('titre');
  await mother.say("Et prends l'ardoise. Qu'il voie bien ce qu'il doit, quand tu le trouveras.");
  g.addItem('ardoise');
  await g.say('Un navire ! J\'ai un navire ! Il est où ?');
  await lucien.say('En fourrière. Comme tout le reste. Zzzz...');
  g.flags.lucienWoke = true;
  await g.wait(600);
  await g.showCard([
    'Fin du chapitre 1',
    '',
    'Gaspard a un chapeau, un grog dans l\'estomac',
    'et un navire en fourrière.',
    '',
    'Le lendemain matin...',
  ]);
  await g.completeLevel();
}
mother.hotspot = {
  id: 'barkeep', name: 'mère Trognon', area: { x: 248, y: 56, w: 30, h: 36 },
  walkTo: { x: 252, y: 130 }, face: 'up', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("La patronne. Elle a l'air douce comme un agneau. Un agneau qui aurait coulé trois navires."),
    talk: talkToMother,
  },
  giveWith: {
    coin: async (g) => {
      g.removeItem('coin');
      await mother.say("Une pièce de huit ! Enfin un vrai client.");
      await mother.say('Et voilà, un grog maison. Ne le renverse pas sur le plancher, il est neuf.');
      g.addItem('grog');
    },
    herring: async () => { await mother.say("J'en ai déjà plein la cuisine, merci bien."); },
    rope: async () => { await mother.say('Je ne fais pas de troc, mon petit.'); },
  },
};

async function talkToMother(game: Game): Promise<void> {
  if (!game.flags.metMother) {
    game.flags.metMother = true;
    await mother.say("Tiens, une tête nouvelle. Bienvenue à la Sardine Borgne, mon petit.");
  } else await mother.say('Oui, mon petit ?');
  for (;;) {
    const i = await game.choose([
      'Je veux devenir pirate !',
      "Qu'est-ce que vous servez ?",
      'Qui est le type sur le portrait ?',
      'Et lui, là, il dort ?',
      'À plus tard.',
    ]);
    if (i === 0) {
      await mother.say("Toi ? Hmm. Il te faudra un navire, un équipage, et surtout de l'expérience.");
      await game.say("Et comment on gagne de l'expérience ?");
      await mother.say('En buvant du grog, comme tout le monde.');
    }
    if (i === 1) {
      await mother.say("Du grog. C'est une pièce de huit la chope.");
      if (!game.has('coin') && !game.has('grog')) await game.say('Je repasserai quand je serai riche.');
    }
    if (i === 2) {
      await mother.say("Le capitaine Barbe-Grise. Disparu en mer il y a dix ans.");
      await mother.say('Il me doit encore trois tournées, alors je garde un œil sur lui.');
    }
    if (i === 3) {
      await mother.say("Ça, c'est Jambe-de-Bois Lucien. Il dort depuis mardi.");
      await mother.say('Quel mardi, je ne sais plus.');
    }
    if (i === 4) {
      await mother.say("Reviens quand tu veux, mon petit.");
      return;
    }
  }
}

export const tavern: Room = {
  id: 'tavern',
  music: TAVERN,
  paint,
  drawBack,
  walkable: [
    { x: 14, y: 114 }, { x: 196, y: 114 }, { x: 206, y: 126 }, { x: 304, y: 126 },
    { x: 304, y: 142 }, { x: 14, y: 142 },
  ],
  depth: { farY: 114, nearY: 142, farScale: 0.86, nearScale: 1 },
  figureEnv: (x, y) => envFrom(x, y, [0.2, 0.15, 0.18], [{ dir: [-0.3, -0.4, 0.86], color: [0.1, 0.12, 0.22] }], [
    { ...FIRE, color: [2.4, 1.15, 0.45], radius: 260 },
    ...LAMPS.map((l) => ({ ...l, color: [1.3, 0.85, 0.42] as [number, number, number], radius: 120 })),
  ]),
  actors: [mother, lucien],
  hotspots: [
    {
      id: 'exit', name: 'porte', area: { x: 6, y: 52, w: 32, h: 56 },
      walkTo: { x: 24, y: 120 }, face: 'left', defaultVerb: 'open',
      onWalk: (g) => { g.sfx('door'); return g.enterRoom('dock', { x: 56, y: 120 }, 'down'); },
      verbs: {
        look: (g) => g.say('La sortie. Vers le quai et la mouette.'),
        open: (g) => { g.sfx('door'); return g.enterRoom('dock', { x: 56, y: 120 }, 'down'); },
      },
    },
    {
      id: 'fire', name: 'cheminée', area: { x: 62, y: 44, w: 64, h: 64 },
      walkTo: { x: 94, y: 118 }, face: 'up',
      verbs: {
        look: (g) => g.say("Un bon feu. Ça sent le bois, la suie et vaguement le hareng."),
        use: (g) => g.say("Je n'ai pas froid, merci."),
        pickup: (g) => g.say("Aïe. Non. Définitivement non."),
      },
    },
    {
      id: 'portrait', name: 'portrait', area: { x: 80, y: 14, w: 28, h: 24 },
      walkTo: { x: 94, y: 118 }, face: 'up',
      verbs: {
        look: (g) => g.say("Un vieux capitaine à barbe grise. Il a l'air de me juger."),
        pickup: (g) => g.say("La patronne me tuerait. Lentement."),
      },
    },
    {
      id: 'pirate', name: 'pirate endormi', area: { x: 146, y: 80, w: 28, h: 36 },
      walkTo: { x: 160, y: 122 }, face: 'up', defaultVerb: 'talk',
      verbs: {
        look: (g) => g.say('Un vieux pirate avec une jambe de bois. Il ronfle comme une corne de brume.'),
        talk: async (g) => {
          if (g.flags.lucienWoke) {
            await g.say('Lucien ?');
            await lucien.say('Zzzz... Les rimes... toujours finir sur la bonne rime... Zzzz...');
            return;
          }
          await g.say('Excusez-moi, monsieur ?');
          await g.say('...');
          await g.say("Il marmonne quelque chose à propos d'une jambe qui le gratte. Laquelle, mystère.");
        },
        push: (g) => g.say("Le réveiller ? Je tiens à mes dents."),
        pickup: (g) => g.say("Je n'ai pas la place dans mes poches."),
      },
    },
    {
      id: 'mug', name: 'chope', area: { x: 170, y: 86, w: 10, h: 10 },
      walkTo: { x: 176, y: 122 }, face: 'up',
      verbs: {
        look: (g) => g.say('Sa chope. Vide, évidemment.'),
        pickup: (g) => g.say("Voler la chope d'un pirate qui dort ? Même moi, j'ai des principes."),
      },
    },
    {
      id: 'bottles', name: 'bouteilles', area: { x: 214, y: 18, w: 100, h: 40 },
      walkTo: { x: 252, y: 130 }, face: 'up',
      verbs: {
        look: (g) => g.say('Rhum, rhum, encore du rhum, et une bouteille verte qui bouge toute seule.'),
        pickup: (g) => g.say('Je préfère demander à la patronne. Elle a un gros bâton derrière le comptoir.'),
      },
    },
  ],
  enter: async (g) => {
    if (g.flags.tavernVisited) return;
    g.flags.tavernVisited = true;
    await g.say('Ah, la Sardine Borgne. Ça sent le grog et la sueur. Parfait.');
  },
};
