import { LitCanvas, type Light } from '../../../engine/light';
import { envFrom } from '../../../engine/envs';
import { W, K, rgb, mix, pillow, cylX, noise, fbm, grain, clamp01 } from '../../art/kit';

/** Shared look of the Île Tamponnée: crisp sun, striped lawns, a fortress shaped like a binder. */
export const PRIM_ENV = (x: number, y: number) => envFrom(x, y, [0.5, 0.52, 0.6], [
  { dir: [-0.35, -0.6, 0.72], color: [1.05, 1.0, 0.88] },
  { dir: [0.5, 0.2, 0.84], color: [0.1, 0.14, 0.2] },
], []);

export function primSun(p: LitCanvas): void {
  p.ambient = [0.5, 0.52, 0.6];
  p.lights = [{ dir: [-0.35, -0.6, 0.72], z: 0, color: [1.2, 1.12, 0.95] }, { dir: [0.5, 0.2, 0.84], z: 0, color: [0.12, 0.16, 0.24] }] as Light[];
}

/** Lawn mown in perfect stripes. */
export function lawn(p: LitCanvas, x: number, y: number, w: number, h: number, seed: number): void {
  p.rect(x, y, w, h, {
    albedo: (xx, yy) => mix(Math.floor((xx + yy * 0.6) / 14) % 2 ? rgb('#4a9a3a') : rgb('#5aae48'), rgb('#3a7a2a'), noise(xx / 2, yy / 2, seed) * 0.25),
    h: (xx, yy) => noise(xx, yy, seed + 1) * 0.8,
  });
}

/** A palm tree trimmed into a perfect cube. */
export function squarePalm(p: LitCanvas, x: number, base: number, h: number, seed: number): void {
  for (let i = 0; i < h; i++) p.rect(x - 2, base - i, 5, 1, { albedo: i % 3 === 0 ? rgb('#5a4028') : rgb('#8a6a42'), h: cylX(x - 2, 5, 4) });
  const s = 22, tx = x - s / 2, ty = base - h - s + 2;
  p.rect(tx, ty, s, s, {
    albedo: (xx, yy) => mix(rgb('#2a6a2a'), rgb('#5aa04a'), clamp01(noise(xx / 1.5, yy / 1.5, seed) * 0.7 + (ty + s - yy) / 60)),
    h: (xx, yy) => pillow(tx, ty, s, s, 3, 10)(xx, yy) + noise(xx, yy, seed + 1) * 1.2,
  });
}

/** Fort-Paperasse on the horizon or up close: stacked grey binders with ring-shaped towers. */
export function fortress(p: LitCanvas, x0: number, x1: number, top: number, bottom: number, seed: number): void {
  const grey = rgb('#9a9aa8'), dark = rgb('#5a5a6a');
  p.rect(x0, top, x1 - x0, bottom - top, {
    albedo: (x, y) => {
      const spine = Math.floor((x - x0) / 18);
      let c = mix(grey, dark, grain(spine, 0, seed) * 0.35 + fbm(x / 9, y / 9, seed) * 0.2);
      if ((x - x0) % 18 === 0) c = dark;
      if (Math.abs(y - (top + (bottom - top) * 0.3)) < 2 && (x - x0) % 18 > 4 && (x - x0) % 18 < 14) c = rgb('#e8e4d8'); // labels
      return c;
    },
    h: (x, y) => pillow(x0 + Math.floor((x - x0) / 18) * 18, top, 18, bottom - top, 2, 8)(x, y),
  });
  // Ring binder towers.
  for (const tx of [x0 + 6, x1 - 14]) {
    p.rect(tx, top - 14, 8, 16, { albedo: K.iron, h: cylX(tx, 8, 8), spec: 1 });
    p.ellipse(tx + 4, top - 14, 4, 2, { albedo: rgb('#c8c8d0'), h: 9, spec: 1.2 });
  }
}

export { W };
