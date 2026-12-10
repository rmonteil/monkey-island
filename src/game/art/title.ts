import { LitCanvas, type Light } from '../../engine/light';
import { font } from '../../engine/font';
import { rgb, mix, noise, fbm, glow, clamp01, dome, palm } from './kit';

/**
 * Title screen: sunset over the archipelago, the Vieille Godasse on the horizon,
 * and a one-eyed sardine leaping out of the sea under the game's name.
 */
const TW = 320, TH = 200, HORIZON = 112;
const SUN = { x: 228, y: 98 };
const FISH = { x: 54, y: 134, a: -0.6, len: 80, h: 20 };

function sky(p: LitCanvas): void {
  p.rect(0, 0, TW, HORIZON, {
    unlit: true,
    albedo: (x, y) => {
      const t = y / HORIZON;
      let c = t < 0.5 ? mix(rgb('#1e1440'), rgb('#7a2a5a'), t * 2) : mix(rgb('#7a2a5a'), rgb('#f08a3a'), (t - 0.5) * 2);
      c = mix(c, rgb('#ffe8a0'), glow(x, y, SUN.x, SUN.y, 90, 0.6) * 0.8);
      // Stars in the high violet.
      if (y < 36 && noise(x * 7.3, y * 5.1, 500) > 0.985) c = mix(c, rgb('#fff8e0'), 0.8);
      return c;
    },
  });
  // Long sunset clouds, lit from below.
  const cl = (x: number, y: number) => fbm(x / 46, y / 6, 501) - Math.abs(y - 62) / 34;
  p.fill(0, 30, TW, HORIZON - 6, (x, y) => cl(x, y) > 0.38, {
    unlit: true,
    albedo: (x, y) => {
      const lit = cl(x, y + 2) <= 0.38 ? 1 : 0;
      const base = mix(rgb('#4a1a4a'), rgb('#8a3a5a'), clamp01((y - 40) / 50));
      return mix(base, rgb('#ffb060'), lit * 0.85 + glow(x, y, SUN.x, SUN.y, 120, 0.5) * 0.4);
    },
  });
  p.ellipse(SUN.x, SUN.y, 16, 16, { unlit: true, albedo: (_x, y) => mix(rgb('#fff6c8'), rgb('#ffb040'), clamp01((y - 86) / 26)) });
  // Sun bands across the disc, 80s-poster style.
  for (const [y, h] of [[104, 1], [108, 2], [111, 2]]) p.rect(SUN.x - 17, y, 34, h, { unlit: true, albedo: (x, yy) => mix(rgb('#f08a3a'), rgb('#e87a4a'), noise(x, yy, 502)) });
}

function sea(p: LitCanvas): void {
  p.rect(0, HORIZON, TW, TH - HORIZON, {
    unlit: true,
    albedo: (x, y) => {
      const d = (y - HORIZON) / (TH - HORIZON);
      let c = mix(rgb('#6a3a6a'), rgb('#141838'), Math.pow(d, 0.6));
      const wave = noise(x / (5 + d * 14), y * 1.3, 503);
      const path = clamp01(1 - Math.abs(x - SUN.x) / (14 + d * 60));
      if (wave > 0.62) c = mix(c, rgb('#ffc070'), path * (wave - 0.62) * 2.6);
      if (wave > 0.78) c = mix(c, rgb('#c89ab8'), (1 - path) * 0.35);
      return c;
    },
  });
}

function island(p: LitCanvas): void {
  // A dark island with palms, left; a rock with a lighthouse, right.
  p.fill(0, 70, 120, HORIZON + 4, (x, y) => y > HORIZON - 26 + ((x - 46) / 46) ** 2 * 22 + noise(x / 6, 0, 504) * 5, {
    albedo: (x, y) => mix(rgb('#1a1424'), rgb('#3a2438'), fbm(x / 5, y / 5, 505) * 0.6), h: (x, y) => fbm(x / 4, y / 4, 506) * 6,
  });
  palm(p, 30, HORIZON - 22, 44, -4, 507);
  palm(p, 58, HORIZON - 24, 36, 5, 508);
  p.fill(282, 84, TW, HORIZON + 2, (x, y) => y > HORIZON - 16 + Math.abs(x - 304) * 0.5, { albedo: rgb('#1a1424'), h: 4 });
  p.rect(300, 70, 6, 22, { albedo: (_x, y) => ((y >> 2) % 2 ? rgb('#6a2a3a') : rgb('#b8a0a8')), h: 5 });
  p.rect(299, 66, 8, 4, { unlit: true, albedo: rgb('#fff0a0') });
}

