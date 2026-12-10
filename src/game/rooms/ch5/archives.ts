import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas } from '../../../engine/light';
import { font } from '../../../engine/font';
import { W, H, K, rgb, mix, noise, grain, woodAt } from '../../art/kit';
import { fortLights, fortEnv, tiles } from './common';
import { OFFICE } from '../../music-story';

/** Shelves as far as the eye can see, ladders, dust, and a cat asleep on the letter B. */
const LAMPS = [90, 230];
const CAT = { x: 196, y: 50 };

function shelfUnit(p: LitCanvas, x: number, w: number, seed: number): void {
  p.rect(x, 4, w, 102, { albedo: (xx, yy) => woodAt(xx, yy, seed, K.woodDark, true), h: 2 });
  p.rect(x, 4, 3, 102, { albedo: K.timber, h: 7 }); p.rect(x + w - 3, 4, 3, 102, { albedo: K.timber, h: 7 });
  const cols = [rgb('#c8b070'), rgb('#a8584a'), rgb('#6a7a9a'), rgb('#d8d0b8'), rgb('#7a9a6a'), rgb('#8a6a4a')];
  for (let s = 0; s < 5; s++) {
    const y = 26 + s * 20;
    p.rect(x, y, w, 3, { albedo: (xx, yy) => woodAt(xx, yy, seed + s, K.wood), h: 8 });
    for (let bx = x + 3, k = 0; bx < x + w - 4; k++) {
      const bw = 2 + Math.floor(grain(k, s, seed) * 3), bh = 12 + Math.floor(grain(k, s + 9, seed) * 5);
      const c = cols[Math.floor(grain(k, s + 3, seed) * cols.length)];
      p.rect(bx, y - bh, Math.min(bw, x + w - 4 - bx), bh, {
        albedo: (xx, yy) => mix(yy === y - bh + 3 ? K.paper : c, rgb('#9a9488'), noise(xx / 3, yy / 3, seed + k) * 0.35),
        h: 5,
      });
      bx += bw;
    }
  }
}

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  fortLights(p, [], LAMPS);
  p.rect(0, 0, W, 108, { albedo: rgb('#2a2622'), h: -3 });
  for (const [x, w, s] of [[0, 60, 340], [64, 70, 341], [140, 80, 342], [226, 94, 343]] as const) shelfUnit(p, x, w, s);
  // Ladders leaning on the shelves.
  for (const lx of [118, 270]) {
    p.line(lx, 8, lx - 8, 108, { albedo: K.woodPale, h: 12 }, 2);
    p.line(lx + 10, 8, lx + 2, 108, { albedo: K.woodPale, h: 12 }, 2);
    for (let y = 16; y < 106; y += 10) { const t = (y - 8) / 100; p.rect(Math.round(lx - t * 8), y, 10, 1, { albedo: K.woodPale, h: 12 }); }
  }
  // Hanging lamps.
  for (const x of LAMPS) {
    p.rect(x, 0, 1, 8, { albedo: K.iron, h: 14 });
    p.ellipse(x, 10, 4, 3, { albedo: K.brass, h: 15, spec: 1.2 });
    p.rect(x - 2, 12, 5, 1, { unlit: true, albedo: rgb('#fff0b0') });
  }
  tiles(p, 108, 344);
  // A desk with an open register, foreground left.
  p.rect(24, 98, 40, 4, { albedo: (x, y) => woodAt(x, y, 345, K.wood), h: 9 });
  p.rect(26, 102, 3, 8, { albedo: K.timber, h: 6 }); p.rect(59, 102, 3, 8, { albedo: K.timber, h: 6 });
  p.rect(32, 95, 20, 3, { albedo: K.paper, h: 10 });
  p.rect(40, 94, 1, 4, { albedo: K.ink, h: 11 });
  // Dust in the air, and on the floor.
  p.darken(0, 108, W, 114, (_x, y) => 0.6 + (y - 108) * 0.07);
  const c = p.toCanvas();
  const g = c.getContext('2d')!;
  ['A', 'B', 'C', 'D'].forEach((l, i) => font.draw(g, l, [30, 99, 180, 273][i], 0, '#e8e0c8', { outline: '#1a1410' }));
  return c;
}

/** The cat on the B shelf, and the dossier once it has been pushed. */
function drawBack(g: CanvasRenderingContext2D, game: Game): void {
  const pushed = !!game.flags.catPushed;
  const cx = pushed ? CAT.x + 28 : CAT.x, cy = pushed ? 106 : CAT.y;
  if (!game.flags.extraitDone) {
    // The forty volumes of dossier B-G 0001, a fat black spine row.
    g.fillStyle = '#1e1a22'; g.fillRect(CAT.x - 10, 34, 26, 12);
    g.fillStyle = '#d8c890'; for (let x = CAT.x - 9; x < CAT.x + 16; x += 3) g.fillRect(x, 37, 1, 2);
  }
  // The cat: ginger loaf, tail swinging.
  const breath = Math.sin(game.time * 2) > 0 ? 0 : 1;
  g.fillStyle = '#c8782a'; g.fillRect(cx - 8, cy - 6 - breath, 16, 6 + breath);
  g.fillStyle = '#e8a050'; g.fillRect(cx - 7, cy - 6 - breath, 14, 2);
  g.fillStyle = '#c8782a'; g.fillRect(cx + 6, cy - 9, 6, 5);
  g.fillRect(cx + 6, cy - 11, 2, 2); g.fillRect(cx + 10, cy - 11, 2, 2);
  g.fillStyle = '#2a1a10'; g.fillRect(cx + 8, cy - 7, 1, 1); g.fillRect(cx + 10, cy - 7, 1, 1);
  const tail = Math.round(Math.sin(game.time * 1.3) * 2);
  g.fillStyle = '#a85a1a'; g.fillRect(cx - 11, cy - 3 + tail, 4, 2);
  if (!pushed) {
    g.fillStyle = '#e8e0c8';
    if (Math.floor(game.time) % 3 === 0) g.fillRect(cx + 14, cy - 16, 2, 1);
  }
}

