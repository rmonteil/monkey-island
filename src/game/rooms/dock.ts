import type { Room } from '../../engine/types';
import type { Game } from '../../engine/game';
import { WIDTH } from '../../engine/screen';
import { paintCanvas } from '../../engine/sprite';

/**
 * Test room for the engine (step 2): a dock at dusk with a few objects that
 * exercise every verb, the inventory, "use with" and a dialogue.
 */
const ROOM_H = 144;
const HORIZON = 70;
const SKY = ['#1a1033', '#2b1650', '#4a1d63', '#7a2a6b', '#b8456a', '#e3765c', '#f5a65b'];

function disc(g: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  for (let y = -r; y <= r; y++) {
    const w = Math.round(Math.sqrt(r * r - y * y));
    g.fillRect(cx - w, cy + y, w * 2, 1);
  }
}

function paint(): HTMLCanvasElement {
  return paintCanvas(WIDTH, ROOM_H, (g) => {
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
    disc(g, 230, HORIZON - 3, 12);
    // Distant island.
    g.fillStyle = '#2a1230';
    for (let x = 0; x < 200; x++) {
      const fade = Math.max(0, Math.min(1, (190 - x) / 40));
      const h = Math.round((9 + Math.sin(x / 23) * 4 + Math.sin(x / 7) * 1.5) * Math.sqrt(fade));
      if (h > 0) g.fillRect(x, HORIZON - h, 1, h);
    }
    // Sea.
    g.fillStyle = '#1d2450';
    g.fillRect(0, HORIZON, WIDTH, 34);
    g.fillStyle = '#26306a';
    for (let y = HORIZON + 3; y < HORIZON + 34; y += 5) for (let x = (y * 7) % 23; x < WIDTH; x += 31) g.fillRect(x, y, 6, 1);
    // Dock planks with perspective-ish shading.
    g.fillStyle = '#4b2a1a';
    g.fillRect(0, 104, WIDTH, ROOM_H - 104);
    for (let y = 104, i = 0; y < ROOM_H; i++) {
      const h = 3 + i;
      g.fillStyle = i % 2 ? '#6b3d22' : '#5e351d';
      g.fillRect(0, y, WIDTH, h - 1);
      y += h;
    }
    g.fillStyle = '#3a2013';
    for (let x = 0; x < WIDTH; x += 40) g.fillRect(x, 104, 1, ROOM_H - 104);
    // Crates stacked on the right (block the floor, see walkable).
    for (const [x, y, s] of [[200, 96, 26], [228, 100, 24], [210, 72, 22]] as const) {
      g.fillStyle = '#8a5a2b';
      g.fillRect(x, y, s, s);
      g.fillStyle = '#5c3a1a';
      g.fillRect(x, y, s, 2);
      g.fillRect(x, y + s - 2, s, 2);
      g.fillRect(x, y, 2, s);
      g.fillRect(x + s - 2, y, 2, s);
      for (let i = 0; i < s; i++) g.fillRect(x + i, y + i, 2, 1);
    }
    // Barrel (left) and bollard (middle).
    g.fillStyle = '#7a4524';
    g.fillRect(22, 88, 22, 28);
    g.fillRect(20, 92, 26, 20);
    g.fillStyle = '#3a2416';
    for (const y of [92, 101, 110]) g.fillRect(20, y, 26, 2);
    g.fillStyle = '#2e1b10';
    g.fillRect(140, 96, 10, 18);
    g.fillRect(137, 94, 16, 4);
    // Pole for the seagull.
    g.fillStyle = '#3a2013';
    g.fillRect(286, 58, 6, 54);
  });
}

function drawWater(g: CanvasRenderingContext2D, game: Game): void {
  g.fillStyle = '#f5a65b';
  for (let row = 0; row < 7; row++) {
    const y = HORIZON + 2 + row * 4;
    const spread = 8 + row * 4;
    for (let k = 0; k < 3; k++) {
      const x = 230 + Math.round(Math.sin(game.time * 1.5 + row * 1.7 + k * 2.3) * spread) - 2;
      g.fillRect(x, y, 3 + (row >> 1), 1);
    }
  }
}

function drawGull(g: CanvasRenderingContext2D, game: Game): void {
  const x = 282, y = 48;
  const flap = Math.floor(game.time * 2) % 7 === 0;
  g.fillStyle = '#e8e8f0';
  g.fillRect(x + 2, y + 4, 10, 5);
  g.fillRect(x + 9, y + 1, 4, 4);
  g.fillStyle = '#9aa0b0';
  if (flap) g.fillRect(x - 2, y, 8, 2);
  else g.fillRect(x + 2, y + 4, 7, 2);
  g.fillStyle = '#f0a020';
  g.fillRect(x + 13, y + 3, 3, 1);
  g.fillRect(x + 5, y + 9, 1, 2);
  g.fillRect(x + 9, y + 9, 1, 2);
  g.fillStyle = '#000';
  g.fillRect(x + 11, y + 2, 1, 1);
}

