import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas } from '../../../engine/light';
import { envFrom } from '../../../engine/envs';
import { font } from '../../../engine/font';
import { W, H, K, rgb, mix, pillow, noise, fbm, clamp01, woodAt } from '../../art/kit';
import { createBarbeGrise } from '../../cast/fort';
import { ISLAND } from '../../music-story';

/** The treasure cave: stalactites, a pool of daylight, an iron-bound chest with three dials. */
const SHAFT = { x: 168, y: 0, z: 60 };
const CHEST = { x: 138, y: 92, w: 60, h: 30 };
const DIAL_X = [158, 168, 178], DIAL_Y = 108;

function lights(p: LitCanvas): void {
  p.ambient = [0.24, 0.23, 0.28];
  p.lights = [
    { ...SHAFT, color: [1.9, 1.75, 1.4], radius: 210 },
    { x: 168, y: 120, z: 30, color: [0.7, 0.6, 0.45], radius: 80 },
    { x: 20, y: 100, z: 20, color: [0.4, 0.5, 0.6], radius: 90 }, // daylight from the mouth
  ];
}

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  lights(p);
  // Rock walls.
  p.rect(0, 0, W, 112, {
    albedo: (x, y) => mix(rgb('#2a2420'), rgb('#6a5a4a'), clamp01(fbm(x / 10, y / 8, 420) * 1.2 - 0.1)),
    h: (x, y) => fbm(x / 8, y / 8, 421) * 6,
  });
  // The mouth back to the cove, bright, on the left.
  p.fill(0, 60, 30, 112, (x, y) => ((x) / 26) ** 2 + ((y - 112) / 50) ** 2 < 1, { unlit: true, albedo: (x, y) => mix(mix(rgb('#a8c8e8'), rgb('#5a7a9a'), clamp01(x / 26 + (y - 60) / 120)), rgb('#e8f0f8'), clamp01(1 - Math.hypot(x / 18, (y - 112) / 34)) * 0.7) });
  // Stalactites.
  for (let k = 0; k < 16; k++) {
    const x = 20 + k * 19 + Math.round(noise(k, 0, 422) * 8), len = 8 + Math.round(noise(k, 1, 423) * 22);
    p.poly([{ x: x - 4, y: 0 }, { x: x + 4, y: 0 }, { x, y: len }], { albedo: (xx, yy) => mix(rgb('#5a4a3a'), rgb('#9a8a72'), noise(xx, yy / 3, 424)), h: 14, spec: 0.8 });
  }
  // Floor: damp sand and rock, with the pool of light.
  p.rect(0, 112, W, H - 112, {
    albedo: (x, y) => mix(rgb('#3a3028'), rgb('#7a6a54'), clamp01(noise(x / 6, y / 3, 425) * 0.5 + (1 - Math.hypot(x - 168, (y - 124) * 3) / 90) * 0.6)),
    h: (x, y) => noise(x / 6, y / 4, 426) * 1.5, spec: 0.4,
  });
  // The chest.
  const { x, y, w, h } = CHEST;
  p.rect(x, y + 6, w, h - 6, { albedo: (xx, yy) => woodAt(xx, yy, 427, rgb('#6a4022')), h: pillow(x, y + 6, w, h - 6, 2, 10) });
  p.fill(x, y - 4, x + w, y + 7, (xx, yy) => ((yy - (y + 7)) / 11) ** 2 + ((xx - x - w / 2) / (w / 2 + 6)) ** 2 < 1, { albedo: (xx, yy) => woodAt(xx, yy, 428, rgb('#7a4a28')), h: 12 });
  for (const bx of [x + 4, x + w - 7]) p.rect(bx, y - 2, 3, h + 2, { albedo: K.iron, h: 14, spec: 1 });
  p.rect(x, y + 6, w, 2, { albedo: K.iron, h: 14, spec: 1 });
  p.rect(150, DIAL_Y - 6, 36, 13, { albedo: K.brass, h: 13, spec: 1.2 }); // dial plate
  // A puddle by the chest (for the water jet).
  p.ellipse(130, 132, 14, 3, { albedo: rgb('#4a6a7a'), h: 0, spec: 2 });
  p.darken(0, 112, W, 118, (_x, yy) => 0.6 + (yy - 112) * 0.07);
  return p.toCanvas();
}

