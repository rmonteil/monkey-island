import { LitCanvas, rgb, mix, pillow, dome, cylX, type RGB, type Material } from '../../engine/light';
import { fbm, noise, grain, glow, clamp01 } from '../../engine/paint';

const W = 320, H = 144;
const HORIZON = 70;
export const MOON = { x: 252, y: 22 };
export const DOCK_LIGHTS = {
  window: { x: 97, y: 54, z: 16 },
  door: { x: 76, y: 62, z: 10 },
  post: { x: 181, y: 63, z: 12 },
};

const C = {
  wood: rgb('#8a5a34'), woodDark: rgb('#5a3820'), woodPale: rgb('#a8784a'),
  timber: rgb('#4a2e1c'), plaster: rgb('#c8b48e'), plasterDirty: rgb('#8a7a62'),
  stone: rgb('#8c8476'), stoneDark: rgb('#5e584e'), slate: rgb('#4a4656'),
  iron: rgb('#4a4650'), rope: rgb('#b8945a'), red: rgb('#b83a2a'), white: rgb('#d8d4cc'),
  glass: rgb('#ffcc66'), glassHot: rgb('#fff0b0'),
};

/** Wood with long grain streaks along x, and the odd knot. */
const woodAt = (x: number, y: number, seed: number, base = C.wood): RGB => {
  const streak = noise(x / 40 + seed, y * 1.3, seed);
  const dark = streak > 0.62 ? 0.45 : streak < 0.3 ? 0.15 : 0;
  const knot = glow(x % 61, y % 7, 30, 3, 2.5, 0.6);
  return mix(mix(base, C.woodDark, clamp01(dark + knot)), C.woodPale, clamp01((noise(x / 9, y + seed, seed + 2) - 0.6) * 1.5));
};

/** Same harbour by day (chapter 2): sunlight, blue sky, lamps out. */
export const paintDockDay = () => paintDockNight(true);

