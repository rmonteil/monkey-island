import type { Room } from '../../engine/types';
import type { Game } from '../../engine/game';
import { WIDTH } from '../../engine/screen';
import { paintCanvas } from '../../engine/sprite';
import { createBarkeep } from '../npcs';

/** Inside the Sardine Borgne: fireplace, a sleeping pirate, the counter. */
const ROOM_H = 144;

function rect(g: CanvasRenderingContext2D, col: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
}

function paint(): HTMLCanvasElement {
  return paintCanvas(WIDTH, ROOM_H, (g) => {
    // Back wall: dark vertical planks, beams.
    rect(g, '#3a2218', 0, 0, WIDTH, 108);
    for (let x = 0; x < WIDTH; x += 9) rect(g, '#2c1810', x, 0, 1, 108);
    for (let x = 4; x < WIDTH; x += 27) rect(g, '#4a2c1e', x, 0, 2, 108);
    rect(g, '#1e100a', 0, 0, WIDTH, 8);
    rect(g, '#24140c', 0, 8, WIDTH, 3);
    // Floor.
    for (let y = 108, i = 0; y < ROOM_H; i++) {
      const h = 3 + i;
      rect(g, i % 2 ? '#5a3420' : '#4e2c1a', 0, y, WIDTH, h - 1);
      rect(g, '#2a160c', 0, y + h - 1, WIDTH, 1);
      y += h;
    }
    rect(g, '#1e100a', 0, 106, WIDTH, 2);

    // Exit door on the left.
    rect(g, '#1e100a', 6, 52, 32, 56);
    rect(g, '#5a3018', 8, 54, 28, 54);
    for (let x = 12; x < 36; x += 6) rect(g, '#46240f', x, 54, 1, 54);
    rect(g, '#d4a83a', 30, 80, 2, 3);

    // Stone fireplace.
    rect(g, '#5e5660', 62, 44, 64, 64);
    for (let y = 46; y < 108; y += 7) for (let x = 62 + ((y / 7) % 2) * 5; x < 126; x += 10) rect(g, '#4a4450', x, y, 9, 1);
    rect(g, '#14090a', 74, 70, 40, 38);
    rect(g, '#3a2016', 58, 40, 72, 5); // mantel
    // Portrait above the mantel.
    rect(g, '#b0802c', 80, 14, 28, 24);
    rect(g, '#2a3a4a', 82, 16, 24, 20);
    rect(g, '#d8a882', 89, 21, 10, 9);
    rect(g, '#9a9aa4', 88, 27, 12, 8); // grey beard
    rect(g, '#1e1620', 86, 18, 16, 3);
    rect(g, '#1e1620', 90, 15, 8, 3);
    rect(g, '#1a1014', 91, 24, 1, 1); rect(g, '#1a1014', 96, 24, 1, 1);
    // Bottles on the mantel.
    for (const [x, c] of [[64, '#3a8a4a'], [70, '#8a3a3a'], [118, '#3a5a9a']] as const) {
      rect(g, c, x, 32, 4, 8); rect(g, c, x + 1, 29, 2, 3);
    }

    // Table with a sleeping pirate (the pirate is drawn here, he never moves).
    rect(g, '#6a3e22', 140, 96, 44, 4);
    rect(g, '#4a2a16', 144, 100, 4, 16); rect(g, '#4a2a16', 176, 100, 4, 16);
    rect(g, '#8a8a96', 172, 89, 6, 7); // mug
    // Pirate slumped on the table.
    rect(g, '#7a2a2a', 150, 84, 18, 14); // coat
    rect(g, '#d8a070', 152, 84, 12, 8); // bald head on arms
    rect(g, '#1e1620', 150, 82, 16, 3); // bandana
    rect(g, '#7a2a2a', 146, 92, 26, 5); // arms
    rect(g, '#5a3a22', 156, 98, 6, 18); // wooden leg
    rect(g, '#2a2030', 164, 98, 6, 18);

    // Shelves with bottles behind the counter.
    rect(g, '#24140c', 214, 32, 100, 3);
    rect(g, '#24140c', 214, 54, 100, 3);
    const cols = ['#3a8a4a', '#8a3a3a', '#3a5a9a', '#9a8a3a', '#6a3a8a'];
    for (let i = 0; i < 12; i++) {
      const x = 218 + i * 8, c = cols[(i * 3) % cols.length];
      rect(g, c, x, 24, 4, 8); rect(g, c, x + 1, 21, 2, 3);
      if (i % 3 !== 1) { rect(g, cols[(i + 2) % cols.length], x + 2, 46, 4, 8); rect(g, cols[(i + 2) % cols.length], x + 3, 43, 2, 3); }
    }
    // Barrels behind the bar.
    for (const x of [222, 286]) {
      rect(g, '#6a3a1e', x, 66, 22, 28);
      rect(g, '#2a1a10', x, 72, 22, 2); rect(g, '#2a1a10', x, 86, 22, 2);
      rect(g, '#8a8a96', x + 9, 82, 4, 4);
    }
    // Counter (the barkeep stands right behind it).
    rect(g, '#5a3018', 206, 96, 114, 26);
    rect(g, '#7a4422', 204, 92, 116, 5);
    for (let x = 212; x < 320; x += 12) rect(g, '#46240f', x, 97, 1, 25);
    rect(g, '#2a160c', 206, 121, 114, 2);
  });
}

