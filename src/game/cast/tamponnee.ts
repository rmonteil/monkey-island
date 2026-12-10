import type { Actor } from '../../engine/actor';
import type { RGB } from '../../engine/light';
import { personActor, mat, checks, INK, WHITE, GOLD, STEEL, type Look } from './person';

/** Characters of the Île Tamponnée: the Chevalier de Fendlair, the Company guards, the gardener. */

/** Valère de Fendlair: violet doublet, lace collar, waxed moustache, plumed hat, a paper rose. */
function fendlairLook(rose: boolean): Look {
  const violet = mat([0.45, 0.18, 0.6]);
  return {
    w: 34, h: 62, ground: 60, skin: [0.96, 0.78, 0.66], hairStyle: 'long', hair: mat([0.18, 0.1, 0.06]),
    body: violet, bodyW: 4.8, bodyH: 8.5, legLen: 23,
    legs: mat([0.9, 0.88, 0.85]), shoes: mat([0.12, 0.06, 0.12], 0.6), arms: 'hips',
    sleeves: { albedo: (_x, y) => (y % 4 < 2 ? [0.45, 0.18, 0.6] : [0.6, 0.3, 0.75]) as RGB },
    under: (f, a) => {
      f.capsule(a.cx - 5, a.shoulderY + 1, a.cx + 5, a.shoulderY + 1, 1.8, 1.8, WHITE); // lace collar
      for (let k = 0; k < 4; k++) f.dot(a.cx, a.shoulderY + 3 + k * 2.5, GOLD);
      f.capsule(a.cx - 5, a.hipY - 1, a.cx + 5, a.hipY - 1, 1, 1, GOLD); // sash
      // Rapier at the hip.
      f.capsule(a.cx + 4, a.hipY, a.cx + 11, a.hipY + 16, 0.5, 0.5, STEEL);
      f.blob(a.cx + 4, a.hipY, 1.6, 1.4, GOLD);
    },
    over: (f, a, s) => {
      const hy = a.headY;
      // Waxed moustache curling up.
      const m = mat([0.15, 0.08, 0.05]);
      f.capsule(a.cx, hy + 2.3, a.cx - 4, hy + 1.2, 0.8, 0.5, m); f.capsule(a.cx - 4, hy + 1.2, a.cx - 5, hy - 0.5, 0.5, 0.4, m);
      f.capsule(a.cx, hy + 2.3, a.cx + 4, hy + 1.2, 0.8, 0.5, m); f.capsule(a.cx + 4, hy + 1.2, a.cx + 5, hy - 0.5, 0.5, 0.4, m);
      f.dot(a.cx, hy + 4.5, m); // goatee
      // Wide hat with a white plume.
      f.capsule(a.cx - 8, hy - 4, a.cx + 8, hy - 4.5, 1.3, 1.3, mat([0.2, 0.08, 0.25]));
      f.blob(a.cx, hy - 6.5, 4.5, 2.8, mat([0.25, 0.1, 0.3]), 2, (_x, y) => y < hy - 4);
      f.capsule(a.cx - 2, hy - 7, a.cx - 9, hy - 11, 1.6, 0.8, WHITE);
      // The rose in his teeth.
      if (rose && !s.talk) {
        f.capsule(a.cx - 1, hy + 3.4, a.cx + 6, hy + 3, 0.4, 0.4, mat([0.2, 0.5, 0.2]));
        f.blob(a.cx + 7, hy + 2.6, 1.6, 1.5, mat([0.9, 0.15, 0.2]));
      }
    },
  };
}

export function createFendlair(x: number, y: number): Actor & { rose: boolean } {
  const st = { rose: true };
  const a = personActor('fendlair', x, y, '#c88aff', () => fendlairLook(st.rose), { extraKey: () => `${st.rose}` });
  return Object.defineProperty(a, 'rose', { get: () => st.rose, set: (v: boolean) => { st.rose = v; } }) as Actor & { rose: boolean };
}

