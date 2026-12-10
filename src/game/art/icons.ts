import { noise, clamp01 } from '../../engine/paint';
import { R } from './palette';
import { P, cyl, sprite } from './people';

/** Inventory icons (32×18), painted with the same ramps as the rooms. */
const draw = (paint: Parameters<typeof sprite>[2]) => {
  let c: HTMLCanvasElement | null = null;
  return (g: CanvasRenderingContext2D) => g.drawImage((c ??= sprite(32, 18, paint)), 0, 0);
};

export const ICONS = {
  rope: draw((p) => {
    for (let r = 6; r >= 2; r -= 2) {
      p.fill(6, 1, 28, 17, (x, y) => { const d = Math.hypot((x - 16) / 1.6, y - 9); return d > r - 1 && d <= r + 0.6; }, R.rope,
        (x, y) => clamp01(0.45 + (16 - x) * 0.01 - (y - 9) * 0.05 + (((x + y) % 3) === 0 ? 0.25 : 0)));
    }
    p.line(25, 13, 30, 16, R.rope, 0.5, 1);
  }),
  herring: draw((p) => {
    p.ellipse(15, 9, 10, 4, P.grey, (x, y) => clamp01(0.75 - (y - 5) * 0.1 + noise(x, y, 3) * 0.15));
    p.rect(6, 10, 18, 2, R.warm, (x) => 0.25 + (x - 6) * 0.01);
    p.poly([{ x: 24, y: 9 }, { x: 30, y: 5 }, { x: 30, y: 13 }], P.grey, 0.4);
    p.set(8, 8, P.dark, 0); p.set(7, 8, P.white, 1);
    p.line(12, 6, 13, 11, P.grey, 0.3); p.line(16, 6, 17, 11, P.grey, 0.3);
  }),
  hat: draw((p) => {
    p.rect(10, 3, 12, 8, P.hat, (x) => cyl(x, 10, 12, 0.5));
    p.rect(3, 10, 26, 4, P.hat, (x) => cyl(x, 3, 26, 0.45));
    p.rect(2, 7, 3, 4, P.hat, 0.6); p.rect(27, 7, 3, 4, P.hat, 0.6);
    p.rect(3, 13, 26, 1, P.gold, (x) => cyl(x, 3, 26, 0.5));
    p.line(18, 4, 24, 1, P.white, 1); p.line(18, 5, 23, 2, P.grey, 0.6);
  }),
  coin: draw((p) => {
    p.ellipse(16, 9, 7, 7, P.gold, (x, y) => clamp01(0.55 + (16 - x) * 0.03 + (9 - y) * 0.03));
    p.fill(9, 2, 24, 17, (x, y) => { const d = Math.hypot(x - 16, y - 9); return d > 5 && d < 6; }, P.gold, 0.3);
    p.rect(15, 6, 2, 7, P.gold, 0.25); p.rect(13, 8, 6, 1, P.gold, 0.25);
    p.set(13, 5, P.white, 1);
  }),
  grog: draw((p) => {
    p.rect(9, 3, 14, 14, R.iron, (x) => cyl(x, 9, 14, 0.5));
    p.rect(9, 3, 14, 3, P.dress, (x, y) => (y === 3 ? 1 : 0.7) - (x - 9) * 0.02);
    p.ellipse(13, 2, 3, 1, P.white, 0.7); p.ellipse(19, 2, 2, 1, P.white, 0.5); // fumes
    p.rect(23, 6, 4, 2, R.iron, 0.4); p.rect(25, 6, 2, 8, R.iron, 0.4); p.rect(23, 12, 4, 2, R.iron, 0.4);
    for (const hy of [8, 14]) p.rect(9, hy, 14, 1, R.iron, (x) => cyl(x, 9, 14, 0.25));
  }),
};
