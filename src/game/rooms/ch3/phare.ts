import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas } from '../../../engine/light';
import { envFrom } from '../../../engine/envs';
import { W, H, K, rgb, mix, pillow, cylX, dome, noise, fbm, grain, clamp01, woodAt, planks } from '../../art/kit';
import { createGertrude } from '../../cast/island';
import { ISLAND } from '../../music-story';
import { learnRiposte } from './common';

/** The lamp room of the lighthouse: a great lens, a spiral stair, Gertrude knitting. */
const LENS = { x: 160, y: 52 };

function lights(p: LitCanvas): void {
  p.ambient = [0.3, 0.3, 0.36];
  p.lights = [
    { x: 60, y: 40, z: 40, color: [1.0, 1.0, 0.95], radius: 200 },
    { x: 270, y: 40, z: 40, color: [0.9, 0.95, 1.0], radius: 200 },
    { dir: [0, -0.3, 0.95], z: 0, color: [0.2, 0.2, 0.22] },
  ];
}

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  lights(p);
  // Curved whitewashed wall, with three windows on the sea.
  p.rect(0, 0, W, 104, {
    albedo: (x, y) => mix(rgb('#d8d4c8'), rgb('#a8a498'), clamp01(fbm(x / 14, y / 14, 171) - 0.3 + Math.abs(x - 160) / 400)),
    h: (x, y) => 10 - ((x - 160) / 160) ** 2 * 10 + fbm(x / 4, y / 4, 172) * 1.5,
  });
  for (const wx of [24, 240]) {
    p.rect(wx - 3, 14, 62, 54, { albedo: rgb('#2a3a4a'), h: 6, spec: 0.6 });
    p.rect(wx, 17, 56, 48, {
      unlit: true,
      albedo: (x, y) => {
        if ((x - wx) % 14 === 13 || (y - 17) % 16 === 15) return rgb('#2a3a4a');
        return y < 42 ? mix(rgb('#6aa8e0'), rgb('#c8e4f8'), (y - 17) / 25) : mix(rgb('#3a8ab8'), rgb('#1a5a8a'), (y - 42) / 23 + noise(x / 4, y, 173) * 0.2);
      },
    });
  }
  // Iron gallery rail.
  p.rect(0, 70, W, 2, { albedo: K.iron, h: 8, spec: 0.8 });
  for (let x = 4; x < W; x += 12) p.rect(x, 70, 1, 34, { albedo: K.iron, h: 7, spec: 0.8 });
  // Floor: planks around the lamp pedestal.
  planks(p, 0, 104, W, 40, 6, false, rgb('#8a6a4a'), 174);
  // Spiral stair going down on the left.
  for (let k = 0; k < 6; k++) {
    const y0 = 104 + k * 6;
    p.poly([{ x: 4, y: y0 }, { x: 44 - k * 4, y: y0 }, { x: 40 - k * 4, y: y0 + 6 }, { x: 4, y: y0 + 6 }], { albedo: (x, y) => woodAt(x, y, 175 + k, K.woodPale), h: 8 - k });
  }
  p.rect(2, 72, 4, 70, { albedo: K.iron, h: cylX(2, 4, 4), spec: 0.8 });
  // Lamp pedestal (brass) and the great lens.
  p.rect(LENS.x - 18, 86, 36, 20, { albedo: K.brass, h: (x, y) => cylX(LENS.x - 18, 36, 10)(x) + pillow(LENS.x - 18, 86, 36, 20, 2, 1)(x, y), spec: 1.2 });
  p.rect(LENS.x - 26, 82, 52, 5, { albedo: K.brass, h: cylX(LENS.x - 26, 52, 12), spec: 1.2 });
  // Basket of wool by Gertrude's stool, the scarf snaking across the floor.
  p.ellipse(296, 128, 12, 6, { albedo: (x, y) => woodAt(x * 3, y, 179, K.woodPale), h: dome(296, 128, 12, 6, 6) });
  for (const [bx, by, col] of [[292, 123, '#c84a4a'], [300, 124, '#e8c850'], [296, 121, '#4a8ac8']] as const) p.ellipse(bx, by, 4, 3, { albedo: rgb(col), h: dome(bx, by, 4, 3, 8) });
  for (let i = 0; i < 260; i++) {
    const t = i / 260, x = 250 - t * 180 + Math.sin(t * 19) * 14, y = 136 - Math.sin(t * 7) * 4 + t * 2;
    p.rect(Math.round(x), Math.round(y), 3, 3, { albedo: Math.floor(i / 6) % 2 ? rgb('#d84a4a') : rgb('#f0d860'), h: 2 });
  }
  return p.toCanvas();
}

