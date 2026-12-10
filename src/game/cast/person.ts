import { Actor, type Pose } from '../../engine/actor';
import { Figure, SpriteCache, envKey, DEFAULT_ENV, type Env, type FigMat } from '../../engine/figure';
import type { RGB } from '../../engine/light';

/**
 * Generic front-facing character built from lit volumes (same renderer as
 * the hero and the tavern folk): legs, torso, arms in a pose, head with a
 * hairstyle, and hooks for costume details. Used for the story's cast.
 */
export const mat = (albedo: RGB, spec = 0): FigMat => ({ albedo, spec });
export const stripes = (a: RGB, b: RGB, every = 3): FigMat => ({ albedo: (_x, y) => (y % every === 0 ? a : b) });
export const checks = (a: RGB, b: RGB, size = 2): FigMat => ({ albedo: (x, y) => ((Math.floor(x / size) + Math.floor(y / size)) % 2 ? a : b) });

export const INK: FigMat = mat([0.05, 0.04, 0.06]);
export const WHITE: FigMat = mat([0.96, 0.96, 0.92]);
export const MOUTH: FigMat = mat([0.4, 0.12, 0.1]);
export const GOLD: FigMat = mat([0.95, 0.75, 0.3], 1.2);
export const STEEL: FigMat = mat([0.7, 0.72, 0.78], 1.3);

export interface Look {
  /** Canvas size and the y of the soles. */
  w: number; h: number; ground: number;
  skin: RGB;
  hair?: FigMat;
  hairStyle?: 'short' | 'bald' | 'long' | 'bun' | 'curly' | 'none';
  /** Torso material, half-width and half-height; `belly` pushes the waist out. */
  body: FigMat; bodyW: number; bodyH: number; belly?: number;
  legs: FigMat; shoes: FigMat;
  /** Leg length (hip to sole). */
  legLen?: number;
  /** Sleeves (default: the body material). */
  sleeves?: FigMat;
  arms?: 'down' | 'crossed' | 'hips' | 'behind' | 'none';
  /** Skirt or long coat from the waist, down to this many pixels above the ground. */
  skirt?: { m: FigMat; hem: number; flare: number };
  headR?: number;
  /** Extra drawing: hats, beards, props, held items. */
  over?: (f: Figure, a: Anchors, s: PoseState) => void;
  /** Drawn before the arms (belts, aprons, collars). */
  under?: (f: Figure, a: Anchors, s: PoseState) => void;
}

/** Key points of a drawn figure, for costume hooks. */
export interface Anchors { cx: number; hipY: number; chestY: number; shoulderY: number; headY: number; headR: number; handL: [number, number]; handR: [number, number] }
export interface PoseState { breath: number; blink: boolean; talk: boolean; t: number; frame: number }

export function poseState(p: Pose): PoseState {
  return {
    breath: Math.sin(p.time * 2.2) > 0.3 ? 1 : 0,
    blink: Math.floor(p.time * 8) % 41 === 0,
    talk: p.talking && p.talkFrame % 2 === 1,
    t: p.time,
    frame: 0,
  };
}