/** The dials, the lid (open or shut), and the light shaft. */
function drawBack(g: CanvasRenderingContext2D, game: Game): void {
  g.fillStyle = 'rgba(255,248,210,0.08)';
  for (let y = 0; y < 120; y += 2) { const w = 10 + y * 0.25; g.fillRect(Math.round(168 - w / 2), y, Math.round(w), 1); }
  for (let i = 0; i < 3; i++) {
    const d = Number(game.flags[`dial${i}`] ?? 0);
    g.fillStyle = '#2a1a0a'; g.fillRect(DIAL_X[i] - 4, DIAL_Y - 4, 8, 9);
    font.draw(g, String(d), DIAL_X[i], DIAL_Y - 4, '#f0d890', { align: 'center' });
  }
  if (game.flags.chestOpen) {
    g.fillStyle = '#2a1408'; g.fillRect(CHEST.x + 2, CHEST.y - 14, CHEST.w - 4, 12);
    g.fillStyle = '#5a3418'; g.fillRect(CHEST.x, CHEST.y - 18, CHEST.w, 4);
    if (!game.flags.treasure) {
      g.fillStyle = '#e8c040'; for (let k = 0; k < 8; k++) g.fillRect(CHEST.x + 6 + k * 4, CHEST.y + 2 - (k % 3), 3, 2);
    }
  }
  if (game.flags.jet && game.time - Number(game.flags.jet) < 1.2) {
    g.fillStyle = '#a8d8f0';
    const t = game.time - Number(game.flags.jet);
    for (let k = 0; k < 14; k++) g.fillRect(Math.round(168 - k * 3), Math.round(DIAL_Y - 8 - Math.sin((k / 14) * Math.PI) * 24 * (1 - t / 2)), 2, 2);
  }
}

const barbe = createBarbeGrise(236, 128);
barbe.facing = 'left';

function code(g: Game): string {
  return [0, 1, 2].map((i) => Number(g.flags[`dial${i}`] ?? 0)).join('');
}

async function turnDial(g: Game, i: number): Promise<void> {
  if (g.flags.chestOpen) return g.say('Le coffre est ouvert. Je ne vais pas le refermer par accident.');
  g.sfx('blip');
  g.flags[`dial${i}`] = (Number(g.flags[`dial${i}`] ?? 0) + 1) % 10;
}

async function openChest(g: Game): Promise<void> {
  if (g.flags.treasure) return g.say('Il est vide. Enfin, il reste le journal de bord. Barbe-Grise le garde pour plus tard.');
  if (g.flags.chestOpen) return takeTreasure(g);
  if (!g.flags.chestSeen) {
    g.flags.chestSeen = true;
    await g.say('Trois molettes chiffrées, de 0 à 9. Décorées de petites chopes.');
    await barbe.say("J'ai choisi le code le plus facile du monde. Le nombre de tournées que je dois à Trognon, écrit trois fois.");
    await barbe.say('Pour pas l\'oublier. C\'était... quatre ? Douze ?');
    return;
  }
  if (code(g) !== '333') {
    g.flags.jet = g.time;
    g.sfx('splash');
    g.shake(0.2);
    await g.say(`${code(g).split('').join('-')}... PFFT ! Le coffre me crache un jet d'eau au visage.`);
    await barbe.say("Ah oui. J'avais aussi piégé le coffre. Contre les voleurs. Et contre moi, visiblement.");
    return;
  }
  g.sfx('door');
  g.flags.chestOpen = true;
  await g.say('Trois, trois, trois... CLAC !');
  await takeTreasure(g);
}

async function takeTreasure(g: Game): Promise<void> {
  g.flags.treasure = true;
  g.sfx('coin');
  g.addItem('or');
  await g.say("Une sacoche pleine de pièces de huit !");
  await g.say("Un journal de bord, tenu avec une écriture d'une propreté maniaque. Avec des tableaux. Et des annexes.");
  g.addItem('avis');
  await g.say('Et un avis de recherche jauni.');
  await g.say("« RECHERCHÉE : Hortense la Fouine, mousse de Barbe-Grise. Piraterie sans licence. Récompense : 8 pièces de huit. »");
  await g.say('Le portrait... une jeune pirate avec un monocle. Et une perruque en forme de classeur.');
  await g.say('Hortense... avec un monocle...');
  await barbe.say('Ma petite Hortense ! Ma mousse ! Elle tenait mon journal de bord. Elle adorait remplir les colonnes.');
  await barbe.say("Un jour, je lui ai dit que la paperasse, c'était pas pour les pirates.");
  await barbe.say('Elle est partie en claquant la porte. Enfin, la trappe.');
  await g.say('Capitaine... je crois que je sais ce qu\'elle est devenue.');
}

