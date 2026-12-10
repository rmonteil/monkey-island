import { LitCanvas, rgb, mix, pillow, dome, cylX, type RGB, type Material } from '../../engine/light';
import { noise, grain, glow, clamp01 } from '../../engine/paint';

const W = 320, H = 144;
export const FIRE = { x: 94, y: 92, z: 18 };
export const LAMPS = [{ x: 54, y: 30, z: 14 }, { x: 200, y: 30, z: 14 }, { x: 268, y: 22, z: 20 }];

const C = {
  wood: rgb('#7a4a2a'), woodDark: rgb('#3a2214'), woodPale: rgb('#a8744a'), timber: rgb('#4a2c1a'),
  stone: rgb('#8a8278'), stoneDark: rgb('#5a544c'), iron: rgb('#4a4650'), brass: rgb('#c89a3a'),
  red: rgb('#8a2a24'), cloth: rgb('#c8b89a'), skin: rgb('#d89a70'), grey: rgb('#a8a4ac'), hat: rgb('#1e1a24'),
};

const woodAt = (x: number, y: number, seed: number, base = C.wood, vertical = false): RGB => {
  const [a, b] = vertical ? [y, x] : [x, y];
  const streak = noise(a / 40 + seed, b * 1.3, seed);
  const dark = streak > 0.62 ? 0.45 : streak < 0.3 ? 0.15 : 0;
  return mix(mix(base, C.woodDark, dark), C.woodPale, clamp01((noise(a / 9, b + seed, seed + 2) - 0.6) * 1.5));
};

