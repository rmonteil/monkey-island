import { LitCanvas } from '../../../engine/light';
import { envFrom } from '../../../engine/envs';
import { W, H, K, rgb, mix, pillow, noise, fbm, grain, clamp01, woodAt, planks } from '../../art/kit';
import type { RGB } from '../../art/kit';

/** Interiors of Fort-Paperasse: dull green walls, chequered tiles, tall windows, files everywhere. */
export const FORT_WALL = rgb('#7a8a78'), FORT_WALL_DARK = rgb('#4e5a4e');

export function fortLights(p: LitCanvas, windows: number[], lamps: number[] = []): void {
  p.ambient = [0.22, 0.23, 0.26];
  p.lights = [
    ...windows.map((x) => ({ x, y: 24, z: 40, color: [1.1, 1.08, 1.0] as RGB, radius: 170 })),
    ...lamps.map((x) => ({ x, y: 30, z: 20, color: [0.9, 0.75, 0.45] as RGB, radius: 90 })),
    { dir: [0, -0.3, 0.95], z: 0, color: [0.12, 0.12, 0.12] },
  ];
}

export function fortEnv(windows: number[], lamps: number[] = []) {
  return (x: number, y: number) => envFrom(x, y, [0.25, 0.26, 0.28], [{ dir: [0, -0.3, 0.95], color: [0.15, 0.15, 0.15] }], [
    ...windows.map((wx) => ({ x: wx, y: 24, z: 40, color: [1.1, 1.08, 1.0] as RGB, radius: 190 })),
    ...lamps.map((lx) => ({ x: lx, y: 30, z: 20, color: [0.9, 0.75, 0.45] as RGB, radius: 100 })),
  ]);
}

/** Painted wall with a dark wainscot, from `top` down to the floor line. */
export function fortWall(p: LitCanvas, top: number, floor: number, seed: number): void {
  p.rect(0, top, W, floor - top, {
    albedo: (x, y) => mix(FORT_WALL, FORT_WALL_DARK, clamp01(fbm(x / 18, y / 18, seed) - 0.25 + (y - top) / 300)),
    h: (x, y) => fbm(x / 4, y / 4, seed + 1),
  });
  planks(p, 0, floor - 22, W, 22, 9, true, rgb('#5a3e2a'), seed + 2, 3);
  p.rect(0, floor - 24, W, 2, { albedo: K.timber, h: 4 });
}

/** Chequered tiles in true perspective: columns converge on one vanishing point, rows deepen towards the viewer. */
export function tiles(p: LitCanvas, top: number, seed: number): void {
  const vx = W / 2, vy = top - 90, light = rgb('#a8a296'), dark = rgb('#3e3c44');
  p.rect(0, top, W, H - top, {
    albedo: (x, y) => {
      const d = (y - vy) / (top - vy); // 1 at the back, grows towards the viewer
      const u = (x - vx) / d / 14; // column index on the floor plane
      const v = 1200 / (y - vy); // depth on the floor plane
      const k = (Math.floor(u) + Math.floor(v)) & 1;
      const c = k ? light : dark;
      const grout = Math.abs(u - Math.round(u)) < 0.05 || Math.abs(v - Math.round(v)) < 0.06;
      return mix(grout ? mix(c, rgb('#5a564e'), 0.5) : c, rgb('#6a6458'), noise(x / 8, y / 4, seed) * 0.08);
    },
    h: (x, y) => noise(x / 6, y / 3, seed + 1) * 0.1,
    spec: 0.35,
  });
}

/** A tall window with daylight. */
export function tallWindow(p: LitCanvas, x: number, y: number, w: number, h: number): void {
  p.rect(x - 3, y - 3, w + 6, h + 6, { albedo: rgb('#3a3a3e'), h: 5 });
  p.rect(x, y, w, h, {
    unlit: true,
    albedo: (xx, yy) => ((xx - x) % 8 === 7 || (yy - y) % 10 === 9 ? rgb('#3a3a3e') : mix(rgb('#c8e0f0'), rgb('#8ab0d0'), (yy - y) / h)),
  });
}

/** Stacks of files on a shelf or the floor. */
export function filePile(p: LitCanvas, x: number, bottom: number, w: number, h: number, seed: number): void {
  const cols = [rgb('#c8b070'), rgb('#a8584a'), rgb('#6a7a9a'), rgb('#d8d0b8'), rgb('#7a9a6a')];
  for (let y = bottom, r = 0; y > bottom - h; r++) {
    const t = 2 + Math.floor(grain(r, 0, seed) * 3), off = Math.floor((grain(r, 1, seed) - 0.5) * 4);
    const c = cols[Math.floor(grain(r, 2, seed) * cols.length)];
    p.rect(x + off, y - t, w, t, { albedo: (_xx, yy) => (yy === y - t ? mix(c, K.white, 0.3) : c), h: 6 });
    y -= t;
  }
}

/** A plain office door with a brass plate. */
export function officeDoor(p: LitCanvas, x: number, y: number, w: number, h: number, seed: number): void {
  p.rect(x - 3, y - 3, w + 6, h + 3, { albedo: K.timber, h: 4 });
  p.rect(x, y, w, h, { albedo: (xx, yy) => woodAt(xx, yy, seed, rgb('#6a4a30'), true), h: (xx, yy) => pillow(x + 3, y + 3, w - 6, h / 2 - 4, 2, 3)(xx, yy) + pillow(x + 3, y + h / 2 + 1, w - 6, h / 2 - 4, 2, 3)(xx, yy) });
  p.rect(x + 4, y + 8, w - 8, 6, { albedo: K.brass, h: 5, spec: 1.2 });
  p.ellipse(x + w - 5, y + h / 2 + 2, 1.5, 1.5, { albedo: K.brass, h: 5, spec: 1.2 });
}

export { W, H };
