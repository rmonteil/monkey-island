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

const RUBBER = ['#0a0a08', '#1a1a14', '#2a2a22', '#3e3e32', '#56564a'];
const YELLOW = ['#4a3a08', '#8a6a10', '#c89a1a', '#f0c830', '#fff080'];
const GREEN = ['#0e2a12', '#1e4a22', '#2e6a32', '#4a8a4a', '#7aba6a'];
const SEA = ['#0a2a4a', '#1a4a7a', '#3a7aaa', '#6aaad0', '#a8d8f0'];
const STEELR = ['#2a2a32', '#4a4a56', '#7a7a88', '#aaaab8', '#e0e0ea'];

export const STORY_ICONS = {
  /** "You are here" board, unscrewed from its post. */
  panneau: draw((p) => {
    p.rect(4, 2, 24, 15, WOOD, 0.4);
    p.fill(6, 4, 26, 15, () => true, GREEN, (x, y) => (noise(x / 4, y / 4, 11) > 0.5 ? 0.7 : 0));
    p.fill(6, 4, 26, 15, (x, y) => noise(x / 4, y / 4, 11) <= 0.5, SEA, (x, y) => clamp01(0.5 + noise(x, y, 12) * 0.3));
    p.set(17, 9, INK, 2); p.set(18, 9, INK, 2); p.line(19, 8, 22, 5, INK, 2);
  }),
  /** Paulette's best map: every island joined by land. */
  carteTerre: draw((p) => {
    p.rect(3, 2, 26, 15, PAPER, (x, y) => clamp01(0.7 + (noise(x / 3, y / 3, 13) - 0.5) * 0.4));
    for (const [x, y, r] of [[9, 7, 3], [20, 6, 3], [15, 12, 3], [24, 12, 2]]) p.ellipse(x, y, r, r - 0.5, GREEN, 0.6);
    p.line(9, 7, 20, 6, GREEN, 0.4); p.line(15, 12, 9, 7, GREEN, 0.4); p.line(15, 12, 24, 12, GREEN, 0.4);
    p.set(5, 15, INK, 1);
  }),
  /** Firmin's spare rubber sea boots. */
  bottes: draw((p) => {
    for (const bx of [7, 17]) {
      p.rect(bx, 2, 7, 12, YELLOW, (x) => clamp01(0.45 + (x - bx) * 0.08));
      p.rect(bx, 13, 11, 4, YELLOW, (x) => clamp01(0.35 + (x - bx) * 0.05));
      p.rect(bx, 2, 7, 1, YELLOW, 0.95);
      p.rect(bx, 16, 11, 1, RUBBER, 0.3);
    }
  }),
  /** The invisible key: an empty slot with a hint of sparkle. */
  cleInvisible: draw((p) => {
    for (const [x, y] of [[10, 6], [16, 9], [22, 7], [13, 12], [19, 13]]) { p.set(x, y, P.white, 1); p.set(x + 1, y, P.white, 0); }
  }),
  /** A rotten plank off the hull, with a barnacle. */
  planche: draw((p) => {
    p.poly([{ x: 3, y: 7 }, { x: 29, y: 4 }, { x: 30, y: 10 }, { x: 4, y: 14 }], WOOD, (x, y) => clamp01(0.4 + (noise(x / 5, y, 14) - 0.5) * 0.6));
    p.ellipse(10, 10, 1.5, 1.5, P.grey, 0.8);
    p.ellipse(22, 7, 2, 1.5, GREEN, 0.5);
    p.set(28, 6, INK, 0); p.set(27, 9, INK, 0);
  }),
  /** Stamped wreck-removal permit. */
  permis: draw((p) => {
    p.rect(6, 1, 20, 16, PAPER, (x, y) => clamp01(0.75 + (noise(x / 3, y / 3, 15) - 0.5) * 0.2));
    for (const y of [4, 6, 8]) p.line(9, y, 22, y, PAPER, 0.15);
    p.ellipse(17, 12, 5, 3, INK, (x, y) => (Math.abs(Math.hypot((x - 17) / 5, (y - 12) / 3) - 0.8) < 0.25 ? 2 : 1));
  }),
  /** Placeholder for later chapters. */
  steel: draw((p) => { p.line(4, 14, 28, 3, STEELR, 3); }),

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
