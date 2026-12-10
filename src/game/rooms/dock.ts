import type { Room } from '../../engine/types';
import type { Game } from '../../engine/game';
import { WIDTH } from '../../engine/screen';
import { paintCanvas } from '../../engine/sprite';
import { font } from '../../engine/font';
import { createDoorman } from '../npcs';

/** The harbour at dusk, in front of the Sardine Borgne tavern. */
const ROOM_H = 144;
const HORIZON = 70;
const SKY = ['#1a1033', '#2b1650', '#4a1d63', '#7a2a6b', '#b8456a', '#e3765c', '#f5a65b'];
const POLE_X = 286;

function rect(g: CanvasRenderingContext2D, col: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
}

function disc(g: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  for (let y = -r; y <= r; y++) {
    const w = Math.round(Math.sqrt(r * r - y * y));
    g.fillRect(cx - w, cy + y, w * 2, 1);
  }
}

function paint(): HTMLCanvasElement {
  return paintCanvas(WIDTH, ROOM_H, (g) => {
    // Dithered sky.
    const band = HORIZON / SKY.length;
    for (let y = 0; y < HORIZON; y++) {
      const f = y / band, i = Math.floor(f), t = f - i;
      for (let x = 0; x < WIDTH; x++) {
        const bayer = (((x & 1) * 2 + (y & 1) * 3) % 4) / 4;
        g.fillStyle = SKY[Math.min(t > bayer + 0.5 ? i + 1 : i, SKY.length - 1)];
        g.fillRect(x, y, 1, 1);
      }
    }
    g.fillStyle = '#ffd27a';
    disc(g, 236, HORIZON - 3, 12);
    // Distant islands.
    g.fillStyle = '#2a1230';
    for (let x = 110; x < 210; x++) {
      const h = Math.round(Math.max(0, 7 + Math.sin(x / 13) * 4 - Math.abs(x - 160) / 9));
      if (h > 0) g.fillRect(x, HORIZON - h, 1, h);
    }
    // Sea.
    rect(g, '#1d2450', 0, HORIZON, WIDTH, 34);
    g.fillStyle = '#26306a';
    for (let y = HORIZON + 3; y < HORIZON + 34; y += 5) for (let x = (y * 7) % 23; x < WIDTH; x += 31) g.fillRect(x, y, 6, 1);
    // Dock planks.
    for (let y = 104, i = 0; y < ROOM_H; i++) {
      const h = 3 + i;
      rect(g, i % 2 ? '#6b3d22' : '#5e351d', 0, y, WIDTH, h - 1);
      rect(g, '#3a2013', 0, y + h - 1, WIDTH, 1);
      y += h;
    }
    g.fillStyle = '#3a2013';
    for (let x = 20; x < WIDTH; x += 40) g.fillRect(x, 104, 1, ROOM_H - 104);

    // Tavern: timber-framed wall, roof, window, door, sign.
    rect(g, '#5a4a52', 0, 14, 120, 98);
    g.fillStyle = '#4a3c44';
    for (let y = 18; y < 112; y += 6) for (let x = (y / 6) % 2 ? 0 : 7; x < 120; x += 14) g.fillRect(x, y, 12, 1);
    rect(g, '#2e1c14', 0, 14, 120, 3);
    for (const x of [0, 36, 76, 116]) rect(g, '#2e1c14', x, 14, 4, 98);
    for (let i = 0; i < 16; i++) rect(g, '#3a1e1a', 0, 14 - i, 128 - i * 4, 1); // roof
    rect(g, '#2a1410', 0, 0, 60, 2);
    // Warm window.
    rect(g, '#2e1c14', 84, 40, 26, 24);
    rect(g, '#f4b04a', 86, 42, 22, 20);
    rect(g, '#ffd98a', 88, 44, 8, 8);
    rect(g, '#2e1c14', 96, 42, 2, 20);
    rect(g, '#2e1c14', 86, 51, 22, 2);
    // Door.
    rect(g, '#2e1c14', 42, 66, 28, 46);
    rect(g, '#6a3a1e', 44, 68, 24, 44);
    g.fillStyle = '#54301a';
    for (let x = 48; x < 68; x += 5) g.fillRect(x, 68, 1, 44);
    rect(g, '#d4a83a', 62, 90, 2, 3);
    // Hanging sign.
    rect(g, '#2e1c14', 4, 24, 70, 2);
    rect(g, '#2e1c14', 12, 26, 1, 4); rect(g, '#2e1c14', 66, 26, 1, 4);
    rect(g, '#7a4a24', 6, 30, 66, 22);
    rect(g, '#4a2a14', 7, 31, 64, 20);
    font.draw(g, 'La Sardine', 39, 32, '#e8c070', { align: 'center' });
    font.draw(g, 'Borgne', 39, 41, '#e8c070', { align: 'center' });

    // Barrel.
    rect(g, '#7a4524', 142, 88, 22, 28);
    rect(g, '#7a4524', 140, 92, 26, 20);
    g.fillStyle = '#3a2416';
    for (const y of [92, 101, 110]) g.fillRect(140, y, 26, 2);
    // Crates.
    for (const [x, y, s] of [[200, 96, 26], [228, 100, 24], [210, 72, 22]] as const) {
      rect(g, '#8a5a2b', x, y, s, s);
      g.fillStyle = '#5c3a1a';
      g.fillRect(x, y, s, 2); g.fillRect(x, y + s - 2, s, 2);
      g.fillRect(x, y, 2, s); g.fillRect(x + s - 2, y, 2, s);
      for (let i = 0; i < s; i++) g.fillRect(x + i, y + i, 2, 1);
    }
    // Mooring pole at the end of the dock.
    rect(g, '#3a2013', POLE_X, 46, 6, 66);
    rect(g, '#2a160c', POLE_X, 46, 6, 2);
  });
}

