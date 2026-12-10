import { Painter, noise, grain, glow, clamp01 } from '../../engine/paint';
import { R } from './palette';
import { P } from './people';

const W = 320, H = 144;
const FIRE = { x: 94, y: 96 };
const LAMPS = [{ x: 54, y: 30 }, { x: 200, y: 30 }];

/** Warm interior lighting: the fire dominates, two lanterns help. */
function light(x: number, y: number): number {
  let l = glow(x, y, FIRE.x, FIRE.y, 150, 0.8) * 0.55;
  for (const m of LAMPS) l += glow(x, y, m.x, m.y + 8, 70) * 0.35;
  return l;
}

export function paintTavern(): Painter {
  const p = new Painter(W, H);

  // Back wall: vertical planks with grain, lit by the fire.
  p.rect(0, 0, W, 108, R.plank, (x, y) => {
    const plank = Math.floor(x / 9);
    if (x % 9 === 0) return 0.02;
    const g = (noise(x * 0.9 + plank * 13, y / 16, 101) - 0.5) * 0.22 + (grain(x, y, 102) - 0.5) * 0.05;
    return clamp01(0.08 + noise(plank, 0, 103) * 0.08 + g + light(x, y) * 0.9);
  });
  // Ceiling beam and posts.
  p.rect(0, 0, W, 9, R.timber, (x, y) => clamp01(0.2 + (noise(x / 10, y, 104) - 0.5) * 0.3 + light(x, y) * 0.6 + (y === 8 ? 0.15 : 0)));
  for (const bx of [46, 136, 192]) {
    p.rect(bx, 9, 6, 97, R.timber, (x, y) => clamp01(0.2 + (x - bx) * 0.05 + (noise(x, y / 9, 105) - 0.5) * 0.25 + light(x, y) * 0.7));
  }
  // Floor: planks seen from above, rows widening towards us.
  for (let y = 106, row = 0; y < H; row++) {
    const h = 3 + row, y0 = y, off = (row * 29) % 41;
    p.rect(0, y0, W, h, R.plank, (x, yy) => {
      if (yy === y0 + h - 1 || (x + off) % 41 === 0) return 0.02;
      return clamp01(0.18 + row * 0.02 + (noise(x / 12, yy + row * 5, 106) - 0.5) * 0.25 + (yy === y0 ? 0.08 : 0) + light(x, yy) * 0.8);
    });
    y += h;
  }
  p.rect(0, 104, W, 2, R.timber, (x) => 0.15 + light(x, 104) * 0.6); // skirting

  // Exit door.
  p.rect(5, 50, 34, 58, R.timber, (x, y) => 0.2 + light(x, y) * 0.5);
  p.rect(8, 53, 28, 55, R.plank, (x, y) => ((x - 8) % 7 === 6 ? 0.03 : clamp01(0.15 + (noise(x * 1.2, y / 10, 107) - 0.5) * 0.2 + light(x, y) * 0.8)));
  for (const hy of [60, 96]) p.rect(8, hy, 18, 2, R.iron, (x) => 0.3 + (x - 8) / 50);
  p.ellipse(31, 81, 1, 1, R.iron, 0.8);

  // Ship's wheel and a map on the wall.
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    p.line(166 + Math.cos(ang) * 4, 40 + Math.sin(ang) * 4, 166 + Math.cos(ang) * 13, 40 + Math.sin(ang) * 13, R.timber, 0.45);
  }
  p.fill(154, 28, 179, 53, (x, y) => { const d = Math.hypot(x - 166.5, y - 40.5); return d > 8 && d < 11; }, R.plank, (x, y) => 0.3 + light(x, y) * 0.5 + (y < 40 ? 0.1 : 0));
  p.ellipse(166, 40, 3, 3, R.plank, 0.5);
  p.rect(140, 62, 26, 18, P.apron, (x, y) => clamp01(0.35 + (noise(x / 4, y / 4, 108) - 0.5) * 0.3 + light(x, y) * 0.4));
  p.line(144, 74, 150, 68, R.paint, 0.4); p.line(150, 68, 157, 71, R.paint, 0.4); p.line(157, 71, 161, 66, R.paint, 0.4);
  p.set(161, 66, R.paint, 1); p.set(162, 65, R.paint, 1); p.set(160, 65, R.paint, 1); p.set(162, 67, R.paint, 1); // X marks the spot

  // Stone fireplace with soot, irregular stones and a heavy mantel.
  p.rect(60, 44, 68, 64, R.stone, (x, y) => {
    const rowI = Math.floor((y - 44) / 6), sx = x + (rowI % 2) * 5;
    const w = 9 + (Math.floor(sx / 10) % 3);
    if ((y - 44) % 6 === 0 || sx % w === 0) return 0.04;
    const soot = glow(x, y, FIRE.x, 70, 26, 1.5) * 0.35;
    return clamp01(0.2 + noise(Math.floor(sx / w), rowI, 109) * 0.22 + ((y - 44) % 6 === 1 ? 0.1 : 0) - soot + light(x, y) * 0.7);
  });
  p.poly([{ x: 74, y: 108 }, { x: 74, y: 76 }, { x: 80, y: 70 }, { x: 108, y: 70 }, { x: 114, y: 76 }, { x: 114, y: 108 }], R.black, 0);
  p.rect(76, 74, 36, 34, R.brick, (x, y) => clamp01(0.05 + glow(x, y, FIRE.x, 104, 26) * 0.9));
  p.rect(56, 38, 76, 6, R.timber, (x, y) => clamp01(0.3 + (noise(x / 8, y, 110) - 0.5) * 0.3 + (y === 38 ? 0.25 : 0) + light(x, y) * 0.4));
  // Portrait of an old grey-bearded captain in a gilded frame.
  p.rect(79, 13, 30, 25, R.warm, (x, y) => clamp01(0.35 + ((x + y) % 3 === 0 ? 0.2 : 0) + light(x, y) * 0.3));
  p.rect(82, 16, 24, 19, R.sea, (_x, y) => 0.15 + (y - 16) * 0.02);
  p.ellipse(94, 25, 5, 5, P.skinPale, (x) => 0.35 + (x - 89) * 0.04);
  p.poly([{ x: 88, y: 27 }, { x: 100, y: 27 }, { x: 97, y: 35 }, { x: 91, y: 35 }], P.grey, (x, y) => 0.4 + (noise(x, y, 111) - 0.5) * 0.4);
  p.rect(86, 18, 16, 3, P.hat, 0.4); p.rect(90, 15, 8, 3, P.hat, 0.5); p.rect(86, 20, 16, 1, P.gold, 0.6);
  p.set(92, 24, P.dark, 0); p.set(96, 24, P.dark, 0);
  // Bottles on the mantel.
  for (const [x, ramp] of [[62, R.glint], [68, P.dress], [120, P.stripe]] as const) {
    p.rect(x, 30, 4, 8, ramp, (xx) => 0.3 + (xx - x) * 0.15);
    p.rect(x + 1, 27, 2, 3, ramp, 0.4);
    p.set(x + 1, 31, ramp, 1);
  }

  // Table and the sleeping pirate with a wooden leg.
  p.rect(140, 95, 46, 4, R.plank, (x, y) => clamp01((y === 95 ? 0.65 : 0.35) + light(x, y) * 0.4 + (noise(x / 6, y, 112) - 0.5) * 0.15));
  p.rect(144, 99, 4, 17, R.timber, 0.3); p.rect(178, 99, 4, 17, R.timber, 0.3);
  p.rect(150, 84, 18, 12, P.red, (x) => 0.25 + (x - 150) * 0.02);
  p.rect(146, 90, 26, 6, P.red, (x, y) => (y === 90 ? 0.6 : 0.3) - (x - 146) * 0.005);
  p.ellipse(158, 87, 6, 4, P.skin, (x, y) => 0.55 - (y - 83) * 0.05 + (x - 152) * 0.01);
  p.rect(151, 82, 14, 3, P.hat, 0.45);
  p.rect(146, 88, 4, 2, P.grey, 0.6); p.rect(146, 90, 4, 2, P.grey, 0.4); // beard on the table
  p.rect(156, 99, 4, 17, R.timber, (x) => 0.35 + (x - 156) * 0.1); // wooden leg
  p.rect(165, 99, 5, 13, P.pants, 0.3); p.rect(164, 112, 7, 4, P.boot, 0.5);
  p.rect(172, 87, 7, 8, R.iron, (x) => 0.35 + (x - 172) * 0.08); // tin mug
  p.rect(179, 89, 2, 4, R.iron, 0.3);
  p.ellipse(176, 98, 4, 1, R.warm, 0.6); // candle light spot
  p.rect(176, 89, 2, 6, P.apron, 0.8); p.set(176, 88, R.warm, 1); p.set(177, 87, R.warm, 0.9);
  p.tone(136, 116, 190, 120, (_x, y, v) => v * (0.5 + (y - 116) * 0.1));

  // Shelves of bottles behind the counter.
  const ramps = [R.glint, P.dress, P.stripe, R.warm, P.red];
  for (const sy of [32, 56]) {
    p.rect(212, sy, 104, 3, R.timber, (x, y) => clamp01((y === sy ? 0.6 : 0.3) + light(x, y) * 0.4));
    for (let i = 0; i < 12; i++) {
      if (sy === 56 && i % 4 === 1) continue;
      const x = 216 + i * 8 + (sy === 56 ? 3 : 0), r = ramps[(i * 3 + sy) % ramps.length], h = 7 + ((i * 7) % 3);
      p.rect(x, sy - h, 5, h, r, (xx) => clamp01(0.2 + (xx - x) * 0.12 + light(xx, sy) * 0.3));
      p.rect(x + 1, sy - h - 3, 3, 3, r, 0.35);
      p.set(x + 1, sy - h + 1, r, 1);
    }
  }
  // Barrels behind the bar.
  for (const bx of [220, 288]) {
    p.rect(bx, 64, 24, 30, R.plank, (x, y) => ((x - bx) % 5 === 0 ? 0.05 : clamp01(0.12 + Math.cos(((x - bx) / 24 - 0.4) * Math.PI) * 0.3 + (noise(x, y / 8, 113) - 0.5) * 0.12 + light(x, y) * 0.4)));
    for (const hy of [68, 88]) p.rect(bx, hy, 24, 2, R.iron, (x) => 0.25 + Math.cos(((x - bx) / 24 - 0.4) * Math.PI) * 0.4);
    p.rect(bx + 10, 80, 4, 4, R.iron, 0.7);
  }
  // Counter (the barkeep stands right behind it).
  p.rect(204, 92, 116, 6, R.plank, (x, y) => clamp01((y === 92 ? 0.9 : 0.55) + (noise(x / 10, y, 114) - 0.5) * 0.2 + light(x, y) * 0.3));
  p.rect(206, 98, 114, 25, R.plank, (x, y) => ((x - 206) % 12 === 0 ? 0.04 : clamp01(0.2 + (noise(x * 1.1, y / 9, 115) - 0.5) * 0.25 + light(x, y) * 0.5)));
  p.rect(206, 121, 114, 2, R.timber, 0.15);
  p.tone(200, 123, 320, 128, (_x, y, v) => v * (0.45 + (y - 123) * 0.1));
  return p;
}
