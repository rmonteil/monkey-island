import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas } from '../../../engine/light';
import { font } from '../../../engine/font';
import { duel } from '../../../engine/duel';
import { audio } from '../../../engine/audio';
import { W, H, K, rgb, mix, pillow, cylX, cylY, noise, woodAt, daySky, daySea, planks, barrel } from '../../art/kit';
import { primSun, PRIM_ENV, lawn, squarePalm, fortress } from './common';
import { createGuard, createGardener, PLUMES } from '../../cast/tamponnee';
import { GUARD_ATTACKS } from '../../duel-data';
import { PRIM, DUEL } from '../../music-story';

// ------------------------------------------------------------------ ponton

function paintPonton(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  primSun(p);
  daySky(p, 70, 180, { x: 60, y: 14 });
  daySea(p, 70, H, 181);
  fortress(p, 236, 312, 44, 70, 182);
  // The Vieille Godasse moored on the left.
  p.fill(0, 50, 120, 96, (x, y) => y > 56 + Math.max(0, (x - 90) / 3) && y < 92 - Math.max(0, (x - 100) / 4) ** 2, {
    albedo: (x, y) => ((y - 56) % 5 === 4 ? rgb('#1a120a') : woodAt(x, y, 183 + Math.floor((y - 56) / 5) * 3, rgb('#6a5038'))),
    h: (_x, y) => 6 + Math.sin(((y - 56) / 36) * Math.PI) * 6,
  });
  p.rect(0, 52, 112, 4, { albedo: (x, y) => woodAt(x, y, 184, K.woodPale), h: 12 });
  for (const mx of [30, 78]) p.rect(mx, 0, 5, 52, { albedo: (x, y) => woodAt(x, y, mx, K.timber, true), h: cylX(mx, 5, 5) });
  // The pier: immaculate planks, freshly painted bollards.
  for (let y = 97, row = 0; y < H; row++) { const h = 3 + row; planks(p, 0, y, W, h, h, false, rgb('#b8905a'), 185 + row, 2); y += h; }
  p.rect(0, 94, W, 3, { albedo: rgb('#f0ece0'), h: 4 });
  for (const bx of [130, 200]) {
    p.rect(bx, 100, 8, 12, { albedo: rgb('#e8e4dc'), h: cylX(bx, 8, 6), spec: 0.6 });
    p.ellipse(bx + 4, 100, 4, 1.5, { albedo: rgb('#ffffff'), h: 7 });
  }
  // Customs booth, striped.
  p.rect(232, 62, 56, 46, { albedo: (x) => (Math.floor((x - 232) / 7) % 2 ? rgb('#2a4a9a') : rgb('#e8e4dc')), h: (x, y) => pillow(232, 62, 56, 46, 2, 6)(x, y) });
  p.poly([{ x: 226, y: 62 }, { x: 294, y: 62 }, { x: 260, y: 48 }], { albedo: rgb('#c83a2a'), h: 10 });
  p.rect(244, 72, 32, 16, { albedo: rgb('#1a2230'), h: -1, spec: 0.8 });
  // The sign.
  p.rect(150, 70, 3, 26, { albedo: K.timber, h: cylX(150, 3, 3) });
  p.rect(132, 52, 64, 20, { albedo: rgb('#f0ece0'), h: pillow(132, 52, 64, 20, 2, 4) });
  const c = p.toCanvas();
  const g = c.getContext('2d')!;
  font.draw(g, 'ACCOSTAGE', 164, 54, '#2a4a9a', { align: 'center' });
  font.draw(g, 'RÉSERVÉ', 164, 62, '#2a4a9a', { align: 'center' });
  font.draw(g, 'DOUANE', 260, 92, '#2a4a9a', { align: 'center', outline: '#e8e4dc' });
  return c;
}

const douane1 = createGuard('douane1', 244, 120, [0.4, 0.4, 0.9], '#9ab8ff');
const douane2 = createGuard('douane2', 278, 122, [0.9, 0.5, 0.2], '#9ab8ff');
douane1.hotspot = {
  id: 'douane', name: 'douaniers', area: { x: 230, y: 64, w: 64, h: 58 },
  walkTo: { x: 220, y: 128 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("Deux douaniers de la Compagnie. Leurs uniformes sont si grands qu'ils pourraient y loger un troisième douanier."),
    talk: async (g) => {
      await g.say('Bonjour. Je viens voir le capitaine Barbe-Grise.');
      await douane1.say('Pas de licence ? Allez voir le Chevalier, il s\'occupe des cas particuliers.');
      await douane2.say('Plouf, généralement.');
      g.flags.customsPassed = true;
    },
  },
};