export function paintTavernLit(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  p.ambient = [0.14, 0.11, 0.15];
  p.lights = [
    { ...FIRE, color: [2.2, 1.05, 0.42], radius: 190 },
    ...LAMPS.map((l) => ({ ...l, color: [1.3, 0.85, 0.42] as RGB, radius: 100 })),
    { x: 177, y: 86, z: 8, color: [0.8, 0.55, 0.25], radius: 30 }, // candle on the table
    { dir: [-0.3, -0.4, 0.85], z: 0, color: [0.08, 0.1, 0.2] }, // faint cool fill
  ];

  // Back wall: vertical planks, each slightly bevelled.
  p.rect(0, 9, W, 97, {
    albedo: (x, y) => woodAt(x, y, Math.floor(x / 9), C.wood, true),
    h: (x, y) => pillow(Math.floor(x / 9) * 9, 0, 9, 200, 1.5, 2)(x, y) + noise(x, y / 12, 3) * 0.4,
  });
  // Ceiling beam, posts.
  p.rect(0, 0, W, 9, { albedo: (x, y) => woodAt(x, y, 7, C.timber), h: pillow(-5, 0, W + 10, 9, 3, 8) });
  for (const bx of [46, 136, 192]) p.rect(bx, 9, 7, 97, { albedo: (x, y) => woodAt(x, y, bx, C.timber, true), h: cylX(bx, 7, 6) });
  // Floor: wide planks.
  for (let y = 106, row = 0; y < H; row++) {
    const h = 3 + row, y0 = y, off = (row * 29) % 47;
    p.rect(0, y0, W, h, {
      albedo: (x, yy) => (yy === y0 + h - 1 ? rgb('#140a06') : woodAt(x, yy, row + 20)),
      h: (x, yy) => pillow(0, y0, 47, h - 1, 1.5, 2.5)((x + off) % 47, yy),
    });
    y += h;
  }
  p.rect(0, 104, W, 2, { albedo: C.timber, h: 3 });

  // Exit door.
  p.rect(5, 50, 34, 58, { albedo: C.timber, h: 4 });
  p.rect(8, 53, 28, 55, { albedo: (x, y) => woodAt(x, y, 30, C.wood, true), h: (x, y) => pillow(8 + Math.floor((x - 8) / 7) * 7, 53, 7, 55, 1.2, 1.5)(x, y) - 1 });
  for (const hy of [60, 96]) p.rect(8, hy, 18, 2, { albedo: C.iron, h: 2, spec: 0.8 });
  p.ellipse(31, 81, 1.5, 1.5, { albedo: C.brass, h: 2, spec: 1 });

  // Ship's wheel, treasure map.
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    p.line(166 + Math.cos(ang) * 4, 40 + Math.sin(ang) * 4, 166 + Math.cos(ang) * 14, 40 + Math.sin(ang) * 14, { albedo: C.woodPale, h: 5 }, 2);
  }
  p.fill(153, 27, 180, 54, (x, y) => { const d = Math.hypot(x - 166.5, y - 40.5); return d > 8 && d < 11.5; }, { albedo: C.wood, h: (x, y) => 6 - Math.abs(Math.hypot(x - 166.5, y - 40.5) - 9.75) * 2 });
  p.ellipse(166.5, 40.5, 3.5, 3.5, { albedo: C.brass, h: dome(166.5, 40.5, 3.5, 3.5, 4), spec: 1 });
  p.rect(140, 62, 26, 18, {
    albedo: (x, y) => mix(rgb('#d8c89a'), rgb('#9a8a5a'), clamp01(noise(x / 4, y / 4, 108) * 0.8 + (Math.abs(x - 153) + Math.abs(y - 71)) / 40)),
    h: (x, y) => noise(x / 3, y / 3, 109) * 1.2,
  });
  for (const [a, b, c2, d] of [[144, 74, 150, 68], [150, 68, 157, 71], [157, 71, 161, 66]]) p.line(a, b, c2, d, { albedo: C.red, h: 1 });
  for (const [dx, dy] of [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]]) p.put(161 + dx, 66 + dy, { albedo: C.red, h: 1 });

  // Fireplace: rounded stones, a sooty arch, heavy mantel.
  for (let y = 44, r = 0; y < 108; y += 6, r++) {
    for (let x = 60 - ((r * 5) % 11), k = 0; x < 128; k++) {
      const w = 9 + Math.floor(grain(k, r, 140) * 5), x0 = x, y0 = y, tint = grain(k, r, 141);
      p.fill(Math.max(60, x0), y0, Math.min(128, x0 + w - 1), y0 + 6 - 1, () => true, {
        albedo: (xx, yy) => mix(mix(C.stoneDark, C.stone, tint), rgb('#2a2420'), glow(xx, yy, FIRE.x, 76, 26, 1.4) * 0.8),
        h: pillow(x0, y0, w - 1, 5, 2, 4),
      });
      x += w;
    }
  }
  p.poly([{ x: 74, y: 108 }, { x: 74, y: 77 }, { x: 80, y: 70 }, { x: 108, y: 70 }, { x: 114, y: 77 }, { x: 114, y: 108 }], {
    unlit: true, albedo: (x, y) => mix(rgb('#0a0402'), rgb('#6a2a0a'), glow(x, y, FIRE.x, 104, 30) * 1.2),
  });
  p.rect(56, 38, 76, 6, { albedo: (x, y) => woodAt(x, y, 50, C.timber), h: pillow(56, 38, 76, 6, 2, 10) });
  // Portrait of a grey-bearded captain in a gilded frame.
  p.rect(79, 13, 30, 25, { albedo: C.brass, h: pillow(79, 13, 30, 25, 3, 4), spec: 0.8 });
  p.rect(82, 16, 24, 19, { albedo: (_x, y) => mix(rgb('#1a2a4a'), rgb('#3a2a3a'), (y - 16) / 19), h: 2 });
  p.ellipse(94, 25, 5, 5, { albedo: C.skin, h: dome(94, 25, 5, 5, 5) });
  p.poly([{ x: 88, y: 27 }, { x: 100, y: 27 }, { x: 97, y: 35 }, { x: 91, y: 35 }], { albedo: (x, y) => mix(C.grey, rgb('#6a6670'), noise(x, y, 111)), h: 4 });
  p.rect(86, 18, 16, 3, { albedo: C.hat, h: 6 }); p.rect(90, 15, 8, 3, { albedo: C.hat, h: 6 }); p.rect(86, 20, 16, 1, { albedo: C.brass, h: 6, spec: 1 });
  p.put(92, 24, { albedo: [0, 0, 0], h: 4 }); p.put(96, 24, { albedo: [0, 0, 0], h: 4 });
  // Bottles on the mantel.
  const glass = (x: number, y: number, col: RGB, h: number) => {
    p.rect(x, y - h, 5, h, { albedo: col, h: cylX(x, 5, 3), spec: 1.2 });
    p.rect(x + 1, y - h - 3, 3, 3, { albedo: col, h: cylX(x + 1, 3, 2), spec: 1 });
    p.put(x + 2, y - h - 4, { albedo: rgb('#6a4a2a'), h: 2 });
  };
  glass(61, 38, rgb('#2a7a3a'), 8); glass(68, 38, rgb('#8a2a2a'), 9); glass(120, 38, rgb('#2a4a8a'), 7);

  // Table, candle, sleeping pirate with a wooden leg.
  p.rect(140, 95, 46, 4, { albedo: (x, y) => woodAt(x, y, 60, C.woodPale), h: pillow(140, 95, 46, 4, 1.5, 6) });
  p.rect(144, 99, 4, 17, { albedo: C.timber, h: cylX(144, 4, 3) }); p.rect(178, 99, 4, 17, { albedo: C.timber, h: cylX(178, 4, 3) });
  p.ellipse(159, 90, 10, 7, { albedo: C.red, h: dome(159, 90, 10, 7, 8) }); // coat on the back
  p.rect(146, 90, 26, 6, { albedo: C.red, h: pillow(146, 90, 26, 6, 2, 7) }); // arms
  p.ellipse(158, 86, 6, 4, { albedo: C.skin, h: dome(158, 86, 6, 4, 6) }); // head on the arms
  p.rect(152, 82, 13, 3, { albedo: C.hat, h: 6 });
  p.rect(146, 87, 5, 5, { albedo: C.grey, h: 6 }); // beard spread on the table
  p.rect(156, 99, 4, 17, { albedo: C.woodPale, h: cylX(156, 4, 3) }); // wooden leg
  p.rect(165, 99, 5, 13, { albedo: rgb('#2a2a44'), h: cylX(165, 5, 3) }); p.rect(164, 112, 7, 4, { albedo: rgb('#1a120c'), h: 3 });
  p.rect(171, 87, 7, 8, { albedo: C.iron, h: cylX(171, 7, 4), spec: 1 }); p.rect(178, 89, 2, 4, { albedo: C.iron, h: 3 });
  p.rect(176, 88, 2, 7, { albedo: rgb('#e8e0c8'), h: 3 });
  p.put(176, 87, { unlit: true, albedo: rgb('#fff0a0') }); p.put(177, 86, { unlit: true, albedo: rgb('#ffc050') });
  p.darken(136, 116, 190, 120, (_x, y) => 0.4 + (y - 116) * 0.12);

  // Shelves of bottles.
  const bottleCols = [rgb('#2a7a3a'), rgb('#8a2a2a'), rgb('#2a4a8a'), rgb('#9a7a2a'), rgb('#5a2a7a')];
  for (const sy of [32, 56]) {
    p.rect(212, sy, 104, 3, { albedo: (x, y) => woodAt(x, y, sy, C.woodPale), h: pillow(212, sy, 104, 3, 1, 6) });
    for (let i = 0; i < 12; i++) {
      if (sy === 56 && i % 4 === 1) continue;
      glass(216 + i * 8 + (sy === 56 ? 3 : 0), sy, bottleCols[(i * 3 + sy) % bottleCols.length], 7 + ((i * 7) % 3));
    }
  }
  // Barrels behind the bar.
  for (const bx of [220, 288]) {
    p.rect(bx, 64, 24, 30, { albedo: (x, y) => ((x - bx) % 5 === 0 ? rgb('#1a0e06') : woodAt(x, y, bx, C.wood, true)), h: cylX(bx, 24, 10) });
    for (const hy of [68, 88]) p.rect(bx, hy, 24, 2, { albedo: C.iron, h: (x) => cylX(bx, 24, 10)(x) + 2, spec: 0.9 });
    p.rect(bx + 10, 80, 4, 4, { albedo: C.brass, h: 12, spec: 1 });
  }
  // Counter.
  p.rect(204, 92, 116, 6, { albedo: (x, y) => woodAt(x, y, 70, C.woodPale), h: pillow(204, 92, 120, 6, 2, 10), spec: 0.3 });
  p.rect(206, 98, 114, 25, { albedo: (x, y) => woodAt(x, y, Math.floor((x - 206) / 12) + 80, C.wood, true), h: (x, y) => pillow(206 + Math.floor((x - 206) / 12) * 12, 98, 12, 25, 1.5, 3)(x, y) + 4 });
  p.darken(200, 123, 320, 128, (_x, y) => 0.4 + (y - 123) * 0.12);
  return p.toCanvas();
}

export type { Material };