barbe.hotspot = {
  id: 'barbegrise', name: 'Barbe-Grise', area: { x: 220, y: 66, w: 32, h: 62 },
  walkTo: { x: 210, y: 130 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('Barbe-Grise regarde le coffre avec émotion. Et un peu de méfiance.'),
    talk: async (g) => {
      if (g.flags.treasure) return barbe.say("Hortense... Rentrons à la Sardine Borgne, moussaillon. J'ai des tournées à payer.");
      if (g.flags.codeKnown) return barbe.say('Trois, trois, trois. Comme les tournées. Je ne l\'oublierai plus. Enfin, pas avant ce soir.');
      await barbe.say('Le code... quatre ? Douze ? Ce que je dois à Trognon, en tout cas.');
    },
  },
  giveWith: { ardoise: showSlate },
};

async function showSlate(g: Game): Promise<void> {
  await g.say("Capitaine, l'ardoise de la Mère Trognon : « Barbe-Grise : 3 tournées ».");
  await barbe.say('Trois tournées ! Bien sûr ! Le code, c\'est 333 !');
  g.flags.codeKnown = true;
}

export const grotte: Room = {
  id: 'grotte',
  music: ISLAND,
  paint,
  drawBack,
  walkable: [{ x: 20, y: 116 }, { x: 312, y: 116 }, { x: 312, y: 142 }, { x: 20, y: 142 }],
  depth: { farY: 108, nearY: 142, farScale: 0.86, nearScale: 1 },
  figureEnv: (x, y) => envFrom(x, y, [0.26, 0.25, 0.3], [], [{ ...SHAFT, color: [1.6, 1.5, 1.2], radius: 170 }, { x: 20, y: 100, z: 20, color: [0.5, 0.6, 0.7], radius: 110 }]),
  actors: [barbe],
  enter: async (g) => {
    if (g.flags.grotteIntro) return;
    g.flags.grotteIntro = true;
    await g.say('Pas de crabes, pas de chauve-souris. Un rayon de soleil. Et un coffre.');
    await barbe.say("C'est elle ! C'est la bonne ! Paulette, tu es un génie à l'envers !");
  },
  hotspots: [
    {
      id: 'exit', name: 'sortie', area: { x: 0, y: 60, w: 26, h: 56 },
      walkTo: { x: 24, y: 128 }, face: 'left',
      onWalk: (g) => g.enterRoom('crique', { x: 206, y: 114 }, 'down'),
      verbs: { look: (g) => g.say('La sortie, vers la crique.') },
    },
    ...[0, 1, 2].map((i) => ({
      id: `dial${i}`, name: `molette ${i + 1}`, area: { x: DIAL_X[i] - 4, y: DIAL_Y - 5, w: 9, h: 11 },
      walkTo: { x: 168, y: 128 }, face: 'up' as const, defaultVerb: 'use' as const,
      verbs: {
        look: (g: Game) => g.say(`La molette ${i + 1} indique ${g.flags[`dial${i}`] ?? 0}.`),
        use: (g: Game) => turnDial(g, i), push: (g: Game) => turnDial(g, i), pull: (g: Game) => turnDial(g, i),
      },
    })),
    {
      id: 'chest', name: 'coffre', area: { x: CHEST.x, y: CHEST.y - 6, w: CHEST.w, h: CHEST.h + 6 },
      walkTo: { x: 168, y: 128 }, face: 'up', defaultVerb: 'open',
      verbs: {
        look: (g) => g.say(g.flags.chestOpen ? 'Le coffre ouvert. Il sent le vieux grog.' : 'Un coffre cerclé de fer, avec trois molettes chiffrées. Il a l\'air de bonne humeur. Pour un coffre.'),
        open: openChest, pickup: (g) => g.say('Trop lourd. Et il crache, paraît-il.'),
      },
      useWith: { ardoise: showSlate },
    },
    {
      id: 'stalactites', name: 'stalactites', area: { x: 30, y: 0, w: 290, h: 30 },
      walkTo: { x: 160, y: 128 }, face: 'up',
      verbs: { look: (g) => g.say("Des stalactites. Ou des stalagmites. Celles qui tombent, en tout cas. J'évite de rester dessous.") },
    },
  ],
};
