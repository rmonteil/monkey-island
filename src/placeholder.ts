import { WIDTH, HEIGHT } from './engine/screen';

/**
 * Temporary procedural scene (step 1) to prove rendering and deployment:
 * a harbour at dusk. Drawn once into an offscreen canvas, then blitted.
 */
const SKY = ['#1a1033', '#2b1650', '#4a1d63', '#7a2a6b', '#b8456a', '#e3765c', '#f5a65b'];
const HORIZON = 120;

export function paintBackground(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = WIDTH;
  c.height = HEIGHT;
  const g = c.getContext('2d')!;

  // Banded sky with ordered dithering between bands.
  const band = HORIZON / SKY.length;
  for (let y = 0; y < HORIZON; y++) {
    const f = y / band;
    const i = Math.floor(f);
    const t = f - i;
    for (let x = 0; x < WIDTH; x++) {
      const bayer = ((x & 1) * 2 + (y & 1) * 3) % 4 / 4;
      g.fillStyle = SKY[Math.min(t > bayer + 0.5 ? i + 1 : i, SKY.length - 1)];
      g.fillRect(x, y, 1, 1);
    }
  }

  // Setting sun.
  g.fillStyle = '#ffd27a';
  disc(g, 230, HORIZON - 4, 16);

  // Island silhouette with palm trees.
  g.fillStyle = '#2a1230';
  for (let x = 0; x < WIDTH; x++) {
    const fade = Math.max(0, Math.min(1, (190 - x) / 40));
    const h = Math.round((14 + Math.sin(x / 23) * 6 + Math.sin(x / 7) * 2) * Math.sqrt(fade));
    if (h > 0) g.fillRect(x, HORIZON - h, 1, h);
  }
  palm(g, 40, HORIZON - 18);
  palm(g, 120, HORIZON - 16);

  // Sea.
  g.fillStyle = '#1d2450';
  g.fillRect(0, HORIZON, WIDTH, 40);
  // Wooden dock in the foreground.
  g.fillStyle = '#4b2a1a';
  g.fillRect(0, 160, WIDTH, 40);
  g.fillStyle = '#6b3d22';
  for (let x = 0; x < WIDTH; x += 16) g.fillRect(x, 160, 15, 40);
  g.fillStyle = '#2e170d';
  for (let x = 24; x < WIDTH; x += 64) g.fillRect(x, 150, 5, 50);
  return c;
}

function disc(g: CanvasRenderingContext2D, cx: number, cy: number, r: number): void {
  for (let y = -r; y <= r; y++) {
    const w = Math.round(Math.sqrt(r * r - y * y));
    g.fillRect(cx - w, cy + y, w * 2, 1);
  }
}

function palm(g: CanvasRenderingContext2D, x: number, y: number): void {
  for (let i = 0; i < 22; i++) g.fillRect(x + Math.round(Math.sin(i / 6) * 3), y - i, 2, 1);
  const top = y - 22;
  for (const [dx, dy] of [[-1, 0], [1, 0], [-1, 1], [1, 1], [0, -1]]) {
    for (let i = 0; i < 10; i++) g.fillRect(x + dx * i, top + dy * Math.floor(i * i / 14), 2, 1);
  }
}

/** Animated glints on the water, drawn every frame. */
export function drawWater(g: CanvasRenderingContext2D, time: number): void {
  g.fillStyle = '#f5a65b';
  for (let row = 0; row < 8; row++) {
    const y = HORIZON + 2 + row * 4;
    const spread = 10 + row * 4;
    for (let k = 0; k < 4; k++) {
      const phase = Math.sin(time * 1.5 + row * 1.7 + k * 2.3);
      const x = 230 + Math.round(phase * spread) - 3;
      g.fillRect(x, y, 3 + (row >> 1), 1);
    }
  }
}
