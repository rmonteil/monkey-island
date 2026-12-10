import type { Actor } from '../../engine/actor';
import type { RGB } from '../../engine/light';
import { personActor, mat, stripes, INK, WHITE, GOLD, type Look } from './person';

/** The staff and inmates of Fort-Paperasse, and the Baronne herself. */

const SLEEVE = mat([0.1, 0.1, 0.12], 0.3); // lustrine sleeve protectors, the uniform of the place

/** The usher: tall, stiff, a bell in his hand and a chain of office. */
const huissierLook: Look = {
  w: 28, h: 64, ground: 62, skin: [0.9, 0.72, 0.6], hairStyle: 'short', hair: mat([0.5, 0.5, 0.52]),
  body: mat([0.15, 0.15, 0.2]), bodyW: 4.8, bodyH: 10, legLen: 24, legs: mat([0.15, 0.15, 0.2]), shoes: mat([0.05, 0.04, 0.04], 0.8),
  arms: 'behind',
  under: (f, a) => {
    for (let k = -4; k <= 4; k++) f.dot(a.cx + k, a.shoulderY + 2 + Math.abs(k) * 0.4 + (k * k) / 6, GOLD);
    f.blob(a.cx, a.shoulderY + 6, 1.6, 1.6, GOLD);
  },
  over: (f, a) => {
    f.capsule(a.cx - 3, a.headY + 2.4, a.cx + 3, a.headY + 2.4, 0.6, 0.6, mat([0.5, 0.5, 0.52])); // thin moustache
    f.capsule(a.cx - 5, a.headY - 4.5, a.cx + 5, a.headY - 4.5, 1.2, 1.2, mat([0.1, 0.1, 0.14])); // bicorne
    f.blob(a.cx, a.headY - 6.5, 6.5, 2.6, mat([0.1, 0.1, 0.14]), 2, (_x, y) => y < a.headY - 4.5);
  },
};
export const createHuissier = (x: number, y: number) => personActor('huissier', x, y, '#d8c8a0', huissierLook);

/** Madame Agrafe: half-moon glasses, grey perm, cardigan, eyes always on her papers. */
const agrafeLook: Look = {
  w: 28, h: 58, ground: 56, skin: [0.95, 0.78, 0.68], hairStyle: 'curly', hair: mat([0.7, 0.68, 0.72]), headR: 5.2,
  body: mat([0.6, 0.45, 0.55]), bodyW: 5.4, bodyH: 8.5, legLen: 20, legs: mat([0.3, 0.3, 0.34]), shoes: mat([0.2, 0.12, 0.1]),
  sleeves: SLEEVE, arms: 'down',
  over: (f, a) => {
    // Looking down: eyelids, glasses on the nose tip.
    f.capsule(a.cx - 3, a.headY - 0.2, a.cx - 1, a.headY - 0.2, 0.6, 0.6, mat([0.75, 0.55, 0.5]));
    f.capsule(a.cx + 1, a.headY - 0.2, a.cx + 3, a.headY - 0.2, 0.6, 0.6, mat([0.75, 0.55, 0.5]));
    f.capsule(a.cx - 3.5, a.headY + 1.4, a.cx - 0.6, a.headY + 1.4, 0.5, 0.5, GOLD);
    f.capsule(a.cx + 0.6, a.headY + 1.4, a.cx + 3.5, a.headY + 1.4, 0.5, 0.5, GOLD);
    for (const d of [-1, 1]) f.capsule(a.cx + d * 3.5, a.headY + 1.4, a.cx + d * 5, a.headY + 3, 0.3, 0.3, GOLD); // chain
  },
};
export const createAgrafe = (x: number, y: number) => personActor('agrafe', x, y, '#f0a8c8', agrafeLook);

/** The archivist: dusty grey coat, visor, enormous spectacles. */
const archivisteLook: Look = {
  w: 28, h: 58, ground: 56, skin: [0.88, 0.8, 0.72], hairStyle: 'short', hair: mat([0.85, 0.85, 0.85]),
  body: mat([0.55, 0.52, 0.46]), bodyW: 4.6, bodyH: 9, legLen: 20, legs: mat([0.35, 0.33, 0.3]), shoes: mat([0.15, 0.1, 0.08]),
  sleeves: SLEEVE, arms: 'crossed',
  over: (f, a) => {
    for (const ex of [a.cx - 2.2, a.cx + 2.2]) f.blob(ex, a.headY - 0.3, 1.9, 1.9, mat([0.75, 0.85, 0.9], 1.2));
    f.dot(a.cx - 2.2, a.headY - 0.3, INK); f.dot(a.cx + 2.2, a.headY - 0.3, INK);
    f.capsule(a.cx - 6, a.headY - 3.5, a.cx + 5, a.headY - 3.8, 1, 1.4, mat([0.25, 0.5, 0.35], 0.6)); // green visor
  },
};
export const createArchiviste = (x: number, y: number) => personActor('archiviste', x, y, '#c8c8a0', archivisteLook);

