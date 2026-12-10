import { Actor, type Pose } from '../engine/actor';
import { Figure, SpriteCache, envKey, DEFAULT_ENV, type Env, type FigMat } from '../engine/figure';
import type { RGB } from '../engine/light';

const mat = (albedo: RGB, spec = 0): FigMat => ({ albedo, spec });

/** Shared idle animation: breathing, blinking and talking flags from a pose. */
function idle(p: Pose) {
  return {
    breath: Math.sin(p.time * 2.2) > 0.3 ? 1 : 0,
    blink: Math.floor(p.time * 8) % 41 === 0,
    talk: p.talking && p.talkFrame % 2 === 1,
  };
}

/** Bernard, the doorman: huge, bald and shiny, arms crossed, anchor tattoo. */
const B = {
  skin: mat([0.74, 0.47, 0.32], 0.35),
  skinDark: mat([0.55, 0.33, 0.22]),
  stubble: { albedo: (x: number, y: number): RGB => ((x + y * 2) % 3 === 0 ? [0.3, 0.2, 0.16] : [0.62, 0.4, 0.28]) },
  tank: mat([0.22, 0.22, 0.28]),
  trousers: mat([0.36, 0.26, 0.18]),
  boot: mat([0.16, 0.11, 0.08], 0.3),
  belt: mat([0.12, 0.08, 0.05]),
  iron: mat([0.55, 0.55, 0.6], 1.2),
  gold: mat([0.95, 0.75, 0.3], 1.2),
  ink: mat([0.15, 0.22, 0.45]),
  white: mat([0.95, 0.95, 0.9]),
  dark: mat([0.05, 0.04, 0.06]),
  mouth: mat([0.3, 0.1, 0.08]),
};

function doormanFigure(breath: number, blink: boolean, talk: boolean): Figure {
  const f = new Figure(34, 64);
  const cx = 17, g = 62;
  // Legs planted wide.
  for (const [lx, d] of [[cx - 5, 0], [cx + 5, 1]] as const) {
    const t = d ? mat([0.3, 0.21, 0.15]) : B.trousers;
    f.capsule(lx, 37, lx + (d ? 1 : -1), 50, 4, 3.4, t);
    f.capsule(lx + (d ? 1 : -1), 50, lx + (d ? 1 : -1), g - 4, 3.3, 3.2, t);
    f.blob(lx + (d ? 1.5 : -1.5), g - 2.5, 4, 2.4, B.boot);
  }
  f.blob(cx, 37, 9, 4, B.trousers);
  f.capsule(cx - 9, 35, cx + 9, 35, 1.6, 1.6, B.belt);
  f.blob(cx, 35, 2.2, 1.8, B.iron);
  // Barrel chest in a tank top, heaving gently.
  const ty = 23 - breath * 0.5;
  f.blob(cx, ty, 10.5, 12 + breath * 0.3, B.tank, 2.4);
  f.blob(cx, ty - 9.5, 5, 2.5, B.skin, 2, (_x, y) => y < ty - 8); // neckline
  // Shoulders and upper arms.
  for (const sx of [cx - 10, cx + 10]) {
    f.blob(sx, ty - 7, 4.4, 4, B.skin);
    f.capsule(sx, ty - 5, sx + (sx < cx ? -1 : 1), ty + 3, 4, 3.6, B.skin);
  }
  // Crossed forearms over the chest.
  f.capsule(cx - 12, ty + 4, cx + 7, ty + 1, 3.3, 3, B.skinDark);
  f.capsule(cx + 12, ty + 5, cx - 7, ty + 2.5, 3.4, 3.1, B.skin);
  f.blob(cx + 8, ty + 1, 2.6, 2.4, B.skinDark);
  f.blob(cx - 8, ty + 2.5, 2.6, 2.4, B.skin);
  f.blob(cx + 5, ty + 3.5, 1.6, 1.4, B.ink); // anchor tattoo
  f.capsule(cx + 5, ty + 2, cx + 5, ty + 5, 0.4, 0.4, B.ink);
  // Thick neck, bald shiny head, stubble, heavy brow.
  f.capsule(cx, ty - 12, cx, ty - 9, 4, 4.5, B.skin);
  const hy = ty - 18;
  f.blob(cx, hy, 6, 7, B.skin);
  f.blob(cx, hy + 3.5, 5.4, 3.5, B.stubble, 2, (_x, y) => y > hy + 1);
  f.blob(cx - 6, hy + 0.5, 1.4, 2, B.skinDark); f.blob(cx + 6, hy + 0.5, 1.4, 2, B.skinDark);
  f.dot(cx - 6.5, hy + 2.5, B.gold);
  f.capsule(cx - 4, hy - 2, cx - 1, hy - 1.4, 0.9, 0.8, B.skinDark);
  f.capsule(cx + 1, hy - 1.4, cx + 4, hy - 2, 0.8, 0.9, B.skinDark);
  if (blink) { f.capsule(cx - 3.5, hy, cx - 1.5, hy, 0.5, 0.5, B.skinDark); f.capsule(cx + 1.5, hy, cx + 3.5, hy, 0.5, 0.5, B.skinDark); }
  else { f.dot(cx - 2.5, hy, B.dark); f.dot(cx + 2.5, hy, B.dark); f.dot(cx - 3, hy, B.white); f.dot(cx + 3, hy, B.white); }
  f.capsule(cx, hy, cx, hy + 2.5, 1.1, 1.3, B.skin); // nose
  f.capsule(cx - 2, hy + 4, cx + 2, hy + 4, 0.5, 0.5, B.mouth);
  if (talk) f.capsule(cx - 1, hy + 5, cx + 1, hy + 5, 0.6, 0.6, B.dark);
  return f;
}

