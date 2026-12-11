import type { Game } from '../engine/game';
import type { Actor, Pose } from '../engine/actor';
import type { Env } from '../engine/figure';
import { LitCanvas, type Light } from '../engine/light';
import { font } from '../engine/font';
import { audio } from '../engine/audio';
import { nightSky, nightSea, logo } from './art/title';
import { gaspardBig } from './art/gaspard-big';
import { createHero } from './hero';
import { createParrot, createGertrude } from './cast/island';
import { createBarkeep, createDoorman } from './npcs';
import { createCachet, createFirmin, createPaulette, createOctave, createBertrand } from './cast/crew';
import { createFendlair, createGuard, createGardener, PLUMES } from './cast/tamponnee';
import { createHuissier, createAgrafe, createArchiviste, createGeolier, createBarbeGrise, createBaronne } from './cast/fort';
import { TITLE_THEME } from './music-story';

/**
 * End credits: the Vieille Godasse sails across a moonlit sea while the cast
 * scrolls past, each character standing next to their name.
 */
const W = 320, H = 200, HORIZON = 118;
const MOON = { x: 292, y: 40, r: 20 };
const ENV: Env = {
  ambient: [0.3, 0.3, 0.42],
  lights: [{ dir: [0.5, -0.5, 0.7], color: [0.85, 0.9, 1.15] }, { dir: [-0.6, 0.1, 0.8], color: [0.45, 0.32, 0.22] }],
};
const POSE: Pose = { facing: 'down', walking: false, frame: 0, talking: false, talkFrame: 0, time: 0 };

type Row =
  | { kind: 'logo' }
  | { kind: 'title'; text: string }
  | { kind: 'text'; text: string; color?: string }
  | { kind: 'cast'; actor: () => Actor; name: string; role: string }
  | { kind: 'hero' }
  | { kind: 'gap'; h: number };

const octave = () => { const o = createOctave(0, 0); o.boxed = false; return o; };
const ROWS: Row[] = [
  { kind: 'logo' },
  { kind: 'gap', h: 30 },
  { kind: 'title', text: 'Distribution' },
  { kind: 'cast', actor: createHero, name: 'Gaspard Lacrevette', role: 'futur pirate, puis capitaine' },
  { kind: 'cast', actor: () => createParrot(0, 0), name: 'Alexandrin', role: 'perroquet, douze pieds pile' },
  { kind: 'cast', actor: () => createBarkeep(0, 0), name: 'La Mère Trognon', role: 'patronne de la Sardine Borgne' },
  { kind: 'cast', actor: () => createDoorman(0, 0), name: 'Bernard', role: 'videur, juge des chapeaux' },
  { kind: 'cast', actor: () => createBertrand(0, 0), name: 'Bertrand', role: 'son jumeau, juge des chaussures' },
  { kind: 'cast', actor: () => createCachet(0, 0), name: 'Monsieur Cachet', role: 'fonctionnaire, promu latéralement' },
  { kind: 'cast', actor: () => createFirmin(0, 0), name: 'Firmin', role: 'cuisinier, a peur de l\'eau' },
  { kind: 'cast', actor: () => createPaulette(0, 0), name: 'Paulette', role: 'cartographe, toujours perdue' },
  { kind: 'cast', actor: octave, name: 'Octave', role: '...' },
  { kind: 'cast', actor: () => createGertrude(0, 0), name: 'Gertrude', role: 'gardienne de phare, tricoteuse' },
  { kind: 'cast', actor: () => createFendlair(0, 0), name: 'Valère de Fendlair', role: 'chevalier, rime en garde' },
  { kind: 'cast', actor: () => createGuard('g', 0, 0, PLUMES[0], '#fff'), name: 'Les gardes à plume', role: 'trois couleurs, zéro rime' },
  { kind: 'cast', actor: () => createGardener(0, 0), name: 'Le jardinier', role: 'mesure le gazon à la règle' },
  { kind: 'cast', actor: () => createHuissier(0, 0), name: 'L\'huissier', role: 'appelle le numéro treize' },
  { kind: 'cast', actor: () => createAgrafe(0, 0), name: 'Madame Agrafe', role: 'guichet A, ne lève pas les yeux' },
  { kind: 'cast', actor: () => createArchiviste(0, 0), name: 'L\'archiviste', role: 'personnel uniquement' },
  { kind: 'cast', actor: () => createGeolier(0, 0), name: 'Le geôlier', role: 'tricote des chaussons' },
  { kind: 'cast', actor: () => createBarbeGrise(0, 0), name: 'Capitaine Barbe-Grise', role: 'et Hubert, sa souris' },
  { kind: 'cast', actor: () => createBaronne(0, 0), name: 'La Baronne Tampon-Duroc', role: 'alias Hortense la Fouine' },
  { kind: 'text', text: 'et Jambe-de-Bois Lucien, qui a tout raté', color: '#a8a0c8' },
  { kind: 'gap', h: 30 },
  { kind: 'title', text: 'Six chapitres' },
  ...['La Sardine Borgne', 'La Vieille Godasse', 'L\'Île aux Alexandrins', 'Le Duel du Pont-Levis', 'Fort-Paperasse', 'Le Trésor des Trois Tournées']
    .map((t, i) => ({ kind: 'text' as const, text: `${i + 1}. ${t}` })),
  { kind: 'gap', h: 30 },
  { kind: 'title', text: 'Scénario, dessins, code et musique' },
  { kind: 'text', text: 'Claude' },
  { kind: 'gap', h: 24 },
  { kind: 'text', text: 'Aucun hareng n\'a été maltraité', color: '#a8a0c8' },
  { kind: 'text', text: 'pendant la réalisation de ce jeu.', color: '#a8a0c8' },
  { kind: 'text', text: 'La mouette, si.', color: '#a8a0c8' },
  { kind: 'gap', h: 40 },
  { kind: 'hero' },
  { kind: 'gap', h: 8 },
  { kind: 'title', text: 'Merci d\'avoir joué !' },
];