/** The jailer: big, kindly, knitting with a ball of wool tucked in his belt. */
function geolierLook(k: number): Look {
  return {
    w: 32, h: 62, ground: 60, skin: [0.85, 0.6, 0.45], hairStyle: 'bald',
    body: stripes([0.3, 0.3, 0.34], [0.45, 0.45, 0.5], 3), bodyW: 6.4, bodyH: 9.5, belly: 2, legLen: 19,
    legs: mat([0.25, 0.22, 0.2]), shoes: mat([0.1, 0.08, 0.06]), arms: 'none',
    over: (f, a) => {
      f.capsule(a.cx - 4, a.headY + 3.5, a.cx + 4, a.headY + 3.5, 1.4, 1.4, mat([0.35, 0.22, 0.12])); // beard
      f.blob(a.cx, a.headY + 4.5, 3.5, 2.2, mat([0.35, 0.22, 0.12]));
      const hy = a.chestY + 4;
      for (const d of [-1, 1]) {
        f.capsule(a.cx + d * 6, a.shoulderY + 1.5, a.cx + d * 8, a.shoulderY + 7, 2.4, 2.2, mat([0.38, 0.38, 0.42]));
        f.capsule(a.cx + d * 8, a.shoulderY + 7, a.cx + d * 2.5, hy, 2.2, 2, mat([0.38, 0.38, 0.42]));
        f.blob(a.cx + d * 2.5, hy, 1.8, 1.8, mat([0.85, 0.6, 0.45]));
      }
      f.capsule(a.cx - 1 - k, hy - 1, a.cx - 7 - k, hy - 7, 0.4, 0.4, mat([0.8, 0.8, 0.85], 1));
      f.capsule(a.cx + 1 + k, hy - 1, a.cx + 7 + k, hy - 7, 0.4, 0.4, mat([0.8, 0.8, 0.85], 1));
      f.capsule(a.cx - 2, hy + 2, a.cx + 2, hy + 4, 2, 2, mat([0.9, 0.55, 0.7])); // pink baby bootee in progress
      f.blob(a.cx + 6, a.hipY - 1, 2.6, 2.6, mat([0.9, 0.55, 0.7])); // ball of wool
      f.capsule(a.cx - 6.5, a.hipY + 1, a.cx + 6.5, a.hipY + 1, 1.1, 1.1, mat([0.2, 0.14, 0.08]));
      f.blob(a.cx - 5, a.hipY + 3, 1.6, 2.2, mat([0.6, 0.6, 0.65], 1)); // keys
    },
  };
}
export function createGeolier(x: number, y: number): Actor {
  const k = (t: number) => Math.floor(t * 3) % 2;
  return personActor('geolier', x, y, '#a8c8ff', (s) => geolierLook(k(s.t)), { extraKey: (s) => `${k(s.t)}` });
}

/** Captain Barbe-Grise: a grey beard so long it trails on the floor, tricorn, faded red coat. */
const barbeLook: Look = {
  w: 40, h: 64, ground: 62, skin: [0.92, 0.7, 0.55], hairStyle: 'long', hair: mat([0.75, 0.74, 0.76]), headR: 5.4,
  body: mat([0.55, 0.15, 0.12]), bodyW: 5.8, bodyH: 9.5, belly: 1, legLen: 20,
  legs: mat([0.25, 0.2, 0.18]), shoes: mat([0.15, 0.1, 0.06], 0.4), arms: 'hips',
  under: (f, a) => {
    for (let k = 0; k < 4; k++) f.dot(a.cx - 4, a.shoulderY + 3 + k * 3, GOLD);
  },
  over: (f, a, s) => {
    const hy = a.headY;
    const beard = { albedo: (x: number, y: number): RGB => ((x * 3 + y) % 5 === 0 ? [0.5, 0.5, 0.54] : [0.74, 0.73, 0.77]) };
    // The legendary beard, down to the floor and beyond.
    f.blob(a.cx, hy + 5, 4.2, 2.8, beard);
    for (let y = hy + 7; y < 62 - 1; y++) {
      const w = 2.6 + (y - hy) * 0.05 + Math.sin(y * 0.7) * 0.3;
      f.capsule(a.cx - w, y, a.cx + w, y, 0.7, 0.7, beard);
    }
    f.capsule(a.cx - 2, 62 - 1, a.cx + 17, 62 - 0.5, 1.4, 1.2, beard);
    f.capsule(a.cx - 3, hy + 2.8, a.cx + 3, hy + 2.8, 1, 1, beard); // moustache
    if (s.talk) f.capsule(a.cx - 1, hy + 4.2, a.cx + 1, hy + 4.2, 0.6, 0.6, INK);
    f.dot(a.cx + 2, hy + 12, mat([0.6, 0.55, 0.5])); f.dot(a.cx + 3, hy + 12, INK); // Hubert peeking out
    // Battered tricorn.
    f.blob(a.cx, hy - 5.5, 5, 3, mat([0.15, 0.12, 0.1]), 2, (_x, y) => y < hy - 3.5);
    f.capsule(a.cx - 8, hy - 3.6, a.cx + 8, hy - 3.6, 1.4, 1.4, mat([0.15, 0.12, 0.1]));
    f.capsule(a.cx - 8, hy - 3.6, a.cx - 9.5, hy - 7, 1.1, 0.9, mat([0.15, 0.12, 0.1]));
    f.capsule(a.cx + 8, hy - 3.6, a.cx + 9.5, hy - 7, 1.1, 0.9, mat([0.15, 0.12, 0.1]));
  },
};
export const createBarbeGrise = (x: number, y: number) => personActor('barbegrise', x, y, '#e0e0e0', barbeLook);

