import { LitCanvas, rgb, mix, pillow, dome, cylX, cylY, type RGB, type Material } from '../../engine/light';
import { noise, fbm, grain, glow, clamp01 } from '../../engine/paint';

/**
 * Shared building blocks for the lit backgrounds: wood, planks, stone,
 * cobbles, crates, barrels, sky and sea. Every room composes these with its
 * own lights so that the whole game keeps the same textured VGA look.
 */
export const W = 320, H = 144;
export { rgb, mix, pillow, dome, cylX, cylY, noise, fbm, grain, glow, clamp01 };
export type { RGB, Material };

export const K = {
  wood: rgb('#8a5a34'), woodDark: rgb('#4a2c18'), woodPale: rgb('#b8844e'), timber: rgb('#4a2e1c'),
  stone: rgb('#8c8476'), stoneDark: rgb('#5e584e'), iron: rgb('#4a4650'), rope: rgb('#b8945a'),
  plaster: rgb('#d8c8a0'), plasterDirty: rgb('#9a8a6a'), red: rgb('#a83a2a'), white: rgb('#e0dcd0'),
  paper: rgb('#e8dcb8'), ink: rgb('#1a1420'), brass: rgb('#c89a3a'), sand: rgb('#d8c08a'), leaf: rgb('#3a7a3a'),
};

/** Wood with grain streaks (along x, or along y when vertical). */
export function woodAt(x: number, y: number, seed: number, base: RGB = K.wood, vertical = false): RGB {
  const [a, b] = vertical ? [y, x] : [x, y];
  const streak = noise(a / 40 + seed, b * 1.3, seed);
  const dark = streak > 0.62 ? 0.45 : streak < 0.3 ? 0.15 : 0;
  return mix(mix(base, K.woodDark, dark), K.woodPale, clamp01((noise(a / 9, b + seed, seed + 2) - 0.6) * 1.5));
}

/** Plank wall or floor: planks of width `pw` across (vertical) or down (horizontal). */
export function planks(p: LitCanvas, x: number, y: number, w: number, h: number, pw: number, vertical: boolean, base: RGB = K.wood, seed = 0, top = 2): void {
  p.rect(x, y, w, h, {
    albedo: (xx, yy) => {
      const k = vertical ? Math.floor((xx - x) / pw) : Math.floor((yy - y) / pw);
      const edge = vertical ? (xx - x) % pw === pw - 1 : (yy - y) % pw === pw - 1;
      return edge ? mix(base, rgb('#100806'), 0.8) : woodAt(xx, yy, seed + k * 3, mix(base, K.woodDark, grain(k, 0, seed) * 0.3), vertical);
    },
    h: (xx, yy) => {
      const k = vertical ? Math.floor((xx - x) / pw) : Math.floor((yy - y) / pw);
      return vertical ? pillow(x + k * pw, y, pw - 1, h, 1.2, top)(xx, yy) : pillow(x, y + k * pw, w, pw - 1, 1.2, top)(xx, yy);
    },
  });
}

/** Wall of rounded stones (or bricks when `brick`). */
export function stones(p: LitCanvas, x0: number, y0: number, x1: number, y1: number, rowH: number, seed: number, a: RGB = K.stoneDark, b: RGB = K.stone, depth = 3): void {
  for (let y = y0, r = 0; y < y1; y += rowH, r++) {
    for (let x = x0 - ((r * 5) % 11), k = 0; x < x1; k++) {
      const w = rowH + 3 + Math.floor(grain(k, r, seed) * rowH);
      const xs = x, ys = y, t = grain(k, r, seed + 1);
      p.fill(Math.max(x0, xs), ys, Math.min(x1, xs + w - 1), Math.min(y1, ys + rowH - 1), () => true, {
        albedo: (xx, yy) => mix(a, b, clamp01(t * 0.6 + noise(xx / 2, yy / 2, seed + 2) * 0.4)),
        h: pillow(xs, ys, w - 1, rowH - 1, 2, depth),
      });
      x += w;
    }
  }
}