export function paintDockNight(day = false): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  p.ambient = day ? [0.5, 0.52, 0.6] : [0.12, 0.15, 0.33];
  p.lights = day ? [
    { dir: [-0.45, -0.55, 0.7], z: 0, color: [1.15, 1.02, 0.82] },
    { dir: [0.5, 0.2, 0.84], z: 0, color: [0.12, 0.16, 0.24] },
  ] : [
    { dir: [0.35, -0.5, 0.8], z: 0, color: [0.36, 0.43, 0.72] },
    // Warm pools cast on the planks by the window and the post lantern.
    { x: 97, y: 120, z: 24, color: [1.6, 0.85, 0.35], radius: 70 },
    { x: 181, y: 120, z: 26, color: [1.8, 1.0, 0.4], radius: 72 },
    { ...DOCK_LIGHTS.window, color: [1.5, 0.85, 0.4], radius: 95 },
    { ...DOCK_LIGHTS.door, color: [1.3, 0.75, 0.32], radius: 62 },
    { ...DOCK_LIGHTS.post, color: [1.5, 0.9, 0.42], radius: 95 },
    { x: 26, y: 22, z: 10, color: [0.9, 0.55, 0.25], radius: 40 },
    { x: 68, y: 22, z: 10, color: [0.9, 0.55, 0.25], radius: 40 },
  ];

  // ---------------------------------------------------------------- sky
  const skyTop = rgb('#04051a'), skyMid = rgb('#101a4a'), skyLow = rgb('#24366e');
  if (day) paintDaySky(p); else p.rect(0, 0, W, HORIZON, {
    unlit: true,
    albedo: (x, y) => {
      const t = y / HORIZON;
      let c = t < 0.6 ? mix(skyTop, skyMid, t / 0.6) : mix(skyMid, skyLow, (t - 0.6) / 0.4);
      c = mix(c, rgb('#5a6aa8'), glow(x, y, MOON.x, MOON.y, 60) * 0.55);
      return mix(c, rgb('#2a2058'), (fbm(x / 70, y / 20, 3) - 0.5) * 0.4);
    },
  });
  // Wispy clouds, silver-rimmed near the moon.
  const cl = (x: number, y: number) => fbm(x / 50, y / 5, 8) - Math.abs(y - 30) / 70;
  if (!day) p.fill(0, 6, W, HORIZON - 8, (x, y) => cl(x, y) > 0.5, {
    unlit: true,
    albedo: (x, y) => {
      const rim = cl(x, y - 1) <= 0.5 ? 0.5 : 0;
      return mix(rgb('#1a2258'), rgb('#8a9ad0'), clamp01(glow(x, y, MOON.x, MOON.y, 110) * 0.9 + rim * glow(x, y, MOON.x, MOON.y, 160)));
    },
  });
  // Stars, some with a cross sparkle.
  for (let i = 0; i < (day ? 0 : 90); i++) {
    const x = Math.floor(grain(i, 1, 7) * W), y = Math.floor(grain(i, 2, 7) ** 1.5 * 55);
    if (Math.hypot(x - MOON.x, y - MOON.y) < 22) continue;
    const b = grain(i, 3, 7);
    const col: RGB = b > 0.8 ? [1, 1, 0.95] : [0.55, 0.6, 0.85];
    p.put(x, y, { unlit: true, albedo: col });
    if (b > 0.93) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.put(x + dx, y + dy, { unlit: true, albedo: [0.5, 0.55, 0.85] });
  }
  // Moon with craters.
  if (!day) p.ellipse(MOON.x, MOON.y, 8, 8, {
    unlit: true,
    albedo: (x, y) => mix(rgb('#fff8dc'), rgb('#c8c0a8'), clamp01((fbm(x / 3, y / 3, 12) - 0.45) * 2 + (x - MOON.x + 8) / 40)),
  });

  // ---------------------------------------------------------------- far islands, lighthouse, ship
  const hill = (x: number) => 10 + Math.sin(x / 17) * 4 + Math.sin(x / 6) * 1.2 - Math.abs(x - 150) / 9;
  p.fill(90, HORIZON - 26, 215, HORIZON, (x, y) => y > HORIZON - hill(x), {
    unlit: true,
    albedo: (x, y) => day
      ? mix(mix(rgb('#5a8a6a'), rgb('#8ab0a0'), fbm(x / 8, y / 4, 20) * 0.6), rgb('#a8c8d8'), 0.35 + (y < HORIZON - hill(x) + 1.5 ? 0.2 : 0))
      : mix(rgb('#060a20'), rgb('#1a2650'), y < HORIZON - hill(x) + 1.5 ? 0.8 : fbm(x / 8, y / 4, 20) * 0.3),
  });
  // Lighthouse on the island.
  p.poly([{ x: 146, y: HORIZON - 12 }, { x: 152, y: HORIZON - 12 }, { x: 151, y: HORIZON - 30 }, { x: 147, y: HORIZON - 30 }], {
    unlit: true, albedo: (_x, y) => (day ? ((y >> 2) % 2 ? rgb('#c83a2a') : rgb('#e8e4dc')) : (y >> 2) % 2 ? rgb('#3a3050') : rgb('#5a4a6a')),
  });
  p.rect(146, HORIZON - 34, 7, 4, { unlit: true, albedo: rgb(day ? '#8aa8b8' : '#fff0a0') });
  p.rect(145, HORIZON - 35, 9, 1, { unlit: true, albedo: rgb('#1a1428') });
  // Galleon at anchor with lit stern windows.
  const sx = 262, sy = HORIZON;
  const hullM: Material = { unlit: true, albedo: (x, y) => day ? mix(rgb('#4a3a3a'), rgb('#8a7a6a'), y === sy - 6 ? 0.8 : 0.2 + (x - sx) / 200) : mix(rgb('#06081a'), rgb('#1a2248'), y === sy - 6 ? 0.8 : 0.1 + (x - sx) / 300) };
  p.poly([{ x: sx - 2, y: sy - 6 }, { x: sx + 38, y: sy - 8 }, { x: sx + 34, y: sy }, { x: sx + 3, y: sy }], hullM);
  p.rect(sx + 30, sy - 13, 9, 6, hullM);
  for (const [mx, mh] of [[8, 34], [19, 40], [29, 30]] as const) {
    p.rect(sx + mx, sy - 6 - mh, 1, mh, hullM);
    for (let k = 0; k < 3; k++) p.rect(sx + mx - 6 + k, sy - 6 - mh + 5 + k * 9, 13 - k * 2, 2, { unlit: true, albedo: rgb(day ? '#e8e0cc' : '#2a3466') });
  }
  p.line(sx + 8, sy - 40, sx - 8, sy - 7, hullM);
  p.line(sx + 29, sy - 36, sx + 42, sy - 9, hullM);
  for (const wx of [32, 35]) p.rect(sx + wx, sy - 11, 2, 2, { unlit: true, albedo: rgb(day ? '#2a2020' : '#ffc060') });
  if (!day) p.rect(sx + 12, sy - 4, 1, 1, { unlit: true, albedo: rgb('#ffc060') });

  // ---------------------------------------------------------------- sea
  p.rect(0, HORIZON, W, 34, {
    unlit: true,
    albedo: (x, y) => {
      const d = (y - HORIZON) / 34;
      if (day) {
        let c = mix(rgb('#5aa0c8'), rgb('#1a5a8a'), d);
        const wave = noise(x / 9, y * 1.1, 30);
        if (wave > 0.7) c = mix(c, rgb('#c8ecf8'), (wave - 0.7) * 2.5 * (1 - d * 0.5));
        if (wave < 0.25) c = mix(c, rgb('#0e3a62'), 0.4);
        return c;
      }
      let c = mix(rgb('#1c2a62'), rgb('#060a24'), d);
      const wave = noise(x / 9, y * 1.1, 30);
      if (wave > 0.72) c = mix(c, rgb('#4a5a9a'), (wave - 0.72) * 2.5 * (1 - d));
      // Moon path.
      const spread = 6 + (y - HORIZON) * 0.9;
      if (Math.abs(x - MOON.x) < spread && noise(x / 4, y * 1.8, 31) > 0.5 + Math.abs(x - MOON.x) / spread * 0.4) c = mix(c, rgb('#d8dcf0'), 0.85 - d * 0.5);
      // Warm reflections of the ship lights.
      if (Math.abs(x - (sx + 33)) < 3 && y > HORIZON + 1 && y < HORIZON + 12 && noise(x, y * 2, 32) > 0.5) c = mix(c, rgb('#ffb050'), 0.6);
      return c;
    },
  });
  // ---------------------------------------------------------------- stone quay
  // Granite kerb along the water, with mooring rings.
  for (let x = -6, k = 0; x < W; k++) {
    const w = 18 + Math.floor(grain(k, 0, 120) * 10);
    p.rect(x, 101, w - 1, 5, { albedo: (xx, yy) => mix(C.stoneDark, C.stone, 0.5 + noise(xx / 3, yy, 121) * 0.4), h: pillow(x, 101, w - 1, 5, 2, 4) });
    x += w;
  }
  p.rect(0, 106, W, 1, { albedo: rgb('#0a0a10'), h: -2 });
  // Cobbles: rows of rounded stones growing towards the viewer.
  const cobble = [rgb('#7a7468'), rgb('#6a6a72'), rgb('#857a6a'), rgb('#62606a'), rgb('#8a8478')];
  for (let y = 107, r = 0; y < H; r++) {
    const rh = 4 + Math.floor(r * 0.8);
    let x = -Math.floor(grain(r, 1, 122) * rh * 2);
    for (let k = 0; x < W; k++) {
      const w = Math.round(rh * (1.3 + grain(k, r, 123) * 1.1));
      const x0 = x, y0 = y, col = cobble[Math.floor(grain(k, r, 124) * cobble.length)];
      // Dirt underneath, then a rounded stone (superellipse) on top.
      p.rect(x0, y0, w, rh, { albedo: rgb('#16120e'), h: -1 });
      const cx = x0 + w / 2 - 0.5, cy = y0 + rh / 2 - 0.5, ax = w / 2 - 0.3, ay = rh / 2 - 0.3;
      const se = (xx: number, yy: number) => Math.abs((xx - cx) / ax) ** 2.6 + Math.abs((yy - cy) / ay) ** 2.6;
      p.fill(x0, y0, x0 + w, y0 + rh, (xx, yy) => se(xx - 0.5, yy - 0.5) <= 1, {
        albedo: (xx, yy) => mix(col, rgb('#3e3a44'), clamp01((noise(xx / 2.5, yy / 2.5, 125 + k) - 0.45) * 0.9)),
        h: (xx, yy) => rh * 0.6 * Math.sqrt(Math.max(0, 1 - se(xx, yy))),
      });
      x += w;
    }
    y += rh;
  }
  // A puddle reflecting the sky and the moon.
  p.fill(222, 130, 272, 140, (x, y) => ((x - 247) / 25) ** 2 + ((y - 135) / 4.5) ** 2 <= 1 && noise(x / 6, y / 2, 126) > 0.25, {
    unlit: true,
    albedo: (x, y) => day ? mix(rgb('#6aa0d0'), rgb('#d8ecf8'), clamp01((140 - y) / 10 + noise(x / 4, y, 127) * 0.3 - 0.3)) : (Math.abs(x - 252) < 3 && Math.abs(y - 133) < 2 ? rgb('#e8e8ff') : mix(rgb('#101848'), rgb('#3a4a88'), clamp01((140 - y) / 10 + noise(x / 4, y, 127) * 0.3))),
  });

  // ---------------------------------------------------------------- tavern
  const T = 126; // right edge of the building (upper storey overhangs)
  // Ground-floor plaster wall.
  p.rect(0, 38, 120, 62, {
    albedo: (x, y) => mix(C.plaster, C.plasterDirty, clamp01(fbm(x / 14, y / 14, 50) * 1.3 - 0.3 + (y - 38) / 150)),
    h: (x, y) => fbm(x / 4, y / 4, 51) * 1.6,
  });
  // Exposed bricks where the plaster fell off.
  p.fill(4, 70, 38, 98, (x, y) => fbm(x / 9, y / 9, 30) > 0.55, {
    albedo: (x, y) => mix(rgb('#7a3a26'), rgb('#a85a3a'), grain(Math.floor((x + (Math.floor(y / 4) % 2) * 4) / 8), Math.floor(y / 4), 33)),
    h: (x, y) => (y % 4 === 0 || (x + (Math.floor(y / 4) % 2) * 4) % 8 === 0 ? -1 : 0.5),
  });
  // Timber posts and braces of the ground floor.
  const timber = (pts: { x: number; y: number }[]) => p.poly(pts, {
    albedo: (x, y) => mix(rgb('#2a180e'), C.timber, noise(x / 2, y / 9, 55)),
    h: (x, y) => 3 + noise(x, y / 6, 56) * 0.8,
  });
  for (const x of [0, 36, 76, 116]) timber([{ x, y: 38 }, { x: x + 4, y: 38 }, { x: x + 4, y: 100 }, { x, y: 100 }]);
  timber([{ x: 112, y: 40 }, { x: 116, y: 40 }, { x: 84, y: 64 }, { x: 80, y: 64 }]);
  // Jettied upper storey, overhanging the street.
  p.rect(0, 6, T, 30, {
    albedo: (x, y) => mix(C.plaster, C.plasterDirty, clamp01(fbm(x / 12, y / 12, 60) * 1.2 - 0.2)),
    h: (x, y) => 6 + fbm(x / 4, y / 4, 61) * 1.5,
  });
  for (const x of [0, 18, 42, 58, 84, 102, T - 4]) timber([{ x, y: 6 }, { x: x + 4, y: 6 }, { x: x + 4, y: 36 }, { x, y: 36 }].map((q) => ({ ...q })));
  timber([{ x: 0, y: 6 }, { x: T, y: 6 }, { x: T, y: 9 }, { x: 0, y: 9 }]);
  timber([{ x: 4, y: 33 }, { x: 18, y: 12 }, { x: 18, y: 15 }, { x: 6, y: 33 }]);
  timber([{ x: 88, y: 12 }, { x: 102, y: 33 }, { x: 100, y: 33 }, { x: 88, y: 15 }]);
  // Jetty beam with joist ends, casting shadow on the wall below.
  p.rect(0, 36, T + 2, 3, { albedo: C.timber, h: 9 });
  for (let x = 2; x < T; x += 8) p.rect(x, 39, 4, 2, { albedo: rgb('#3a2214'), h: 8 });
  p.darken(0, 41, 120, 50, (_x, y) => 0.45 + (y - 41) * 0.06);
  // Upper windows, warmly lit, with leaded panes.
  for (const wx of [24, 64]) {
    p.rect(wx - 2, 12, 16, 18, { albedo: C.timber, h: 9 });
    p.rect(wx, 14, 12, 14, {
      unlit: true,
      albedo: (x, y) => ((x - wx) % 4 === 3 || (y - 14) % 5 === 4 ? rgb('#5a3010') : day ? glassDay(x, y) : mix(C.glass, C.glassHot, glow(x, y, wx + 5, 19, 9))),
    });
  }
  // Roof: slate tiles above the upper storey.
  p.rect(0, 0, T + 6, 6, {
    albedo: (x, y) => mix(C.slate, rgb('#2a2834'), grain(Math.floor((x + (y % 2) * 3) / 6), y, 70) * 0.6),
    h: (x, y) => 10 + ((x + (y % 2) * 3) % 6) * 0.3 - (y % 3) * 0.6,
  });
  // Ground-floor window: thick frame, warm leaded glass, drinker in silhouette.
  p.rect(81, 42, 32, 26, { albedo: C.timber, h: 5 });
  p.rect(84, 45, 26, 20, {
    unlit: true,
    albedo: (x, y) => {
      if ((x - 84) % 7 === 6 || (y - 45) % 7 === 6) return rgb('#4a2a10');
      const sil = (Math.hypot(x - 102, y - 52) < 4) || (x >= 97 && x < 108 && y >= 56) || (x >= 106 && x < 108 && y >= 47 && y < 54) || (x >= 105 && x < 110 && y >= 45 && y < 48);
      if (day) return glassDay(x, y);
      return sil ? rgb('#3a1a0a') : mix(C.glass, C.glassHot, glow(x, y, 92, 50, 16));
    },
  });
  p.rect(80, 66, 34, 3, { albedo: C.woodPale, h: 7 }); // sill
  // Door: recessed planks, iron straps, ring.
  p.rect(40, 64, 32, 48, { albedo: C.timber, h: 4 });
  p.rect(43, 67, 26, 45, {
    albedo: (x, y) => woodAt(x, y, 80, rgb('#7a4a2a')),
    h: (x, y) => pillow(43 + Math.floor((x - 43) / 6.5) * 6.5, 67, 6.5, 45, 1.2, 1.5)(x, y) - 1,
  });
  for (const hy of [74, 100]) {
    p.rect(43, hy, 20, 2, { albedo: C.iron, h: 2, spec: 0.7 });
    for (let bx = 45; bx < 62; bx += 6) p.put(bx, hy, { albedo: rgb('#8a8690'), h: 3, spec: 1 });
  }
  p.fill(61, 85, 67, 91, (x, y) => { const d = Math.hypot(x - 64, y - 88); return d > 1.5 && d < 3; }, { albedo: C.iron, h: 2, spec: 1 });
  p.rect(38, 112, 36, 2, { albedo: C.stone, h: 2 });
  // Lantern on its bracket by the door.
  p.rect(73, 56, 8, 1, { albedo: C.iron, h: 6, spec: 0.6 });
  p.rect(73, 58, 6, 2, { albedo: C.iron, h: 6, spec: 0.6 });
  p.rect(74, 60, 4, 6, day ? { albedo: glassDay, spec: 1 } : { unlit: true, albedo: (x, y) => mix(rgb('#ffc050'), rgb('#fff4c0'), glow(x, y, 76, 62, 3)) });
  p.rect(73, 66, 6, 1, { albedo: C.iron, h: 6, spec: 0.6 });
  // Stone foundation: individually rounded stones.
  for (let y = 98, r = 0; y < 112; y += 5, r++) {
    for (let x = -((r * 5) % 11), k = 0; x < 120; k++) {
      const w = 8 + Math.floor(grain(k, r, 90) * 6);
      const x0 = x, y0 = y, tint = grain(k, r, 91);
      p.fill(x0, y0, x0 + w - 1, y0 + 5, () => true, {
        albedo: (xx, yy) => mix(C.stoneDark, C.stone, clamp01(tint * 0.6 + noise(xx / 2, yy / 2, 92) * 0.4)),
        h: pillow(x0, y0, w - 1, 5, 2, 3),
      });
      x += w;
    }
  }
  // Floats and a net hanging by the door, an anchor against the wall.
  for (const [fx, fy, col] of [[8, 70, C.red], [16, 74, C.white], [24, 70, C.red]] as const) {
    p.line(fx, 50, fx, fy - 3, { albedo: C.rope, h: 2 });
    p.ellipse(fx, fy, 3, 3, { albedo: col, h: dome(fx, fy, 3, 3, 3), spec: 0.4 });
  }
  p.fill(4, 48, 27, 64, (x, y) => ((x + y) % 4 === 0 || (x - y + 100) % 4 === 0) && y < 64 - Math.abs(x - 15) / 2, { albedo: rgb('#9a8a6a'), h: 3 });
  p.rect(10, 86, 3, 24, { albedo: C.iron, h: cylX(10, 3, 3), spec: 0.6 });
  p.fill(2, 102, 22, 110, (x, y) => { const d = Math.hypot(x - 11.5, y - 100); return d > 7 && d < 10 && y > 101; }, { albedo: C.iron, h: 3, spec: 0.6 });
  p.rect(6, 86, 11, 2, { albedo: C.iron, h: 3, spec: 0.6 });
  p.ellipse(11.5, 84, 2, 2, { albedo: C.iron, h: dome(11.5, 84, 2, 2, 2), spec: 0.6 });

  // Hanging sign under the jetty beam.
  p.rect(30, 39, 1, 3, { albedo: C.iron, h: 8 }); p.rect(78, 39, 1, 3, { albedo: C.iron, h: 8 });
  p.rect(28, 42, 52, 20, { albedo: (x, y) => woodAt(x, y, 99, rgb('#6a3e22')), h: pillow(28, 42, 52, 20, 2, 9) });
  p.rect(30, 44, 48, 16, { albedo: rgb('#2a1a20'), h: 9 });

  // ---------------------------------------------------------------- props on the dock
  // Barrel.
  const bx = 140, bw = 26;
  p.fill(bx, 87, bx + bw, 116, (x, y) => { const b = Math.sin(((y - 87) / 29) * Math.PI) * 2; return x >= bx + 2 - b && x < bx + bw - 2 + b; }, {
    albedo: (x, y) => ((x - bx) % 5 === 0 ? rgb('#2a180c') : woodAt(x, y / 3, 95)),
    h: (x, y) => cylX(bx - 2, bw + 4, 10)(x) + Math.sin(((y - 87) / 29) * Math.PI) * 2,
  });
  for (const hy of [91, 101, 110]) p.rect(bx, hy, bw, 2, { albedo: C.iron, h: (x) => cylX(bx - 2, bw + 4, 10)(x) + 2.5, spec: 0.9 });
  p.ellipse(bx + bw / 2, 87, 11, 2, { albedo: rgb('#6a4428'), h: 6 });
  // Crates: bevelled boards, frame, brace, nails.
  const crate = (x0: number, y0: number, s: number) => {
    p.rect(x0, y0, s, s, { albedo: (x, y) => woodAt(x, y / 2, x0), h: (x, y) => 4 + pillow(x0, y0 + Math.floor((y - y0) / 6) * 6, s, 6, 1, 1)(x, y) });
    const fr: Material = { albedo: (x, y) => woodAt(x, y, x0 + 1, C.woodPale), h: 7 };
    p.rect(x0, y0, s, 3, fr); p.rect(x0, y0 + s - 3, s, 3, fr); p.rect(x0, y0, 3, s, fr); p.rect(x0 + s - 3, y0, 3, s, fr);
    p.line(x0 + 3, y0 + s - 4, x0 + s - 4, y0 + 3, fr, 2);
    for (const [nx, ny] of [[1, 1], [s - 2, 1], [1, s - 2], [s - 2, s - 2]]) p.put(x0 + nx, y0 + ny, { albedo: C.iron, h: 8, spec: 1 });
  };
  crate(210, 74, 22); crate(200, 96, 26); crate(228, 100, 24);
  p.fill(198, 94, 228, 112, (x, y) => ((x + y) % 5 === 0 || (x - y + 100) % 5 === 0) && y < 112 - Math.abs(x - 214) / 3, { albedo: rgb('#a89468'), h: 9 });
  // Lobster pot.
  p.fill(118, 100, 136, 114, (x, y) => y > 114 - 14 * Math.sin(((x - 118) / 18) * Math.PI), {
    albedo: (x, y) => ((x % 3 === 0) || (y % 3 === 0) ? rgb('#8a6a40') : rgb('#1a100a')),
    h: (x, y) => ((x % 3 === 0) || (y % 3 === 0) ? 4 : -1),
  });
  // Lantern post on the dock.
  p.rect(179, 68, 5, 48, { albedo: (x, y) => woodAt(x, y / 4, 97, C.timber), h: cylX(179, 5, 4) });
  p.rect(178, 66, 7, 2, { albedo: C.iron, h: 5, spec: 0.8 });
  p.rect(178, 56, 7, 2, { albedo: C.iron, h: 5, spec: 0.8 });
  p.rect(179, 58, 5, 8, day ? { albedo: glassDay, spec: 1 } : { unlit: true, albedo: (x, y) => mix(rgb('#ffc050'), rgb('#fff6d0'), glow(x, y, 181, 62, 3.5)) });
  p.rect(181, 58, 1, 8, { albedo: C.iron, h: 6 });
  // Mooring pole with rope wraps.
  p.rect(286, 46, 6, 66, { albedo: (x, y) => woodAt(x, y / 4, 98, C.timber), h: cylX(286, 6, 4) });
  for (const ry of [52, 55, 98, 101]) p.rect(285, ry, 8, 2, { albedo: C.rope, h: (x) => cylX(285, 8, 5)(x) + 1 });

  // Contact shadows.
  p.darken(130, 112, 176, 118, (x, y) => 0.4 + Math.abs(x - 153) / 50 + (y - 112) * 0.08);
  p.darken(196, 120, 256, 126, (_x, y) => 0.45 + (y - 120) * 0.09);
  p.darken(0, 112, 124, 117, (_x, y) => 0.45 + (y - 112) * 0.1);
  p.darken(176, 115, 190, 118, () => 0.5);
  return p.toCanvas();
}