/** The Baronne Hortense Tampon-Duroc: monocle, binder-shaped powdered wig, a stamp at her belt like a sword. */
const baronneLook: Look = {
  w: 34, h: 70, ground: 68, skin: [0.98, 0.86, 0.8], hairStyle: 'none', headR: 5,
  body: mat([0.2, 0.25, 0.45]), bodyW: 5, bodyH: 9, legLen: 22, legs: mat([0.2, 0.25, 0.45]), shoes: mat([0.1, 0.08, 0.1], 0.8),
  skirt: { m: { albedo: (_x, y) => (y % 6 < 3 ? [0.2, 0.25, 0.45] : [0.26, 0.32, 0.55]) as RGB }, hem: 2, flare: 6 }, arms: 'hips',
  under: (f, a) => {
    f.capsule(a.cx - 5, a.shoulderY + 1, a.cx + 5, a.shoulderY + 1, 1.6, 1.6, WHITE); // ruff
    // The rubber stamp at her belt.
    f.capsule(a.cx + 7, a.hipY + 1, a.cx + 7, a.hipY + 8, 1.2, 1.2, mat([0.4, 0.2, 0.1]));
    f.blob(a.cx + 7, a.hipY + 9.5, 2.6, 1.4, mat([0.15, 0.15, 0.2]));
  },
  over: (f, a) => {
    const hy = a.headY;
    // Wig shaped like a lever-arch binder: tall, rectangular, with a ring hole.
    f.blob(a.cx, hy - 9, 6.5, 7, mat([0.94, 0.92, 0.9]), 4);
    f.blob(a.cx - 6, hy - 1, 1.8, 4, mat([0.94, 0.92, 0.9]), 3); f.blob(a.cx + 6, hy - 1, 1.8, 4, mat([0.94, 0.92, 0.9]), 3);
    f.blob(a.cx, hy - 10, 1.6, 1.6, mat([0.5, 0.5, 0.55], 1));
    f.capsule(a.cx - 5, hy - 5, a.cx + 5, hy - 5, 0.4, 0.4, mat([0.75, 0.72, 0.7]));
    // Monocle and a disdainful mouth.
    f.blob(a.cx + 2, hy - 0.3, 1.8, 1.8, mat([0.8, 0.9, 0.95], 1.4));
    f.dot(a.cx + 2, hy - 0.3, INK);
    f.capsule(a.cx + 3.6, hy, a.cx + 4.5, hy + 5, 0.25, 0.25, GOLD);
  },
};
export const createBaronne = (x: number, y: number) => personActor('baronne', x, y, '#8ab0ff', baronneLook);

/** People waiting in the hall: a few variations on a weary citizen. */
export function createWaiting(id: string, x: number, y: number, k: number): Actor {
  const coats: RGB[] = [[0.45, 0.35, 0.25], [0.3, 0.4, 0.35], [0.5, 0.3, 0.35], [0.35, 0.35, 0.45]];
  const beardy = k % 2 === 0;
  const look: Look = {
    w: 28, h: 62, ground: 60, skin: [[0.95, 0.75, 0.6], [0.75, 0.5, 0.35], [0.9, 0.7, 0.55], [0.6, 0.42, 0.3]][k % 4] as RGB,
    hairStyle: (['short', 'bun', 'curly', 'short'] as const)[k % 4], hair: mat([[0.3, 0.2, 0.1], [0.6, 0.6, 0.62], [0.15, 0.1, 0.05], [0.4, 0.25, 0.15]][k % 4] as RGB),
    body: mat(coats[k % 4]), bodyW: 4.6 + (k % 3) * 0.5, bodyH: 8.5, legLen: 20, legs: mat([0.25, 0.25, 0.3]), shoes: mat([0.12, 0.08, 0.06]),
    arms: k % 3 === 0 ? 'crossed' : 'down',
    over: (f, a) => {
      if (beardy) for (let y = a.headY + 3; y < a.headY + 3 + 14 + k * 4; y++) f.capsule(a.cx - 2.5, y, a.cx + 2.5, y, 0.7, 0.7, mat([0.8, 0.8, 0.82]));
      f.capsule(a.cx + 3, a.hipY - 2, a.cx + 4, a.hipY - 5, 0.8, 0.8, WHITE); // a ticket in hand
    },
  };
  return personActor(id, x, y, '#c0c0c0', look);
}
