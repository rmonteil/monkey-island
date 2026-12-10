import { Painter, fbm, noise, grain, glow, clamp01, type Pt } from '../../engine/paint';
import { R } from './palette';

const W = 320, H = 144;
const HORIZON = 70;
const SUN = { x: 236, y: 66 };
const WINDOW = { x: 97, y: 52 };
const LANTERN = { x: 76, y: 64 };

/** Light hitting the scene: dusk from the right plus warm tavern lights. */
function warmLight(x: number, y: number): number {
  return glow(x, y, WINDOW.x, WINDOW.y + 60, 70, 0.45) * 0.45 + glow(x, y, LANTERN.x, LANTERN.y, 34) * 0.5;
}
const dusk = (x: number) => 0.12 * (x / W);

export function paintDock(): Painter {
  const p = new Painter(W, H);

  // ---- Sky with stars and a sunset glow.
  p.rect(0, 0, W, HORIZON, R.sky, (x, y) => {
    const t = y / HORIZON;
    return clamp01(0.06 + t ** 1.35 * 0.78 + glow(x, y, SUN.x, SUN.y, 150, 0.55) * 0.32 + (fbm(x / 60, y / 14, 1) - 0.5) * 0.05);
  });
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(grain(i, 1, 7) * W), y = Math.floor(grain(i, 2, 7) ** 1.8 * 30);
    p.set(x, y, R.white, grain(i, 3, 7) > 0.7 ? 1 : 0.55);
  }
  // Long streaky clouds, lit from below by the sun.
  const cloud = (x: number, y: number) => fbm(x / 55, y / 5.5, 4) - (Math.abs(y - 36) / 60);
  p.fill(0, 8, W, HORIZON - 6, (x, y) => cloud(x, y) > 0.47, R.cloud, (x, y) => {
    const under = cloud(x, y + 2) <= 0.47 ? 0.3 : 0;
    const sun = glow(x, y, SUN.x, SUN.y, 190, 0.6);
    return clamp01(0.12 + (y / HORIZON) * 0.35 + sun * 0.45 + under);
  });
  // Sun, half sunk behind the horizon.
  p.ellipse(SUN.x, SUN.y, 13, 13, R.sun, (x, y) => clamp01(0.35 + (SUN.y + 13 - y) / 40 + glow(x, y, SUN.x - 4, SUN.y - 5, 10) * 0.6));
  for (const y of [58, 62, 65]) p.rect(SUN.x - 14, y, 28, 1, R.cloud, (x) => 0.75 + glow(x, y, SUN.x, y, 14) * 0.2);

  // ---- Distant islands, a palm grove and a ship at anchor.
  const islandH = (x: number) => Math.max(0, 9 + Math.sin(x / 13) * 4 + Math.sin(x / 5) * 1.2 - Math.abs(x - 168) / 8.5);
  p.fill(120, HORIZON - 20, 220, HORIZON, (x, y) => y > HORIZON - islandH(x), R.far, (x, y) => 0.25 + (HORIZON - y) / 30 + glow(x, y, SUN.x, SUN.y, 120) * 0.4);
  for (const [px, ph] of [[150, 16], [158, 13], [186, 15]] as const) {
    const base = HORIZON - islandH(px);
    p.line(px, base, px + 2, base - ph, R.far, 0.4);
    for (const [dx, dy] of [[-6, 3], [6, 2], [-4, -1], [5, -2], [0, -3]]) p.line(px + 2, base - ph, px + 2 + dx, base - ph + dy + 2, R.far, 0.5);
  }
  // Galleon silhouette (hull, three masts, furled sails), slightly hazy.
  const ship = (x: number, y: number) => {
    p.poly([{ x, y }, { x: x + 34, y }, { x: x + 30, y: y + 5 }, { x: x + 4, y: y + 5 }], R.hull, 0.6);
    p.rect(x + 26, y - 4, 9, 4, R.hull, 0.6);
    for (const [mx, mh] of [[8, 26], [18, 30], [28, 22]] as const) {
      p.rect(x + mx, y - mh, 1, mh, R.hull, 0.8);
      for (let k = 0; k < 3; k++) p.rect(x + mx - 5 + k, y - mh + 4 + k * 8, 11 - k * 2, 2, R.far, 0.55);
    }
    p.line(x + 8, y - 26, x - 4, y, R.hull, 0.9);
    p.line(x + 28, y - 22, x + 40, y - 1, R.hull, 0.9);
  };
  ship(258, HORIZON - 1);

  // ---- Sea: darker towards us, sun reflection broken into streaks.
  p.rect(0, HORIZON, W, 34, R.sea, (x, y) => {
    const d = (y - HORIZON) / 34;
    const wave = fbm(x / 18, y * 0.9, 9) - 0.5;
    return clamp01(0.62 - d * 0.45 + wave * 0.35 + glow(x, y, SUN.x, HORIZON, 120, 0.25) * 0.25);
  });
  p.fill(0, HORIZON, W, HORIZON + 34, (x, y) => {
    const spread = 9 + (y - HORIZON) * 1.4;
    if (Math.abs(x - SUN.x) > spread) return false;
    return noise(x / 5, y * 1.7, 11) > 0.45 + (Math.abs(x - SUN.x) / spread) * 0.4;
  }, R.glint, (x, y) => clamp01(1 - (y - HORIZON) / 40 - Math.abs(x - SUN.x) / 60));
  p.rect(0, HORIZON, W, 1, R.glint, (x) => 0.25 + glow(x, HORIZON, SUN.x, HORIZON, 90) * 0.7);

  // ---- Dock planks, in rows that widen towards the viewer.
  let y = 104, row = 0;
  while (y < H) {
    const h = 3 + row;
    const y0 = y, r = row;
    const off = (r * 37) % 53;
    p.rect(0, y0, W, h, R.plank, (x, yy) => {
      const seam = (x + off) % 53 < 1;
      if (yy === y0 + h - 1 || seam) return 0.03;
      const top = yy === y0 ? 0.14 : 0;
      const grainV = (noise(x / 14, yy * 1.3 + r * 7, 3) - 0.5) * 0.3 + (grain(x, yy, 5) - 0.5) * 0.07;
      const knot = glow(x, yy, ((r * 97) % 300) + 10, y0 + h / 2, 3, 0.5) * -0.3;
      return clamp01(0.36 + r * 0.025 + top + grainV + knot + dusk(x) + warmLight(x, yy));
    });
    // Nails at seams.
    for (let x = 53 - off; x < W; x += 53) { p.set(x + 2, y0 + 1, R.iron, 0.8); if (h > 5) p.set(x + 2, y0 + h - 3, R.iron, 0.6); }
    y += h;
    row++;
  }
  // Back edge of the dock against the water.
  p.rect(0, 102, W, 2, R.timber, (x) => 0.55 + dusk(x) * 2);

  // ---- Tavern.
  // Roof shingles with an overhang.
  for (let r2 = 0; r2 < 5; r2++) {
    const yy = -1 + r2 * 3, x1 = 132 - r2 * 3;
    p.rect(0, yy, x1, 4, R.roof, (x, y2) => {
      const seam = (x + r2 * 4) % 8 === 0;
      return clamp01((seam ? 0.1 : 0.35) + (y2 - yy) * 0.08 + (grain(x, y2, 2) - 0.5) * 0.12 + (x > x1 - 4 ? 0.25 : 0));
    });
  }
  // Chimney.
  p.rect(18, -2, 14, 8, R.brick, (x, y2) => ((y2 % 3 === 0 || (x + (Math.floor(y2 / 3) % 2) * 3) % 6 === 0) ? 0.1 : 0.55 + (x - 18) / 40));
  p.rect(16, -2, 18, 2, R.stone, 0.5);
  // Plaster wall, weathered, with a patch of exposed brick.
  p.rect(0, 14, 120, 84, R.plaster, (x, y2) => {
    const stain = fbm(x / 16, y2 / 16, 21);
    const run = noise(x / 3, y2 / 30, 22) * 0.12; // rain streaks
    return clamp01(0.38 + stain * 0.28 - run + (grain(x, y2, 23) - 0.5) * 0.08 + warmLight(x, y2) * 0.8 + dusk(x));
  });
  p.fill(4, 70, 36, 96, (x, y2) => fbm(x / 9, y2 / 9, 30) > 0.56, R.brick, (x, y2) => ((y2 % 4 === 0 || (x + (Math.floor(y2 / 4) % 2) * 4) % 8 === 0) ? 0.08 : 0.5 + (grain(x, y2, 31) - 0.5) * 0.2));
  // Eave shadow.
  p.tone(0, 14, 124, 22, (_x, y2, v) => v * (0.55 + (y2 - 14) * 0.05));
  // Timber framing: posts, beam, braces.
  const beam = (pts: Pt[], vert: boolean) => p.poly(pts, R.timber, (x, y2) => {
    const along = vert ? y2 : x;
    return clamp01(0.4 + (noise(along / 9, (vert ? x : y2) * 1.4, 40) - 0.5) * 0.35 + warmLight(x, y2) * 0.6);
  });
  for (const x of [0, 36, 76, 116]) beam([{ x, y: 14 }, { x: x + 4, y: 14 }, { x: x + 4, y: 98 }, { x, y: 98 }], true);
  beam([{ x: 0, y: 14 }, { x: 120, y: 14 }, { x: 120, y: 18 }, { x: 0, y: 18 }], false);
  beam([{ x: 0, y: 94 }, { x: 120, y: 94 }, { x: 120, y: 98 }, { x: 0, y: 98 }], false);
  beam([{ x: 80, y: 66 }, { x: 84, y: 66 }, { x: 116, y: 92 }, { x: 112, y: 92 }], true);
  beam([{ x: 112, y: 18 }, { x: 116, y: 18 }, { x: 84, y: 38 }, { x: 80, y: 38 }], true);
  // Stone foundation.
  p.rect(0, 98, 120, 14, R.stone, (x, y2) => {
    const rowI = Math.floor((y2 - 98) / 5), sx = x + rowI * 5;
    const w = 10 + (Math.floor(sx / 11) % 3);
    const edge = (y2 - 98) % 5 === 0 || sx % w === 0;
    if (edge) return 0.05;
    return clamp01(0.32 + noise(Math.floor(sx / w), rowI, 50) * 0.3 + ((y2 - 98) % 5 === 1 ? 0.15 : 0) + warmLight(x, y2) * 0.7);
  });
  // Window: thick frame, warm glass, a drinker's silhouette.
  p.rect(82, 38, 30, 28, R.timber, 0.35);
  p.rect(84, 40, 26, 24, R.warm, (x, y2) => clamp01(0.45 + glow(x, y2, 92, 46, 22) * 0.6));
  p.ellipse(103, 50, 4, 4, R.timber, 0.2); // head
  p.rect(99, 54, 9, 10, R.timber, 0.2); // shoulders
  p.rect(106, 47, 2, 6, R.timber, 0.2); // raised arm
  p.rect(106, 45, 4, 3, R.timber, 0.25); // mug
  p.rect(96, 40, 2, 24, R.timber, 0.3);
  p.rect(84, 51, 26, 2, R.timber, 0.3);
  p.rect(82, 64, 30, 3, R.timber, 0.6); // sill
  p.tone(70, 30, 124, 76, (x, y2, v) => (x >= 82 && x < 112 && y2 >= 38 && y2 < 67) ? v : v + glow(x, y2, 97, 52, 30) * 0.12);
  // Door with planks, iron straps and a ring handle.
  p.rect(40, 64, 32, 48, R.timber, 0.3);
  p.rect(43, 67, 26, 45, R.plank, (x, y2) => {
    if ((x - 43) % 6 === 5) return 0.05;
    return clamp01(0.28 + (noise(x * 1.3, y2 / 10, 60) - 0.5) * 0.3 + (x - 43) * 0.004 + warmLight(x, y2) * 0.5);
  });
  for (const hy of [74, 100]) {
    p.rect(43, hy, 20, 2, R.iron, (x) => 0.3 + (x - 43) / 60);
    for (let bx = 45; bx < 62; bx += 6) p.set(bx, hy, R.iron, 0.95);
  }
  p.ellipse(64, 88, 2, 2, R.iron, 0.7); p.set(64, 88, R.plank, 0.2);
  p.rect(38, 112, 36, 2, R.stone, 0.45); // door step
  // Lantern by the door, with its glow on the wall.
  p.rect(LANTERN.x - 1, 56, 6, 1, R.iron, 0.4);
  p.rect(LANTERN.x - 3, 58, 6, 2, R.iron, 0.5);
  p.rect(LANTERN.x - 2, 60, 4, 6, R.warm, 0.95);
  p.rect(LANTERN.x - 3, 66, 6, 1, R.iron, 0.5);
  // Hanging sign: iron bracket, board, painted one-eyed sardine.
  p.rect(2, 22, 74, 2, R.iron, (x) => 0.35 + x / 300);
  p.line(8, 24, 8, 29, R.iron, 0.5); p.line(70, 24, 70, 29, R.iron, 0.5);
  p.rect(4, 29, 70, 26, R.plank, (x, y2) => (x === 4 || x === 73 || y2 === 29 || y2 === 54) ? 0.12 : clamp01(0.42 + (noise(x / 8, y2 * 1.5, 70) - 0.5) * 0.25 + warmLight(x, y2) * 0.4));
  p.rect(6, 31, 66, 22, R.timber, (x, y2) => 0.3 + (noise(x / 6, y2, 71) - 0.5) * 0.15);
  p.ellipse(14, 42, 6, 3, R.fish, (x, y2) => clamp01(0.75 - (y2 - 39) * 0.12 + (x - 8) * 0.01));
  p.poly([{ x: 19, y: 42 }, { x: 23, y: 39 }, { x: 23, y: 45 }], R.fish, 0.45);
  p.rect(10, 41, 2, 2, R.black, 0); // eye patch
  p.line(9, 39, 13, 42, R.black, 0);
  p.set(9, 44, R.paint, 0.8); // mouth

  // ---- Props on the dock.
  // Barrel: cylinder shading, staves, iron hoops.
  const bx = 140, bw = 26;
  const prof = (x: number) => Math.cos(((x - bx) / bw - 0.68) * Math.PI) * 0.5 + 0.5;
  p.fill(bx, 87, bx + bw, 116, (x, y2) => {
    const bulge = Math.sin(((y2 - 87) / 29) * Math.PI) * 2;
    return x >= bx + 2 - bulge && x < bx + bw - 2 + bulge;
  }, R.plank, (x, y2) => ((x - bx) % 5 === 0 ? 0.08 : clamp01(0.15 + prof(x) * 0.55 + (noise(x, y2 / 8, 80) - 0.5) * 0.15)));
  for (const hy of [91, 101, 110]) p.rect(bx, hy, bw, 2, R.iron, (x) => clamp01(0.15 + prof(x) * 0.8));
  p.ellipse(bx + bw / 2, 87, 11, 2, R.plank, (x) => 0.45 + prof(x) * 0.3);
  // Crates with grain, frames, braces; a fishing net over the lower one.
  const crate = (x0: number, y0: number, s: number) => {
    p.rect(x0, y0, s, s, R.plank, (x, y2) => clamp01(0.32 + (noise(x / 9, y2 * 1.2, x0) - 0.5) * 0.25 + (x - x0) / s * 0.2 + ((y2 - y0) % 6 === 0 ? -0.2 : 0)));
    const edge = (x: number, y2: number) => clamp01(0.5 + (x - x0) / s * 0.3 - (y2 - y0) / s * 0.1);
    p.rect(x0, y0, s, 3, R.plank, (x, y2) => edge(x, y2) + 0.1);
    p.rect(x0, y0 + s - 3, s, 3, R.plank, edge);
    p.rect(x0, y0, 3, s, R.plank, edge);
    p.rect(x0 + s - 3, y0, 3, s, R.plank, (x, y2) => edge(x, y2) + 0.1);
    p.line(x0 + 3, y0 + s - 4, x0 + s - 4, y0 + 3, R.plank, 0.55, 2);
    for (const [nx, ny] of [[1, 1], [s - 2, 1], [1, s - 2], [s - 2, s - 2]]) p.set(x0 + nx, y0 + ny, R.iron, 0.9);
    p.tone(x0 - 2, y0 + s, x0 + s + 4, y0 + s + 3, (_x, _y, v) => v * 0.5);
  };
  crate(210, 74, 22); crate(200, 96, 26); crate(228, 100, 24);
  p.fill(198, 94, 228, 112, (x, y2) => ((x + y2) % 5 === 0 || (x - y2 + 100) % 5 === 0) && grain(x, y2, 90) > 0.15 && y2 < 112 - Math.abs(x - 214) / 3, R.rope, (x) => 0.35 + (x - 198) / 60);
  // Mooring pole with rope wraps.
  p.rect(286, 46, 6, 66, R.timber, (x, y2) => clamp01(0.25 + (x - 286) * 0.08 + (noise(x, y2 / 7, 95) - 0.5) * 0.2 + dusk(x)));
  for (const ry of [52, 55, 98, 101]) p.rect(285, ry, 8, 2, R.rope, (x) => 0.3 + (x - 285) * 0.06);
  // Contact shadows.
  p.tone(132, 112, 176, 118, (x, y2, v) => v * (0.45 + Math.abs(x - 153) / 60 + (y2 - 112) * 0.06));
  p.tone(0, 112, 122, 117, (_x, y2, v) => v * (0.5 + (y2 - 112) * 0.1));
  return p;
}
