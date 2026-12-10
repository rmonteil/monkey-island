/**
 * Pixel-art painter in the spirit of hand-made VGA backgrounds.
 *
 * Every pixel stores a colour ramp (dark → light) and a brightness 0..1.
 * Shapes are filled with per-pixel shading functions (texture × lighting),
 * then the buffer is quantised to the ramp colours with 4×4 ordered
 * dithering, which gives the characteristic smooth-but-crunchy look.
 */
export type Ramp = string[];
export type Shade = (x: number, y: number) => number;
export type Pt = { x: number; y: number };

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

function hex(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export class Painter {
  private rampOf: Uint16Array;
  private val: Float32Array;
  private ramps: [number, number, number][][] = [[[0, 0, 0]]];
  private rampIds = new Map<Ramp, number>();
  /** Dithering strength: 1 = full ordered dither, 0 = hard bands. */
  dither = 1;

  constructor(readonly w: number, readonly h: number) {
    this.rampOf = new Uint16Array(w * h);
    this.val = new Float32Array(w * h);
  }

  private id(r: Ramp): number {
    let id = this.rampIds.get(r);
    if (id === undefined) {
      id = this.ramps.length;
      this.ramps.push(r.map(hex));
      this.rampIds.set(r, id);
    }
    return id;
  }

  set(x: number, y: number, r: Ramp, v: number): void {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    this.rampOf[i] = this.id(r);
    this.val[i] = v;
  }

  /** Brightness currently stored at a pixel (for post effects). */
  get(x: number, y: number): number {
    return this.val[(y | 0) * this.w + (x | 0)];
  }

  /** Multiply brightness in a region (shadows, light pools). */
  tone(x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number, v: number) => number): void {
    for (let y = Math.max(0, y0 | 0); y < Math.min(this.h, y1); y++) {
      for (let x = Math.max(0, x0 | 0); x < Math.min(this.w, x1); x++) {
        const i = y * this.w + x;
        if (this.rampOf[i]) this.val[i] = f(x, y, this.val[i]);
      }
    }
  }

  fill(x0: number, y0: number, x1: number, y1: number, inside: (x: number, y: number) => boolean, r: Ramp, s: Shade | number): void {
    const id = this.id(r);
    const shade = typeof s === 'number' ? () => s : s;
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.h, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.w, Math.ceil(x1)); x++) {
        if (!inside(x + 0.5, y + 0.5)) continue;
        const i = y * this.w + x;
        this.rampOf[i] = id;
        this.val[i] = shade(x, y);
      }
    }
  }

  rect(x: number, y: number, w: number, h: number, r: Ramp, s: Shade | number): void {
    this.fill(x, y, x + w, y + h, () => true, r, s);
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, r: Ramp, s: Shade | number): void {
    this.fill(cx - rx, cy - ry, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, r, s);
  }

  poly(pts: Pt[], r: Ramp, s: Shade | number): void {
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    this.fill(Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1, (x, y) => inPoly(x, y, pts), r, s);
  }

  line(x0: number, y0: number, x1: number, y1: number, r: Ramp, s: Shade | number, width = 1): void {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    const shade = typeof s === 'number' ? () => s : s;
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      for (let k = 0; k < width; k++) this.set(Math.round(x), Math.round(y) + k, r, shade(x, y));
    }
  }

  /**
   * Add a 1px outline around the opaque area (sprites). Outline pixels take
   * the darkest colour of the neighbour's ramp, like hand-drawn selective outlines.
   */
  outline(r?: Ramp): void {
    const id = r ? this.id(r) : 0;
    const add: number[] = [];
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x;
      if (this.rampOf[i]) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= this.w || ny >= this.h) continue;
        const n = this.rampOf[ny * this.w + nx];
        if (n) { add.push(i, id || n); break; }
      }
    }
    for (let k = 0; k < add.length; k += 2) { this.rampOf[add[k]] = add[k + 1]; this.val[add[k]] = 0; }
  }

  toCanvas(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.w;
    c.height = this.h;
    const g = c.getContext('2d')!;
    const img = g.createImageData(this.w, this.h);
    const d = img.data;
    for (let y = 0; y < this.h; y++) {
      for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x;
        const ramp = this.ramps[this.rampOf[i]];
        const v = Math.max(0, Math.min(1, this.val[i])) * (ramp.length - 1);
        let k = Math.floor(v);
        const t = v - k;
        const th = 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * this.dither;
        if (t > th && k < ramp.length - 1) k++;
        const [r, gg, b] = ramp[k];
        d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = this.rampOf[i] ? 255 : 0;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  }
}

export function inPoly(x: number, y: number, pts: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

// ------------------------------------------------------------------ noise

function hash(x: number, y: number, seed: number): number {
  let h = (x * 374761393 + y * 668265263 + seed * 2246822519) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/** Smooth value noise in 0..1. */
export function noise(x: number, y: number, seed = 0): number {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed), c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

/** Fractal noise, 0..1. */
export function fbm(x: number, y: number, seed = 0, octaves = 4): number {
  let sum = 0, amp = 0.5, norm = 0;
  for (let o = 0; o < octaves; o++) {
    sum += noise(x, y, seed + o * 17) * amp;
    norm += amp;
    x *= 2; y *= 2; amp *= 0.5;
  }
  return sum / norm;
}

/** Per-pixel white noise, 0..1. */
export const grain = (x: number, y: number, seed = 0) => hash(x | 0, y | 0, seed);

/** Smooth radial light falloff. */
export function glow(x: number, y: number, cx: number, cy: number, radius: number, sy = 1): number {
  const d = Math.hypot(x - cx, (y - cy) / sy) / radius;
  return d >= 1 ? 0 : (1 - d) * (1 - d);
}

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
