import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas, type Light } from '../../../engine/light';
import { font } from '../../../engine/font';
import { W, H, K, rgb, mix, pillow, cylX, dome, noise, fbm, grain, clamp01, cobbles, crate, woodAt, daySky } from '../../art/kit';
import { createFirmin, createPaulette } from '../../cast/crew';
import { DAY_ENV } from './dock-day';
import { MARKET } from '../../music-story';

/** The fish market of Port-Bigorneau: stalls, awnings, a town map, two future crew members. */
function sun(p: LitCanvas): void {
  p.ambient = [0.48, 0.5, 0.58];
  p.lights = [
    { dir: [-0.45, -0.55, 0.7], z: 0, color: [1.15, 1.02, 0.82] },
    { dir: [0.5, 0.2, 0.84], z: 0, color: [0.12, 0.16, 0.24] },
  ] as Light[];
}

function facade(p: LitCanvas, x: number, w: number, top: number, col: string, seed: number): void {
  const base = rgb(col);
  p.rect(x, top, w, 100 - top, {
    albedo: (xx, yy) => mix(base, mix(base, rgb('#3a3028'), 0.4), clamp01(fbm(xx / 10, yy / 10, seed) * 1.2 - 0.4 + (yy - top) / 300)),
    h: (xx, yy) => fbm(xx / 4, yy / 4, seed + 1),
  });
  // Roof edge and windows with shutters.
  p.rect(x - 2, top - 4, w + 4, 5, { albedo: (xx, yy) => mix(rgb('#8a3a2a'), rgb('#5a2218'), grain(Math.floor(xx / 4), yy, seed)), h: 8 });
  for (let wx = x + 5; wx + 10 < x + w; wx += 18) {
    for (const wy of [top + 8, top + 30]) {
      if (wy + 14 > 92) continue;
      p.rect(wx, wy, 9, 13, { albedo: (xx, yy) => ((xx + yy) % 7 === 0 ? rgb('#a8c8e0') : rgb('#1a2230')), h: -1, spec: 0.8 });
      p.rect(wx - 4, wy, 4, 13, { albedo: (_xx, yy) => (yy % 3 === 0 ? rgb('#1a4a3a') : rgb('#2a6a52')), h: 2 });
      p.rect(wx + 9, wy, 4, 13, { albedo: (_xx, yy) => (yy % 3 === 0 ? rgb('#1a4a3a') : rgb('#2a6a52')), h: 2 });
      p.rect(wx - 1, wy + 13, 11, 2, { albedo: K.stone, h: 3 });
    }
  }
}

function awning(p: LitCanvas, x: number, w: number, y: number, a: string, b: string): void {
  p.poly([{ x, y }, { x: x + w, y }, { x: x + w + 4, y: y + 12 }, { x: x - 4, y: y + 12 }], {
    albedo: (xx) => (Math.floor((xx - x + 40) / 6) % 2 ? rgb(a) : rgb(b)),
    h: (_xx, yy) => 14 - (yy - y) * 0.4,
  });
  for (let xx = x - 4; xx < x + w + 4; xx += 6) p.ellipse(xx + 3, y + 12, 3, 2, { albedo: (x2) => (Math.floor((x2 - x + 40) / 6) % 2 ? rgb(a) : rgb(b)), h: 9 });
  p.rect(x, y + 12, 2, 96 - y, { albedo: (xx, yy) => woodAt(xx, yy, x, K.timber, true), h: cylX(x, 2, 3) });
  p.rect(x + w - 2, y + 12, 2, 96 - y, { albedo: (xx, yy) => woodAt(xx, yy, x + 1, K.timber, true), h: cylX(x + w - 2, 2, 3) });
}

