import { Actor, type Pose } from '../engine/actor';
import { Figure, SpriteCache, envKey, DEFAULT_ENV, type Env, type FigMat } from '../engine/figure';
import type { RGB } from '../engine/light';

/**
 * Gaspard Lacrevette: marinière, wine-red waistcoat, navy trousers, boots,
 * a red polka-dot bandana (or the tricorn once he finds it).
 * Built from lit volumes, with a 6-step walk cycle driven by leg kinematics.
 */
const W = 30, H = 58, GROUND = 56;
let hat = false;

export function setHeroHat(on: boolean): void {
  hat = on;
}

const M = {
  skin: { albedo: [0.98, 0.7, 0.52] as RGB },
  skinDark: { albedo: [0.7, 0.44, 0.32] as RGB },
  hair: { albedo: [0.3, 0.17, 0.09] as RGB },
  shirt: { albedo: (_x: number, y: number): RGB => (y % 3 === 0 ? [0.13, 0.19, 0.48] : [0.92, 0.9, 0.86]) },
  vest: { albedo: [0.52, 0.11, 0.14] as RGB },
  vestEdge: { albedo: [0.75, 0.55, 0.25] as RGB, spec: 0.5 },
  pants: { albedo: [0.2, 0.23, 0.4] as RGB },
  boot: { albedo: [0.38, 0.23, 0.12] as RGB, spec: 0.25 },
  bootCuff: { albedo: [0.48, 0.31, 0.17] as RGB },
  belt: { albedo: [0.25, 0.14, 0.07] as RGB },
  brass: { albedo: [0.9, 0.7, 0.3] as RGB, spec: 1.2 },
  bandana: { albedo: (x: number, y: number): RGB => ((x * 3 + y * 5) % 11 === 0 && y % 2 === 0 ? [0.95, 0.9, 0.85] : [0.82, 0.15, 0.14]) },
  hat: { albedo: [0.13, 0.11, 0.15] as RGB, spec: 0.2 },
  gold: { albedo: [0.9, 0.7, 0.3] as RGB, spec: 1 },
  white: { albedo: [0.96, 0.96, 0.92] as RGB },
  pupil: { albedo: [0.06, 0.05, 0.08] as RGB },
  mouth: { albedo: [0.38, 0.1, 0.1] as RGB },
} satisfies Record<string, FigMat>;

const rad = (d: number) => (d * Math.PI) / 180;

interface Leg { hip: [number, number]; knee: [number, number]; ankle: [number, number] }

/** Two-bone leg: thigh angle a and knee bend (both in degrees, + = forward). */
function leg(hx: number, hy: number, a: number, bend: number): Leg {
  const T = 9.5, S = 9.5;
  const kx = hx + Math.sin(rad(a)) * T, ky = hy + Math.cos(rad(a)) * T;
  const b = a - bend;
  return { hip: [hx, hy], knee: [kx, ky], ankle: [kx + Math.sin(rad(b)) * S, ky + Math.cos(rad(b)) * S] };
}

function drawLeg(f: Figure, l: Leg, dark: boolean): void {
  const pants: FigMat = dark ? { albedo: [0.15, 0.17, 0.3] } : M.pants;
  const mx = (l.knee[0] + l.ankle[0]) / 2, my = (l.knee[1] + l.ankle[1]) / 2;
  f.capsule(l.hip[0], l.hip[1], l.knee[0], l.knee[1], 2.7, 2.3, pants);
  f.capsule(l.knee[0], l.knee[1], mx, my, 2.3, 2.1, pants);
  f.capsule(mx, my, l.ankle[0], l.ankle[1] - 1, 2, 1.9, M.boot);
  f.capsule(mx - 0.3, my, mx + 0.3, my, 2.3, 2.3, M.bootCuff);
  f.capsule(l.ankle[0] - 0.5, l.ankle[1], l.ankle[0] + 3.5, l.ankle[1] + 0.6, 2, 1.6, M.boot);
}

function drawArm(f: Figure, sx: number, sy: number, a: number, bend: number, dark: boolean): void {
  const ex = sx + Math.sin(rad(a)) * 7.5, ey = sy + Math.cos(rad(a)) * 7.5;
  const b = a + bend;
  const hx = ex + Math.sin(rad(b)) * 6.5, hy = ey + Math.cos(rad(b)) * 6.5;
  const shirt: FigMat = dark ? { albedo: (_x, y) => (y % 3 === 0 ? [0.1, 0.14, 0.36] : [0.7, 0.68, 0.66]) } : M.shirt;
  f.capsule(sx, sy, ex, ey, 2.3, 2, shirt);
  f.capsule(ex, ey, hx, hy, 2, 1.7, shirt);
  f.blob(hx + Math.sin(rad(b)) * 1.2, hy + Math.cos(rad(b)) * 1.2, 1.9, 2, M.skin);
}