/** Fire, lantern glow: drawn each frame behind the actors. */
function drawBack(g: CanvasRenderingContext2D, game: Game): void {
  const t = game.time;
  for (let i = 0; i < 8; i++) {
    const h = 10 + Math.round((Math.sin(t * 9 + i * 1.7) + 1) * 6 + Math.sin(t * 5 + i) * 3);
    const x = 80 + i * 4;
    rect(g, '#d84a1a', x, 108 - h, 4, h);
    rect(g, '#f4a030', x + 1, 108 - h * 0.6, 2, h * 0.6);
  }
  rect(g, '#2a1a16', 78, 104, 32, 4); // logs
  // Hanging lanterns with a flicker.
  for (const x of [50, 196]) {
    rect(g, '#1e100a', x + 3, 11, 1, 14);
    const flick = Math.sin(t * 13 + x) > 0.6 ? '#ffe08a' : '#f4b04a';
    rect(g, '#2a1a10', x, 25, 8, 2);
    rect(g, flick, x + 1, 27, 6, 8);
    rect(g, '#2a1a10', x, 35, 8, 2);
  }
  // Snoring "z" above the sleeping pirate.
  const z = (t * 0.8) % 3;
  if (z < 2) {
    const y = Math.round(78 - z * 10), x = Math.round(166 + z * 6);
    rect(g, '#c8c8d8', x, y, 4, 1); rect(g, '#c8c8d8', x + 2, y + 1, 1, 1); rect(g, '#c8c8d8', x + 1, y + 2, 1, 1); rect(g, '#c8c8d8', x, y + 3, 4, 1);
  }
}

const mother = createBarkeep(262, 92);
mother.hotspot = {
  id: 'barkeep', name: 'mère Trognon', area: { x: 250, y: 60, w: 24, h: 32 },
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
  paint,
  drawBack,
  walkable: [
    { x: 14, y: 114 }, { x: 196, y: 114 }, { x: 206, y: 126 }, { x: 304, y: 126 },
    { x: 304, y: 142 }, { x: 14, y: 142 },
  ],
  depth: { farY: 114, nearY: 142, farScale: 0.86, nearScale: 1 },
  actors: [mother],
  hotspots: [
    {
      id: 'exit', name: 'porte', area: { x: 6, y: 52, w: 32, h: 56 },
      walkTo: { x: 24, y: 120 }, face: 'left', defaultVerb: 'open',
      onWalk: (g) => g.enterRoom('dock', { x: 56, y: 120 }, 'down'),
      verbs: {
        look: (g) => g.say('La sortie. Vers le quai et la mouette.'),
        open: (g) => g.enterRoom('dock', { x: 56, y: 120 }, 'down'),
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
