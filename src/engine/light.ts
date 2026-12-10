/**
 * Lit pixel-art renderer.
 *
 * Each pixel stores an albedo colour, a height (towards the viewer) and an
 * optional emission. Normals come from the height field, so planks, stones
 * and barrels catch light from coloured sources (moon, windows, lanterns)
 * with proper hue shifts: cool ambient in the shadows, warm highlights near
 * fires. Crevices get ambient occlusion. The result is quantised per channel
 * with 4×4 ordered dithering for the crunchy VGA look.
 */
export type RGB = [number, number, number];
type Fn<T> = T | ((x: number, y: number) => T);

export interface Material {
  albedo: Fn<RGB>;
  /** Height towards the viewer, in pixels. */
  h?: Fn<number>;
  emit?: Fn<RGB>;
  /** Not lit: sky, glass glow, flames. Colour = albedo. */
  unlit?: boolean;
  /** Specular strength (metal, wet stone, glass). */
  spec?: number;
}

export interface Light {
  /** Point light position (z towards viewer); omit x/y for a directional light. */
  x?: number; y?: number; z: number;
  /** Directional lights: direction towards the light. */
  dir?: [number, number, number];
  color: RGB;
  radius?: number;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

export const rgb = (hex: string): RGB => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const scale = (a: RGB, k: number): RGB => [a[0] * k, a[1] * k, a[2] * k];

const val = <T,>(f: Fn<T>, x: number, y: number): T => (typeof f === 'function' ? (f as (x: number, y: number) => T)(x, y) : f);

export class LitCanvas {
  private alb: Float32Array;
  private emi: Float32Array;
  private hgt: Float32Array;
  private spc: Float32Array;
  private flag: Uint8Array; // 0 empty, 1 lit, 2 unlit
  ambient: RGB = [0.1, 0.1, 0.15];
  lights: Light[] = [];
  /** Quantisation levels per channel. */
  levels = 14;
  /** Dither amplitude: 1 = full ordered dither, 0 = clean bands. */
  dither = 0.55;
  /** Strength of bump from the height field. */
  bump = 1;

  constructor(readonly w: number, readonly h: number) {
    const n = w * h;
    this.alb = new Float32Array(n * 3);
    this.emi = new Float32Array(n * 3);
    this.hgt = new Float32Array(n);
    this.spc = new Float32Array(n);
    this.flag = new Uint8Array(n);
  }

  fill(x0: number, y0: number, x1: number, y1: number, inside: (x: number, y: number) => boolean, m: Material): void {
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(this.h, Math.ceil(y1)); y++) {
      for (let x = Math.max(0, Math.floor(x0)); x < Math.min(this.w, Math.ceil(x1)); x++) {
        if (!inside(x + 0.5, y + 0.5)) continue;
        this.put(x, y, m);
      }
    }
  }

  put(x: number, y: number, m: Material): void {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    const a = val(m.albedo, x, y);
    this.alb[i * 3] = a[0]; this.alb[i * 3 + 1] = a[1]; this.alb[i * 3 + 2] = a[2];
    const e = m.emit ? val(m.emit, x, y) : null;
    this.emi[i * 3] = e ? e[0] : 0; this.emi[i * 3 + 1] = e ? e[1] : 0; this.emi[i * 3 + 2] = e ? e[2] : 0;
    this.hgt[i] = m.h === undefined ? 0 : val(m.h, x, y);
    this.spc[i] = m.spec ?? 0;
    this.flag[i] = m.unlit ? 2 : 1;
  }

  rect(x: number, y: number, w: number, h: number, m: Material): void {
    this.fill(x, y, x + w, y + h, () => true, m);
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, m: Material): void {
    this.fill(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, m);
  }

  poly(pts: { x: number; y: number }[], m: Material): void {
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    this.fill(Math.min(...xs), Math.min(...ys), Math.max(...xs) + 1, Math.max(...ys) + 1, (x, y) => inPoly(x, y, pts), m);
  }