/** Company guard: blue uniform two sizes too big, inkwell-shaped helmet, coloured plume. */
function guardLook(plume: RGB): Look {
  const blue = mat([0.2, 0.28, 0.6]);
  return {
    w: 30, h: 62, ground: 60, skin: [0.92, 0.7, 0.55], hairStyle: 'none',
    body: blue, bodyW: 5.6, bodyH: 9, legLen: 20, belly: 0.6,
    legs: mat([0.18, 0.24, 0.5]), shoes: mat([0.08, 0.06, 0.06], 0.5), arms: 'down',
    sleeves: mat([0.22, 0.3, 0.64]),
    under: (f, a) => {
      for (let k = 0; k < 3; k++) f.dot(a.cx, a.shoulderY + 3 + k * 3, GOLD);
      f.capsule(a.cx - 6, a.hipY - 1, a.cx + 6, a.hipY - 1, 1.2, 1.2, mat([0.9, 0.88, 0.8]));
    },
    over: (f, a) => {
      const hy = a.headY;
      // Inkwell helmet: squat black pot, a brass rim, a quill as a plume.
      f.blob(a.cx, hy - 5, 5.6, 3.8, mat([0.08, 0.08, 0.12], 0.8), 2.6);
      f.capsule(a.cx - 5.6, hy - 2.4, a.cx + 5.6, hy - 2.4, 0.8, 0.8, GOLD);
      f.capsule(a.cx, hy - 8.5, a.cx + 1, hy - 10, 1.2, 1.2, mat([0.08, 0.08, 0.12], 0.8));
      f.capsule(a.cx + 1, hy - 10, a.cx + 6, hy - 17, 1.4, 0.6, mat(plume));
    },
  };
}

export const PLUMES: RGB[] = [[0.9, 0.2, 0.2], [0.95, 0.85, 0.2], [0.3, 0.85, 0.4]];

export function createGuard(id: string, x: number, y: number, plume: RGB, color: string): Actor {
  return personActor(id, x, y, color, guardLook(plume));
}

/** The gardener: straw hat, green apron, measuring the lawn with a ruler. */
const gardenerLook: Look = {
  w: 34, h: 58, ground: 56, skin: [0.85, 0.6, 0.42], hairStyle: 'none',
  body: checks([0.75, 0.7, 0.55], [0.6, 0.55, 0.42], 2), bodyW: 4.8, bodyH: 8, legLen: 19,
  legs: mat([0.4, 0.35, 0.28]), shoes: mat([0.3, 0.2, 0.12]), arms: 'none',
  under: (f, a) => {
    f.blob(a.cx, a.hipY - 3, 5, 7, mat([0.2, 0.45, 0.25]), 2.6, (_x, y) => y > a.chestY - 3);
  },
  over: (f, a) => {
    const hy = a.headY;
    f.capsule(a.cx - 9, hy - 3.5, a.cx + 9, hy - 3.5, 1.2, 1.2, mat([0.9, 0.8, 0.45]));
    f.blob(a.cx, hy - 5.5, 4.6, 2.6, mat([0.9, 0.8, 0.45]));
    f.capsule(a.cx - 4.5, hy - 4.2, a.cx + 4.5, hy - 4.2, 0.6, 0.6, mat([0.7, 0.2, 0.2]));
    f.capsule(a.cx - 2.5, hy + 3, a.cx + 2.5, hy + 3, 0.8, 0.8, mat([0.85, 0.85, 0.85])); // white moustache
    // Bent arms holding a ruler forward.
    for (const d of [-1, 1]) f.capsule(a.cx + d * 4.5, a.shoulderY + 1.5, a.cx + d * 7, a.chestY + 4, 2, 1.8, gardenerLook.body);
    f.capsule(a.cx - 7, a.chestY + 4, a.cx + 3, a.hipY + 2, 1.6, 1.6, gardenerLook.body);
    f.capsule(a.cx + 7, a.chestY + 4, a.cx + 9, a.hipY + 2, 1.6, 1.6, gardenerLook.body);
    f.capsule(a.cx + 3, a.hipY + 2, a.cx + 14, a.hipY + 16, 0.8, 0.8, mat([0.95, 0.85, 0.4]));
    for (let k = 0; k < 6; k++) f.dot(a.cx + 4 + k * 1.8, a.hipY + 3.5 + k * 2.2, INK);
  },
};

export const createGardener = (x: number, y: number) => personActor('jardinier', x, y, '#a8d878', gardenerLook);