/** Foreground layer drawn in front of the actors (transparent elsewhere). */
export function paintDockFront(day = false): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  p.ambient = day ? [0.5, 0.52, 0.6] : [0.1, 0.12, 0.28];
  p.lights = day ? [{ dir: [-0.45, -0.55, 0.7], z: 0, color: [1.15, 1.02, 0.82] }] : [
    { dir: [0.35, -0.5, 0.8], z: 0, color: [0.3, 0.36, 0.62] },
    { x: 181, y: 63, z: 40, color: [0.9, 0.55, 0.25], radius: 200 },
  ];
  // Big mooring bollard at the bottom right.
  p.rect(300, 120, 16, 24, { albedo: rgb('#3a3640'), h: cylX(300, 16, 8), spec: 0.6 });
  p.ellipse(308, 120, 10, 3, { albedo: rgb('#4a4650'), h: dome(308, 120, 10, 3, 10), spec: 0.8 });
  for (let i = 0; i < 4; i++) p.rect(300, 126 + i * 3, 16, 2, { albedo: C.rope, h: (x) => cylX(300, 16, 8)(x) + 2 });
  p.line(300, 132, 284, 144, { albedo: C.rope, h: 3 }, 2);
  // Old post at the bottom left.
  p.rect(0, 112, 9, 32, { albedo: (x, y) => woodAt(y, x, 130, C.timber), h: cylX(-1, 11, 5) });
  p.ellipse(4, 112, 5, 2, { albedo: rgb('#6a4a30'), h: 5 });
  return p.toCanvas();
}

