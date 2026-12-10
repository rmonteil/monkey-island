import { clamp01 } from '../../engine/paint';
import { R } from './palette';
import { P, cyl, sprite } from './people';

const once = (make: () => HTMLCanvasElement) => {
  let c: HTMLCanvasElement | null = null;
  return () => (c ??= make());
};

/** Coiled rope lying on the dock. */
export const ropeCoil = once(() => sprite(22, 10, (p) => {
  for (let r = 4; r >= 1; r--) {
    p.fill(0, 0, 22, 10, (x, y) => { const d = Math.hypot((x - 10) / 2.2, (y - 5) / 1); return d > r - 0.9 && d <= r + 0.2; }, R.rope,
      (x, y) => clamp01(0.4 + (x - 10) * 0.02 - (y - 5) * 0.06 + ((x + y * 2) % 3 === 0 ? 0.25 : 0)));
  }
  p.line(18, 6, 21, 8, R.rope, 0.5);
}));

/** Tricorn sitting on top of the mooring pole. */
export const poleHat = once(() => sprite(20, 9, (p) => {
  p.rect(6, 1, 9, 5, P.hat, (x) => cyl(x, 6, 9, 0.5));
  p.rect(1, 5, 18, 3, P.hat, (x) => cyl(x, 1, 18, 0.45));
  p.rect(0, 3, 2, 3, P.hat, 0.6); p.rect(18, 3, 2, 3, P.hat, 0.6);
  p.rect(1, 7, 18, 1, P.gold, (x) => cyl(x, 1, 18, 0.5));
}));

/** Seagull, sitting (wings folded) or flapping. */
export const gull = (wingsUp: boolean) => (wingsUp ? gullUp() : gullDown());
const gullBody = (p: Parameters<Parameters<typeof sprite>[2]>[0], up: boolean) => {
  p.ellipse(8, 9, 6, 3, P.white, (x, y) => clamp01(0.9 - (y - 6) * 0.08 + (x - 4) * 0.01));
  p.ellipse(13, 5, 3, 3, P.white, (x) => 0.85 + (x - 10) * 0.02);
  p.rect(16, 5, 3, 1, R.glint, 0.8); p.set(16, 6, R.glint, 0.5);
  p.set(14, 4, P.dark, 0);
  p.rect(1, 8, 4, 2, P.grey, 0.3); // tail
  if (up) {
    p.poly([{ x: 5, y: 8 }, { x: 0, y: 0 }, { x: 4, y: 1 }, { x: 10, y: 8 }], P.grey, (x) => 0.55 + x * 0.02);
  } else {
    p.ellipse(7, 9, 4, 2, P.grey, (x) => 0.45 + (x - 3) * 0.04);
  }
  p.rect(7, 12, 1, 2, R.glint, 0.7); p.rect(10, 12, 1, 2, R.glint, 0.7);
};
const gullDown = once(() => sprite(20, 15, (p) => gullBody(p, false)));
const gullUp = once(() => sprite(20, 15, (p) => gullBody(p, true)));
