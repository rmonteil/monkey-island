import { LitCanvas, type Light } from '../../engine/light';
import { font } from '../../engine/font';
import type { Env } from '../../engine/figure';
import { rgb, mix, noise, fbm, glow, clamp01 } from './kit';
import { gaspardBig, BIG_H, BIG_FOOT, BIG_TIP } from './gaspard-big';

/**
 * Title screen, painted like a 1990 adventure-game box cover: a moonlit night,
 * Gaspard on a rocky point with his sword raised to an enormous moon,
 * the Vieille Godasse at anchor and Fort-Paperasse lit up on its cliff.
 */
const TW = 320, TH = 200, HORIZON = 124;
export const MOON = { x: 122, y: 50, r: 30 };
const HERO = { x: 6, y: TH - BIG_H + 2 };

export function nightSky(p: LitCanvas, horizon: number, moon: { x: number; y: number; r: number }, seed: number): void {
  p.rect(0, 0, TW, horizon, {
    unlit: true,
    albedo: (x, y) => {
      const t = y / horizon;
      let c = t < 0.55 ? mix(rgb('#0a0a2a'), rgb('#26235e'), t / 0.55) : mix(rgb('#26235e'), rgb('#6a3a7a'), (t - 0.55) / 0.45);
      c = mix(c, rgb('#9ab0e8'), glow(x, y, moon.x, moon.y, moon.r * 3.4) * 0.7);
      const st = noise(x * 5.7, y * 6.3, seed);
      if (st > 0.982 && t < 0.75) c = mix(c, rgb('#fff8e8'), 0.5 + (st - 0.982) * 25);
      return c;
    },
  });
  // Ragged clouds drifting across the moon, silver-edged.
  const cl = (x: number, y: number) => fbm(x / 40, y / 8, seed + 1) - Math.abs(y - horizon * 0.62) / (horizon * 0.32);
  p.fill(0, 4, TW, horizon - 2, (x, y) => cl(x, y) > 0.36, {
    unlit: true,
    albedo: (x, y) => {
      const edge = cl(x, y - 2) <= 0.36 ? 1 : 0;
      const near = glow(x, y, moon.x, moon.y, moon.r * 4);
      return mix(mix(rgb('#1a1640'), rgb('#3a2a5a'), clamp01((y - 30) / 80)), rgb('#c8d4f8'), edge * (0.35 + near * 0.6) + near * 0.25);
    },
  });
  // The moon, with maria.
  p.fill(moon.x - moon.r, moon.y - moon.r, moon.x + moon.r, moon.y + moon.r, (x, y) => Math.hypot(x - moon.x, y - moon.y) < moon.r, {
    unlit: true,
    albedo: (x, y) => {
      const m = fbm((x - moon.x) / 9, (y - moon.y) / 9, seed + 2);
      const rim = Math.hypot(x - moon.x, y - moon.y) / moon.r;
      return mix(mix(rgb('#fffbe8'), rgb('#c8c4d8'), clamp01((m - 0.45) * 2.2)), rgb('#e8d8c0'), rim * rim * 0.4);
    },
  });
}

export function nightSea(p: LitCanvas, horizon: number, moon: { x: number; y: number; r: number }, seed: number): void {
  p.rect(0, horizon, TW, TH - horizon, {
    unlit: true,
    albedo: (x, y) => {
      const d = (y - horizon) / (TH - horizon);
      let c = mix(rgb('#2a2a5a'), rgb('#06081e'), Math.pow(d, 0.5));
      const wave = noise(x / (4 + d * 14), y * 1.4, seed);
      const path = clamp01(1 - Math.abs(x - moon.x) / (10 + d * 70));
      if (wave > 0.6) c = mix(c, rgb('#e8f0ff'), path * (wave - 0.6) * 2.4);
      else if (wave > 0.74 - d * 0.1) c = mix(c, rgb('#4a4a8a'), 0.4);
      return c;
    },
  });
}

