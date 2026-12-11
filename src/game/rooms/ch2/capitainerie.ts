import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas } from '../../../engine/light';
import { font } from '../../../engine/font';
import { envFrom } from '../../../engine/envs';
import { W, H, K, rgb, mix, pillow, cylX, noise, fbm, grain, glow, clamp01, planks, woodAt } from '../../art/kit';
import { createCachet } from '../../cast/crew';
import { OFFICE } from '../../music-story';

/** The harbour office of the Compagnie: a counter, a clerk, mountains of files. */
const WINDOW = { x: 62, y: 40, z: 30 };
const LAMP = { x: 236, y: 70, z: 16 };

function lights(p: LitCanvas): void {
  p.ambient = [0.2, 0.2, 0.22];
  p.lights = [
    { ...WINDOW, color: [1.4, 1.35, 1.15], radius: 220 },
    { x: 62, y: 130, z: 20, color: [0.9, 0.85, 0.7], radius: 80 }, // sun patch on the floor
    { ...LAMP, color: [1.0, 1.1, 0.6], radius: 70 },
    { dir: [0.3, -0.3, 0.9], z: 0, color: [0.12, 0.12, 0.1] },
  ];
}

const WALL = rgb('#8a9a7a'), WALL_DARK = rgb('#5a6a52');