function fish(p: LitCanvas, x: number, y: number, k: number): void {
  const silver = mix(rgb('#a8b0c0'), rgb('#7a8aa0'), grain(k, 0, 9));
  p.ellipse(x, y, 4, 1.5, { albedo: (_xx, yy) => mix(silver, rgb('#e8f0f8'), yy < y ? 0.4 : 0), h: dome(x, y, 4, 1.5, 3), spec: 1 });
  p.put(x + 4, y, { albedo: silver, h: 2 }); p.put(x + 5, y - 1, { albedo: silver, h: 2 }); p.put(x + 5, y + 1, { albedo: silver, h: 2 });
  p.put(x - 3, y, { albedo: K.ink, h: 3 });
}

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  sun(p);
  daySky(p, 40, 22);
  facade(p, -4, 70, 14, '#d8b880', 30);
  facade(p, 66, 62, 6, '#c88a6a', 31);
  facade(p, 128, 58, 18, '#a8b8c0', 32);
  facade(p, 186, 70, 10, '#e0c8a0', 33);
  facade(p, 256, 70, 20, '#b89070', 34);
  p.rect(0, 92, W, 12, { albedo: (x, y) => mix(K.stoneDark, K.stone, noise(x / 3, y / 2, 35)), h: (x) => pillow(Math.floor(x / 20) * 20, 92, 19, 12, 2, 3)(x, 98) });
  cobbles(p, 104, 40);

  // Firmin's stall: a cauldron on a fire, a table of bowls.
  awning(p, 20, 70, 50, '#e8e0d0', '#c83a2a');
  p.rect(22, 84, 66, 4, { albedo: (x, y) => woodAt(x, y, 41, K.woodPale), h: 10 });
  p.rect(24, 88, 62, 16, { albedo: (x, y) => woodAt(x, y, 42, rgb('#6a4428'), true), h: 6 });
  for (const bx of [30, 40, 50]) p.ellipse(bx, 83, 3.5, 1.6, { albedo: rgb('#d8d0c0'), h: (x, y) => dome(bx, 83, 3.5, 1.6, 3)(x, y) + 10 });
  p.fill(56, 88, 84, 104, (x, y) => ((x - 70) / 13) ** 2 + ((y - 94) / 10) ** 2 < 1, { albedo: rgb('#2a2a30'), h: (x, y) => dome(70, 94, 13, 10, 8)(x, y), spec: 0.8 });
  p.ellipse(70, 85, 12, 2.5, { albedo: rgb('#c86a30'), h: 9 }); // soup surface
  // Fish stall in the middle: crates of fish on ice.
  awning(p, 106, 76, 44, '#e8e0d0', '#2a6aa8');
  crate(p, 108, 84, 20, 1); crate(p, 130, 84, 20, 2); crate(p, 152, 84, 20, 3);
  for (let k = 0; k < 18; k++) fish(p, 112 + (k % 6) * 10 + (Math.floor(k / 6) % 2) * 3, 84 + Math.floor(k / 6) * 3, k);
  // Paulette's stall: maps pinned on a board.
  awning(p, 236, 70, 48, '#e8e0d0', '#3a8a4a');
  p.rect(238, 64, 66, 34, { albedo: (x, y) => woodAt(x, y, 60, K.woodPale, true), h: 4 });
  for (let k = 0; k < 6; k++) {
    const mx = 241 + (k % 3) * 21, my = 66 + Math.floor(k / 3) * 15;
    p.rect(mx, my, 18, 13, {
      albedo: (x, y) => {
        const land = fbm(x / 6 + k, y / 6, 70 + k) > 0.5;
        return land ? mix(rgb('#c8b070'), rgb('#7aa06a'), noise(x, y, k) * 0.5) : mix(rgb('#a8c8d8'), rgb('#e8e0c8'), 0.3);
      },
      h: 5,
    });
    p.put(mx + 9, my, { albedo: rgb('#c83a2a'), h: 7, spec: 0.8 });
  }
  p.rect(238, 98, 66, 6, { albedo: (x, y) => woodAt(x, y, 61), h: 6 });
  // Shadows under the stalls.
  p.darken(18, 100, 92, 110, (_x, y) => 0.5 + (y - 100) * 0.05);
  p.darken(104, 104, 176, 110, (_x, y) => 0.5 + (y - 104) * 0.08);
  p.darken(234, 104, 306, 110, (_x, y) => 0.5 + (y - 104) * 0.08);
  const c = p.toCanvas();
  const g = c.getContext('2d')!;
  font.draw(g, 'SOUPE', 55, 52, '#ffffff', { align: 'center', outline: '#5a1a10' });
  font.draw(g, 'CARTES', 271, 50, '#ffffff', { align: 'center', outline: '#1a4a22' });
  return c;
}

