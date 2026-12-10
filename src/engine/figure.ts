import type { RGB } from './light';

/**
 * Character renderer. A figure is built from analytic primitives (capsules
 * for limbs, ellipsoids for heads and torsos) that each store an exact
 * surface normal, so a sprite can be re-lit for wherever the actor stands:
 * a sailor walking past a lantern gets a warm rim on that side and cool
 * moonlight on the other. Output is dithered and outlined like the rooms.
 */
export interface FigMat {
  albedo: RGB | ((x: number, y: number) => RGB);
  spec?: number;
}

/** Lighting around an actor: ambient plus directional lights (towards the light). */
export interface Env {
  ambient: RGB;
  lights: { dir: [number, number, number]; color: RGB }[];
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

export class Figure {
  private alb: Float32Array;
  private nrm: Float32Array;
  private spc: Float32Array;
  private mask: Uint8Array;

  /** When mirrored, geometry is flipped horizontally (and normals with it). */
  constructor(readonly w: number, readonly h: number, readonly mirror = false) {
    this.alb = new Float32Array(w * h * 3);
    this.nrm = new Float32Array(w * h * 3);
    this.spc = new Float32Array(w * h);
    this.mask = new Uint8Array(w * h);
  }

  private put(x: number, y: number, m: FigMat, nx: number, ny: number, nz: number): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const px = this.mirror ? this.w - 1 - x : x;
    const i = y * this.w + px;
    const a = typeof m.albedo === 'function' ? m.albedo(x, y) : m.albedo;
    this.alb[i * 3] = a[0]; this.alb[i * 3 + 1] = a[1]; this.alb[i * 3 + 2] = a[2];
    const l = Math.hypot(nx, ny, nz) || 1;
    this.nrm[i * 3] = (this.mirror ? -nx : nx) / l; this.nrm[i * 3 + 1] = ny / l; this.nrm[i * 3 + 2] = nz / l;
    this.spc[i] = m.spec ?? 0;
    this.mask[i] = 1;
  }

  /** A limb: tapered capsule from A (radius r0) to B (radius r1), cylindrical normals. */
  capsule(ax: number, ay: number, bx: number, by: number, r0: number, r1: number, m: FigMat): void {
    const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy || 1e-6;
    const R = Math.max(r0, r1) + 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const px = x + 0.5, py = y + 0.5;
        const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
        const qx = ax + dx * t, qy = ay + dy * t;
        const ox = px - qx, oy = py - qy, r = r0 + (r1 - r0) * t;
        const d2 = ox * ox + oy * oy;
        if (d2 > r * r) continue;
        this.put(x, y, m, ox / r, oy / r, Math.sqrt(Math.max(0, 1 - d2 / (r * r))) + 0.15);
      }
    }
  }

  /** Ellipsoid (heads, hands, torsos); `squareness` > 2 gives a boxier shape. */
  blob(cx: number, cy: number, rx: number, ry: number, m: FigMat, squareness = 2, clip?: (x: number, y: number) => boolean): void {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
        const s = Math.abs(u) ** squareness + Math.abs(v) ** squareness;
        if (s > 1 || (clip && !clip(x, y))) continue;
        this.put(x, y, m, u * 0.9, v * 0.9, Math.sqrt(Math.max(0, 1 - s)) + 0.2);
      }
    }
  }

  /** Flat detail pixel (eyes, buttons, stitches) facing the viewer. */
  dot(x: number, y: number, m: FigMat, nz = 1): void {
    this.put(Math.round(x), Math.round(y), m, 0, 0, nz);
  }

  /** Light the figure and return a canvas (with a 1px selective outline). */
  render(env: Env): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.w; c.height = this.h;
    const g = c.getContext('2d')!;
    const img = g.createImageData(this.w, this.h);
    const d = img.data;
    const q = 13;
    const col = new Float32Array(this.w * this.h * 3);
    for (let i = 0; i < this.w * this.h; i++) {
      if (!this.mask[i]) continue;
      const nx = this.nrm[i * 3], ny = this.nrm[i * 3 + 1], nz = this.nrm[i * 3 + 2];
      let r = env.ambient[0] * (0.7 + 0.3 * nz), gg = env.ambient[1] * (0.7 + 0.3 * nz), b = env.ambient[2] * (0.7 + 0.3 * nz);
      let sr = 0, sg = 0, sb = 0;
      for (const L of env.lights) {
        const nd = nx * L.dir[0] + ny * L.dir[1] + nz * L.dir[2];
        if (nd <= 0) continue;
        r += L.color[0] * nd; gg += L.color[1] * nd; b += L.color[2] * nd;
        if (this.spc[i] > 0) {
          const hx = L.dir[0], hy = L.dir[1], hz = L.dir[2] + 1, hl = Math.hypot(hx, hy, hz);
          const s = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), 20) * this.spc[i];
          sr += L.color[0] * s; sg += L.color[1] * s; sb += L.color[2] * s;
        }
      }
      col[i * 3] = this.alb[i * 3] * r + sr;
      col[i * 3 + 1] = this.alb[i * 3 + 1] * gg + sg;
      col[i * 3 + 2] = this.alb[i * 3 + 2] * b + sb;
    }
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x;
      if (this.mask[i]) {
        const th = 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.3;
        for (let k = 0; k < 3; k++) {
          const v = 1 - Math.exp(-col[i * 3 + k] * 1.6);
          d[i * 4 + k] = Math.round((Math.min(q, Math.floor(v * q + th)) / q) * 255);
        }
        d[i * 4 + 3] = 255;
      } else {
        // Selective outline: a very dark version of the neighbouring colour.
        let n = -1;
        for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const xx = x + ox, yy = y + oy;
          if (xx >= 0 && yy >= 0 && xx < this.w && yy < this.h && this.mask[yy * this.w + xx]) { n = yy * this.w + xx; break; }
        }
        if (n < 0) continue;
        for (let k = 0; k < 3; k++) d[i * 4 + k] = Math.round(Math.min(1, this.alb[n * 3 + k] * 0.22 + 0.02) * 255);
        d[i * 4 + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }
}

/** Quantised key for an environment, so re-lit sprites can be cached. */
export function envKey(e: Env): string {
  const f = (v: number) => Math.round(v * 12);
  return [...e.ambient.map(f), ...e.lights.flatMap((l) => [...l.dir.map((v) => Math.round(v * 5)), ...l.color.map(f)])].join(',');
}

/** Small LRU cache for lit sprites. */
export class SpriteCache {
  private m = new Map<string, HTMLCanvasElement>();
  constructor(private max = 300) {}
  get(key: string, make: () => HTMLCanvasElement): HTMLCanvasElement {
    let c = this.m.get(key);
    if (c) { this.m.delete(key); this.m.set(key, c); return c; }
    c = make();
    this.m.set(key, c);
    if (this.m.size > this.max) this.m.delete(this.m.keys().next().value!);
    return c;
  }
}

/** Neutral studio lighting, used when a room provides none. */
export const DEFAULT_ENV: Env = {
  ambient: [0.35, 0.35, 0.4],
  lights: [{ dir: [-0.4, -0.5, 0.77], color: [0.8, 0.78, 0.72] }],
};