/** The Vieille Godasse at anchor: patched sails, a lantern at the stern. */
function ship(p: LitCanvas, x: number, wl: number): void {
  const hull = rgb('#1e1420');
  p.poly([{ x: x - 30, y: wl - 12 }, { x: x + 34, y: wl - 14 }, { x: x + 28, y: wl }, { x: x - 24, y: wl }], { albedo: hull, h: 5 });
  p.rect(x - 30, wl - 18, 12, 6, { albedo: hull, h: 6 }); // stern castle
  for (const [mx, top] of [[x - 6, wl - 58], [x + 14, wl - 48]]) {
    p.rect(mx, top, 1, wl - 12 - top, { albedo: rgb('#140c14'), h: 7 });
    for (let k = 0; k < 2; k++) {
      const sy = top + 4 + k * 18, sw = 22 - k * 2 - (mx > x ? 4 : 0);
      p.fill(mx - sw / 2, sy, mx + sw / 2, sy + 15, (xx, yy) => Math.abs(xx - mx) < sw / 2 - (yy - sy) * 0.08, {
        albedo: (xx, yy) => mix(rgb('#4a4060'), rgb('#7a6a80'), noise(xx / 3, yy / 3, x + k) * 0.6 + ((xx >> 2) + (yy >> 2)) % 5 === 0 ? 0.3 : 0),
        h: (xx) => 4 + Math.sin((xx - mx) / 4) * 2,
      });
    }
  }
  p.line(x + 34, wl - 14, x + 50, wl - 24, { albedo: rgb('#140c14'), h: 6 }); // bowsprit
  p.rect(x - 28, wl - 22, 2, 3, { unlit: true, albedo: rgb('#ffd070') });
}

/** Fort-Paperasse on its cliff, every window lit (they work late). */
function fort(p: LitCanvas): void {
  p.fill(244, 70, TW, HORIZON + 2, (x, y) => y > HORIZON - 20 - (x - 244) * 0.6 + noise(x / 5, 0, 610) * 6, {
    albedo: (x, y) => mix(rgb('#141224'), rgb('#2a2440'), fbm(x / 6, y / 6, 611) * 0.7), h: (x, y) => fbm(x / 3, y / 3, 612) * 6,
  });
  const wall = rgb('#2a2440');
  p.rect(262, 62, 58, 22, { albedo: wall, h: 6 });
  p.rect(276, 42, 18, 24, { albedo: wall, h: 8 });
  for (let x = 262; x < 320; x += 6) p.rect(x, 58, 4, 4, { albedo: wall, h: 7 });
  for (let x = 276; x < 294; x += 6) p.rect(x, 38, 4, 4, { albedo: wall, h: 9 });
  for (let k = 0; k < 9; k++) {
    const wx = 266 + (k % 6) * 9, wy = k < 6 ? 68 + (k % 2) * 6 : 48 + (k - 6) * 6;
    p.rect(k < 6 ? wx : 280 + (k - 6) * 4, wy, 2, 3, { unlit: true, albedo: rgb('#ffc860') });
  }
  p.rect(285, 30, 1, 8, { albedo: wall, h: 9 });
  p.rect(286, 30, 6, 4, { unlit: true, albedo: rgb('#e8d8c0') }); // a flag made of paper, naturally
}

/** Rocky point in the foreground, with the rock under Gaspard's raised boot and a lantern. */
function point(p: LitCanvas): void {
  const footY = HERO.y + BIG_FOOT.y + 4, footX = HERO.x + BIG_FOOT.x;
  const top = (x: number) => Math.min(TH - 8 + noise(x / 9, 0, 620) * 6 - Math.max(0, 1 - Math.abs(x - 60) / 120) * 8,
    footY + Math.abs(x - footX) ** 1.6 / 6);
  p.fill(0, footY - 4, 176, TH, (x, y) => y >= top(x) && x < 170 - (TH - y) * 1.5, {
    albedo: (x, y) => mix(rgb('#2a2230'), rgb('#6a5a6a'), clamp01(fbm(x / 6, y / 5, 621) * 1.1 - 0.1)),
    h: (x, y) => fbm(x / 3, y / 3, 622) * 10 + 8,
  });
  // Lantern on a post, left: the warm light on Gaspard.
  p.rect(12, 150, 3, 50, { albedo: rgb('#3a2418'), h: 6 });
  p.rect(9, 140, 9, 11, { albedo: rgb('#2a2028'), h: 8 });
  p.rect(10, 142, 7, 7, { unlit: true, albedo: rgb('#ffe090') });
  p.rect(13, 142, 1, 7, { albedo: rgb('#2a2028'), h: 9 });
  p.rect(8, 138, 11, 2, { albedo: rgb('#2a2028'), h: 9 });
}