function drawWater(g: CanvasRenderingContext2D, game: Game): void {
  g.fillStyle = '#f5a65b';
  for (let row = 0; row < 7; row++) {
    const y = HORIZON + 2 + row * 4;
    const spread = 8 + row * 4;
    for (let k = 0; k < 3; k++) {
      const x = 236 + Math.round(Math.sin(game.time * 1.5 + row * 1.7 + k * 2.3) * spread) - 2;
      g.fillRect(x, y, 3 + (row >> 1), 1);
    }
  }
}

function gullAt(g: CanvasRenderingContext2D, x: number, y: number, wingsUp: boolean): void {
  rect(g, '#e8e8f0', x + 2, y + 4, 10, 5);
  rect(g, '#e8e8f0', x + 9, y + 1, 4, 4);
  rect(g, '#9aa0b0', wingsUp ? x - 2 : x + 2, wingsUp ? y : y + 4, wingsUp ? 8 : 7, 2);
  rect(g, '#f0a020', x + 13, y + 3, 3, 1);
  rect(g, '#000', x + 11, y + 2, 1, 1);
}

function drawPoleTop(g: CanvasRenderingContext2D, game: Game): void {
  if (!game.flags.hatTaken) {
    // Tricorn hat on top of the pole.
    rect(g, '#1e1620', POLE_X - 5, 40, 16, 3);
    rect(g, '#1e1620', POLE_X - 1, 36, 8, 5);
    rect(g, '#d4a83a', POLE_X - 5, 42, 16, 1);
  }
  const left = game.flags.gullLeftAt as number | undefined;
  if (left === undefined) {
    const blink = Math.floor(game.time * 2) % 7 === 0;
    gullAt(g, POLE_X - 4, 28, blink);
  } else {
    const t = game.time - left;
    if (t < 4) gullAt(g, POLE_X - 4 - t * 70, 28 - t * 20 + Math.sin(t * 12) * 2, Math.floor(t * 8) % 2 === 0);
  }
}

async function talkToDoorman(game: Game): Promise<void> {
  const bernard = dock.actors![0];
  await game.say('Bonsoir !');
  await bernard.say(game.flags.hatWorn ? 'Bonsoir, capitaine.' : 'Hmm.');
  for (;;) {
    const i = await game.choose([
      'Je peux entrer dans la taverne ?',
      "Je m'appelle Gaspard Lacrevette. Je vais devenir pirate.",
      "Vous faites quoi, exactement ?",
      'Bonne soirée.',
    ]);
    if (i === 0) {
      if (game.flags.hatWorn) await bernard.say("Avec un chapeau pareil ? Bien sûr. Entre donc.");
      else {
        await bernard.say("La Sardine Borgne, c'est réservé aux pirates.");
        await bernard.say("Et un pirate sans chapeau, c'est comme une sardine sans... sardine.");
      }
    }
    if (i === 1) {
      await bernard.say('Lacrevette ? Ça sonne pas très terrifiant.');
      await game.say("C'est un nom qui fait peur aux crevettes.");
    }
    if (i === 2) {
      await bernard.say("Je décide qui a l'air assez pirate pour entrer.");
      await bernard.say("Le chapeau, c'est le minimum. Tout le monde sait ça.");
    }
    if (i === 3) {
      await bernard.say('Mmh.');
      return;
    }
  }
}

