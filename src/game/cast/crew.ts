import { Actor, type Pose } from '../../engine/actor';
import type { Env } from '../../engine/figure';
import { personActor, mat, stripes, checks, INK, WHITE, GOLD, type Look } from './person';
import { createDoorman } from '../npcs';
import { paintCanvas } from '../../engine/sprite';

/** Characters of chapter 2 onwards: the clerk, the crew, the pound keeper. */

const SKIN = { pale: [0.96, 0.76, 0.62], rosy: [0.98, 0.7, 0.58], tan: [0.78, 0.52, 0.36], mime: [0.97, 0.96, 0.95] } as const;

/** Monsieur Cachet: thin clerk, grey suit, black lustrine sleeves, sad moustache, comb-over. */
const cachetLook: Look = {
  w: 26, h: 58, ground: 56, skin: [...SKIN.pale], hairStyle: 'none',
  body: mat([0.42, 0.42, 0.46]), bodyW: 4.6, bodyH: 8, legLen: 22,
  legs: mat([0.32, 0.32, 0.36]), shoes: mat([0.08, 0.06, 0.06], 0.6),
  sleeves: mat([0.12, 0.12, 0.14], 0.3), arms: 'down',
  under: (f, a) => {
    f.capsule(a.cx, a.shoulderY + 1, a.cx, a.chestY + 5, 1.3, 1, WHITE);
    f.capsule(a.cx, a.shoulderY + 2, a.cx, a.chestY + 3, 0.6, 0.6, mat([0.25, 0.1, 0.12]));
  },
  over: (f, a, s) => {
    const hy = a.headY;
    // Three hairs combed over a shiny scalp, grey tufts above the ears.
    for (const k of [-1, 0, 1]) f.capsule(a.cx - 4, hy - 3.5 + k, a.cx + 4, hy - 4.5 + k * 0.8, 0.35, 0.35, mat([0.35, 0.32, 0.3]));
    f.blob(a.cx - 4.6, hy - 1, 1.3, 2, mat([0.6, 0.6, 0.62])); f.blob(a.cx + 4.6, hy - 1, 1.3, 2, mat([0.6, 0.6, 0.62]));
    // Drooping moustache.
    const m = mat([0.35, 0.3, 0.28]);
    f.capsule(a.cx - 0.5, hy + 2.2, a.cx - 3, hy + 4.2, 0.8, 0.5, m);
    f.capsule(a.cx + 0.5, hy + 2.2, a.cx + 3, hy + 4.2, 0.8, 0.5, m);
    // Pince-nez.
    f.dot(a.cx - 2, hy - 1.3, GOLD); f.dot(a.cx + 2, hy - 1.3, GOLD); f.dot(a.cx, hy - 0.6, GOLD);
    if (s.talk) f.dot(a.cx, hy + 3.4, INK);
  },
};

export const createCachet = (x: number, y: number) => personActor('cachet', x, y, '#b0b8d8', cachetLook);

/** Firmin: round cook in a white jacket and toque, big moustache, ladle in hand. */
const firminLook: Look = {
  w: 30, h: 62, ground: 60, skin: [...SKIN.rosy], hairStyle: 'short', hair: mat([0.2, 0.12, 0.08]),
  body: mat([0.93, 0.92, 0.88]), bodyW: 6.4, bodyH: 9, belly: 2.4, legLen: 18,
  legs: checks([0.2, 0.2, 0.24], [0.7, 0.7, 0.72]), shoes: mat([0.15, 0.1, 0.08], 0.4),
  arms: 'down', headR: 5.4,
  under: (f, a) => {
    f.blob(a.cx, a.hipY - 4, 6, 7, mat([0.82, 0.8, 0.74]), 2.6, (_x, y) => y > a.chestY - 2); // apron
    for (const k of [0, 1, 2]) f.dot(a.cx + 2.5, a.chestY - 5 + k * 3, mat([0.5, 0.5, 0.55], 0.8));
  },
  over: (f, a, s) => {
    const hy = a.headY;
    f.blob(a.cx, hy - 7, 5, 4.5, WHITE, 1.8); // toque
    f.capsule(a.cx - 5, hy - 3.5, a.cx + 5, hy - 3.5, 1.3, 1.3, WHITE);
    const m = mat([0.22, 0.13, 0.08]);
    f.capsule(a.cx, hy + 2.3, a.cx - 5, hy + 1.5, 1.1, 0.6, m);
    f.capsule(a.cx, hy + 2.3, a.cx + 5, hy + 1.5, 1.1, 0.6, m);
    f.blob(a.cx - 3.5, hy + 1.6, 1.4, 1, mat([0.98, 0.5, 0.45])); f.blob(a.cx + 3.5, hy + 1.6, 1.4, 1, mat([0.98, 0.5, 0.45]));
    if (s.talk) f.capsule(a.cx - 0.7, hy + 3.6, a.cx + 0.7, hy + 3.8, 0.7, 0.7, INK);
    // Ladle.
    const [hx, hy2] = a.handR;
    f.capsule(hx, hy2, hx + 1, hy2 - 13, 0.6, 0.6, mat([0.6, 0.6, 0.65], 1));
    f.blob(hx + 1, hy2 + 1.5, 2.2, 1.6, mat([0.55, 0.55, 0.6], 1));
  },
};