const rowH = (r: Row) => (r.kind === 'logo' ? 80 : r.kind === 'cast' ? 76 : r.kind === 'hero' ? 160 : r.kind === 'title' ? 24 : r.kind === 'gap' ? r.h : 12);

let bg: HTMLCanvasElement | null = null;
function paintBg(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  p.ambient = [0.2, 0.2, 0.36];
  p.lights = [{ dir: [0.3, -0.6, 0.6], z: 0, color: [0.6, 0.7, 1.0] }] as Light[];
  nightSky(p, HORIZON, MOON, 700);
  nightSea(p, HORIZON, MOON, 701);
  return p.toCanvas();
}

/** The ship's silhouette, crossing slowly. */
function ship(g: CanvasRenderingContext2D, x: number, t: number): void {
  const y = HORIZON + 4 + Math.round(Math.sin(t * 1.1));
  g.fillStyle = '#120a16';
  g.beginPath(); g.moveTo(x - 26, y - 10); g.lineTo(x + 30, y - 12); g.lineTo(x + 24, y); g.lineTo(x - 20, y); g.fill();
  g.fillRect(x - 26, y - 16, 10, 6);
  g.fillRect(x - 4, y - 52, 1, 42); g.fillRect(x + 12, y - 42, 1, 32);
  g.fillStyle = '#2a2240';
  for (const [mx, top, w] of [[x - 4, y - 48, 20], [x - 4, y - 31, 18], [x + 12, y - 38, 14], [x + 12, y - 24, 12]]) g.fillRect(mx - w / 2, top, w, 13);
  g.fillStyle = '#ffd070'; g.fillRect(x - 24, y - 20, 2, 3);
}

/** Play the credits; resolves when they have scrolled through (or on a click). */
export async function playCredits(game: Game): Promise<void> {
  audio.play(TITLE_THEME);
  bg ??= paintBg();
  const logoC = document.createElement('canvas');
  logoC.width = W; logoC.height = 80;
  logo(logoC.getContext('2d')!, W / 2, 6);
  const big = gaspardBig({ ambient: [0.28, 0.27, 0.4], lights: [{ dir: [0.55, -0.6, 0.55], color: [0.85, 0.9, 1.2] }, { dir: [-0.7, 0.1, 0.7], color: [0.6, 0.4, 0.25] }] });
  const sprites = new Map<Row, HTMLCanvasElement>();
  for (const r of ROWS) if (r.kind === 'cast') sprites.set(r, r.actor().sprite(POSE, ENV));
  const total = ROWS.reduce((n, r) => n + rowH(r), 0);
  const speed = 16;
  const end = (total + H * 0.5) / speed;
  await game.playScreen((g, t) => {
    g.drawImage(bg!, 0, 0);
    ship(g, -60 + ((t / end) * 440), t);
    // Sparkles on the moon path.
    for (let k = 0; k < 12; k++) {
      const ph = (t * 0.8 + k * 0.43) % 1;
      if (ph > 0.4) continue;
      const y = HORIZON + 3 + ((k * 17) % 70);
      g.fillStyle = '#e8f0ff';
      g.fillRect(Math.round(MOON.x + Math.sin(k * 7.7) * (8 + (y - HORIZON) * 0.9)), y, 1, 1);
    }
    // A dark veil behind the scrolling text, for legibility.
    const veil = g.createLinearGradient(30, 0, 290, 0);
    veil.addColorStop(0, 'rgba(6,4,20,0)'); veil.addColorStop(0.25, 'rgba(6,4,20,0.5)');
    veil.addColorStop(0.75, 'rgba(6,4,20,0.5)'); veil.addColorStop(1, 'rgba(6,4,20,0)');
    g.fillStyle = veil;
    g.fillRect(30, 0, 260, H);
    let y = H - Math.min(t * speed, total - H * 0.5 + 40);
    for (const r of ROWS) {
      const h = rowH(r);
      if (y + h > -10 && y < H + 10) {
        if (r.kind === 'logo') g.drawImage(logoC, 0, Math.round(y));
        if (r.kind === 'title') font.draw(g, r.text, W / 2, y + 6, '#f7c84a', { align: 'center', outline: '#1a0a1e' });
        if (r.kind === 'text') font.draw(g, r.text, W / 2, y, r.color ?? '#ffffff', { align: 'center', outline: '#0a0618' });
        if (r.kind === 'hero') g.drawImage(big, Math.round(W / 2 - big.width / 2 + 6), Math.round(y));
        if (r.kind === 'cast') {
          const s = sprites.get(r)!;
          g.drawImage(s, Math.round(104 - s.width / 2), Math.round(y + 70 - s.height));
          font.draw(g, r.name, 130, y + 34, '#f7e26b', { outline: '#0a0618' });
          font.draw(g, r.role, 130, y + 46, '#d8d0f0', { outline: '#0a0618' });
        }
      }
      y += h;
    }
    return t > end + 4;
  });
}