const bernard = createDoorman(98, 122);
bernard.hotspot = {
  id: 'doorman', name: 'videur', area: { x: 85, y: 66, w: 26, h: 56 },
  walkTo: { x: 122, y: 124 }, face: 'left', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("Un videur. Il est aussi large que la porte, et presque aussi aimable."),
    talk: talkToDoorman,
    push: async (g) => {
      await g.say('Hmpf !');
      await g.say("C'est comme pousser un mur. Un mur qui me regarde.");
    },
    pickup: (g) => g.say("Même avec une grue, je n'y arriverais pas."),
  },
  giveWith: {
    coin: () => bernard.say("Je ne prends pas de pots-de-vin. Je prends des chapeaux."),
    herring: (g) => bernard.say('Garde ton poisson.').then(() => g.say("Il a raison, je n'en voudrais pas non plus.")),
  },
};

async function enterTavern(g: Game): Promise<void> {
  if (!g.flags.hatWorn) {
    await bernard.say('Halte. Ici, on ne laisse entrer que les pirates.');
    await g.say('Mais je suis un pirate !');
    await bernard.say("Un pirate sans chapeau ? Laisse-moi rire. Reviens quand tu en auras l'air.");
    return;
  }
  if (!g.flags.doormanLetIn) {
    g.flags.doormanLetIn = true;
    await bernard.say('Joli tricorne. Entre, matelot.');
  }
  await g.enterRoom('tavern', { x: 30, y: 128 }, 'right');
}