async function pushCat(g: Game): Promise<void> {
  if (g.flags.catPushed) return g.say('Il dort par terre, maintenant. Il a l\'air de préférer.');
  await g.say('Pardon, monsieur le chat.');
  g.sfx('whoosh');
  g.flags.catPushed = true;
  await g.wait(400);
  await g.say('Il atterrit sur ses pattes, me jette un regard plein de mépris, et se rendort.');
}

async function takeDossier(g: Game): Promise<void> {
  if (g.flags.extraitDone) return g.say("J'ai recopié l'essentiel. Le reste, c'est des annexes d'annexes.");
  if (!g.flags.catPushed) return g.say("Le chat dort dessus. Je ne veux pas le déranger. Enfin, si, mais poliment.");
  await g.say('Dossier B-G 0001. Quarante volumes. Je ne peux pas emporter ça.');
  await g.say("Je recopie l'essentiel.");
  g.sfx('pickup');
  g.flags.extraitDone = true;
  g.addItem('extrait');
  await g.say("Fin de peine : HIER ?! Il aurait dû sortir hier ! Il attend juste qu'on remplisse un papier.");
}

export const archives: Room = {
  id: 'archives',
  music: OFFICE,
  paint,
  drawBack,
  walkable: [{ x: 8, y: 114 }, { x: 312, y: 114 }, { x: 312, y: 142 }, { x: 8, y: 142 }],
  depth: { farY: 104, nearY: 142, farScale: 0.84, nearScale: 1 },
  figureEnv: fortEnv([], LAMPS),
  enter: async (g) => {
    if (g.flags.archivesIntro) return;
    g.flags.archivesIntro = true;
    await g.say("Les archives. Des rayonnages à perte de vue. Ça sent la poussière et le papier qui s'ennuie.");
  },
  hotspots: [
    {
      id: 'exit', name: 'couloir', area: { x: 0, y: 108, w: 10, h: 36 },
      walkTo: { x: 12, y: 128 }, face: 'left',
      onWalk: (g) => g.enterRoom('guichets', { x: 176, y: 130 }, 'down'),
      verbs: { look: (g) => g.say('Retour au couloir des guichets.') },
    },
    {
      id: 'cat', name: 'chat', area: (() => ({ x: CAT.x - 12, y: CAT.y - 14, w: 28, h: 16 }))(),
      visible: (g) => !g.flags.catPushed,
      walkTo: { x: CAT.x, y: 120 }, face: 'up',
      verbs: {
        look: (g) => g.say('Un gros chat roux, endormi sur la lettre B. Exactement sur le dossier de Barbe-Grise. Évidemment.'),
        push: pushCat, pickup: (g) => g.say("Il pèse le poids d'un dossier de quarante volumes. Je vais plutôt le pousser."),
        talk: (g) => g.say('Psst. Minou. ... Il ronronne en me méprisant. C\'est un fonctionnaire.'),
      },
    },
    {
      id: 'catFloor', name: 'chat', area: { x: CAT.x + 16, y: 92, w: 26, h: 16 },
      visible: (g) => !!g.flags.catPushed,
      walkTo: { x: CAT.x + 20, y: 120 }, face: 'up',
      verbs: { look: (g) => g.say('Le chat dort par terre, l\'air offensé, même en dormant.'), push: pushCat },
    },
    {
      id: 'dossier', name: 'dossier B-G 0001', area: { x: CAT.x - 10, y: 32, w: 26, h: 14 },
      visible: (g) => !g.flags.extraitDone,
      walkTo: { x: CAT.x, y: 120 }, face: 'up',
      verbs: {
        look: (g) => g.say(g.flags.catPushed ? 'Le dossier B-G 0001. Quarante volumes reliés en noir.' : "Sous le chat, il y a des dossiers. Je ne vois pas lesquels. Le chat est gros."),
        pickup: takeDossier, open: takeDossier,
      },
    },
    {
      id: 'shelves', name: 'rayonnages', area: { x: 0, y: 4, w: 320, h: 102 },
      walkTo: { x: 160, y: 120 }, face: 'up',
      verbs: {
        look: (g) => g.say('Des dossiers classés par ordre alphabétique. Barbe-Grise, ce sera à la lettre B. Là où dort le chat.'),
        pickup: (g) => g.say("Si je tire au hasard, je vais repartir avec le dossier d'un certain Zéphyrin. Je cherche la lettre B."),
      },
    },
    {
      id: 'register', name: 'registre', area: { x: 24, y: 90, w: 40, h: 20 },
      walkTo: { x: 44, y: 120 }, face: 'up',
      verbs: { look: (g) => g.say('Le registre des emprunts. Dernier emprunt : 1694. Retour prévu : bientôt.') },
    },
  ],
};