export const createFirmin = (x: number, y: number) => personActor('firmin', x, y, '#f0a060', firminLook);

/** Paulette: long red hair, green coat, big map held upside down. */
const pauletteLook: Look = {
  w: 32, h: 58, ground: 56, skin: [...SKIN.pale], hairStyle: 'long', hair: mat([0.75, 0.3, 0.12]),
  body: mat([0.2, 0.45, 0.3]), bodyW: 4.5, bodyH: 8, legLen: 20,
  legs: mat([0.45, 0.32, 0.2]), shoes: mat([0.3, 0.16, 0.08], 0.4),
  skirt: { m: mat([0.18, 0.4, 0.27]), hem: 6, flare: 2.5 }, arms: 'none',
  over: (f, a) => {
    // Freckles.
    for (const [dx, dy] of [[-3, 1.5], [3, 1.5], [-2.2, 2.2], [2.4, 2.1]]) f.dot(a.cx + dx, a.headY + dy, mat([0.8, 0.45, 0.3]));
    // Arms raised, holding a wide map (upside down: the compass rose is at the bottom).
    const top = a.shoulderY + 3, left = a.cx - 13, right = a.cx + 13;
    for (const d of [-1, 1]) f.capsule(a.cx + d * 4, a.shoulderY + 1.5, a.cx + d * 10, top + 3, 2.2, 1.9, mat([0.2, 0.45, 0.3]));
    const paper = { albedo: (x: number, y: number): [number, number, number] => ((x * 7 + y * 3) % 13 === 0 ? [0.55, 0.42, 0.25] : [0.92, 0.84, 0.62]) };
    for (let y = top; y < top + 11; y++) f.capsule(left, y, right, y, 0.6, 0.6, paper);
    f.capsule(left + 5, top + 3, left + 12, top + 6, 0.7, 0.7, mat([0.3, 0.55, 0.35])); // coastline
    f.capsule(right - 9, top + 2, right - 4, top + 7, 0.6, 0.6, mat([0.3, 0.45, 0.7]));
    f.dot(a.cx + 2, top + 8, mat([0.7, 0.15, 0.12])); f.dot(a.cx + 2, top + 9, mat([0.7, 0.15, 0.12])); // compass rose, upside down
    for (const d of [-1, 1]) f.blob(a.cx + d * 11, top + 4, 1.8, 2, mat([...SKIN.pale] as [number, number, number]));
  },
};

export const createPaulette = (x: number, y: number) => personActor('paulette', x, y, '#e8d070', pauletteLook);