let cover: HTMLCanvasElement | null = null;
let heroes: HTMLCanvasElement[] = [];

const HERO_ENV: Env = {
  ambient: [0.16, 0.15, 0.3],
  lights: [
    { dir: [0.55, -0.65, 0.35], color: [0.75, 0.85, 1.25] }, // moonlight from behind the sword
    { dir: [-0.75, 0.05, 0.62], color: [1.3, 0.78, 0.4] }, // the lantern, low on the left
  ],
};

function paintCover(): HTMLCanvasElement {
  const p = new LitCanvas(TW, TH);
  p.ambient = [0.2, 0.2, 0.36];
  p.lights = [{ dir: [0.3, -0.6, 0.6], z: 0, color: [0.6, 0.7, 1.0] }, { x: 13, y: 146, z: 14, color: [1.4, 0.9, 0.45], radius: 110 }] as Light[];
  nightSky(p, HORIZON, MOON, 600);
  nightSea(p, HORIZON, MOON, 601);
  fort(p);
  ship(p, 212, HORIZON + 2);
  point(p);
  const c = p.toCanvas();
  logo(c.getContext('2d')!, 236, 8);
  return c;
}

/**
 * The logo: "La Sardine" on a small ribbon over a big arched "BORGNE" in carved,
 * gold-edged wooden letters, with a one-eyed sardine swimming under it.
 */
export function logo(g: CanvasRenderingContext2D, cx: number, y: number): void {
  archText(g, 'BORGNE', cx, y + 16, 4, 6, 'wood');
  archText(g, 'LA SARDINE', cx, y, 2, 2, 'gold');
}

/** Pixel-font text scaled up and bent along an arch, filled with wood or gold, outlined, with a shadow. */
function archText(g: CanvasRenderingContext2D, text: string, cx: number, y: number, scale: number, bend: number, fill: 'wood' | 'gold'): void {
  const w = font.measure(text) + 2, hgt = 11;
  const tmp = document.createElement('canvas');
  tmp.width = w; tmp.height = hgt;
  font.draw(tmp.getContext('2d')!, text, 1, 0, '#ffffff');
  const bw = w * scale, bh = hgt * scale + bend + 2;
  const big = document.createElement('canvas');
  big.width = bw; big.height = bh;
  const b = big.getContext('2d')!;
  b.imageSmoothingEnabled = false;
  for (let x = 0; x < w; x++) {
    const t = (x / (w - 1)) * 2 - 1;
    b.drawImage(tmp, x, 0, 1, hgt, x * scale, Math.round(t * t * bend), scale, hgt * scale);
  }
  // Fill: carved wood grain with a lit top, or polished gold.
  const img = b.getImageData(0, 0, bw, bh), d = img.data;
  for (let yy = 0; yy < bh; yy++) for (let xx = 0; xx < bw; xx++) {
    const i = (yy * bw + xx) * 4;
    if (!d[i + 3]) continue;
    const top = !d[i + 3 - bw * 4] || yy === 0;
    let c: [number, number, number];
    if (fill === 'wood') {
      const gr = Math.sin(yy * 0.9 + noise(xx / 12, yy / 4, 630) * 3) * 0.5 + 0.5;
      c = mix(rgb('#7a3a12'), rgb('#e89a3a'), gr * 0.25 + (1 - yy / bh) * 0.75);
      if (top) c = rgb('#ffe8a0');
    } else {
      const k = yy / bh;
      c = k < 0.45 ? mix(rgb('#fff6b0'), rgb('#ffc838'), k / 0.45) : mix(rgb('#e88a10'), rgb('#ffe070'), (k - 0.45) / 0.55);
    }
    d[i] = c[0] * 255; d[i + 1] = c[1] * 255; d[i + 2] = c[2] * 255;
  }
  b.putImageData(img, 0, 0);
  const dark = document.createElement('canvas');
  dark.width = bw; dark.height = bh;
  const dd = dark.getContext('2d')!;
  dd.drawImage(big, 0, 0);
  dd.globalCompositeOperation = 'source-in';
  dd.fillStyle = '#180818'; dd.fillRect(0, 0, bw, bh);
  const gold = document.createElement('canvas');
  gold.width = bw; gold.height = bh;
  const gg = gold.getContext('2d')!;
  gg.drawImage(big, 0, 0);
  gg.globalCompositeOperation = 'source-in';
  gg.fillStyle = '#d89a30'; gg.fillRect(0, 0, bw, bh);
  const x = Math.round(cx - bw / 2);
  g.globalAlpha = 0.7; g.drawImage(dark, x + 3, y + 4); g.globalAlpha = 1;
  const ring = fill === 'wood' ? [dark, gold] : [dark];
  ring.forEach((src, k) => {
    const o = ring.length - k;
    for (const [dx, dy] of [[-o, 0], [o, 0], [0, -o], [0, o], [-o, -o], [o, o], [o, -o], [-o, o]]) g.drawImage(src, x + dx, y + dy);
  });
  g.drawImage(big, x, y);
}