function headSide(f: Figure, cx: number, top: number, talk: boolean, blink: boolean, flap: number): void {
  const hy = top + 6;
  f.capsule(cx + 0.5, hy + 4, cx + 0.5, hy + 8, 1.9, 1.9, M.skin); // neck
  f.blob(cx + 0.8, hy, 4.8, 5.8, M.skin);
  f.capsule(cx + 2, hy + 4, cx + 4, hy + 4.6, 1.7, 1.3, M.skin); // jaw and chin
  f.capsule(cx + 5.2, hy - 1, cx + 6.2, hy + 1.2, 0.9, 1, M.skin); // nose
  f.blob(cx - 1.4, hy - 0.8, 3.8, 5, M.hair);
  f.capsule(cx - 3, hy + 2, cx - 4.6, hy + 6, 1.2, 0.8, M.hair);
  f.capsule(cx - 1.3, hy + 3, cx - 1.9, hy + 6.5, 1.1, 0.7, M.hair);
  f.capsule(cx + 1.6, hy - 2, cx + 1.4, hy + 1.5, 0.7, 0.6, M.hair); // sideburn
  f.blob(cx + 0.2, hy + 0.6, 1.2, 1.7, M.skinDark); // ear
  if (blink) f.capsule(cx + 2.8, hy - 0.4, cx + 4.4, hy - 0.4, 0.5, 0.5, M.skinDark);
  else { f.dot(cx + 3, hy - 0.5, M.white); f.dot(cx + 4, hy - 0.5, M.pupil); f.dot(cx + 4, hy + 0.5, M.pupil); }
  f.capsule(cx + 2.6, hy - 2.2, cx + 4.8, hy - 2.5, 0.6, 0.6, M.hair); // eyebrow
  f.dot(cx + 4.6, hy + 1.6, M.skinDark); // nostril shadow
  f.dot(cx + 4, hy + 3, M.mouth);
  if (talk) { f.dot(cx + 3, hy + 3, M.mouth); f.dot(cx + 4, hy + 4, M.mouth); }
  if (hat) {
    f.blob(cx + 0.6, hy - 6, 4.6, 3.6, M.hat, 2, (_x, y) => y < hy - 4);
    f.capsule(cx - 6, hy - 4, cx + 7.5, hy - 4, 1.5, 1.5, M.hat);
    f.capsule(cx - 6, hy - 4, cx - 7.2, hy - 7, 1.2, 1, M.hat);
    f.capsule(cx + 7.5, hy - 4, cx + 8.5, hy - 7, 1.2, 1, M.hat);
    f.capsule(cx - 5.5, hy - 3, cx + 7, hy - 3, 0.6, 0.6, M.gold);
  } else {
    f.blob(cx + 0.8, hy - 3.5, 5.3, 3.5, M.bandana, 2, (_x, y) => y < hy - 2.5);
    f.capsule(cx - 4, hy - 3, cx - 7.5, hy + flap, 1.2, 0.9, M.bandana);
    f.capsule(cx - 4, hy - 3, cx - 7, hy + 2.5 + flap, 1, 0.8, M.bandana);
  }
}