/** Stacks of folders: alternating colours, uneven edges, string ties. */
function files(p: LitCanvas, x0: number, x1: number, top: number, bottom: number, seed: number): void {
  const cols = [rgb('#c8b070'), rgb('#a8584a'), rgb('#6a7a9a'), rgb('#d8d0b8'), rgb('#7a9a6a')];
  for (let x = x0, k = 0; x < x1; k++) {
    const w = 10 + Math.floor(grain(k, 0, seed) * 9);
    const t = top + Math.floor(grain(k, 1, seed) * 18);
    for (let y = bottom, r = 0; y > t; r++) {
      const h = 2 + Math.floor(grain(k, r, seed + 1) * 3);
      const off = Math.floor((grain(k, r, seed + 2) - 0.5) * 3);
      const c = cols[Math.floor(grain(k, r, seed + 3) * cols.length)];
      p.rect(x + off, y - h, w, h, {
        albedo: (xx, yy) => (yy === y - h ? mix(c, K.white, 0.3) : mix(c, rgb('#2a2420'), yy === y - 1 ? 0.5 : noise(xx / 2, yy, seed) * 0.2)),
        h: 6 + (r % 2),
      });
      y -= h;
    }
    p.rect(x + Math.floor(w / 2), t, 1, bottom - t, { albedo: rgb('#c8b890'), h: 8 }); // string
    x += w + 1;
  }
}

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  lights(p);
  // Back wall: faded green paint over plaster, damp stains.
  p.rect(0, 0, W, 108, {
    albedo: (x, y) => mix(mix(WALL, WALL_DARK, clamp01(fbm(x / 20, y / 20, 3) * 1.2 - 0.3)), rgb('#7a6a4a'), clamp01(glow(x, y, 290, 10, 30) * 0.6)),
    h: (x, y) => fbm(x / 4, y / 4, 4) * 1.2,
  });
  // Wainscot.
  planks(p, 0, 82, W, 26, 10, true, rgb('#6a4428'), 10);
  p.rect(0, 80, W, 3, { albedo: K.timber, h: 4 });
  // Floor: worn planks with a patch of sunlight.
  for (let y = 108, row = 0; y < H; row++) {
    const h = 3 + row, y0 = y, off = (row * 29) % 47;
    p.rect(0, y0, W, h, {
      albedo: (x, yy) => (yy === y0 + h - 1 ? rgb('#140a06') : woodAt(x, yy, row + 30, rgb('#7a5434'))),
      h: (x, yy) => pillow(0, y0, 47, h - 1, 1.5, 2.5)((x + off) % 47, yy),
    });
    y += h;
  }
  // Door back to the quay.
  p.rect(4, 34, 34, 74, { albedo: K.timber, h: 4 });
  p.rect(7, 37, 28, 71, { albedo: (x, y) => woodAt(x, y, 40, rgb('#6a4a30'), true), h: (x, y) => pillow(7, 37, 28, 33, 2, 3)(x, y) + pillow(7, 72, 28, 36, 2, 3)(x, y) - 1 });
  p.ellipse(30, 74, 1.5, 1.5, { albedo: K.brass, h: 3, spec: 1 });
  // Window: daylight, sky and masts outside.
  p.rect(44, 18, 38, 46, { albedo: K.timber, h: 5 });
  p.rect(47, 21, 32, 40, {
    unlit: true,
    albedo: (x, y) => {
      if ((x - 47) % 11 === 10 || (y - 21) % 14 === 13) return rgb('#3a2a1a');
      let c = mix(rgb('#8ac0e8'), rgb('#d8ecf8'), (y - 21) / 40);
      if (y > 50) c = mix(rgb('#3a7aa8'), rgb('#6aa8d0'), noise(x / 3, y, 6));
      if ((x === 58 || x === 70) && y > 26) c = rgb('#4a3a2a'); // masts
      return c;
    },
  });
  p.rect(42, 63, 42, 3, { albedo: K.woodPale, h: 6 });
  // Lost keys board: hooks, all empty.
  p.rect(92, 26, 46, 34, { albedo: (x, y) => woodAt(x, y, 50, rgb('#8a6a42')), h: pillow(92, 26, 46, 34, 2, 4) });
  p.rect(94, 28, 42, 7, { albedo: K.paper, h: 5 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
    const hx = 97 + c * 7, hy = 40 + r * 7;
    p.rect(hx, hy, 1, 3, { albedo: K.iron, h: 6, spec: 0.8 });
    p.put(hx + 1, hy + 2, { albedo: K.iron, h: 6, spec: 0.8 });
  }
  // Poster on the right wall.
  p.rect(274, 22, 36, 46, { albedo: (x, y) => mix(K.paper, rgb('#b8a878'), noise(x / 4, y / 4, 60) * 0.5), h: 1 });
  p.rect(278, 40, 28, 18, { albedo: (x, y) => (Math.hypot(x - 292, y - 49) < 7 ? rgb('#2a2a3a') : K.paper), h: 1 }); // skull
  p.line(281, 41, 303, 57, { albedo: rgb('#a82a20'), h: 1.5 }, 2);
  // Ticket dispenser (broken) on a post.
  p.rect(146, 60, 4, 48, { albedo: K.iron, h: cylX(146, 4, 3), spec: 0.6 });
  p.rect(141, 50, 14, 14, { albedo: rgb('#8a2a24'), h: pillow(141, 50, 14, 14, 2, 5), spec: 0.4 });
  p.rect(144, 57, 8, 2, { albedo: rgb('#1a1010'), h: 2 });
  // Files piled to the ceiling behind the counter.
  files(p, 160, 266, 0, 84, 70);
  // Desk lamp with a green shade.
  p.rect(234, 72, 2, 12, { albedo: K.brass, h: 4, spec: 1 });
  p.poly([{ x: 228, y: 72 }, { x: 242, y: 72 }, { x: 239, y: 66 }, { x: 231, y: 66 }], { albedo: rgb('#2a7a4a'), h: 6, spec: 0.8 });
  p.rect(231, 72, 8, 1, { unlit: true, albedo: rgb('#fff8c0') });
  // Grille of the counter window.
  for (let x = 168; x < 262; x += 6) p.rect(x, 36, 1, 50, { albedo: K.brass, h: 10, spec: 1 });
  p.rect(166, 34, 98, 3, { albedo: K.brass, h: 10, spec: 1 });
  p.fill(200, 60, 230, 86, (x, y) => ((x - 215) / 15) ** 2 + ((y - 86) / 18) ** 2 < 1, { albedo: rgb('#2a2420'), h: -2 }); // speaking hole: no bars
  // Contact shadows.
  p.darken(0, 108, W, 114, (_x, y) => 0.55 + (y - 108) * 0.07);
  const c = p.toCanvas();
  const g = c.getContext('2d')!;
  font.draw(g, 'CLÉS', 115, 15, '#2a3a22', { align: 'center' });
  font.draw(g, 'PERDUES', 115, 27, '#2a1a10', { align: 'center' });
  font.draw(g, 'PIRATES', 292, 25, '#2a2a3a', { align: 'center' });
  return c;
}

/** The counter in front of Cachet (drawn over the actors). */
function paintFront(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  lights(p);
  p.rect(160, 86, 104, 4, { albedo: (x, y) => woodAt(x, y, 80, K.woodPale), h: pillow(160, 86, 104, 4, 1.5, 8), spec: 0.3 });
  planks(p, 162, 90, 100, 22, 8, true, rgb('#7a5030'), 81, 4);
  p.rect(160, 110, 104, 2, { albedo: K.timber, h: 5 });
  // A rubber stamp and an ink pad on the counter.
  p.rect(176, 82, 10, 4, { albedo: rgb('#2a2a4a'), h: 9 });
  p.rect(190, 78, 3, 6, { albedo: rgb('#6a3a1a'), h: 10 });
  p.ellipse(191.5, 77, 2.5, 1.5, { albedo: rgb('#4a2a12'), h: 11 });
  // Ledger of irregularities.
  p.rect(244, 82, 14, 4, { albedo: rgb('#5a1a1a'), h: 9 });
  p.rect(245, 81, 12, 1, { albedo: K.paper, h: 10 });
  return p.toCanvas();
}