/** Animated layers: hero (blinking), sword glint, drifting moonlight sparkles, lantern flicker, menu panel. */
export function drawTitle(g: CanvasRenderingContext2D, t: number, panel: { top: number; bottom: number }): void {
  g.drawImage((cover ??= paintCover()), 0, 0);
  for (let k = 0; k < 16; k++) {
    const ph = (t * 0.8 + k * 0.41) % 1;
    if (ph > 0.45) continue;
    const y = HORIZON + 3 + ((k * 17) % 70), spread = 8 + (y - HORIZON) * 0.9;
    g.fillStyle = ph < 0.2 ? '#ffffff' : '#a8b8f0';
    g.fillRect(Math.round(MOON.x + Math.sin(k * 7.7) * spread), y, ph < 0.12 ? 2 : 1, 1);
  }
  // Lantern halo, dithered in two rings, flickering.
  const flick = Math.sin(t * 11) + Math.sin(t * 17) > 0.6 ? 1 : 0;
  for (let y = 128; y < 168; y++) for (let x = 0; x < 34; x++) {
    const d = Math.hypot(x - 13, y - 147);
    const lvl = d < 9 + flick ? 2 : d < 16 + flick ? 1 : 0;
    if (lvl && ((x + y) & 1) === 0 && (lvl === 2 || (x & 1) === 0)) { g.fillStyle = lvl === 2 ? 'rgba(255,200,110,0.35)' : 'rgba(255,170,80,0.22)'; g.fillRect(x, y, 1, 1); }
  }
  if (!heroes.length) heroes = [gaspardBig(HERO_ENV), gaspardBig(HERO_ENV, true)];
  const blink = Math.floor(t * 6) % 29 === 0 ? 1 : 0;
  g.drawImage(heroes[blink], HERO.x, HERO.y);
  // Glint running up the blade, then a star at the tip.
  const ph = (t * 0.45) % 1;
  if (ph < 0.25) {
    const k = ph / 0.25, bx = HERO.x + 83 + (BIG_TIP.x - 83) * k, by = HERO.y + 31 + (BIG_TIP.y - 31) * k;
    g.fillStyle = '#ffffff'; g.fillRect(Math.round(bx), Math.round(by), 2, 2);
  } else if (ph < 0.38) {
    const r = Math.round(5 - Math.abs(ph - 0.31) * 60);
    const x = HERO.x + BIG_TIP.x, y = HERO.y + BIG_TIP.y;
    g.fillStyle = '#ffffff';
    g.fillRect(x - r, y, r * 2 + 1, 1); g.fillRect(x, y - r, 1, r * 2 + 1);
  }
  // Menu panel: a dark parchment-edged box at the lower right.
  // Menu: a slim dark band behind the options, fading at both ends (no box over the ship).
  const top = panel.top, h = panel.bottom + 2 - top;
  const band = g.createLinearGradient(186, 0, 306, 0);
  band.addColorStop(0, 'rgba(8,4,22,0)'); band.addColorStop(0.2, 'rgba(8,4,22,0.62)');
  band.addColorStop(0.8, 'rgba(8,4,22,0.62)'); band.addColorStop(1, 'rgba(8,4,22,0)');
  g.fillStyle = band;
  g.fillRect(186, top, 120, h);
  g.fillStyle = 'rgba(216,160,64,0.7)';
  g.fillRect(206, top, 80, 1); g.fillRect(206, top + h - 1, 80, 1);
  if (panel.bottom < 186) font.draw(g, HINT, 246, 189, '#8a84b8', { align: 'center', outline: '#06061a' });
}

const HINT = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
  ? 'Appui long : action par défaut'
  : 'Clic droit : action   M : son';