const doormanCache = new SpriteCache(120);

export function createDoorman(x: number, y: number): Actor {
  const sprite = (p: Pose, env: Env = DEFAULT_ENV) => {
    const s = idle(p);
    return doormanCache.get(`${s.breath}${s.blink}${s.talk}|${envKey(env)}`, () => doormanFigure(s.breath, s.blink, s.talk).render(env));
  };
  const a = new Actor('doorman', x, y, sprite, { textColor: '#f39c5a', height: 60 });
  a.facing = 'down';
  return a;
}

/** Mère Trognon: grey bun, spectacles, rosy cheeks, shawl and apron, polishing a mug. */
const T = {
  skin: mat([0.96, 0.74, 0.6]),
  skinDark: mat([0.78, 0.52, 0.42]),
  cheek: mat([0.95, 0.45, 0.42]),
  hair: { albedo: (x: number, y: number): RGB => ((x * 2 + y) % 4 === 0 ? [0.55, 0.53, 0.6] : [0.78, 0.76, 0.82]) },
  dress: mat([0.16, 0.38, 0.22]),
  shawl: { albedo: (x: number, y: number): RGB => ((x + y) % 4 < 2 ? [0.66, 0.16, 0.14] : [0.5, 0.1, 0.1]) },
  apron: mat([0.92, 0.9, 0.82]),
  gold: mat([0.95, 0.78, 0.35], 1.2),
  dark: mat([0.05, 0.04, 0.06]),
  mouth: mat([0.55, 0.18, 0.18]),
  tin: mat([0.62, 0.62, 0.68], 1.2),
  rag: mat([0.85, 0.8, 0.65]),
};

function barkeepFigure(breath: number, blink: boolean, talk: boolean, rub: number): Figure {
  const f = new Figure(32, 36);
  const cx = 16, ty = 26 - breath * 0.4;
  f.blob(cx, ty + 4, 9, 10, T.dress, 2.4);
  f.blob(cx, ty + 6, 6, 9, T.apron, 2.6, (_x, y) => y > ty - 2);
  f.capsule(cx - 9, ty - 4, cx + 9, ty - 4, 2.6, 2.6, T.shawl);
  f.blob(cx, ty - 2, 3, 3.5, T.shawl);
  // Arms: one holds a tin mug, the other rubs it with a rag.
  f.capsule(cx - 9, ty - 3, cx - 10, ty + 4, 2.6, 2.3, T.dress);
  f.capsule(cx - 10, ty + 4, cx - 4, ty + 7, 2.2, 1.9, T.dress);
  f.capsule(cx + 9, ty - 3, cx + 10, ty + 4, 2.6, 2.3, T.dress);
  f.capsule(cx + 10, ty + 4, cx + 4 + rub, ty + 6, 2.2, 1.9, T.dress);
  f.capsule(cx - 2.5, ty + 3, cx - 2.5, ty + 9, 2.4, 2.4, T.tin);
  f.blob(cx - 4, ty + 7, 2, 2, T.skin);
  f.blob(cx + 2 + rub, ty + 5.5, 2.6, 2.2, T.rag);
  // Head.
  f.capsule(cx, ty - 9, cx, ty - 6, 2.2, 2.4, T.skin);
  const hy = ty - 14;
  f.blob(cx, hy, 5.6, 6, T.skin);
  f.blob(cx, hy - 4, 6, 3.4, T.hair, 2, (_x, y) => y < hy - 2);
  f.blob(cx - 5.4, hy - 0.5, 1.6, 3, T.hair); f.blob(cx + 5.4, hy - 0.5, 1.6, 3, T.hair);
  f.blob(cx, hy - 8, 3, 2.4, T.hair); // bun
  f.blob(cx - 3.5, hy + 2.5, 1.5, 1, T.cheek); f.blob(cx + 3.5, hy + 2.5, 1.5, 1, T.cheek);
  if (blink) { f.capsule(cx - 3, hy, cx - 1.5, hy, 0.5, 0.5, T.skinDark); f.capsule(cx + 1.5, hy, cx + 3, hy, 0.5, 0.5, T.skinDark); }
  else { f.dot(cx - 2, hy, T.dark); f.dot(cx + 2, hy, T.dark); }
  // Little round spectacles.
  for (const ex of [cx - 2.3, cx + 2.3]) f.dot(ex - 1, hy - 1, T.gold), f.dot(ex + 1, hy - 1, T.gold), f.dot(ex - 1, hy + 1, T.gold), f.dot(ex + 1, hy + 1, T.gold);
  f.dot(cx, hy - 0.5, T.gold);
  f.capsule(cx, hy + 0.5, cx, hy + 2, 0.8, 1, T.skin);
  if (talk) { f.capsule(cx - 1, hy + 3.6, cx + 1, hy + 3.6, 0.7, 0.7, T.dark); }
  else f.capsule(cx - 1.4, hy + 3.6, cx + 1.4, hy + 3.4, 0.45, 0.45, T.mouth);
  f.dot(cx + 3, hy + 4, T.dark); // beauty mark
  return f;
}

const barkeepCache = new SpriteCache(120);

export function createBarkeep(x: number, y: number): Actor {
  const sprite = (p: Pose, env: Env = DEFAULT_ENV) => {
    const s = idle(p);
    const rub = p.talking ? 0 : Math.round(Math.sin(p.time * 5) * 1.5);
    return barkeepCache.get(`${s.breath}${s.blink}${s.talk}${rub}|${envKey(env)}`, () => barkeepFigure(s.breath, s.blink, s.talk, rub).render(env));
  };
  const a = new Actor('barkeep', x, y, sprite, { textColor: '#8fe08a', height: 36 });
  a.facing = 'down';
  return a;
}