/** Side view, facing right. phase in [0,1) for walking, null when idle. */
function side(mirror: boolean, phase: number | null, talk: boolean, blink: boolean): Figure {
  const f = new Figure(W, H, mirror);
  const cx = 14;
  const th = (phase ?? 0) * Math.PI * 2;
  const walking = phase !== null;
  const aF = walking ? 27 * Math.sin(th) : 5, aB = walking ? 27 * Math.sin(th + Math.PI) : -4;
  const bF = walking ? 6 + 40 * Math.max(0, Math.cos(th)) ** 1.3 : 3;
  const bB = walking ? 6 + 40 * Math.max(0, Math.cos(th + Math.PI)) ** 1.3 : 3;
  // Find the hip height that keeps the lowest foot on the ground.
  const probeF = leg(0, 0, aF, bF), probeB = leg(0, 0, aB, bB);
  const hipY = GROUND - 2 - Math.max(probeF.ankle[1], probeB.ankle[1]);
  const legF = leg(cx - 0.5, hipY, aF, bF), legB = leg(cx - 0.5, hipY, aB, bB);
  const sy = hipY - 14;
  const swing = walking ? -22 * Math.sin(th) : 4;
  drawArm(f, cx - 0.5, sy, -swing, walking ? 18 + 12 * Math.max(0, Math.sin(th)) : 10, true);
  drawLeg(f, legB, true);
  // Torso: shirt in front, waistcoat on the back and side.
  f.blob(cx - 0.5, hipY - 7.5, 4.6, 8, M.shirt, 2.6);
  f.blob(cx - 0.8, hipY - 7.5, 4.6, 8, M.vest, 2.6, (x, y) => x < cx + 0.8 - (y - hipY) * 0.08);
  f.capsule(cx + 0.6, hipY - 15, cx + 1.2, hipY - 2, 0.5, 0.5, M.vestEdge);
  f.capsule(cx - 5, hipY - 1, cx + 4, hipY - 1, 1.2, 1.2, M.belt);
  f.blob(cx + 4, hipY - 1, 1, 1.2, M.brass);
  f.blob(cx - 1, hipY + 1.2, 4.2, 3, M.pants);
  drawLeg(f, legF, false);
  headSide(f, cx, hipY - 28, talk, blink, walking ? Math.round(Math.sin(th * 2)) : 0);
  drawArm(f, cx, sy, swing, walking ? 18 + 12 * Math.max(0, -Math.sin(th)) : 10, false);
  return f;
}