/** The great lens, dirty or clean, painted on its own so it can change. */
const lensImg: Record<string, HTMLCanvasElement> = {};
function paintLens(dirty: boolean): HTMLCanvasElement {
  const p = new LitCanvas(W, 90);
  lights(p);
  if (!dirty) p.lights.push({ x: LENS.x, y: 45, z: 30, color: [0.8, 0.78, 0.6], radius: 60 });
  p.fill(LENS.x - 28, 8, LENS.x + 28, 82, (x, y) => ((x - LENS.x) / 28) ** 2 + ((y - 45) / 38) ** 2 < 1, {
    albedo: (x, y) => {
      const ring = Math.floor(Math.hypot((x - LENS.x) * 1.3, y - LENS.y) / 5);
      let c = mix(rgb('#8ab0b8'), rgb('#d8f0f0'), (ring % 2) * 0.5 + 0.2);
      // Gull droppings everywhere.
      if (dirty && (fbm(x / 4, y / 4, 176) > 0.4 || grain(x, y, 177) > 0.85)) c = mix(rgb('#f0ecd8'), rgb('#7a7a52'), noise(x, y, 178) * 0.8);
      return c;
    },
    h: (x, y) => dome(LENS.x, 45, 28, 38, 14)(x, y) + (Math.floor(Math.hypot((x - LENS.x) * 1.3, y - LENS.y)) % 5 === 0 ? -1 : 0),
    spec: 1.4,
  });
  p.rect(LENS.x - 30, 6, 60, 3, { albedo: K.brass, h: 14, spec: 1.2 });
  const full = p.toCanvas();
  const c = document.createElement('canvas');
  c.width = 62; c.height = 82;
  c.getContext('2d')!.drawImage(full, LENS.x - 31, 4, 62, 82, 0, 0, 62, 82);
  return c;
}

function drawBack(g: CanvasRenderingContext2D, game: Game): void {
  const clean = !!game.flags.lensClean;
  g.drawImage((lensImg[`${clean}`] ??= paintLens(!clean)), LENS.x - 31, 4);
  if (!clean) return;
  // The lit lens: a slow pulse of white light.
  const k = 0.25 + 0.15 * Math.sin(game.time * 2);
  g.fillStyle = `rgba(255,250,210,${k})`;
  for (let y = 10; y < 80; y++) {
    const w = Math.round(Math.sqrt(Math.max(0, 1 - ((y - 45) / 36) ** 2)) * 26);
    g.fillRect(LENS.x - w, y, w * 2, 1);
  }
  g.fillStyle = '#fffef0';
  g.fillRect(LENS.x - 4, 40, 8, 10);
}

const gertrude = createGertrude(262, 128);
gertrude.facing = 'left';
gertrude.hotspot = {
  id: 'gertrude', name: 'Gertrude', area: { x: 248, y: 84, w: 28, h: 44 },
  walkTo: { x: 236, y: 130 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("La gardienne du phare. Elle tricote une écharpe d'au moins quarante mètres."),
    talk: async (g) => {
      if (g.flags.lensClean) {
        await gertrude.say('Il brille, mon phare. Je vais lui tricoter un bonnet.');
        return;
      }
      await gertrude.say('Bonjour, jeune homme. Un navire ! Dix ans que je n\'en avais pas vu passer.');
      await gertrude.say('Enfin, passer... Le vôtre s\'est plutôt arrêté.');
      const i = await g.choose(['Pourquoi plus aucun navire ne passe ?', 'Que tricotez-vous ?', 'Au revoir.']);
      if (i === 0) {
        await gertrude.say('La Compagnie a détourné les routes. Et puis la lentille est couverte de fientes de mouettes.');
        await gertrude.say("Plus rien ne la nettoie. J'ai tout essayé. Le savon a fondu de désespoir.");
        await g.say('Il faudrait quelque chose de très... décapant.');
      }
      if (i === 1) await gertrude.say("Une écharpe. Pour l'hiver. Il fait toujours chaud ici, mais on ne sait jamais.");
      if (i === 2) await gertrude.say('Attention à la marche. Enfin, aux trois cents marches.');
    },
  },
};