/** Rows of cobbles growing towards the viewer. */
export function cobbles(p: LitCanvas, y0: number, seed: number, palette: RGB[] = [rgb('#8a8478'), rgb('#7a7a82'), rgb('#958a78'), rgb('#727078')]): void {
  for (let y = y0, r = 0; y < H; r++) {
    const rh = 4 + Math.floor(r * 0.8);
    let x = -Math.floor(grain(r, 1, seed) * rh * 2);
    for (let k = 0; x < W; k++) {
      const w = Math.round(rh * (1.3 + grain(k, r, seed + 1) * 1.1));
      const x0 = x, yy0 = y, col = palette[Math.floor(grain(k, r, seed + 2) * palette.length)];
      p.rect(x0, yy0, w, rh, { albedo: rgb('#1e1a14'), h: -1 });
      const cx = x0 + w / 2 - 0.5, cy = yy0 + rh / 2 - 0.5, ax = w / 2 - 0.3, ay = rh / 2 - 0.3;
      const se = (xx: number, yy: number) => Math.abs((xx - cx) / ax) ** 2.6 + Math.abs((yy - cy) / ay) ** 2.6;
      p.fill(x0, yy0, x0 + w, yy0 + rh, (xx, yy) => se(xx - 0.5, yy - 0.5) <= 1, {
        albedo: (xx, yy) => mix(col, rgb('#4a464e'), clamp01((noise(xx / 2.5, yy / 2.5, seed + 3 + k) - 0.45) * 0.9)),
        h: (xx, yy) => rh * 0.6 * Math.sqrt(Math.max(0, 1 - se(xx, yy))),
      });
      x += w;
    }
    y += rh;
  }
}

export function crate(p: LitCanvas, x0: number, y0: number, s: number, seed = 0): void {
  p.rect(x0, y0, s, s, { albedo: (x, y) => woodAt(x, y / 2, x0 + seed), h: (x, y) => 4 + pillow(x0, y0 + Math.floor((y - y0) / 6) * 6, s, 6, 1, 1)(x, y) });
  const fr: Material = { albedo: (x, y) => woodAt(x, y, x0 + 1 + seed, K.woodPale), h: 7 };
  p.rect(x0, y0, s, 3, fr); p.rect(x0, y0 + s - 3, s, 3, fr); p.rect(x0, y0, 3, s, fr); p.rect(x0 + s - 3, y0, 3, s, fr);
  p.line(x0 + 3, y0 + s - 4, x0 + s - 4, y0 + 3, fr, 2);
  for (const [nx, ny] of [[1, 1], [s - 2, 1], [1, s - 2], [s - 2, s - 2]]) p.put(x0 + nx, y0 + ny, { albedo: K.iron, h: 8, spec: 1 });
}

export function barrel(p: LitCanvas, bx: number, top: number, bw: number, bh: number, seed = 95): void {
  p.fill(bx, top, bx + bw, top + bh, (x, y) => { const b = Math.sin(((y - top) / bh) * Math.PI) * 2; return x >= bx + 2 - b && x < bx + bw - 2 + b; }, {
    albedo: (x, y) => ((x - bx) % 5 === 0 ? rgb('#2a180c') : woodAt(x, y / 3, seed)),
    h: (x, y) => cylX(bx - 2, bw + 4, 10)(x) + Math.sin(((y - top) / bh) * Math.PI) * 2,
  });
  for (const hy of [top + 4, top + bh / 2 - 1, top + bh - 5]) p.rect(bx, Math.round(hy), bw, 2, { albedo: K.iron, h: (x) => cylX(bx - 2, bw + 4, 10)(x) + 2.5, spec: 0.9 });
  p.ellipse(bx + bw / 2, top, bw / 2 - 2, 2, { albedo: rgb('#6a4428'), h: 6 });
}