export const dock: Room = {
  id: 'dock',
  paint,
  drawBack: (g, game) => { drawWater(g, game); drawPoleTop(g, game); },
  walkable: [
    { x: 4, y: 116 }, { x: 196, y: 116 }, { x: 196, y: 128 }, { x: 256, y: 128 },
    { x: 256, y: 116 }, { x: 316, y: 116 }, { x: 316, y: 142 }, { x: 4, y: 142 },
  ],
  depth: { farY: 116, nearY: 142, farScale: 0.82, nearScale: 1 },
  actors: [bernard],
  hotspots: [
    {
      id: 'sunset', name: 'coucher de soleil', area: { x: 222, y: 52, w: 30, h: 18 },
      verbs: { look: (g) => g.say("Magnifique. Ça donne envie de partir à l'aventure. Ou de faire la sieste.") },
    },
    {
      id: 'sign', name: 'enseigne', area: { x: 6, y: 24, w: 66, h: 28 },
      walkTo: { x: 40, y: 120 }, face: 'up',
      verbs: { look: (g) => g.say('« La Sardine Borgne ». Le meilleur grog de la côte. Et le seul.') },
    },
    {
      id: 'window', name: 'fenêtre', area: { x: 84, y: 40, w: 26, h: 24 },
      verbs: {
        look: (g) => g.say("On entend des chants de pirates à l'intérieur. Et des verres qui se cassent."),
        open: (g) => g.say('Entrer par la fenêtre ? Ce ne serait pas très élégant.'),
      },
    },
    {
      id: 'door', name: 'porte de la taverne', area: { x: 42, y: 66, w: 28, h: 46 },
      walkTo: { x: 56, y: 118 }, face: 'up', defaultVerb: 'open',
      onWalk: enterTavern,
      verbs: {
        look: (g) => g.say('La porte de la taverne. Gardée par une montagne.'),
        open: enterTavern,
        close: (g) => g.say('Elle est déjà fermée.'),
      },
    },
    {
      id: 'barrel', name: 'tonneau', area: { x: 140, y: 88, w: 26, h: 28 },
      walkTo: { x: 172, y: 120 }, face: 'left', defaultVerb: 'open',
      verbs: {
        look: (g) => g.say(g.flags.barrelSearched ? "Il est vide, à part l'odeur." : 'Un tonneau. Il sent le hareng et les regrets.'),
        open: async (g) => {
          if (g.flags.barrelSearched) return g.say("Il est vide, à part l'odeur.");
          g.flags.barrelSearched = true;
          await g.say('Voyons voir...');
          g.addItem('herring');
          await g.say("Un hareng saur. Le dernier survivant d'une longue lignée.");
        },
        push: (g) => g.say('Il est bien trop lourd.'),
        pickup: (g) => g.say('Mon dos me dit non.'),
      },
    },
    {
      id: 'rope', name: 'corde', area: { x: 176, y: 128, w: 18, h: 9 },
      visible: (g) => !g.flags.ropeTaken,
      defaultVerb: 'pickup',
      draw: (g) => {
        rect(g, '#c9a15a', 178, 130, 14, 1); rect(g, '#c9a15a', 177, 131, 16, 3); rect(g, '#c9a15a', 178, 134, 14, 1);
        rect(g, '#8a6a32', 180, 132, 10, 1);
      },
      verbs: {
        look: (g) => g.say("Quelqu'un a laissé traîner une corde."),
        pickup: async (g) => {
          g.flags.ropeTaken = true;
          g.addItem('rope');
          await g.say('Une corde, ça peut toujours servir.');
        },
      },
    },
    {
      id: 'hat', name: 'tricorne', area: { x: POLE_X - 6, y: 34, w: 18, h: 10 },
      visible: (g) => !g.flags.hatTaken,
      walkTo: { x: 276, y: 124 }, face: 'right',
      verbs: {
        look: (g) => g.say(g.flags.gullLeftAt === undefined
          ? 'Un tricorne ! Une mouette a fait son nid dedans.'
          : 'Un tricorne abandonné, tout en haut du poteau.'),
        pickup: (g) => g.say(g.flags.gullLeftAt === undefined
          ? "Il y a une mouette dedans. Et il est trop haut, de toute façon."
          : 'Trop haut. Il me faudrait quelque chose pour l\'attraper.'),
      },
      useWith: {
        rope: async (g) => {
          if (g.flags.gullLeftAt === undefined) {
            await g.say("Avec la mouette dedans ? Elle me crèverait un œil.");
            return;
          }
          await g.say('Un petit coup de lasso, comme les cow-boys...');
          await g.wait(400);
          g.flags.hatTaken = true;
          g.addItem('hat');
          await g.say('Gagné ! Hé, il y avait quelque chose dedans.');
          g.addItem('coin');
          await g.say('Une pièce de huit. Ce chapeau me porte déjà chance.');
        },
      },
    },
    {
      id: 'gull', name: 'mouette', area: { x: POLE_X - 4, y: 26, w: 18, h: 12 },
      visible: (g) => g.flags.gullLeftAt === undefined,
      walkTo: { x: 276, y: 124 }, face: 'right', defaultVerb: 'talk',
      verbs: {
        look: (g) => g.say("Une mouette, installée dans un tricorne. Elle me fixe d'un air suspicieux."),
        talk: async (g) => {
          await g.say('Excusez-moi, madame la mouette. Ce chapeau est à vous ?');
          await g.say("Elle me regarde comme si j'étais le dernier des idiots.");
        },
        pickup: (g) => g.say("Elle est trop haut, et elle a l'air de mordre."),
        push: (g) => g.say("Je n'atteins pas. Heureusement pour moi."),
      },
      giveWith: {
        herring: async (g) => {
          g.removeItem('herring');
          await g.say('Tiens, un bon gros poisson bien odorant !');
          g.flags.gullLeftAt = g.time;
          await g.wait(1200);
          await g.say("Elle l'a attrapé au vol et elle est partie. Le chapeau est libre !");
        },
        coin: (g) => g.say("Une mouette, ça préfère le poisson. Comme tout le monde."),
      },
    },
  ],
  enter: async (g) => {
    if (g.flags.introDone) return;
    g.flags.introDone = true;
    await g.say("Je m'appelle Gaspard Lacrevette, et ce soir, je deviens pirate.");
    await g.say('Première étape : la taverne. Tous les grands pirates commencent à la taverne.');
  },
};
// "Utiliser hareng avec mouette" works like giving it.
dock.hotspots.find((h) => h.id === 'gull')!.useWith = { herring: dock.hotspots.find((h) => h.id === 'gull')!.giveWith!.herring };