export const ponton: Room = {
  id: 'ponton',
  music: PRIM,
  paint: paintPonton,
  walkable: [{ x: 120, y: 112 }, { x: 316, y: 112 }, { x: 316, y: 142 }, { x: 120, y: 142 }],
  depth: { farY: 100, nearY: 142, farScale: 0.84, nearScale: 1 },
  figureEnv: PRIM_ENV,
  actors: [douane1, douane2],
  hotspots: [
    {
      id: 'toAllee', name: "vers l'allée", area: { x: 306, y: 98, w: 14, h: 46 },
      walkTo: { x: 312, y: 126 }, face: 'right', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('allee', { x: 14, y: 130 }, 'right'),
      verbs: { look: (g) => g.say("L'allée des Palmiers Carrés, vers le fort.") },
    },
    {
      id: 'ship', name: 'Vieille Godasse', area: { x: 0, y: 0, w: 116, h: 96 },
      walkTo: { x: 126, y: 120 }, face: 'left',
      verbs: {
        look: (g) => g.say("Mon navire. Firmin s'est enfermé dans la cambuse. Paulette cartographie le ponton. Octave mime une ancre."),
        use: (g) => g.say("Pas question de repartir sans Barbe-Grise."),
      },
    },
    {
      id: 'sign', name: 'panneau', area: { x: 132, y: 52, w: 64, h: 20 },
      walkTo: { x: 160, y: 116 }, face: 'up',
      verbs: { look: (g) => g.say("« Accostage réservé aux navires agréés. Les autres : accostage toléré, mais mal vu. »") },
    },
    {
      id: 'fort', name: 'Fort-Paperasse', area: { x: 230, y: 28, w: 84, h: 20 },
      verbs: { look: (g) => g.say("Fort-Paperasse. On dirait une pile de classeurs géants. C'est exactement ça, je crois.") },
    },
  ],
  enter: async (g) => {
    if (g.flags.pontonVisited) return;
    g.flags.pontonVisited = true;
    await g.say("L'Île Tamponnée. Même les vagues arrivent en file indienne.");
  },
};

// ------------------------------------------------------------------ allée

function paintAllee(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  primSun(p);
  daySky(p, 60, 190, { x: 60, y: 14 });
  fortress(p, 120, 220, 30, 60, 191);
  lawn(p, 0, 58, W, 50, 192);
  // Gravel path running across.
  p.rect(0, 108, W, H - 108, {
    albedo: (x, y) => mix(rgb('#d8d0c0'), rgb('#a8a090'), noise(x / 1.2, y / 1.2, 193) * 0.7),
    h: (x, y) => noise(x, y, 194) * 1.5,
  });
  p.rect(0, 106, W, 3, { albedo: rgb('#f0ece0'), h: 3 }); // kerb
  for (const [x, h] of [[22, 40], [82, 44], [246, 42], [300, 40]] as const) squarePalm(p, x, 104, h, 195 + x);
  // The bench reserved for seated people.
  p.rect(140, 88, 44, 4, { albedo: (x, y) => woodAt(x, y, 196, K.woodPale), h: cylY(88, 4, 6) });
  p.rect(140, 80, 44, 3, { albedo: (x, y) => woodAt(x, y, 197, K.woodPale), h: cylY(80, 3, 4) });
  for (const lx of [143, 179]) p.rect(lx, 80, 2, 24, { albedo: K.iron, h: 4, spec: 0.8 });
  p.rect(150, 70, 24, 8, { albedo: rgb('#f0ece0'), h: 5 });
  // Rainwater barrel.
  barrel(p, 206, 82, 24, 26, 198);
  p.ellipse(218, 82, 9, 1.5, { albedo: rgb('#4a7aa8'), h: 6, spec: 1 });
  p.darken(0, 108, W, 114, (_x, y) => 0.6 + (y - 108) * 0.07);
  const c = p.toCanvas();
  font.draw(c.getContext('2d')!, 'ASSIS', 162, 70, '#2a4a9a', { align: 'center' });
  return c;
}

const guards = [
  createGuard('garde1', 70, 124, PLUMES[0], '#ff9a9a'),
  createGuard('garde2', 112, 128, PLUMES[1], '#ffe08a'),
  createGuard('garde3', 270, 126, PLUMES[2], '#9aff9a'),
];
const GUARD_NAMES = ['Anatole', 'Barnabé', 'Célestin'];
const LOSER_LINES = ['Aïe ! Ma carrière !', 'Je préviens mon chef de bureau !', 'Je l\'ai bien cherché, celle-là. Plouf.'];
guards[0].facing = 'right'; guards[1].facing = 'left';
const gardener = createGardener(178, 122);

guards.forEach((gd, i) => {
  gd.hotspot = {
    id: `garde${i + 1}`, name: `garde ${GUARD_NAMES[i]}`, area: { x: gd.x - 12, y: gd.y - 58, w: 24, h: 58 },
    walkTo: { x: gd.x - 24, y: 130 }, face: 'right', defaultVerb: 'talk',
    verbs: {
      look: (g) => g.say(`${GUARD_NAMES[i]}, garde de la Compagnie. Son casque a la forme d'un encrier. Son plumet est ${['rouge', 'jaune', 'vert'][i]}.`),
      talk: (g) => guardDuel(g, i),
    },
  };
});

