import { noise, clamp01 } from '../../engine/paint';
import { P, sprite } from './people';

/** Inventory icons for the story items (32×18), same painter as icons.ts. */
const draw = (paint: Parameters<typeof sprite>[2]) => {
  let c: HTMLCanvasElement | null = null;
  return (g: CanvasRenderingContext2D) => g.drawImage((c ??= sprite(32, 18, paint)), 0, 0);
};

const WOOD = ['#2a160c', '#4a2a14', '#6a4022', '#8a5a32', '#a8744a'];
const SLATE = ['#101418', '#1c2228', '#2a3238', '#3a444c'];
const PAPER = ['#5a4a2a', '#8a7a4a', '#b8a874', '#dccc98', '#f4ecc8'];
const INK = ['#2a0a0a', '#6a1a1a', '#a02a2a'];

export const STORY_ICONS = {
  /** Mère Trognon's slate of debts, chalk tally marks. */
  ardoise: draw((p) => {
    p.rect(5, 2, 22, 15, WOOD, (x, y) => clamp01(0.55 + (16 - x) * 0.01 - (y - 2) * 0.02 + (noise(x / 3, y, 4) - 0.5) * 0.3));
    p.rect(7, 4, 18, 11, SLATE, (x, y) => clamp01(0.5 + noise(x / 4, y / 4, 5) * 0.4 - (y - 4) * 0.02));
    for (let i = 0; i < 4; i++) p.line(9 + i * 2, 6, 9 + i * 2, 10, P.white, 0);
    p.line(8, 10, 16, 6, P.white, 0);
    p.line(18, 7, 23, 7, P.grey, 0.8); p.line(18, 9, 22, 9, P.grey, 0.8); p.line(18, 12, 23, 12, P.grey, 0.8);
  }),
  /** Deed of the Vieille Godasse: rolled parchment with a red seal. */
  titre: draw((p) => {
    p.rect(6, 3, 20, 12, PAPER, (x, y) => clamp01(0.7 - Math.abs(y - 8) * 0.03 + (noise(x / 3, y / 3, 7) - 0.5) * 0.35));
    p.ellipse(6, 9, 2, 6, PAPER, (_x, y) => clamp01(0.45 - (y - 9) * 0.04));
    p.ellipse(26, 9, 2, 6, PAPER, (_x, y) => clamp01(0.55 - (y - 9) * 0.04));
    for (const y of [6, 8, 10]) p.line(10, y, 21, y, PAPER, 0.15);
    p.ellipse(20, 12, 3, 3, INK, (x, y) => clamp01(0.7 - (x - 19) * 0.1 - (y - 11) * 0.1));
    p.ellipse(12, 11, 2, 1, PAPER, 0.35); // the grog stain
  }),
};
