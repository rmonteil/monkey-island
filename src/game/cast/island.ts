import { Actor, type Pose } from '../../engine/actor';
import { Figure, SpriteCache, envKey, DEFAULT_ENV, type Env } from '../../engine/figure';
import { personActor, mat, stripes, INK, WHITE, type Look } from './person';

/** Characters of the Île aux Alexandrins: the lighthouse keeper and the parrot. */

/** Gertrude: tiny, round, glasses, grey bun, knitting a forty-metre scarf. */
function gertrudeLook(k: number): Look {
  const wool = stripes([0.85, 0.3, 0.3], [0.95, 0.85, 0.4], 2);
  return {
    w: 30, h: 50, ground: 48, skin: [0.95, 0.75, 0.62], hairStyle: 'bun', hair: mat([0.82, 0.8, 0.84]),
    body: mat([0.32, 0.3, 0.5]), bodyW: 5.2, bodyH: 7, belly: 1.2, legLen: 14, headR: 4.6,
    legs: mat([0.25, 0.22, 0.35]), shoes: mat([0.15, 0.1, 0.08]),
    skirt: { m: mat([0.3, 0.28, 0.46]), hem: 3, flare: 2.5 }, arms: 'none',
    under: (f, a) => {
      f.capsule(a.cx - 5, a.shoulderY + 1, a.cx + 5, a.shoulderY + 1, 2, 2, mat([0.75, 0.68, 0.5])); // shawl
    },
    over: (f, a) => {
      // Round spectacles.
      for (const ex of [a.cx - 2, a.cx + 2]) for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) f.dot(ex + dx, a.headY - 0.3 + dy, mat([0.8, 0.7, 0.4], 1));
      // Arms bent, hands together, needles clicking.
      const hy = a.chestY + 3;
      for (const d of [-1, 1]) {
        f.capsule(a.cx + d * 4.5, a.shoulderY + 1.5, a.cx + d * 6, a.shoulderY + 6, 2, 1.8, mat([0.32, 0.3, 0.5]));
        f.capsule(a.cx + d * 6, a.shoulderY + 6, a.cx + d * 2, hy, 1.8, 1.6, mat([0.32, 0.3, 0.5]));
        f.blob(a.cx + d * 2, hy, 1.6, 1.6, mat([0.95, 0.75, 0.62]));
      }
      f.capsule(a.cx - 1 - k, hy - 1, a.cx - 6 - k, hy - 6, 0.4, 0.4, mat([0.8, 0.8, 0.85], 1));
      f.capsule(a.cx + 1 + k, hy - 1, a.cx + 6 + k, hy - 6, 0.4, 0.4, mat([0.8, 0.8, 0.85], 1));
      // The scarf hanging down to the floor.
      f.capsule(a.cx, hy + 2, a.cx + 1, a.hipY + 13, 2.2, 2.6, wool);
    },
  };
}

export function createGertrude(x: number, y: number): Actor {
  const k = (t: number) => (Math.floor(t * 4) % 2);
  return personActor('gertrude', x, y, '#e8b0e0', (s) => gertrudeLook(k(s.t)), { extraKey: (s) => `${k(s.t)}` });
}

/** Alexandrin: a scarlet parrot with green and blue wings, counting syllables on his claws. */
function parrotFigure(talk: boolean, blink: boolean, wing: number, mirror: boolean): Figure {
  const f = new Figure(16, 22, mirror);
  const red = mat([0.85, 0.12, 0.1]), redDark = mat([0.6, 0.08, 0.08]);
  const green = mat([0.15, 0.6, 0.25]), blue = mat([0.15, 0.35, 0.85]);
  const beak = mat([0.95, 0.9, 0.8], 0.6), beakDark = mat([0.2, 0.2, 0.22]);
  // Tail feathers.
  f.capsule(6, 13, 3, 21, 1.6, 0.9, blue);
  f.capsule(7, 13, 5.5, 21, 1.4, 0.8, red);
  // Body and wing.
  f.blob(8, 11, 4.2, 5.5, red);
  f.capsule(6 - wing, 8, 4 - wing * 2, 15, 2.2, 1.4, green);
  f.capsule(5 - wing * 2, 14, 4 - wing * 2, 17, 1.3, 0.8, blue);
  // Head.
  f.blob(9, 4.5, 3.6, 3.6, red);
  f.blob(10.6, 4.6, 1.6, 1.8, WHITE);
  if (blink) f.dot(10.8, 4.4, redDark); else f.dot(11, 4.4, INK);
  f.blob(13, 6, 1.8, 2, beak);
  f.capsule(12.6, 7.6, 13.6, talk ? 9.5 : 8.4, 0.8, 0.6, beakDark);
  // Feet gripping.
  f.capsule(7, 16, 7, 18, 0.5, 0.5, beakDark); f.capsule(9.5, 16, 9.5, 18, 0.5, 0.5, beakDark);
  return f;
}

export function createParrot(x: number, y: number): Actor {
  const cache = new SpriteCache(40);
  const sprite = (p: Pose, env: Env = DEFAULT_ENV) => {
    const talk = p.talking && p.talkFrame % 2 === 1;
    const blink = Math.floor(p.time * 6) % 23 === 0;
    const wing = p.talking ? (Math.floor(p.time * 5) % 2) : 0;
    const mirror = p.facing === 'left';
    return cache.get(`${talk}${blink}${wing}${mirror}|${envKey(env)}`, () => parrotFigure(talk, blink, wing, mirror).render(env));
  };
  const a = new Actor('alexandrin', x, y, sprite, { textColor: '#ff6a5a', height: 20 });
  a.facing = 'right';
  return a;
}