function sardine(p: LitCanvas): void {
  const { x: cx, y: cy, a, len, h } = FISH;
  const ca = Math.cos(a), sa = Math.sin(a);
  const local = (x: number, y: number) => ({ u: (x - cx) * ca + (y - cy) * sa, v: -(x - cx) * sa + (y - cy) * ca });
  const half = (u: number) => { const t = u / (len / 2); return t < -1 || t > 1 ? -1 : h / 2 * Math.sqrt(1 - t * t) * (t > 0 ? 1 - t * 0.25 : 1 - Math.abs(t) * 0.45); };
  const bbox = [cx - len, cy - len / 2, cx + len, cy + len / 2] as const;
  // Forked tail.
  p.fill(...bbox, (x, y) => {
    const { u, v } = local(x, y);
    const t = (-u - len / 2 + 4) / 16;
    return t > 0 && t < 1 && Math.abs(v) < 2 + t * 9 && Math.abs(v) > t * 5 - 1;
  }, { albedo: rgb('#5a7aa8'), h: 6, spec: 1.2 });
  // Dorsal and pelvic fins.
  p.fill(...bbox, (x, y) => { const { u, v } = local(x, y); return u > -10 && u < 8 && v < -half(u) + 1 && v > -half(u) - 7 + Math.abs(u + 2) * 0.6; }, { albedo: rgb('#4a6a98'), h: 7, spec: 1 });
  p.fill(...bbox, (x, y) => { const { u, v } = local(x, y); return u > -4 && u < 6 && v > half(u) - 1 && v < half(u) + 4 - Math.abs(u - 1) * 0.6; }, { albedo: rgb('#8aa0c0'), h: 7, spec: 1 });
  // Body: navy back, silver flanks, white belly; scales; very shiny.
  p.fill(...bbox, (x, y) => { const { u, v } = local(x, y); return Math.abs(v) < half(u); }, {
    albedo: (x, y) => {
      const { u, v } = local(x, y);
      const k = (v / Math.max(1, half(u)) + 1) / 2; // 0 back, 1 belly
      let c = k < 0.4 ? mix(rgb('#1a3a6a'), rgb('#4a7ab0'), k / 0.4) : mix(rgb('#a8c0d8'), rgb('#f0f4f8'), (k - 0.4) / 0.6);
      if (Math.abs(k - 0.42) < 0.05) c = mix(c, rgb('#d8e8ff'), 0.6); // lateral line
      const sc = ((Math.floor(u / 3) + Math.floor(v / 2)) % 2 + 2) % 2;
      if (k < 0.7 && sc) c = mix(c, rgb('#0e2448'), 0.18);
      return c;
    },
    h: (x, y) => { const { u, v } = local(x, y); const hh = half(u); return hh <= 0 ? 0 : 12 * Math.sqrt(Math.max(0, 1 - (v / hh) ** 2)) + 6; },
    spec: 1.8,
  });
  // Head: gill line, eye on the far side hidden, black eyepatch with a strap.
  const at = (u: number, v: number) => ({ x: cx + u * ca - v * sa, y: cy + u * sa + v * ca });
  for (let v = -5; v <= 5; v++) { const q = at(len / 2 - 16 + Math.abs(v) * 0.5, v); p.put(Math.round(q.x), Math.round(q.y), { albedo: rgb('#2a4a7a'), h: 16 }); }
  const eye = at(len / 2 - 9, -1.5);
  p.ellipse(eye.x, eye.y, 4, 3.5, { albedo: rgb('#0a0a0e'), h: dome(eye.x, eye.y, 4, 3.5, 22), spec: 0.6 });
  for (let k = -12; k <= 12; k++) { const q = at(len / 2 - 9 + k * 0.25, -1.5 + k); p.put(Math.round(q.x), Math.round(q.y), { albedo: rgb('#0a0a0e'), h: 19 }); }
  // Grinning mouth.
  const m = at(len / 2 - 2, 2.5);
  p.line(m.x - 4, m.y - 1, m.x + 1, m.y + 1, { albedo: rgb('#3a1020'), h: 16 }, 1);
}

let base: HTMLCanvasElement | null = null;

const HINT = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
  ? 'Appui long : action par défaut'
  : 'Clic droit : action par défaut   M : son   . : passer';

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(TW, TH);
  p.ambient = [0.35, 0.28, 0.38];
  p.lights = [
    { dir: [0.55, -0.35, 0.75], z: 0, color: [1.5, 1.0, 0.6] }, // sunset, from the right
    { dir: [-0.6, -0.2, 0.75], z: 0, color: [0.25, 0.2, 0.5] }, // violet sky fill
  ] as Light[];
  sky(p); sea(p); island(p); sardine(p);
  const c = p.toCanvas();
  const g = c.getContext('2d')!;
  bigText(g, 'LA SARDINE', TW / 2, 10, 3);
  bigText(g, 'BORGNE', TW / 2, 38, 4);
  font.draw(g, 'Une aventure de Gaspard Lacrevette', TW / 2, 76, '#ffe0b0', { align: 'center', outline: '#2a0e2a' });
  return c;
}

