import { Figure, type FigMat, type Env } from '../../engine/figure';
import type { RGB } from '../../engine/light';

/**
 * Gaspard Lacrevette in a heroic pose, about three times his in-game size,
 * for the title screen and the end credits. Same costume as the in-game hero:
 * marinière, wine-red waistcoat, navy trousers, brown boots, black tricorn,
 * with Alexandrin on his shoulder and the Master's rapier raised to the moon.
 */
const M = {
  skin: { albedo: [0.98, 0.7, 0.52] as RGB },
  skinDark: { albedo: [0.72, 0.45, 0.33] as RGB },
  hair: { albedo: [0.3, 0.17, 0.09] as RGB },
  shirt: { albedo: (_x: number, y: number): RGB => (y % 5 < 2 ? [0.13, 0.19, 0.48] : [0.92, 0.9, 0.86]) },
  vest: { albedo: [0.52, 0.11, 0.14] as RGB },
  gold: { albedo: [0.92, 0.72, 0.3] as RGB, spec: 1.2 },
  pants: { albedo: [0.2, 0.23, 0.4] as RGB },
  boot: { albedo: [0.4, 0.24, 0.12] as RGB, spec: 0.35 },
  cuff: { albedo: [0.5, 0.32, 0.17] as RGB },
  belt: { albedo: [0.25, 0.14, 0.07] as RGB, spec: 0.3 },
  hat: { albedo: [0.13, 0.11, 0.15] as RGB, spec: 0.3 },
  white: { albedo: [0.97, 0.97, 0.93] as RGB },
  pupil: { albedo: [0.06, 0.05, 0.08] as RGB },
  mouth: { albedo: [0.4, 0.1, 0.1] as RGB },
  steel: { albedo: [0.82, 0.85, 0.92] as RGB, spec: 2 },
  red: { albedo: [0.88, 0.16, 0.12] as RGB, spec: 0.4 },
  green: { albedo: [0.2, 0.62, 0.3] as RGB, spec: 0.3 },
  blue: { albedo: [0.2, 0.4, 0.85] as RGB },
  beak: { albedo: [0.92, 0.88, 0.75] as RGB, spec: 0.6 },
} satisfies Record<string, FigMat>;

export const BIG_W = 112, BIG_H = 158;
/** Where the front foot rests (figure coordinates), so the scene can put a rock under it. */
export const BIG_FOOT = { x: 80, y: 141 };
/** Tip of the sword, for the glint. */
export const BIG_TIP = { x: 109, y: 3 };