async function talkToGull(game: Game): Promise<void> {
  await game.say('Bonsoir, madame la mouette.');
  await game.say('...');
  for (;;) {
    const i = await game.choose([
      'Tu sais où je peux trouver un navire ?',
      "Joli coucher de soleil, hein ?",
      game.flags.gullAskedFish ? 'Toujours pas de poisson, désolé.' : "Tu n'aurais pas faim, par hasard ?",
      'Bon, je te laisse.',
    ]);
    if (i === 0) await game.say("Elle me regarde comme si j'étais le dernier des idiots.");
    if (i === 1) await game.say('Elle approuve. Je crois.');
    if (i === 2) {
      game.flags.gullAskedFish = true;
      await game.say('Ses yeux brillent. Mauvaise idée de parler de nourriture.');
    }
    if (i === 3) return;
  }
}

export const dock: Room = {
  id: 'dock',
  paint,
  drawBack: drawWater,
  walkable: [
    { x: 4, y: 116 }, { x: 196, y: 116 }, { x: 196, y: 128 }, { x: 256, y: 128 },
    { x: 256, y: 116 }, { x: 316, y: 116 }, { x: 316, y: 142 }, { x: 4, y: 142 },
  ],
  depth: { farY: 116, nearY: 142, farScale: 0.82, nearScale: 1 },
  hotspots: [
    {
      id: 'sunset', name: 'coucher de soleil', area: { x: 214, y: 50, w: 34, h: 20 },
      verbs: { look: (g) => g.say("Magnifique. Ça donne envie de partir à l'aventure. Ou de faire la sieste.") },
    },
    {
      id: 'barrel', name: 'tonneau', area: { x: 20, y: 88, w: 26, h: 28 },
      walkTo: { x: 52, y: 120 }, face: 'left', defaultVerb: 'open',
      verbs: {
        look: (g) => g.say('Un tonneau. Il sent le hareng et les regrets.'),
        open: async (g) => {
          if (g.flags.barrelSearched) return g.say("Il est vide, à part l'odeur.");
          g.flags.barrelSearched = true;
          await g.say('Voyons voir...');
          g.addItem('coin');
          await g.say('Une pièce ! Mon premier trésor.');
        },
        push: (g) => g.say('Il est bien trop lourd.'),
        pickup: (g) => g.say("Mon dos me dit non."),
      },
    },
    {
      id: 'rope', name: 'corde', area: { x: 96, y: 120, w: 18, h: 8 },
      visible: (g) => !g.has('rope') && !g.flags.ropeTied,
      defaultVerb: 'pickup',
      draw: (g) => {
        g.fillStyle = '#c9a15a';
        g.fillRect(98, 122, 14, 1); g.fillRect(97, 123, 16, 3); g.fillRect(98, 126, 14, 1);
        g.fillStyle = '#8a6a32';
        g.fillRect(100, 124, 10, 1);
      },
      verbs: {
        look: (g) => g.say("Quelqu'un a laissé traîner une corde."),
        pickup: async (g) => {
          g.addItem('rope');
          await g.say('Une corde, ça peut toujours servir.');
        },
      },
    },
    {
      id: 'bollard', name: "bitte d'amarrage", area: { x: 136, y: 92, w: 18, h: 22 },
      walkTo: { x: 145, y: 120 }, face: 'up',
      draw: (g, game) => {
        if (!game.flags.ropeTied) return;
        g.fillStyle = '#c9a15a';
        g.fillRect(139, 100, 12, 2);
        for (let i = 0; i < 14; i++) g.fillRect(150 + i, 101 + Math.floor(i * i / 20), 1, 1);
      },
      verbs: {
        look: (g) => g.say(g.flags.ropeTied ? 'La corde y est solidement attachée.' : "Une bitte d'amarrage. Oui, c'est le vrai nom."),
        pull: (g) => g.say('Elle est solidement fixée au quai.'),
      },
      useWith: {
        rope: async (g) => {
          g.removeItem('rope');
          g.flags.ropeTied = true;
          await g.say("Un nœud de chaise, comme on m'a appris. Voilà qui est fait.");
          await g.say("Je ne sais pas à quoi ça sert, mais c'est très marin.");
        },
      },
    },
    {
      id: 'gull', name: 'mouette', area: { x: 280, y: 44, w: 18, h: 16 },
      walkTo: { x: 280, y: 124 }, face: 'right', defaultVerb: 'talk',
      draw: drawGull,
      verbs: {
        look: (g) => g.say("Une mouette. Elle me fixe d'un air suspicieux."),
        talk: talkToGull,
        pickup: (g) => g.say("Elle est trop haut, et elle a l'air de mordre."),
      },
      giveWith: {
        coin: (g) => g.say("Elle préférerait un poisson. Moi aussi, d'ailleurs."),
      },
    },
  ],
  enter: async (g) => {
    await g.say("Me voilà sur le quai. Il paraît que c'est ici que commencent les grandes aventures.");
  },
};
