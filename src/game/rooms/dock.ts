import type { Room } from '../../engine/types';
import type { Game } from '../../engine/game';
import { paintDockNight, paintDockFront, DOCK_LIGHTS } from '../art/dock-night';
import { ropeCoil, poleHat, gull } from '../art/props';
import { font } from '../../engine/font';
import { QUAY } from '../music';
import { createDoorman } from '../npcs';

/** The harbour at dusk, in front of the Sardine Borgne tavern. */
const HORIZON = 70;
const POLE_X = 286;

function paint(): HTMLCanvasElement {
  const c = paintDockNight();
  const g = c.getContext('2d')!;
  font.draw(g, 'La Sardine', 54, 43, '#f0c060', { align: 'center' });
  font.draw(g, 'Borgne', 54, 51, '#f0c060', { align: 'center' });
  return c;
}

/** Flickering lanterns and a lighthouse beam sweeping the sky. */
function drawAmbient(g: CanvasRenderingContext2D, game: Game): void {
  const t = game.time;
  const flick = (k: number) => (Math.sin(t * 11 + k) + Math.sin(t * 17 + k * 2) > 1.1 ? '#fff6d0' : '#ffd070');
  g.fillStyle = flick(0); g.fillRect(75, 61, 2, 3);
  g.fillStyle = flick(3); g.fillRect(180, 60, 2, 4);
  // Lighthouse lamp pulses.
  if (Math.sin(t * 1.6) > 0.3) {
    g.fillStyle = '#fffbe0';
    g.fillRect(147, HORIZON - 34, 5, 4);
    g.fillStyle = 'rgba(255,240,170,0.25)';
    g.fillRect(143, HORIZON - 35, 13, 6);
  }
}

/** Areas of the background that stand in front of the sea (crates). */
const CRATES = [[210, 74, 22], [200, 96, 26], [228, 100, 24]] as const;
const overSea = (x: number, y: number, w: number) =>
  !CRATES.some(([cx, cy, sz]) => x + w > cx && x < cx + sz && y >= cy && y < cy + sz);

function drawWater(g: CanvasRenderingContext2D, game: Game): void {
  g.fillStyle = '#e8ecff';
  for (let row = 0; row < 7; row++) {
    const y = HORIZON + 2 + row * 4;
    const spread = 6 + row * 3;
    for (let k = 0; k < 2; k++) {
      const x = 252 + Math.round(Math.sin(game.time * 1.3 + row * 1.7 + k * 2.3) * spread) - 2;
      const w = 3 + (row >> 1);
      if (overSea(x, y, w)) g.fillRect(x, y, w, 1);
    }
  }
}

function drawPoleTop(g: CanvasRenderingContext2D, game: Game): void {
  if (!game.flags.hatTaken) g.drawImage(poleHat(), POLE_X - 7, 37);
  const left = game.flags.gullLeftAt as number | undefined;
  if (left === undefined) {
    const flap = Math.floor(game.time * 2) % 7 === 0;
    g.drawImage(gull(flap), POLE_X - 6, 25);
  } else {
    const t = game.time - left;
    if (t < 4) g.drawImage(gull(Math.floor(t * 8) % 2 === 0), Math.round(POLE_X - 6 - t * 70), Math.round(25 - t * 20 + Math.sin(t * 12) * 2));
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
  g.sfx('door');
  await g.enterRoom('tavern', { x: 30, y: 128 }, 'right');
}

let front: HTMLCanvasElement | null = null;

export const dock: Room = {
  id: 'dock',
  music: QUAY,
  paint,
  drawFront: (g) => g.drawImage((front ??= paintDockFront()), 0, 0),
  drawBack: (g, game) => { drawWater(g, game); drawAmbient(g, game); drawPoleTop(g, game); },
  walkable: [
    { x: 4, y: 116 }, { x: 196, y: 116 }, { x: 196, y: 128 }, { x: 256, y: 128 },
    { x: 256, y: 116 }, { x: 316, y: 116 }, { x: 316, y: 142 }, { x: 4, y: 142 },
  ],
  depth: { farY: 116, nearY: 142, farScale: 0.82, nearScale: 1 },
  lightAt: (x, y) => {
    // Cool moonlight everywhere, warm pools near the window and lanterns.
    let r = 0.42, gg = 0.5, b = 0.78;
    for (const [L, rad] of [[DOCK_LIGHTS.window, 90], [DOCK_LIGHTS.door, 55], [DOCK_LIGHTS.post, 85]] as const) {
      const k = Math.max(0, 1 - Math.hypot(x - L.x, (y - 22 - L.y) * 0.6) / rad) ** 1.5;
      r += k * 0.9; gg += k * 0.55; b += k * 0.15;
    }
    return [Math.min(1, r), Math.min(1, gg), Math.min(1, b)];
  },
  actors: [bernard],
  hotspots: [
    {
      id: 'moon', name: 'lune', area: { x: 243, y: 13, w: 18, h: 18 },
      verbs: { look: (g) => g.say("Une belle pleine lune. Parfait pour une nuit d'aventure. Ou pour dormir.") },
    },
    {
      id: 'ship', name: 'galion', area: { x: 254, y: 28, w: 46, h: 42 },
      verbs: { look: (g) => g.say("Un vrai galion, au mouillage. Un jour, j'aurai le mien. Un petit, pour commencer.") },
    },
    {
      id: 'lighthouse', name: 'phare', area: { x: 143, y: 34, w: 13, h: 26 },
      verbs: { look: (g) => g.say("Le phare de l'île d'en face. Il éclaire surtout les mouettes.") },
    },
    {
      id: 'lamp', name: 'lanterne', area: { x: 176, y: 54, w: 11, h: 14 },
      walkTo: { x: 181, y: 120 }, face: 'up',
      verbs: {
        look: (g) => g.say("Une lanterne. Elle éclaire le quai et attire tous les papillons de nuit de l'île."),
        pickup: (g) => g.say('Elle est clouée au poteau. Et elle est brûlante.'),
      },
    },
    {
      id: 'sign', name: 'enseigne', area: { x: 28, y: 40, w: 52, h: 22 },
      walkTo: { x: 54, y: 120 }, face: 'up',
      verbs: { look: (g) => g.say('« La Sardine Borgne ». Le meilleur grog de la côte. Et le seul.') },
    },
    {
      id: 'window', name: 'fenêtre', area: { x: 81, y: 42, w: 32, h: 27 },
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
      draw: (g) => g.drawImage(ropeCoil(), 175, 128),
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
          g.sfx('whoosh');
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
          g.sfx('gull');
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