export function gaspardBig(env: Env, blink = false, talk = false): HTMLCanvasElement {
  const f = new Figure(BIG_W, BIG_H);
  // Ponytail and back hair, behind everything.
  f.capsule(42, 46, 33, 62, 3, 1.6, M.hair);
  f.blob(45, 44, 8.5, 9, M.hair);
  // Back leg (straight), standing on the ground.
  f.capsule(44, 104, 41, 128, 5.2, 4.4, M.pants);
  f.capsule(41, 128, 39, 148, 4.8, 4, M.boot);
  f.blob(41, 129, 5.6, 2.6, M.cuff);
  f.blob(44, 152, 7.5, 3.6, M.boot);
  // Front leg, raised onto the rock.
  f.capsule(57, 103, 73, 114, 5.6, 4.6, M.pants);
  f.capsule(73, 114, 75, 134, 4.8, 4, M.boot);
  f.blob(73, 116, 5.6, 2.8, M.cuff);
  f.blob(80, 138, 7.5, 3.4, M.boot);
  // Hips and belt.
  f.blob(50, 101, 12.5, 7, M.pants);
  // Torso: striped shirt, open waistcoat with gold piping.
  f.blob(50, 79, 13, 18, M.shirt);
  f.blob(45, 79, 12, 18, M.vest, 2, (x) => x < 44);
  f.blob(55, 79, 12, 18, M.vest, 2, (x) => x > 57);
  f.capsule(44, 63, 42, 95, 0.9, 0.9, M.gold);
  f.capsule(57, 63, 59, 95, 0.9, 0.9, M.gold);
  for (const y of [70, 78, 86]) { f.dot(42, y, M.gold); f.dot(60, y, M.gold); }
  f.capsule(37, 96, 63, 96, 2.8, 2.8, M.belt);
  f.blob(50, 96, 3.4, 3, M.gold, 3);
  f.dot(50, 96, M.belt);
  // Hand on the hip.
  f.capsule(38, 66, 29, 82, 4.6, 3.8, M.shirt);
  f.capsule(29, 82, 38, 94, 3.8, 3.2, M.shirt);
  f.blob(39, 94, 3.4, 3.2, M.skin);
  // Neck and head (three-quarter, looking up towards the blade).
  f.capsule(50, 55, 50, 62, 4.4, 5, M.skin);
  f.blob(51, 45, 10, 10.8, M.skin);
  f.blob(42, 47, 2.4, 3.4, M.skinDark);
  f.blob(61.5, 49, 2.4, 2.8, M.skin); // nose
  if (blink) {
    f.capsule(51, 44, 54, 44, 0.6, 0.6, M.skinDark); f.capsule(57, 44, 60, 44, 0.6, 0.6, M.skinDark);
  } else {
    f.blob(53, 43.5, 1.9, 2.2, M.white); f.blob(58.5, 43.5, 1.7, 2.1, M.white);
    f.dot(54, 43, M.pupil); f.dot(59, 43, M.pupil);
  }
  f.capsule(50.5, 39.5, 55, 38.8, 0.7, 0.7, M.hair); f.capsule(57, 38.8, 61, 39.6, 0.7, 0.7, M.hair); // brows
  if (talk) f.blob(56, 54, 2.6, 1.8, M.mouth);
  else {
    f.capsule(52, 53.5, 59, 52.5, 0.9, 0.9, M.mouth); // confident grin
    f.capsule(53, 53.3, 58, 52.6, 0.45, 0.45, M.white);
  }
  f.capsule(44, 38, 49, 36, 2, 1.4, M.hair); // fringe under the hat
  // Tricorn.
  f.blob(51, 32, 11.5, 6.5, M.hat, 2, (_x, y) => y < 35);
  f.capsule(36, 36.5, 66, 35, 2.8, 2.8, M.hat);
  f.capsule(36, 36.5, 32, 28, 2.4, 1.6, M.hat);
  f.capsule(66, 35, 70, 27, 2.4, 1.6, M.hat);
  for (let x = 38; x < 66; x += 3) f.dot(x, 34.4 - (x - 38) * 0.05, M.gold);
  f.blob(51, 29, 2.2, 2, M.white); f.dot(50, 29, M.pupil); f.dot(52, 29, M.pupil); // little skull badge
  // Sword arm, raised.
  f.capsule(61, 65, 72, 51, 4.6, 3.8, M.shirt);
  f.capsule(72, 51, 80, 36, 3.8, 3.2, M.shirt);
  // The rapier: blade to the moon, golden swept hilt.
  f.capsule(83, 31, BIG_TIP.x, BIG_TIP.y, 1.7, 0.6, M.steel);
  f.capsule(76, 37, 88, 27, 1.2, 1.2, M.gold);
  f.capsule(80, 38, 86, 36, 0.8, 0.8, M.gold);
  f.blob(81, 34, 3.6, 3.6, M.skin);
  f.blob(78.5, 37.5, 1.6, 1.6, M.gold);
  // Alexandrin on the shoulder.
  f.capsule(33, 64, 28, 78, 2.2, 1, M.blue);
  f.blob(35, 58, 4.6, 6.4, M.red);
  f.blob(33.5, 59, 3, 5, M.green);
  f.blob(37, 50.5, 3.8, 3.8, M.red);
  f.blob(40.5, 51.5, 1.8, 2.2, M.beak);
  f.dot(38, 49.5, M.white); f.dot(38.5, 49.5, M.pupil);
  return f.render(env);
}