const cachet = createCachet(215, 104);
cachet.hotspot = {
  id: 'cachet', name: 'Monsieur Cachet', area: { x: 202, y: 46, w: 26, h: 40 },
  walkTo: { x: 214, y: 120 }, face: 'up', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("Un employé de la Compagnie. Il a la moustache la plus triste que j'aie jamais vue."),
    talk: talkToCachet,
  },
  giveWith: {
    titre: (g) => handIn(g, 'titre'),
    planche: (g) => handIn(g, 'planche'),
    permis: (g) => cachet.say("Il est déjà tamponné. Je ne tamponne jamais deux fois. C'est mon seul luxe.").then(() => g.wait(1)),
    ardoise: () => cachet.say("Une dette privée ? Ce n'est pas mon service. Guichet 34, à Fort-Paperasse."),
  },
};

async function handIn(g: Game, item: 'titre' | 'planche'): Promise<void> {
  if (!g.flags.cachetMet) return cachet.say('Vous avez un ticket ? Non ? Bon. Présentez-vous d\'abord.');
  g.removeItem(item);
  g.flags[item === 'titre' ? 'gaveTitre' : 'gavePlanche'] = true;
  if (item === 'titre') await cachet.say('Le titre de propriété de la Vieille Godasse. Bien. Il me manque encore le reste.');
  else {
    await cachet.say("Qu'est-ce que c'est que ça ?");
    await g.say('Un morceau de la Vieille Godasse. Pour vous montrer son état.');
  }
  if (!(g.flags.gaveTitre && g.flags.gavePlanche)) {
    if (item === 'planche') await cachet.say("Intéressant. Mais sans titre de propriété, ce bout de bois n'appartient à personne.");
    return;
  }
  await cachet.say('Voyons cette planche...');
  g.sfx('whoosh');
  await cachet.say("Elle s'effrite dans mes mains. Mais c'est une épave !");
  await cachet.say('ÉPAVE. Enlèvement autorisé.');
  g.sfx('door');
  g.shake(0.2);
  await cachet.say('Et je vous prie de me retirer cette horreur du port avant ce soir.');
  g.addItem('permis');
  await g.say('Avec plaisir, monsieur Cachet.');
}

async function talkToCachet(g: Game): Promise<void> {
  if (!g.flags.cachetMet) {
    g.flags.cachetMet = true;
    await cachet.say('Bonjour. Vous avez un ticket ?');
    await g.say('Un ticket pour quoi ?');
    await cachet.say('Pour être reçu. Le distributeur est en panne depuis quatre ans.');
    await cachet.say('Je vous reçois quand même, mais je le note dans le registre des irrégularités.');
    await g.say('Je viens récupérer mon navire. La Vieille Godasse.');
    await cachet.say('...');
    await g.wait(900);
    await cachet.say('Ah. La Vieille Godasse. Saisie il y a dix ans pour « piraterie sans licence ».');
    await cachet.say("C'est un dossier très lourd. Enfin, sur le principe. Il fait une feuille.");
  } else await cachet.say('Oui ? Toujours sans ticket ?');
  for (;;) {
    const i = await g.choose([
      'Comment on obtient une licence de pirate ?',
      'Combien pour récupérer mon navire ?',
      'Vous aimez votre travail ?',
      'Au revoir.',
    ]);
    if (i === 0) {
      await cachet.say("Il faut le formulaire L-7. Qui s'obtient au guichet des licences.");
      await cachet.say("Qui est fermé jusqu'à l'obtention de la licence d'ouverture des guichets.");
    }
    if (i === 1) {
      await cachet.say('Il me faut le titre de propriété, un tampon, et les frais de fourrière.');
      await cachet.say("Dix ans à une pièce par jour, plus les intérêts, plus les frais de calcul des intérêts.");
      await g.say("Je n'ai pas trois mille six cent cinquante pièces de huit.");
      await cachet.say('Bien sûr, si c\'était une épave, ce serait gratuit. Les épaves, ça ne paie rien.');
      await cachet.say("Ça encombre, c'est tout.");
      g.flags.wreckHint = true;
    }
    if (i === 2) {
      await cachet.say("J'adore les règles. Ce que je déteste, c'est les gens qui les respectent.");
      await cachet.say('Ils me donnent des dossiers à traiter.');
    }
    if (i === 3) {
      await cachet.say('Prenez un ticket en sortant. Ah non, il est en panne.');
      return;
    }
  }
}