/** Dark window glass reflecting a bright sky. */
function glassDay(x: number, y: number): RGB {
  const streak = (x + y * 0.7) % 9 < 2 ? 0.55 : 0;
  return mix(rgb('#1a2a3a'), rgb('#a8c8e0'), clamp01(streak + noise(x / 3, y / 3, 140) * 0.2));
}

/** Morning sky: blue gradient, a low sun, puffy lit clouds. */
function paintDaySky(p: LitCanvas): void {
  const SUN = { x: 60, y: 14 };
  p.rect(0, 0, W, HORIZON, {
    unlit: true,
    albedo: (x, y) => {
      let c = mix(rgb('#3a78c8'), rgb('#a8d0f0'), y / HORIZON);
      c = mix(c, rgb('#fff8e0'), glow(x, y, SUN.x, SUN.y, 50) * 0.6);
      return c;
    },
  });
  const cl = (x: number, y: number) => fbm(x / 34, y / 9, 18) - Math.abs(y - 26) / 40;
  p.fill(0, 4, W, HORIZON - 6, (x, y) => cl(x, y) > 0.42, {
    unlit: true,
    albedo: (x, y) => {
      const top = cl(x, y - 2) <= 0.42 ? 1 : 0;
      const base = cl(x, y + 2) <= 0.42 ? 1 : 0;
      return mix(mix(rgb('#e8f0fa'), rgb('#ffffff'), top * 0.8), rgb('#a8b8d0'), base * 0.6 + clamp01((y - 30) / 40) * 0.3);
    },
  });
}