/** Pixel-font text scaled up, with a gold gradient, a dark outline and a drop shadow. */
function bigText(g: CanvasRenderingContext2D, text: string, cx: number, y: number, scale: number): void {
  const w = font.measure(text) + 2, hgt = 12;
  const tmp = document.createElement('canvas');
  tmp.width = w; tmp.height = hgt;
  font.draw(tmp.getContext('2d')!, text, 1, 1, '#ffffff');
  const big = document.createElement('canvas');
  big.width = w * scale; big.height = hgt * scale;
  const b = big.getContext('2d')!;
  b.imageSmoothingEnabled = false;
  b.drawImage(tmp, 0, 0, big.width, big.height);
  // Gold gradient, with a bright band like polished brass.
  const grad = b.createLinearGradient(0, 0, 0, big.height);
  grad.addColorStop(0, '#fff6b0'); grad.addColorStop(0.35, '#ffd040'); grad.addColorStop(0.55, '#e08a10'); grad.addColorStop(0.7, '#ffe070'); grad.addColorStop(1, '#a85a08');
  b.globalCompositeOperation = 'source-in';
  b.fillStyle = grad; b.fillRect(0, 0, big.width, big.height);
  // Outline + shadow, from a dark copy.
  const dark = document.createElement('canvas');
  dark.width = big.width; dark.height = big.height;
  const d = dark.getContext('2d')!;
  d.drawImage(big, 0, 0);
  d.globalCompositeOperation = 'source-in';
  d.fillStyle = '#2a0a1e'; d.fillRect(0, 0, dark.width, dark.height);
  const x = Math.round(cx - big.width / 2);
  g.globalAlpha = 0.6; g.drawImage(dark, x + 3, y + 3); g.globalAlpha = 1;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [1, -1], [-1, 1]]) g.drawImage(dark, x + dx, y + dy);
  g.drawImage(big, x, y);
}

/** Ship on the horizon (its own small sprite, so it can bob). */
function ship(g: CanvasRenderingContext2D, t: number): void {
  const x = 252 + Math.round(Math.sin(t * 0.15) * 6), y = HORIZON - 2 + Math.round(Math.sin(t * 1.2));
  g.fillStyle = '#1a0e1e';
  g.fillRect(x - 10, y - 3, 20, 3); g.fillRect(x - 8, y, 16, 1);
  g.fillRect(x - 1, y - 20, 1, 17); g.fillRect(x + 5, y - 15, 1, 12);
  g.fillStyle = '#3a2238';
  g.fillRect(x - 7, y - 18, 6, 12); g.fillRect(x + 1, y - 13, 4, 8);
  g.fillStyle = '#1a0e1e'; g.fillRect(x - 1, y - 23, 4, 2);
}

/** Animated layers: sparkles on the sun's path, gulls, drops from the leaping fish, a panel for the menu. */
export function drawTitle(g: CanvasRenderingContext2D, t: number, panel: { top: number; bottom: number }): void {
  g.drawImage((base ??= paint()), 0, 0);
  ship(g, t);
  for (let k = 0; k < 18; k++) {
    const ph = (t * 0.9 + k * 0.37) % 1;
    if (ph > 0.5) continue;
    const y = HORIZON + 4 + ((k * 13) % 80), spread = 10 + (y - HORIZON) * 0.8;
    const x = Math.round(SUN.x + Math.sin(k * 12.9) * spread);
    g.fillStyle = ph < 0.25 ? '#fff4d0' : '#ffb060';
    g.fillRect(x, y, ph < 0.15 ? 2 : 1, 1);
  }
  for (let k = 0; k < 4; k++) {
    const x = ((t * (8 + k * 3) + k * 97) % 360) - 20, y = 24 + k * 9 + Math.sin(t * 0.7 + k) * 4;
    const flap = Math.floor(t * 4 + k) % 2;
    g.fillStyle = '#2a1030';
    g.fillRect(Math.round(x) - 3, Math.round(y) + flap, 3, 1); g.fillRect(Math.round(x) + 1, Math.round(y) + flap, 3, 1); g.fillRect(Math.round(x), Math.round(y) + 1, 1, 1);
  }
  // Water drops falling off the sardine's tail.
  for (let k = 0; k < 7; k++) {
    const ph = (t * 0.8 + k / 7) % 1;
    const x = Math.round(FISH.x - 22 - k * 2 + ph * 3), y = Math.round(FISH.y + 20 + ph * ph * 30);
    if (y < TH - 2) { g.fillStyle = ph < 0.5 ? '#e8f4ff' : '#8ab0d8'; g.fillRect(x, y, 1, 2); }
  }
  // Splash ring where the fish left the water.
  const r = 10 + Math.sin(t * 2) * 2;
  g.strokeStyle = 'rgba(255,230,200,0.5)';
  g.beginPath(); g.ellipse(FISH.x - 26, 178, r, r * 0.22, 0, 0, Math.PI * 2); g.stroke();
  // Translucent panel behind the menu options.
  const top = Math.max(84, panel.top), h = panel.bottom + 2 - top;
  g.fillStyle = 'rgba(16,8,28,0.62)';
  g.fillRect(90, top, 140, h);
  g.fillStyle = 'rgba(255,200,120,0.5)';
  g.fillRect(90, top, 140, 1); g.fillRect(90, top + h - 1, 140, 1);
  if (panel.bottom < 176) font.draw(g, HINT, TW / 2, 186, '#b89ab8', { align: 'center', outline: '#10081c' });
}