/** Day sky with soft clouds and an optional sun. */
export function daySky(p: LitCanvas, horizon: number, seed: number, sun?: { x: number; y: number }, warm = 0): void {
  p.rect(0, 0, W, horizon, {
    unlit: true,
    albedo: (x, y) => {
      let c = mix(mix(rgb('#3a78c8'), rgb('#5a6ab8'), warm), mix(rgb('#a8d0f0'), rgb('#f0c890'), warm), y / horizon);
      if (sun) c = mix(c, rgb('#fff8e0'), glow(x, y, sun.x, sun.y, 50) * 0.6);
      return c;
    },
  });
  const cl = (x: number, y: number) => fbm(x / 34, y / 9, seed) - Math.abs(y - horizon * 0.4) / (horizon * 0.6);
  p.fill(0, 2, W, horizon - 4, (x, y) => cl(x, y) > 0.42, {
    unlit: true,
    albedo: (x, y) => {
      const top = cl(x, y - 2) <= 0.42 ? 1 : 0;
      const base = cl(x, y + 2) <= 0.42 ? 1 : 0;
      return mix(mix(rgb('#e8f0fa'), rgb('#ffffff'), top * 0.8), mix(rgb('#a8b8d0'), rgb('#d8a890'), warm), base * 0.6 + clamp01((y - 20) / 40) * 0.3);
    },
  });
  if (sun) p.ellipse(sun.x, sun.y, 6, 6, { unlit: true, albedo: rgb('#fffbe8') });
}

/** Day sea from the horizon to `bottom`, with glints. */
export function daySea(p: LitCanvas, horizon: number, bottom: number, seed: number): void {
  p.rect(0, horizon, W, bottom - horizon, {
    unlit: true,
    albedo: (x, y) => {
      const d = (y - horizon) / (bottom - horizon);
      let c = mix(rgb('#5aa0c8'), rgb('#1a6a9a'), d);
      const wave = noise(x / (6 + d * 10), y * 1.1, seed);
      if (wave > 0.7) c = mix(c, rgb('#d8f4fc'), (wave - 0.7) * 2.5);
      if (wave < 0.25) c = mix(c, rgb('#0e4a72'), 0.4);
      return c;
    },
  });
}

/** Paint text in pixel font directly onto a finished background. */
export function signText(c: HTMLCanvasElement, draw: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  draw(c.getContext('2d')!);
  return c;
}

export function palm(p: LitCanvas, x: number, base: number, h: number, lean: number, seed: number, square = false): void {
  // Trunk: stacked rings leaning sideways.
  for (let i = 0; i < h; i++) {
    const t = i / h, cx = x + lean * t * t, y = base - i;
    p.rect(Math.round(cx - 2.5 + t), y, Math.round(5 - t * 2), 1, { albedo: i % 3 === 0 ? rgb('#5a4028') : rgb('#8a6a42'), h: 4 });
  }
  const tx = x + lean, ty = base - h;
  if (square) {
    p.rect(tx - 13, ty - 20, 26, 22, { albedo: (xx, yy) => mix(rgb('#2a5a2a'), rgb('#5a9a4a'), noise(xx / 2, yy / 2, seed)), h: (xx, yy) => pillow(tx - 13, ty - 20, 26, 22, 4, 10)(xx, yy) + noise(xx, yy, seed + 1) });
    return;
  }
  for (let k = 0; k < 7; k++) {
    const ang = -Math.PI + (k / 6) * Math.PI + (grain(k, 0, seed) - 0.5) * 0.3;
    const len = 16 + grain(k, 1, seed) * 8;
    for (let i = 0; i < len; i++) {
      const t = i / len, px = tx + Math.cos(ang) * i, py = ty + Math.sin(ang) * i * 0.6 + t * t * 9;
      const w = Math.max(1, Math.round(3 * Math.sin(t * Math.PI)));
      p.rect(Math.round(px), Math.round(py), 1, w, { albedo: mix(rgb('#2a6a2a'), rgb('#6aaa4a'), (k % 2) * 0.4 + (1 - t) * 0.3), h: 6 });
    }
  }
  p.ellipse(tx, ty + 1, 3, 2, { albedo: rgb('#5a4020'), h: 6 });
}