async function guardDuel(g: Game, i: number): Promise<void> {
  const gd = guards[i];
  if (!g.has('epee')) return gd.say("Sans épée ? Revenez armé, on ne se bat pas à mains nues, c'est dans le règlement.");
  await gd.say(['Un petit duel, pour se dégourdir ?', 'Encore vous ? Avec plaisir !', 'Un adversaire ! Enfin ! On s\'ennuie à mourir.'][i]);
  const c = await g.choose(['En garde !', 'Pas maintenant.']);
  if (c === 1) return;
  const home = { x: gd.x, y: gd.y, f: gd.facing };
  for (const o of guards) if (o !== gd) o.y = Math.min(o.y, 112);
  audio.play(DUEL);
  const won = await duel(g, {
    opponent: gd, name: GUARD_NAMES[i], attacks: GUARD_ATTACKS,
    lane: { left: 40, right: 290, y: 132 }, win: 2, lose: 2, teaches: true,
    hit: ['Aïe !', 'Joliment rimé, je le reconnais.', 'Touché ! Je le note.'],
    badRhyme: ['Une rime pauvre !', 'Ça ne rime pas, collègue !'],
  });
  audio.play(PRIM);
  if (won) {
    await gd.say(LOSER_LINES[i]);
    g.sfx('splash');
    await g.say(`${GUARD_NAMES[i]} atterrit dans le tonneau d'eau de pluie. Il en ressort en s'essorant le plumet.`);
    g.flags.guardBeaten = true;
  } else {
    await g.say("Plouf. Je ressors du tonneau d'eau de pluie avec un têtard dans l'oreille.");
    await gd.say('Revenez quand vous voulez. Vous avez appris quelque chose, au moins ?');
  }
  gd.x = home.x; gd.y = home.y; gd.facing = home.f;
  guards[0].y = 124; guards[1].y = 128; guards[2].y = 126;
  const n = (g.state.known ?? []).filter((k) => k.startsWith('r:')).length;
  if (n === 8 && !g.flags.all8) {
    g.flags.all8 = true;
    await g.say('Huit ripostes ! Mon carnet est complet. Le Chevalier n\'a qu\'à bien se tenir.');
  }
}

gardener.hotspot = {
  id: 'jardinier', name: 'jardinier', area: { x: 164, y: 66, w: 30, h: 56 },
  walkTo: { x: 156, y: 128 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("Un jardinier qui mesure l'herbe à la règle. Brin par brin."),
    talk: async (g) => {
      await gardener.say("Trois centimètres réglementaires. Pas un de plus. Celui-là dépasse : je le note.");
      const i = await g.choose(['Parlez-moi du Chevalier de Fendlair.', 'Que font ces gardes ?', 'Bon courage.']);
      if (i === 0) {
        await gardener.say('Le Chevalier ne se bat qu\'en vers. Si ta riposte ne rime pas, il te jette dans la douve.');
        await gardener.say("Et il dit toujours où il va frapper. C'est une question d'élégance.");
      }
      if (i === 1) await gardener.say("Ils s'entraînent contre lui chaque matin, pour la forme. Ils perdent chaque matin, pour la forme aussi.");
      if (i === 2) await gardener.say('Il en reste quatre millions deux cent mille. Brins.');
    },
  },
};

export const allee: Room = {
  id: 'allee',
  music: PRIM,
  paint: paintAllee,
  walkable: [{ x: 4, y: 114 }, { x: 316, y: 114 }, { x: 316, y: 142 }, { x: 4, y: 142 }],
  depth: { farY: 104, nearY: 142, farScale: 0.84, nearScale: 1 },
  figureEnv: PRIM_ENV,
  actors: [...guards, gardener],
  hotspots: [
    {
      id: 'toPonton', name: 'vers le ponton', area: { x: 0, y: 106, w: 10, h: 38 },
      walkTo: { x: 6, y: 128 }, face: 'left', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('ponton', { x: 306, y: 128 }, 'left'),
      verbs: { look: (g) => g.say('Retour au ponton.') },
    },
    {
      id: 'toPont', name: 'vers le pont-levis', area: { x: 310, y: 106, w: 10, h: 38 },
      walkTo: { x: 314, y: 128 }, face: 'right', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('pontlevis', { x: 14, y: 128 }, 'right'),
      verbs: { look: (g) => g.say('Le pont-levis du fort, et son gardien.') },
    },
    {
      id: 'bench', name: 'banc', area: { x: 138, y: 68, w: 48, h: 36 },
      walkTo: { x: 162, y: 116 }, face: 'up',
      verbs: {
        look: (g) => g.say('« Réservé aux personnes assises. » Comme je suis debout, je n\'ai pas le droit de m\'asseoir.'),
        use: (g) => g.say("Pour m'asseoir, il faudrait que je sois assis. C'est un cercle vicieux."),
      },
    },
    {
      id: 'barrel', name: "tonneau d'eau de pluie", area: { x: 204, y: 80, w: 28, h: 28 },
      walkTo: { x: 218, y: 116 }, face: 'up',
      verbs: { look: (g) => g.say("Un tonneau d'eau de pluie. Il a l'habitude de recevoir des gardes.") },
    },
    {
      id: 'palms', name: 'palmiers carrés', area: { x: 8, y: 20, w: 92, h: 60 },
      verbs: { look: (g) => g.say('Des palmiers taillés en cubes parfaits. Les noix de coco doivent être carrées aussi.') },
    },
  ],
};