export function drawPerson(L: Look, s: PoseState, mirror = false): Figure {
  const f = new Figure(L.w, L.h, mirror);
  const cx = L.w / 2;
  const legLen = L.legLen ?? 20;
  const hipY = L.ground - legLen;
  const skin = mat(L.skin), skinDark = mat([L.skin[0] * 0.75, L.skin[1] * 0.68, L.skin[2] * 0.68]);
  // Legs and shoes.
  for (const d of [-1, 1]) {
    const lx = cx + d * Math.max(2.2, L.bodyW * 0.4);
    f.capsule(lx, hipY, lx + d * 0.3, L.ground - 3, 2.6, 2.1, L.legs);
    f.blob(lx + d * 0.8, L.ground - 1.8, 3, 1.9, L.shoes);
  }
  if (L.skirt) {
    const top = hipY - 2, bot = L.ground - L.skirt.hem;
    for (let y = top; y <= bot; y += 1) {
      const k = (y - top) / Math.max(1, bot - top);
      f.capsule(cx - L.bodyW * 0.9 - k * L.skirt.flare, y, cx + L.bodyW * 0.9 + k * L.skirt.flare, y, 0.9, 0.9, L.skirt.m);
    }
  }
  // Torso.
  const chestY = hipY - L.bodyH + 1 - s.breath * 0.4;
  f.blob(cx, chestY, L.bodyW, L.bodyH + s.breath * 0.2, L.body, 2.4);
  if (L.belly) f.blob(cx, hipY - L.bodyH * 0.45, L.bodyW + L.belly, L.bodyH * 0.6, L.body, 2.2);
  const shoulderY = chestY - L.bodyH * 0.75;
  const headR = L.headR ?? 5;
  const headY = shoulderY - headR - 2.5;
  const a: Anchors = { cx, hipY, chestY, shoulderY, headY, headR, handL: [cx - L.bodyW - 2, hipY - 2], handR: [cx + L.bodyW + 2, hipY - 2] };
  L.under?.(f, a, s);
  // Arms.
  const sleeve = L.sleeves ?? L.body;
  const arms = L.arms ?? 'down';
  const sx = L.bodyW - 0.5;
  if (arms === 'down') {
    for (const d of [-1, 1]) {
      const hx = cx + d * (sx + 2), hy = hipY - 1;
      f.capsule(cx + d * sx, shoulderY + 1.5, cx + d * (sx + 1.6), shoulderY + 8, 2.3, 2, sleeve);
      f.capsule(cx + d * (sx + 1.6), shoulderY + 8, hx, hy - 1, 2, 1.8, sleeve);
      f.blob(hx, hy, 1.9, 2.1, skin);
      if (d < 0) a.handL = [hx, hy]; else a.handR = [hx, hy];
    }
  } else if (arms === 'hips') {
    for (const d of [-1, 1]) {
      const ex = cx + d * (sx + 5), ey = shoulderY + 7;
      f.capsule(cx + d * sx, shoulderY + 1.5, ex, ey, 2.3, 2, sleeve);
      f.capsule(ex, ey, cx + d * (L.bodyW - 0.5), hipY - 3, 2, 1.8, sleeve);
      f.blob(cx + d * (L.bodyW - 0.2), hipY - 3, 1.8, 2, skin);
    }
  } else if (arms === 'crossed') {
    for (const d of [-1, 1]) f.capsule(cx + d * sx, shoulderY + 1.5, cx + d * (sx + 0.8), shoulderY + 8, 2.3, 2.1, sleeve);
    f.capsule(cx - sx - 1, shoulderY + 8, cx + sx - 2, shoulderY + 6, 2.1, 2, sleeve);
    f.capsule(cx + sx + 1, shoulderY + 9, cx - sx + 2, shoulderY + 7.5, 2.2, 2, sleeve);
    f.blob(cx + sx - 2, shoulderY + 6, 1.7, 1.7, skinDark); f.blob(cx - sx + 2, shoulderY + 7.5, 1.7, 1.7, skin);
  } else if (arms === 'behind') {
    for (const d of [-1, 1]) f.capsule(cx + d * sx, shoulderY + 1.5, cx + d * (sx - 0.5), shoulderY + 9, 2.3, 2, sleeve);
  }
  // Neck and head.
  f.capsule(cx, shoulderY - 2.5, cx, shoulderY + 0.5, 1.9, 2.1, skin);
  f.blob(cx, headY, headR, headR + 0.6, skin);
  f.blob(cx - headR, headY + 0.4, 1.1, 1.6, skinDark); f.blob(cx + headR, headY + 0.4, 1.1, 1.6, skinDark);
  const hs = L.hairStyle ?? 'short';
  const hair = L.hair ?? mat([0.25, 0.15, 0.08]);
  if (hs === 'short' || hs === 'curly') f.blob(cx, headY - headR * 0.55, headR + 0.4, headR * 0.65, hair, hs === 'curly' ? 1.6 : 2, (_x, y) => y < headY - headR * 0.25);
  if (hs === 'long') {
    f.blob(cx, headY - headR * 0.5, headR + 0.6, headR * 0.7, hair, 2, (_x, y) => y < headY - headR * 0.2);
    for (const d of [-1, 1]) f.capsule(cx + d * (headR + 0.2), headY - 1, cx + d * (headR + 0.8), headY + headR + 4, 1.4, 1.6, hair);
  }
  if (hs === 'bun') {
    f.blob(cx, headY - headR * 0.55, headR + 0.4, headR * 0.65, hair, 2, (_x, y) => y < headY - headR * 0.25);
    f.blob(cx, headY - headR - 1.5, 2.6, 2.2, hair);
  }
  const ey = headY - 0.3;
  if (s.blink) { f.capsule(cx - 2.8, ey, cx - 1.4, ey, 0.5, 0.5, skinDark); f.capsule(cx + 1.4, ey, cx + 2.8, ey, 0.5, 0.5, skinDark); }
  else { f.dot(cx - 2, ey, INK); f.dot(cx + 2, ey, INK); f.dot(cx - 2.6, ey, WHITE); f.dot(cx + 2.6, ey, WHITE); }
  f.capsule(cx, ey + 0.5, cx, ey + 2.2, 0.8, 1.1, skin);
  const my = headY + headR * 0.6;
  if (s.talk) f.capsule(cx - 0.8, my, cx + 0.8, my + 0.6, 0.7, 0.7, INK);
  else f.capsule(cx - 1.3, my, cx + 1.3, my, 0.45, 0.45, MOUTH);
  L.over?.(f, a, s);
  return f;
}

/** Make an Actor from a look; `extraKey` lets animated costumes vary per frame. */
export function personActor(
  id: string, x: number, y: number, textColor: string, look: Look | ((s: PoseState) => Look),
  opts: { mirror?: boolean; extraKey?: (s: PoseState) => string } = {},
): Actor {
  const cache = new SpriteCache(80);
  const sprite = (p: Pose, env: Env = DEFAULT_ENV) => {
    const s = poseState(p);
    const mirror = opts.mirror ?? p.facing === 'left';
    const key = `${s.breath}${s.blink}${s.talk}${mirror}${opts.extraKey?.(s) ?? ''}|${envKey(env)}`;
    return cache.get(key, () => drawPerson(typeof look === 'function' ? look(s) : look, s, mirror).render(env));
  };
  const L0 = typeof look === 'function' ? look(poseState({ facing: 'down', walking: false, frame: 0, talking: false, talkFrame: 0, time: 0 })) : look;
  const a = new Actor(id, x, y, sprite, { textColor, height: L0.ground - 4 });
  a.facing = 'down';
  return a;
}
