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
const SCARLET = ['#3a0606', '#7a0e0a', '#b81a12', '#e83a2a', '#ff7a5a'];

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
  /** A bowl of Firmin's soup, steaming and slightly corrosive. */
  soupe: draw((p) => {
    p.fill(7, 8, 25, 17, (x, y) => ((x - 16) / 9) ** 2 + ((y - 8) / 8) ** 2 < 1 && y >= 9, P.white, (x, y) => clamp01(0.4 + (16 - x) * 0.03 - (y - 9) * 0.03));
    p.ellipse(16, 9, 8, 2, ['#5a1a08', '#8a3a10', '#c86a20', '#e8a040'], (x) => clamp01(0.5 + (16 - x) * 0.04));
    for (const [x, y] of [[13, 5], [17, 3], [20, 5]]) p.set(x, y, P.grey, 3);
  }),
  /** Gertrude's oil can. */
  burette: draw((p) => {
    p.ellipse(13, 12, 7, 5, STEELR, (x, y) => clamp01(0.55 + (13 - x) * 0.05 - (y - 12) * 0.05));
    p.line(19, 9, 29, 3, STEELR, 2);
    p.rect(11, 4, 4, 4, STEELR, 1);
    p.line(5, 8, 7, 14, STEELR, 1);
  }),
  /** Maître Pointevers' rapier. */
  epee: draw((p) => {
    p.line(9, 15, 30, 2, STEELR, 4); p.line(9, 16, 30, 3, STEELR, 2);
    p.line(4, 12, 10, 17, P.gold, 2); p.line(5, 13, 9, 17, P.gold, 3);
    p.line(2, 18, 5, 16, WOOD, 2);
  }),
  /** Torn theatre poster, rolled. */
  affiche: draw((p) => {
    p.rect(6, 3, 20, 13, PAPER, (x, y) => clamp01(0.7 + (noise(x / 3, y / 3, 16) - 0.5) * 0.3));
    p.rect(6, 5, 20, 3, INK, 1);
    p.line(8, 11, 22, 11, PAPER, 0.2); p.line(8, 13, 18, 13, PAPER, 0.2);
    p.set(26, 15, PAPER, 0); p.set(25, 16, PAPER, 0);
  }),
  /** The Master's notebook of ripostes. */
  carnet: draw((p) => {
    p.rect(7, 2, 18, 15, INK, 0);
    p.rect(8, 3, 16, 13, ['#2a0a0a', '#4a1a14', '#6a2a1e'], (x) => clamp01(0.5 + (16 - x) * 0.03));
    p.rect(22, 3, 2, 13, PAPER, 0.8);
    p.rect(11, 7, 10, 3, P.gold, 0.7);
  }),
  /** The key of Fort-Paperasse: big, iron, with a binder ring for a bow. */
  cleFort: draw((p) => {
    p.fill(3, 4, 15, 16, (x, y) => { const d = Math.hypot(x - 9, y - 10); return d > 3 && d < 6; }, STEELR, (x, y) => clamp01(0.6 - (x - 9) * 0.04 - (y - 10) * 0.04));
    p.rect(14, 9, 15, 3, STEELR, (_x, y) => (y === 9 ? 0.8 : 0.4));
    p.rect(24, 12, 2, 4, STEELR, 0.4); p.rect(27, 12, 2, 3, STEELR, 0.4);
  }),
  /** Alexandrin, ready to perch. */
  perroquet: draw((p) => {
    p.ellipse(15, 10, 5, 6, SCARLET, (x) => clamp01(0.55 + (15 - x) * 0.06));
    p.line(12, 12, 10, 17, SEA, 2);
    p.ellipse(18, 5, 3.5, 3.5, SCARLET, 0.7);
    p.ellipse(13, 10, 2.5, 4, GREEN, 0.6);
    p.set(19, 4, P.white, 1); p.set(20, 4, P.dark, 0);
    p.rect(21, 5, 2, 3, P.white, 0);
  }),

  /** Ticket n° 9999, torn off the dispenser. */
  ticket: draw((p) => {
    p.rect(8, 5, 16, 9, ['#3a0a08', '#7a1a12', '#c84a3a', '#e88a6a'], (_x, y) => clamp01(0.7 - (y - 5) * 0.03));
    for (const x of [10, 13, 16, 19]) p.rect(x, 8, 2, 3, PAPER, 1);
    p.set(8, 5, PAPER, 0); p.set(23, 13, PAPER, 0);
  }),
  /** Blank form L-12, all boxes. */
  formulaire: draw((p) => {
    p.rect(9, 1, 14, 17, PAPER, (x, y) => clamp01(0.8 + (noise(x / 3, y / 3, 21) - 0.5) * 0.15));
    for (let y = 4; y < 16; y += 3) p.rect(11, y, 10, 1, SEA, 0.5);
  }),
  /** The L-12, filled in by Madame Agrafe. */
  l12: draw((p) => {
    p.rect(9, 1, 14, 17, PAPER, (x, y) => clamp01(0.8 + (noise(x / 3, y / 3, 22) - 0.5) * 0.15));
    for (let y = 4; y < 16; y += 3) { p.rect(11, y, 10, 1, SEA, 0.5); p.line(11, y - 1, 13 + ((y * 7) % 8), y - 1, INK, 0); }
  }),
  /** The notes copied from dossier B-G 0001. */
  extrait: draw((p) => {
    p.rect(6, 3, 18, 13, PAPER, (x, y) => clamp01(0.75 + (noise(x / 3, y / 3, 23) - 0.5) * 0.25));
    for (const y of [6, 8, 10, 12]) p.line(8, y, 20 - (y % 4) * 2, y, INK, 0);
    p.rect(22, 2, 4, 15, ['#0e0c10', '#1e1a22', '#2e2a34'], 1);
  }),
  /** Visiting permit, with a blue stamp. */
  permisVisite: draw((p) => {
    p.rect(6, 2, 20, 15, PAPER, (x, y) => clamp01(0.75 + (noise(x / 3, y / 3, 24) - 0.5) * 0.2));
    for (const y of [5, 7]) p.line(9, y, 22, y, PAPER, 0.15);
    p.ellipse(18, 12, 4, 3, SEA, (x, y) => (Math.abs(Math.hypot((x - 18) / 4, (y - 12) / 3) - 0.8) < 0.3 ? 1 : 3));
  }),
  /** Attestation signed with Hubert's paw. */
  attestation: draw((p) => {
    p.rect(7, 2, 18, 15, PAPER, (x, y) => clamp01(0.75 + (noise(x / 3, y / 3, 25) - 0.5) * 0.2));
    for (const y of [5, 7, 9]) p.line(9, y, 22, y, PAPER, 0.15);
    p.ellipse(19, 13, 1.5, 1.5, WOOD, 1);
    for (const [x, y] of [[17, 11], [19, 10], [21, 11]]) p.set(x, y, WOOD, 1);
  }),
  /** The head of department's coat, gold epaulettes. */
  manteau: draw((p) => {
    p.poly([{ x: 10, y: 3 }, { x: 22, y: 3 }, { x: 25, y: 17 }, { x: 7, y: 17 }], ['#0a1022', '#1a2442', '#2a3a62', '#3a4e82'], (x) => clamp01(0.55 + (16 - x) * 0.03));
    p.rect(6, 2, 6, 3, YELLOW, 0.8); p.rect(20, 2, 6, 3, YELLOW, 0.8);
    for (let y = 6; y < 16; y += 3) p.set(16, y, YELLOW, 3);
  }),
  /** The APPROVED stamp. */
  tampon: draw((p) => {
    p.rect(14, 2, 4, 9, WOOD, (x) => clamp01(0.6 - (x - 14) * 0.08));
    p.ellipse(16, 3, 3, 2, WOOD, 0.8);
    p.rect(9, 11, 14, 4, RUBBER, (x) => clamp01(0.6 - (x - 9) * 0.03));
    p.rect(10, 15, 12, 2, SCARLET, 0.5);
  }),

  /** Barbe-Grise's compass, which always points south. */
  boussole: draw((p) => {
    p.ellipse(16, 10, 7, 7, P.gold, (x, y) => clamp01(0.7 - (x - 16) * 0.04 - (y - 10) * 0.04));
    p.ellipse(16, 10, 5, 5, PAPER, 0.85);
    p.line(16, 10, 16, 15, SCARLET, 2); p.line(16, 10, 16, 6, STEELR, 1);
    p.rect(15, 1, 3, 2, P.gold, 0.6);
  }),
  /** A fossil ship's biscuit. */
  biscuit: draw((p) => {
    p.ellipse(16, 10, 8, 6, PAPER, (x, y) => clamp01(0.45 + (16 - x) * 0.03 - (y - 10) * 0.03 + (noise(x / 2, y / 2, 30) - 0.5) * 0.3));
    for (const [x, y] of [[13, 8], [18, 9], [15, 12], [20, 12]]) p.set(x, y, WOOD, 1);
  }),
  /** A satchel of pieces of eight. */
  or: draw((p) => {
    p.ellipse(16, 12, 9, 6, WOOD, (x, y) => clamp01(0.55 + (16 - x) * 0.03 - (y - 12) * 0.04));
    p.rect(12, 4, 8, 3, WOOD, 0.3);
    for (const [x, y] of [[11, 6], [15, 5], [19, 6], [17, 3]]) p.ellipse(x, y, 2, 1.5, YELLOW, 3);
  }),
  /** Yellowed wanted poster: Hortense la Fouine. */
  avis: draw((p) => {
    p.rect(8, 1, 16, 17, PAPER, (x, y) => clamp01(0.55 + (noise(x / 3, y / 3, 31) - 0.5) * 0.35));
    p.ellipse(16, 8, 3, 3.5, PAPER, 1);
    p.rect(13, 2, 6, 4, P.white, 1);
    p.set(17, 8, STEELR, 3);
    p.line(10, 14, 22, 14, INK, 1);
  }),
  /** The same poster, stamped APPROUVÉ. */
  avisTampon: draw((p) => {
    p.rect(8, 1, 16, 17, PAPER, (x, y) => clamp01(0.55 + (noise(x / 3, y / 3, 31) - 0.5) * 0.35));
    p.ellipse(16, 8, 3, 3.5, PAPER, 1);
    p.rect(13, 2, 6, 4, P.white, 1);
    p.line(10, 14, 22, 14, INK, 1);
    p.line(7, 15, 25, 9, SCARLET, 2); p.line(7, 16, 25, 10, SCARLET, 3);
  }),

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