/** Octave the mime: white face, black-and-white stripes, beret, white gloves. */
function octaveLook(box: boolean, gesture: number): Look {
  return {
    w: 32, h: 58, ground: 56, skin: [...SKIN.mime], hairStyle: 'none',
    body: stripes([0.08, 0.08, 0.1], [0.95, 0.95, 0.93], 2), bodyW: 4.3, bodyH: 8, legLen: 21,
    legs: mat([0.08, 0.08, 0.1]), shoes: mat([0.08, 0.06, 0.06], 0.6), arms: 'none',
    under: (f, a) => {
      for (const d of [-1, 1]) f.capsule(a.cx + d * 3, a.shoulderY + 1, a.cx + d * 2.5, a.hipY - 1, 0.7, 0.7, mat([0.1, 0.1, 0.12])); // braces
    },
    over: (f, a, s) => {
      const hy = a.headY;
      f.blob(a.cx + 1, hy - 4.5, 5.5, 2.2, INK); // beret
      f.dot(a.cx + 1, hy - 7, INK);
      f.capsule(a.cx - 2, hy - 2.3, a.cx - 1, hy - 2.6, 0.4, 0.4, INK); f.capsule(a.cx + 1, hy - 2.6, a.cx + 2, hy - 2.3, 0.4, 0.4, INK);
      f.dot(a.cx, hy + 3, mat([0.85, 0.1, 0.15])); f.dot(a.cx - 1, hy + 3, mat([0.85, 0.1, 0.15])); f.dot(a.cx + 1, hy + 3, mat([0.85, 0.1, 0.15]));
      f.dot(a.cx - 2, hy + 1, INK); f.dot(a.cx + 2, hy + 1, INK); // painted tears
      void s;
      const glove = WHITE, sleeve = stripes([0.08, 0.08, 0.1], [0.95, 0.95, 0.93], 2);
      if (box) {
        // Palms flat against invisible walls on both sides.
        for (const d of [-1, 1]) {
          const px = a.cx + d * 12, py = a.shoulderY - 2 + (d > 0 ? gesture : -gesture);
          f.capsule(a.cx + d * 4, a.shoulderY + 1.5, a.cx + d * 8, a.shoulderY + 4, 2.1, 1.9, sleeve);
          f.capsule(a.cx + d * 8, a.shoulderY + 4, px, py, 1.9, 1.7, sleeve);
          f.blob(px + d * 0.5, py - 1, 1.2, 2.6, glove);
        }
      } else {
        // Arms out in a small bow or a sweeping gesture.
        for (const d of [-1, 1]) {
          const hx = a.cx + d * (7 + gesture * 2), hy2 = a.hipY - 4 - gesture * 3 * (d > 0 ? 1 : 0);
          f.capsule(a.cx + d * 4, a.shoulderY + 1.5, a.cx + d * 6, a.shoulderY + 7, 2.1, 1.9, sleeve);
          f.capsule(a.cx + d * 6, a.shoulderY + 7, hx, hy2, 1.9, 1.7, sleeve);
          f.blob(hx, hy2 + 0.5, 1.9, 2, glove);
        }
      }
    },
  };
}

export function createOctave(x: number, y: number): Actor & { boxed: boolean } {
  const st = { boxed: false };
  const g = (s: { t: number; talk: boolean }) => Math.round(Math.sin(s.t * 3) + (s.talk ? 1 : 0));
  const a = personActor('octave', x, y, '#d8d8d8', (s) => octaveLook(st.boxed, g(s)), { extraKey: (s) => `${st.boxed}${g(s)}` });
  return Object.defineProperty(a, 'boxed', { get: () => st.boxed, set: (v: boolean) => { st.boxed = v; } }) as Actor & { boxed: boolean };
}

/**
 * Bertrand, the pound keeper: Bernard's twin, told apart by his flat cap.
 * Reuses Bernard's sprite and paints a cap on top.
 */
export function createBertrand(x: number, y: number): Actor {
  const base = createDoorman(x, y);
  const capped = new WeakMap<HTMLCanvasElement, HTMLCanvasElement>();
  const sprite = (p: Pose, env?: Env) => {
    const img = base.sprite(p, env);
    let c = capped.get(img);
    if (!c) {
      // Bernard's scalp touches the top edge: grow the canvas to fit the cap.
      c = paintCanvas(img.width, img.height + 4, (g) => {
        g.drawImage(img, 0, 4);
        const cx = 17;
        const shade = (k: number) => `rgb(${Math.round(60 * k)},${Math.round(70 * k)},${Math.round(90 * k)})`;
        g.fillStyle = '#0c0c12'; g.fillRect(cx - 8, 0, 16, 6);
        for (let i = 0; i < 14; i++) for (let y = 1; y < 5; y++) { g.fillStyle = shade(1.5 - Math.abs(i - 4) / 8 - (y - 1) * 0.08); g.fillRect(cx - 7 + i, y, 1, 1); }
        g.fillStyle = '#0c0c12'; g.fillRect(cx - 6, 5, 15, 3);
        g.fillStyle = shade(0.7); g.fillRect(cx - 5, 6, 13, 1);
        g.fillStyle = '#d8b040'; g.fillRect(cx - 1, 2, 2, 2); // badge
      });
      capped.set(img, c);
    }
    return c;
  };
  const a = new Actor('bertrand', x, y, sprite, { textColor: '#e8a070', height: 64 });
  a.facing = 'down';
  return a;
}