  line(x0: number, y0: number, x1: number, y1: number, m: Material, width = 1): void {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + ((x1 - x0) * i) / n), y = Math.round(y0 + ((y1 - y0) * i) / n);
      for (let k = 0; k < width; k++) this.put(x + (Math.abs(x1 - x0) < Math.abs(y1 - y0) ? k : 0), y + (Math.abs(x1 - x0) < Math.abs(y1 - y0) ? 0 : k), m);
    }
  }

  /** Multiply albedo in a region (painted shadows, grime). */
  darken(x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number) => number): void {
    for (let y = Math.max(0, y0 | 0); y < Math.min(this.h, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(this.w, x1); x++) {
      const i = y * this.w + x, k = f(x, y);
      if (!this.flag[i]) continue;
      this.alb[i * 3] *= k; this.alb[i * 3 + 1] *= k; this.alb[i * 3 + 2] *= k;
    }
  }

  /** Light one pixel; returns linear-ish RGB. */
  private shade(x: number, y: number, out: number[]): void {
    const i = y * this.w + x;
    const ar = this.alb[i * 3], ag = this.alb[i * 3 + 1], ab = this.alb[i * 3 + 2];
    if (this.flag[i] === 2) { out[0] = ar; out[1] = ag; out[2] = ab; return; }
    const H = (xx: number, yy: number) => {
      xx = Math.max(0, Math.min(this.w - 1, xx)); yy = Math.max(0, Math.min(this.h - 1, yy));
      const j = yy * this.w + xx;
      return this.flag[j] === 1 ? this.hgt[j] : this.hgt[i];
    };
    const h0 = this.hgt[i];
    let dx = (H(x + 1, y) - H(x - 1, y)) * 0.5 * this.bump;
    let dy = (H(x, y + 1) - H(x, y - 1)) * 0.5 * this.bump;
    const g = Math.hypot(dx, dy);
    if (g > 3) { dx *= 3 / g; dy *= 3 / g; }
    let nx = -dx, ny = -dy, nz = 1;
    const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
    // Ambient occlusion from the local height difference.
    let around = 0;
    for (const [ox, oy] of [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 2], [-2, -2], [2, -2], [-2, 2]]) around += H(x + ox, y + oy);
    const ao = Math.max(0.35, Math.min(1, 1 - (around / 8 - h0) * 0.12));
    let lr = this.ambient[0] * ao, lg = this.ambient[1] * ao, lb = this.ambient[2] * ao;
    let sr = 0, sg = 0, sb = 0;
    const spec = this.spc[i];
    for (const L of this.lights) {
      let lx: number, ly: number, lz: number, att = 1;
      if (L.dir) { [lx, ly, lz] = L.dir; }
      else {
        lx = L.x! - x; ly = L.y! - y; lz = L.z - h0;
        const d = Math.hypot(lx, ly, lz);
        const r = L.radius ?? 100;
        if (d >= r) continue;
        att = (1 - d / r) ** 2;
      }
      const ll = Math.hypot(lx, ly, lz); lx /= ll; ly /= ll; lz /= ll;
      const nd = nx * lx + ny * ly + nz * lz;
      if (nd <= 0) continue;
      const k = nd * att;
      lr += L.color[0] * k; lg += L.color[1] * k; lb += L.color[2] * k;
      if (spec > 0) {
        // Blinn-Phong towards a viewer straight in front.
        const hx = lx, hy = ly, hz = lz + 1, hl = Math.hypot(hx, hy, hz);
        const s = Math.pow(Math.max(0, (nx * hx + ny * hy + nz * hz) / hl), 24) * spec * att;
        sr += L.color[0] * s; sg += L.color[1] * s; sb += L.color[2] * s;
      }
    }
    out[0] = ar * lr + sr + this.emi[i * 3];
    out[1] = ag * lg + sg + this.emi[i * 3 + 1];
    out[2] = ab * lb + sb + this.emi[i * 3 + 2];
  }

  toCanvas(): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = this.w; c.height = this.h;
    const g = c.getContext('2d')!;
    const img = g.createImageData(this.w, this.h);
    const d = img.data;
    const out = [0, 0, 0];
    const q = this.levels - 1;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = y * this.w + x;
      if (!this.flag[i]) continue;
      this.shade(x, y, out);
      const th = 0.5 + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * this.dither;
      for (let k = 0; k < 3; k++) {
        // Soft tone curve so highlights roll off instead of clipping.
        const v = 1 - Math.exp(-out[k] * 1.6);
        const lv = Math.min(q, Math.floor(v * q + th));
        d[i * 4 + k] = Math.round((lv / q) * 255);
      }
      d[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }
}

export function inPoly(x: number, y: number, pts: { x: number; y: number }[]): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

// ---- Height profiles for shapes (return height at x,y).

/** Rounded "pillow" over a rectangle: flat top, rounded edges of width e. */
export const pillow = (x0: number, y0: number, w: number, h: number, e: number, top: number) => (x: number, y: number) => {
  const dx = Math.min(x - x0 + 0.5, x0 + w - 0.5 - x), dy = Math.min(y - y0 + 0.5, y0 + h - 0.5 - y);
  const t = Math.max(0, Math.min(1, Math.min(dx, dy) / e));
  return top * Math.sqrt(1 - (1 - t) * (1 - t));
};

/** Dome over an ellipse. */
export const dome = (cx: number, cy: number, rx: number, ry: number, top: number) => (x: number, y: number) =>
  top * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - cx) / rx) ** 2 - ((y + 0.5 - cy) / ry) ** 2));

/** Vertical cylinder (barrels, posts): height varies across x. */
export const cylX = (x0: number, w: number, top: number) => (x: number) =>
  top * Math.sqrt(Math.max(0, 1 - ((x + 0.5 - x0 - w / 2) / (w / 2)) ** 2));

/** Horizontal cylinder (logs, rolled ropes): height varies across y. */
export const cylY = (y0: number, h: number, top: number) => (_x: number, y: number) =>
  top * Math.sqrt(Math.max(0, 1 - ((y + 0.5 - y0 - h / 2) / (h / 2)) ** 2));