/** Facing the player (front) or walking away (back). */
function frontBack(front: boolean, phase: number | null, talk: boolean, blink: boolean): Figure {
  const f = new Figure(W, H);
  const cx = 15;
  const th = (phase ?? 0) * Math.PI * 2;
  const walking = phase !== null;
  const liftL = walking ? Math.max(0, Math.sin(th)) * 2.5 : 0, liftR = walking ? Math.max(0, -Math.sin(th)) * 2.5 : 0;
  const hipY = GROUND - 21 - (walking ? Math.abs(Math.sin(th)) * 0.6 : 0);
  for (const [hx, lift, dark] of [[cx - 2.6, liftL, false], [cx + 2.6, liftR, true]] as const) {
    const pants: FigMat = dark ? { albedo: [0.17, 0.19, 0.34] } : M.pants;
    f.capsule(hx, hipY, hx, hipY + 9.5 - lift * 0.6, 2.8, 2.4, pants);
    const kneeY = hipY + 9.5 - lift * 0.6, midY = (kneeY + GROUND - 3 - lift) / 2;
    f.capsule(hx, kneeY, hx, midY, 2.4, 2.3, pants);
    f.capsule(hx, midY, hx, GROUND - 3 - lift, 2.1, 2, M.boot);
    f.capsule(hx - 0.2, midY, hx + 0.2, midY, 2.5, 2.5, M.bootCuff);
    f.blob(hx, GROUND - 2.5 - lift, 2.6, 1.8, M.boot);
  }
  f.blob(cx, hipY + 1, 5.5, 2.8, M.pants);
  f.blob(cx, hipY - 7.5, 6.2, 8, M.shirt, 2.6);
  f.blob(cx, hipY - 7.5, 6.2, 8, M.vest, 2.6, (x) => !front || Math.abs(x + 0.5 - cx) > 2.2);
  if (front) for (const ex of [cx - 2.4, cx + 2.4]) f.capsule(ex, hipY - 15, ex, hipY - 2, 0.45, 0.45, M.vestEdge);
  f.capsule(cx - 6, hipY - 1, cx + 6, hipY - 1, 1.2, 1.2, M.belt);
  if (front) f.blob(cx, hipY - 1, 1.3, 1.3, M.brass);
  // Arms swing forward/back, which reads as a small up/down from the front.
  const swing = walking ? Math.sin(th) * 1.5 : 0;
  for (const [sx, s] of [[cx - 6.2, swing], [cx + 6.2, -swing]] as const) {
    const dirx = sx < cx ? -1 : 1;
    f.capsule(sx, hipY - 14, sx + dirx * 0.8, hipY - 7 - s * 0.3, 2.2, 2, M.shirt);
    f.capsule(sx + dirx * 0.8, hipY - 7 - s * 0.3, sx + dirx * 0.6, hipY - 1.5 - s, 2, 1.7, M.shirt);
    f.blob(sx + dirx * 0.6, hipY + 0.2 - s, 1.9, 2, M.skin);
  }
  const hy = hipY - 22;
  f.capsule(cx, hy + 4, cx, hy + 8, 2, 2, M.skin);
  f.blob(cx - 5, hy + 0.5, 1.2, 1.8, M.skinDark);
  f.blob(cx + 5, hy + 0.5, 1.2, 1.8, M.skinDark);
  if (front) {
    f.blob(cx, hy, 5, 5.8, M.skin);
    f.capsule(cx - 4.2, hy - 2, cx - 4.6, hy + 2, 1, 0.7, M.hair);
    f.capsule(cx + 4.2, hy - 2, cx + 4.6, hy + 2, 1, 0.7, M.hair);
    f.capsule(cx - 2, hy - 2.6, cx - 0.5, hy - 1.5, 0.8, 0.6, M.hair); // fringe lock
    if (blink) { f.capsule(cx - 3, hy - 0.3, cx - 1.5, hy - 0.3, 0.5, 0.5, M.skinDark); f.capsule(cx + 1.5, hy - 0.3, cx + 3, hy - 0.3, 0.5, 0.5, M.skinDark); }
    else {
      f.dot(cx - 3, hy - 0.5, M.white); f.dot(cx - 2, hy - 0.5, M.pupil); f.dot(cx - 2, hy + 0.5, M.pupil);
      f.dot(cx + 1, hy - 0.5, M.pupil); f.dot(cx + 1, hy + 0.5, M.pupil); f.dot(cx + 2, hy - 0.5, M.white);
    }
    f.capsule(cx - 3.4, hy - 2.4, cx - 1.4, hy - 2.2, 0.5, 0.5, M.hair);
    f.capsule(cx + 1, hy - 2.2, cx + 3, hy - 2.4, 0.5, 0.5, M.hair);
    f.capsule(cx - 0.2, hy, cx, hy + 1.8, 0.8, 0.9, M.skin); // nose
    f.dot(cx - 1, hy + 1.6, M.skinDark); f.dot(cx + 1, hy + 1.6, M.skinDark);
    f.dot(cx - 1, hy + 3, M.mouth); f.dot(cx, hy + 3, M.mouth);
    if (talk) { f.dot(cx, hy + 4, M.mouth); f.dot(cx - 1, hy + 4, M.mouth); }
  } else {
    f.blob(cx, hy, 5, 5.8, M.hair);
    f.capsule(cx - 2, hy + 3, cx - 2.5, hy + 6.5, 1.2, 0.8, M.hair);
    f.capsule(cx + 2, hy + 3, cx + 2.5, hy + 6.5, 1.2, 0.8, M.hair);
  }
  if (hat) {
    f.blob(cx, hy - 6, 4.8, 3.6, M.hat, 2, (_x, y) => y < hy - 4);
    f.capsule(cx - 7.5, hy - 4.5, cx + 7.5, hy - 4.5, 1.6, 1.6, M.hat);
    f.capsule(cx - 7.5, hy - 4.5, cx - 8.3, hy - 7.5, 1.2, 1, M.hat);
    f.capsule(cx + 7.5, hy - 4.5, cx + 8.3, hy - 7.5, 1.2, 1, M.hat);
    f.capsule(cx - 7, hy - 3.3, cx + 7, hy - 3.3, 0.6, 0.6, M.gold);
    if (front) f.blob(cx, hy - 3, 1.6, 1.4, M.hat);
  } else {
    f.blob(cx, hy - 3.5, 5.5, 3.5, M.bandana, 2, (_x, y) => y < hy - 2.5);
    if (!front) {
      f.capsule(cx, hy - 3, cx - 1, hy + 3, 1.2, 0.9, M.bandana);
      f.capsule(cx, hy - 3, cx + 1.2, hy + 2.5, 1, 0.8, M.bandana);
    }
  }
  return f;
}

const cache = new SpriteCache(400);
const STEPS = 8;

function heroSprite(pose: Pose, env: Env = DEFAULT_ENV): HTMLCanvasElement {
  const step = pose.walking ? pose.frame % STEPS : -1;
  const talk = pose.talking && pose.talkFrame % 2 === 1;
  const blink = !pose.walking && Math.floor(pose.time * 8) % 37 === 0;
  const key = `${pose.facing}|${step}|${talk}|${blink}|${hat}|${envKey(env)}`;
  return cache.get(key, () => {
    const phase = step < 0 ? null : step / STEPS;
    const f = pose.facing === 'right' || pose.facing === 'left'
      ? side(pose.facing === 'left', phase, talk, blink)
      : frontBack(pose.facing === 'down', phase, talk, blink);
    return f.render(env);
  });
}

export function createHero(): Actor {
  const a = new Actor('hero', 60, 130, heroSprite, { textColor: '#ffffff', height: 52 });
  a.speed = 52;
  return a;
}