export const phare: Room = {
  id: 'phare',
  music: ISLAND,
  paint,
  drawBack,
  walkable: [{ x: 50, y: 112 }, { x: 300, y: 112 }, { x: 300, y: 142 }, { x: 50, y: 142 }],
  depth: { farY: 104, nearY: 142, farScale: 0.85, nearScale: 1 },
  figureEnv: (x, y) => envFrom(x, y, [0.32, 0.32, 0.38], [{ dir: [0, -0.3, 0.95], color: [0.25, 0.25, 0.27] }], [
    { x: 60, y: 40, z: 40, color: [1.0, 1.0, 0.95], radius: 220 },
    { x: 270, y: 40, z: 40, color: [0.9, 0.95, 1.0], radius: 220 },
  ]),
  actors: [gertrude],
  hotspots: [
    {
      id: 'stairs', name: 'escalier', area: { x: 0, y: 100, w: 46, h: 44 },
      walkTo: { x: 54, y: 128 }, face: 'left', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('plage', { x: 14, y: 126 }, 'right'),
      verbs: { look: (g) => g.say("L'escalier en colimaçon. Trois cents marches. J'ai compté en montant, puis j'ai pleuré.") },
    },
    {
      id: 'lens', name: 'lentille', area: { x: LENS.x - 28, y: 8, w: 56, h: 76 },
      walkTo: { x: LENS.x, y: 116 }, face: 'up',
      verbs: {
        look: (g) => g.say(g.flags.lensClean ? 'Elle brille comme un sou neuf. Comme dix mille sous neufs.' : 'La grande lentille. Couverte de fientes de mouettes. Des années de fientes. Des générations.'),
        use: (g) => g.say("Je ne vais pas frotter ça avec les doigts."),
      },
      useWith: {
        soupe: async (g) => {
          g.removeItem('soupe');
          await g.say('Un peu de soupe de Firmin...');
          g.sfx('glug');
          await g.wait(700);
          await g.say('La crasse fond en grésillant ! Cette soupe est une arme.');
          g.flags.lensClean = true;
          g.sfx('pickup');
          await g.wait(500);
          await gertrude.say('Il brille ! Il brille ! Dix ans que je n\'avais pas vu mon phare de l\'extérieur !');
          await g.say('Mais... vous êtes à l\'intérieur.');
          await gertrude.say('Je le sens, voilà tout.');
          await gertrude.say('Tiens, prends ma burette. Pour graisser l\'escalier. Mais je ne monte plus, alors.');
          g.addItem('burette');
          await gertrude.say('Et retiens ceci, c\'est ce que je dis aux mouettes depuis dix ans :');
          await gertrude.say('« Ta menace est molle comme une vieille cerise. »');
          await learnRiposte(g, 'R4');
        },
      },
    },
    {
      id: 'window', name: 'fenêtre', area: { x: 240, y: 14, w: 60, h: 54 },
      verbs: { look: (g) => g.say("La mer à perte de vue. Au loin, une île plate avec une forteresse carrée.") },
    },
    {
      id: 'scarf', name: 'écharpe', area: { x: 70, y: 124, w: 180, h: 16 },
      verbs: {
        look: (g) => g.say("L'écharpe fait trois fois le tour de la pièce. Elle descend peut-être jusqu'en bas."),
        pickup: (g) => g.say("Je risque de défaire quarante mètres de travail. Et de me faire tricoter."),
      },
    },
  ],
};
