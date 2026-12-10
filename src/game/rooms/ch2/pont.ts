import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas, type Light } from '../../../engine/light';
import { W, H, K, rgb, mix, pillow, cylX, cylY, noise, woodAt, daySky, daySea, planks } from '../../art/kit';
import { createFirmin, createPaulette, createOctave } from '../../cast/crew';
import { DAY_ENV } from './dock-day';
import { QUAY } from '../../music';

/** The deck of the Vieille Godasse at sea, for the voyages between islands. */
function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  p.ambient = [0.48, 0.5, 0.58];
  p.lights = [{ dir: [-0.45, -0.55, 0.7], z: 0, color: [1.15, 1.02, 0.82] }, { dir: [0.5, 0.2, 0.84], z: 0, color: [0.12, 0.16, 0.24] }] as Light[];
  daySky(p, 62, 90, { x: 270, y: 16 });
  daySea(p, 62, 100, 91);
  // Bulwark (railing) across the deck.
  planks(p, 0, 84, W, 18, 6, false, rgb('#6a4a30'), 92, 4);
  p.rect(0, 80, W, 5, { albedo: (x, y) => woodAt(x, y, 93, K.woodPale), h: cylY(80, 5, 8) });
  for (let x = 6; x < W; x += 40) p.rect(x, 80, 4, 22, { albedo: (xx, yy) => woodAt(xx, yy, x, K.timber, true), h: cylX(x, 4, 6) });
  // Deck planks.
  for (let y = 102, row = 0; y < H; row++) {
    const h = 3 + row, y0 = y;
    p.rect(0, y0, W, h, {
      albedo: (x, yy) => (yy === y0 + h - 1 ? rgb('#1a100a') : woodAt(x, yy, row + 94, rgb('#9a6a42'))),
      h: (x, yy) => pillow(0, y0, W, h - 1, 1.2, 2)(x, yy),
    });
    y += h;
  }
  // Main mast with ropes and a patched sail.
  p.rect(150, 0, 9, 104, { albedo: (x, y) => woodAt(x, y, 95, K.timber, true), h: cylX(150, 9, 7) });
  p.rect(146, 96, 17, 8, { albedo: K.timber, h: 8 });
  for (const [x0, x1] of [[154, 40], [154, 290]]) p.line(x0, 4, x1, 82, { albedo: K.rope, h: 9 });
  p.poly([{ x: 160, y: 6 }, { x: 236, y: 12 }, { x: 228, y: 60 }, { x: 160, y: 58 }], {
    albedo: (x, y) => (noise(x / 4, y / 4, 96) > 0.8 ? rgb('#b89a6a') : mix(rgb('#e8dcc0'), rgb('#b8a888'), noise(x / 6, y / 6, 97))),
    h: (x) => 8 + Math.sin((x - 160) / 12) * 4,
  });
  // Barrels and a coil of rope on deck.
  p.ellipse(40, 112, 12, 4, { albedo: K.rope, h: 4 });
  p.ellipse(40, 111, 6, 2, { albedo: rgb('#5a4020'), h: 2 });
  return p.toCanvas();
}

/** Crew on deck (their own instances, so they can stand anywhere). */
export const pontCrew = {
  paulette: createPaulette(80, 124),
  firmin: createFirmin(250, 130),
  octave: createOctave(210, 120),
};

function rock(g: CanvasRenderingContext2D, game: Game): void {
  // Foam crests sliding past.
  g.fillStyle = '#e8f8ff';
  for (let i = 0; i < 10; i++) {
    const x = (i * 47 - game.time * 30) % 340;
    g.fillRect(Math.round(x < -10 ? x + 340 : x), 66 + ((i * 5) % 14), 4, 1);
  }
}

export const pont: Room = {
  id: 'pont',
  music: QUAY,
  paint,
  drawBack: rock,
  walkable: [{ x: 10, y: 110 }, { x: 310, y: 110 }, { x: 310, y: 142 }, { x: 10, y: 142 }],
  depth: { farY: 104, nearY: 142, farScale: 0.86, nearScale: 1 },
  figureEnv: DAY_ENV,
  actors: [pontCrew.paulette, pontCrew.firmin, pontCrew.octave],
  hotspots: [
    { id: 'sea', name: 'mer', area: { x: 0, y: 62, w: W, h: 18 }, verbs: { look: (g) => g.say("De l'eau. Beaucoup. Firmin a raison, ça ressemble à une prairie, si on plisse les yeux très fort.") } },
    { id: 'mast', name: 'mât', area: { x: 148, y: 0, w: 12, h: 104 }, verbs: { look: (g) => g.say('Le grand mât. Il grince comme une porte de prison.') } },
  ],
};