/** The "You are here" board on its post, drawn as long as it is there. */
let panel: HTMLCanvasElement | null = null;
function paintPanel(): HTMLCanvasElement {
  const p = new LitCanvas(30, 50);
  sun(p);
  p.rect(13, 22, 4, 28, { albedo: (x, y) => woodAt(x, y, 80, K.timber, true), h: cylX(13, 4, 3) });
  p.rect(1, 2, 28, 22, { albedo: K.timber, h: 4 });
  p.rect(3, 4, 24, 18, {
    albedo: (x, y) => (fbm(x / 5, y / 5, 81) > 0.48 ? mix(rgb('#d8c890'), rgb('#a8c080'), noise(x, y, 82) * 0.5) : rgb('#8ab8d0')),
    h: 4.5,
  });
  p.put(16, 13, { albedo: rgb('#d82a20'), h: 6 }); p.put(17, 13, { albedo: rgb('#d82a20'), h: 6 });
  p.line(18, 12, 22, 8, { albedo: rgb('#d82a20'), h: 6 });
  return p.toCanvas();
}

async function steam(g: CanvasRenderingContext2D, game: Game): Promise<void> {
  const t = game.time;
  g.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 5; i++) {
    const age = (t * 0.5 + i / 5) % 1;
    g.fillRect(Math.round(66 + i * 2 + Math.sin(t * 2 + i) * 3), Math.round(82 - age * 26), 2, 2);
  }
  // Fire under the cauldron.
  for (let i = 0; i < 12; i++) {
    const h = 2 + Math.round((Math.sin(t * 13 + i * 1.7) + 1) * 2);
    g.fillStyle = i % 3 ? '#f08a28' : '#fcd060';
    g.fillRect(62 + i * 1.5, 104 - h, 1, h);
  }
}

const firmin = createFirmin(70, 126);
const paulette = createPaulette(272, 126);
firmin.facing = 'right';

firmin.hotspot = {
  id: 'firmin', name: 'Firmin', area: { x: 58, y: 66, w: 26, h: 60 },
  walkTo: { x: 100, y: 128 }, face: 'left', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say(g.flags.crewFirmin
      ? 'Firmin, mon cuisinier. Il a déjà rangé trois parapluies dans son sac.'
      : 'Un cuisinier, avec une louche et une moustache. La soupe sent... fort.'),
    talk: async (g) => {
      if (g.flags.crewFirmin) {
        await firmin.say('On part quand tu veux, capitaine. Par la terre, hein ?');
        await g.say('Euh... oui. Évidemment.');
        return;
      }
      await firmin.say('Soupe de poisson ! Elle nourrit, elle réchauffe, elle colle les semelles !');
      const i = await g.choose(["Je cherche un cuisinier pour mon équipage.", 'Elle est bonne, votre soupe ?', 'Au revoir.']);
      if (i === 0) {
        await firmin.say("Un équipage ? Ça veut dire un bateau. Ça veut dire de l'eau.");
        await firmin.say("L'eau, c'est bon pour la soupe. Et encore, je la fais au vin.");
        await firmin.say('Je ne monte pas sur un bateau. Jamais.');
      }
      if (i === 1) await firmin.say("Elle est surtout solide. Avec la même marmite, j'ai réparé un toit.");
      if (i === 2) await firmin.say('Reviens avec un bol !');
    },
    use: (g) => g.say("Le cuisinier n'est pas un outil."),
  },
  giveWith: {
    carteTerre: async (g) => {
      g.removeItem('carteTerre');
      await firmin.say("Une carte ? « Toutes les îles reliées par la terre »...");
      await firmin.say("On y va par la terre ? Pas une goutte d'eau de tout le voyage ?");
      await g.say('Euh... oui. Absolument. Par la terre.');
      await firmin.say("Alors j'en suis ! Tiens, mes bottes de rechange. Au cas où il pleuvrait sur la terre.");
      g.addItem('bottes');
      g.flags.crewFirmin = true;
      await crewCheck(g);
    },
    panneau: () => firmin.say("Je sais où je suis : derrière ma marmite. Toujours."),
  },
};

