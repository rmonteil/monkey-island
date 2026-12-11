import { LitCanvas, type Light } from '../../../engine/light';
import { envFrom } from '../../../engine/envs';
import { W, rgb, mix, pillow, cylX, noise, fbm, grain, clamp01 } from '../../art/kit';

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
    albedo: (xx, yy) => {
      const band = Math.floor((xx + yy * 0.6) / 14) % 2;
      const tuft = noise(xx / 7, yy / 4, seed) > 0.62;
      return band ? (tuft ? rgb('#3e8432') : rgb('#4a9a3a')) : (tuft ? rgb('#4e9e40') : rgb('#5cb04a'));
    },
    h: (xx, yy) => noise(xx / 5, yy / 3, seed + 1) * 0.5,
  });
}

/** A palm tree trimmed into a perfect cube. */
export function squarePalm(p: LitCanvas, x: number, base: number, h: number, seed: number): void {
  for (let i = 0; i < h; i++) p.rect(x - 2, base - i, 5, 1, { albedo: i % 3 === 0 ? rgb('#5a4028') : rgb('#8a6a42'), h: cylX(x - 2, 5, 4) });
  const s = 22, tx = x - s / 2, ty = base - h - s + 2;
  p.rect(tx, ty, s, s, {
    albedo: (xx, yy) => {
      const right = xx > tx + s * 0.62, top = yy < ty + 4;
      let c = mix(rgb('#3a7a32'), rgb('#5aa04a'), clamp01(noise(xx / 5, yy / 5, seed) * 0.5 + 0.3));
      if (right) c = mix(c, rgb('#1a3a1a'), 0.4);
      if (top) c = mix(c, rgb('#8ac86a'), 0.45);
      return c;
    },
    h: (xx, yy) => pillow(tx, ty, s, s, 3, 10)(xx, yy) + noise(xx / 4, yy / 4, seed + 1) * 0.6,
  });
}

/** Fort-Paperasse on the horizon or up close: stacked grey binders with ring-shaped towers. */
export function fortress(p: LitCanvas, x0: number, x1: number, top: number, bottom: number, seed: number): void {
  const light = rgb('#a8987e'), dark = rgb('#6a5e50');
  // Ashlar wall: staggered courses of warm grey stone.
  p.rect(x0, top, x1 - x0, bottom - top, {
    albedo: (x, y) => {
      const row = Math.floor((y - top) / 6), col = Math.floor((x - x0 + (row % 2) * 7) / 14);
      let c = mix(light, dark, grain(col, row, seed) * 0.35 + fbm(x / 14, y / 10, seed) * 0.25 + (y - top) / (bottom - top) * 0.2);
      if ((y - top) % 6 === 5 || (x - x0 + (row % 2) * 7) % 14 === 0) c = mix(c, rgb('#3a3028'), 0.55);
      return c;
    },
    h: (x, y) => ((y - top) % 6 === 5 ? 3 : 6) + ((x - x0 + (Math.floor((y - top) / 6) % 2) * 7) % 14 === 0 ? -2 : 0),
  });
  // Crenellations along the top, and arrow slits.
  for (let x = x0; x < x1 - 4; x += 10) p.rect(x, top - 6, 6, 6, { albedo: (xx, yy) => mix(light, dark, fbm(xx / 6, yy / 6, seed + 1) * 0.4), h: 8 });
  for (let x = x0 + 10; x < x1 - 8; x += 26) p.rect(x, top + 12, 2, 8, { albedo: rgb('#1a1410'), h: 1 });
  // Round towers at both ends, with a binder ring on top (the Compagnie's crest).
  for (const tx of [x0 + 2, x1 - 18]) {
    p.rect(tx, top - 18, 16, bottom - top + 18, { albedo: (xx, yy) => mix(light, dark, clamp01(fbm(xx / 8, yy / 8, seed + 2) * 0.4 + (yy % 6 === 5 ? 0.3 : 0))), h: cylX(tx, 16, 10) });
    for (let x = tx; x < tx + 16; x += 6) p.rect(x, top - 24, 4, 6, { albedo: light, h: 11 });
    p.ellipse(tx + 8, top - 28, 4, 2, { albedo: rgb('#c8c8d0'), h: 12, spec: 1.2 });
  }
}

export { W };