let front: HTMLCanvasElement | null = null;

export const capitainerie: Room = {
  id: 'capitainerie',
  music: OFFICE,
  paint,
  drawFront: (g, game) => {
    g.drawImage((front ??= paintFront()), 0, 0);
    // The counter hides the clerk, not the visitor standing in front of it.
    const h = game.hero;
    if (h.y > 112) h.draw(g, game.scaleAt(h.y), capitainerie.figureEnv?.(h.x, h.y));
  },
  walkable: [{ x: 10, y: 114 }, { x: 314, y: 114 }, { x: 314, y: 142 }, { x: 10, y: 142 }],
  depth: { farY: 100, nearY: 142, farScale: 0.84, nearScale: 1 },
  figureEnv: (x, y) => envFrom(x, y, [0.22, 0.22, 0.24], [{ dir: [0.3, -0.3, 0.9], color: [0.15, 0.15, 0.12] }], [
    { ...WINDOW, color: [1.4, 1.35, 1.15], radius: 240 },
    { ...LAMP, color: [0.9, 1.0, 0.55], radius: 80 },
  ]),
  actors: [cachet],
  hotspots: [
    {
      id: 'exit', name: 'porte', area: { x: 4, y: 34, w: 34, h: 74 },
      walkTo: { x: 22, y: 118 }, face: 'left', defaultVerb: 'open',
      onWalk: (g) => g.enterRoom('dockDay', { x: 14, y: 130 }, 'right'),
      verbs: {
        look: (g) => g.say('La sortie, vers le quai.'),
        open: (g) => g.enterRoom('dockDay', { x: 14, y: 130 }, 'right'),
      },
    },
    {
      id: 'keys', name: 'tableau des clés perdues', area: { x: 92, y: 26, w: 46, h: 34 },
      walkTo: { x: 114, y: 116 }, face: 'up',
      verbs: {
        look: (g) => g.say('« CLÉS PERDUES ». Dix-huit crochets. Tous vides. Personne n\'a jamais rien perdu, ou personne ne rapporte rien.'),
        pickup: async (g) => {
          if (g.has('cleInvisible') || g.flags.octaveFree) return g.say("J'ai déjà pris tout ce qu'il n'y avait pas.");
          await g.say("Il n'y a rien.");
          await g.wait(600);
          await g.say("... Ou alors c'est une clé invisible.");
          g.addItem('cleInvisible');
          await g.say('Je la prends. On ne sait jamais.');
        },
      },
    },
    {
      id: 'dispenser', name: 'distributeur de tickets', area: { x: 140, y: 48, w: 16, h: 60 },
      walkTo: { x: 148, y: 116 }, face: 'up',
      verbs: {
        look: (g) => g.say('« Prenez un ticket. » Il y a une toile d\'araignée sur la fente.'),
        pull: (g) => g.say("Rien ne sort. Même pas l'araignée."),
        use: (g) => g.say("En panne depuis quatre ans. C'est écrit sur le registre des irrégularités."),
      },
    },
    {
      id: 'poster', name: 'affiche', area: { x: 274, y: 22, w: 36, h: 46 },
      walkTo: { x: 290, y: 116 }, face: 'up',
      verbs: {
        look: (g) => g.say('« La piraterie, c\'est fini. La paperasse, c\'est pour la vie. » Quelle poésie.'),
        pickup: (g) => g.say('Elle est collée avec de la colle administrative. Indécollable.'),
      },
    },
    {
      id: 'files', name: 'dossiers', area: { x: 160, y: 0, w: 156, h: 34 },
      walkTo: { x: 240, y: 116 }, face: 'up',
      verbs: {
        look: (g) => g.say("Des dossiers jusqu'au plafond. Si un seul bouge, toute la capitainerie s'écroule."),
        pull: (g) => g.say("Je ne suis pas fou. Il y a un employé en dessous."),
      },
    },
    {
      id: 'window', name: 'fenêtre', area: { x: 44, y: 18, w: 38, h: 46 },
      walkTo: { x: 62, y: 116 }, face: 'up',
      verbs: { look: (g) => g.say('Le port en plein soleil. Dehors, il fait beau. Dedans, il fait administratif.') },
    },
  ],
};