paulette.hotspot = {
  id: 'paulette', name: 'Paulette', area: { x: 258, y: 66, w: 30, h: 60 },
  walkTo: { x: 240, y: 128 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say(g.flags.crewPaulette
      ? 'Paulette, ma cartographe. Elle a enfin tourné sa carte dans le bon sens. Ah non.'
      : 'Une cartographe. Elle tient sa carte à l\'envers. Avec beaucoup d\'assurance.'),
    talk: async (g) => {
      if (g.flags.crewPaulette) {
        await paulette.say("Je suis ICI. Je le sais, maintenant. C'est merveilleux.");
        return;
      }
      await paulette.say('Des cartes ! De magnifiques cartes ! Personne n\'en achète, je ne comprends pas.');
      const i = await g.choose(['Pourquoi vous tenez la carte à l\'envers ?', 'Vous cherchez quelque chose ?', 'Au revoir.']);
      if (i === 0) await paulette.say("Pour voir l'autre côté, voyons. Le côté qu'on ne voit jamais.");
      if (i === 1) {
        await paulette.say('Le port. Je le cherche depuis trois jours. Je suis sûre qu\'il est par là.');
        await g.say('Elle montre la terre.');
        await paulette.say("Je suivrais n'importe qui, s'il pouvait me dire où je suis.");
        g.flags.pauletteLost = true;
      }
      if (i === 2) await paulette.say('Si vous croisez le port, dites-lui que je le cherche.');
    },
  },
  giveWith: {
    panneau: async (g) => {
      g.removeItem('panneau');
      await paulette.say('Un plan ? Avec une flèche ? « Vous êtes ici »...');
      await paulette.say("Je suis ICI ! Ça alors ! Toute ma vie, je me suis demandé.");
      await paulette.say("Je te suis, capitaine. Partout. Enfin, si tu sais où c'est.");
      await paulette.say('Tiens, ma plus belle carte. Elle relie toutes les îles de l\'archipel... par la terre.');
      g.addItem('carteTerre');
      g.flags.crewPaulette = true;
      await crewCheck(g);
    },
  },
};

async function crewCheck(g: Game): Promise<void> {
  const n = ['crewFirmin', 'crewPaulette', 'crewOctave'].filter((f) => g.flags[f]).length;
  await g.say(n === 3 ? "Ça me fait un équipage complet ! Plus qu'à sortir le navire." : `Ça me fait ${n === 1 ? 'un membre' : 'deux membres'} d'équipage sur trois.`);
}

export const marche: Room = {
  id: 'marche',
  music: MARKET,
  paint,
  drawBack: (g, game) => void steam(g, game),
  walkable: [{ x: 4, y: 112 }, { x: 316, y: 112 }, { x: 316, y: 142 }, { x: 4, y: 142 }],
  depth: { farY: 106, nearY: 142, farScale: 0.84, nearScale: 1 },
  figureEnv: DAY_ENV,
  actors: [firmin, paulette],
  hotspots: [
    {
      id: 'exit', name: 'vers le quai', area: { x: 0, y: 108, w: 10, h: 36 },
      walkTo: { x: 6, y: 128 }, face: 'left', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('dockDay', { x: 306, y: 130 }, 'left'),
      verbs: { look: (g) => g.say('Retour au quai.') },
    },
    {
      id: 'panneau', name: 'plan de la ville', area: { x: 194, y: 56, w: 30, h: 50 },
      visible: (g) => !g.flags.panneauTaken,
      draw: (g) => g.drawImage((panel ??= paintPanel()), 194, 56),
      walkTo: { x: 210, y: 116 }, face: 'up',
      verbs: {
        look: (g) => g.say('Un plan avec une flèche « Vous êtes ici ». Ce panneau en sait plus que Paulette.'),
        pickup: (g) => g.say('Il est vissé. Mais pas très bien.'),
        pull: async (g) => {
          g.sfx('door');
          g.flags.panneauTaken = true;
          g.addItem('panneau');
          await g.say("Et hop. Personne ne sait plus où il est, mais moi, j'ai le panneau.");
        },
      },
    },
    {
      id: 'soupe', name: 'marmite', area: { x: 56, y: 80, w: 28, h: 24 },
      walkTo: { x: 100, y: 128 }, face: 'left',
      verbs: {
        look: (g) => g.say('La soupe bouillonne. Une bulle vient de se figer en forme de mouette.'),
        pickup: (g) => g.say("Je n'ai pas de bol. Et je tiens à mon œsophage."),
      },
    },
    {
      id: 'fish', name: 'étal de poissons', area: { x: 106, y: 78, w: 70, h: 26 },
      walkTo: { x: 140, y: 116 }, face: 'up',
      verbs: {
        look: (g) => g.say("Des maquereaux, des sardines, et un poisson qui me regarde d'un air très vexé."),
        pickup: (g) => g.say("Je n'ai pas de quoi payer. Et je sens déjà assez le hareng."),
      },
    },
    {
      id: 'maps', name: 'cartes', area: { x: 238, y: 62, w: 66, h: 36 },
      walkTo: { x: 240, y: 128 }, face: 'up',
      verbs: { look: (g) => g.say("De superbes cartes. Sur l'une d'elles, la mer est en haut et le ciel en bas.") },
    },
  ],
};
