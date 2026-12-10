import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas } from '../../../engine/light';
import { font } from '../../../engine/font';
import { W, H, K, rgb, mix, pillow, cylX, noise, woodAt } from '../../art/kit';
import { fortLights, fortEnv, fortWall, tiles, tallWindow, filePile } from './common';
import { OFFICE } from '../../music-story';

/** The office of the head of department: empty for centuries, a coat with gold epaulettes, the APPROVED stamp. */
const WINDOWS = [160];

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  fortLights(p, WINDOWS);
  fortWall(p, 0, 108, 360);
  tiles(p, 108, 361);
  tallWindow(p, 146, 14, 28, 56);
  // Portrait of a stern administrator, back wall left.
  p.rect(64, 18, 32, 40, { albedo: K.brass, h: 6, spec: 1 });
  p.rect(67, 21, 26, 34, { albedo: (x, y) => (Math.hypot(x - 80, y - 32) < 7 ? rgb('#d8b8a0') : y > 40 && Math.abs(x - 80) < 11 ? rgb('#2a2a44') : mix(rgb('#3a2a20'), rgb('#5a4430'), noise(x / 4, y / 4, 362))), h: 3 });
  p.rect(74, 24, 12, 4, { albedo: rgb('#e8e4dc'), h: 4 }); // wig
  // Dusty filing cabinet, right.
  p.rect(262, 52, 34, 56, { albedo: rgb('#6a7068'), h: pillow(262, 52, 34, 56, 2, 6), spec: 0.6 });
  for (const y of [58, 76, 94]) { p.rect(265, y, 28, 14, { albedo: rgb('#7a8078'), h: 8, spec: 0.6 }); p.rect(276, y + 6, 6, 2, { albedo: K.brass, h: 10, spec: 1 }); }
  filePile(p, 266, 52, 24, 12, 363);
  // Desk: big, mahogany, with a green blotter.
  p.rect(108, 86, 104, 6, { albedo: (x, y) => woodAt(x, y, 364, rgb('#6a2a1a')), h: pillow(108, 86, 104, 6, 2, 10), spec: 0.5 });
  p.rect(112, 92, 96, 18, { albedo: (x, y) => woodAt(x, y, 365, rgb('#5a2416'), true), h: pillow(112, 92, 96, 18, 2, 8) });
  for (const x of [118, 176]) p.rect(x, 96, 26, 10, { albedo: (xx, yy) => woodAt(xx, yy, x, rgb('#6a2a1a'), true), h: pillow(x, 96, 26, 10, 1.5, 9) });
  p.rect(140, 84, 40, 3, { albedo: rgb('#2a5a3a'), h: 11 });
  // Armchair behind the desk, with its sign.
  p.rect(146, 58, 28, 30, { albedo: rgb('#6a1a1a'), h: pillow(146, 58, 28, 30, 4, 8), spec: 0.4 });
  p.ellipse(160, 58, 14, 4, { albedo: rgb('#7a2222'), h: 9, spec: 0.4 });
  p.rect(150, 70, 20, 10, { albedo: (x, y) => mix(K.paper, rgb('#8a8070'), 0.4 + noise(x, y, 366) * 0.3), h: 10 });
  // Coat stand, left.
  p.rect(36, 36, 3, 72, { albedo: (x, y) => woodAt(x, y, 367, K.woodDark, true), h: cylX(36, 3, 6) });
  p.ellipse(37.5, 36, 3, 2, { albedo: K.woodDark, h: 8 });
  p.line(30, 108, 37, 96, { albedo: K.woodDark, h: 6 }, 2); p.line(45, 108, 38, 96, { albedo: K.woodDark, h: 6 }, 2);
  for (const d of [-1, 1]) p.line(37 + d, 40, 37 + d * 7, 36, { albedo: K.woodDark, h: 9 }, 1);
  // Cobwebs in the corners.
  for (let k = 0; k < 6; k++) p.line(0, k * 5, k * 5, 0, { albedo: rgb('#b8b8b0'), h: 3 });
  p.darken(0, 108, W, 114, (_x, y) => 0.6 + (y - 108) * 0.07);
  const c = p.toCanvas();
  const g = c.getContext('2d')!;
  font.draw(g, 'EN', 160, 64, '#3a2a20', { align: 'center' });
  font.draw(g, 'RÉUNION', 160, 72, '#3a2a20', { align: 'center' });
  return c;
}

/** The coat on its stand and the stamp on the blotter, while they are there. */
function drawBack(g: CanvasRenderingContext2D, game: Game): void {
  if (!game.flags.manteauTaken) {
    g.fillStyle = '#1e2a4a'; g.fillRect(30, 42, 16, 40);
    g.fillStyle = '#2a3a5e'; g.fillRect(32, 44, 5, 38);
    g.fillStyle = '#e8b840'; g.fillRect(27, 42, 6, 3); g.fillRect(43, 42, 6, 3);
    g.fillStyle = '#c89a2a'; for (let x = 27; x < 33; x += 2) g.fillRect(x, 45, 1, 2); for (let x = 43; x < 49; x += 2) g.fillRect(x, 45, 1, 2);
    g.fillStyle = '#e8b840'; for (let y = 50; y < 78; y += 6) g.fillRect(40, y, 2, 2);
  }
  if (!game.flags.tamponTaken) {
    g.fillStyle = '#5a2a12'; g.fillRect(190, 75, 4, 8);
    g.fillStyle = '#7a4020'; g.fillRect(189, 74, 6, 2);
    g.fillStyle = '#1a1a2a'; g.fillRect(187, 83, 10, 3);
    g.fillStyle = '#a82a20'; g.fillRect(176, 84, 8, 2);
  }
}

export const bureauChef: Room = {
  id: 'bureauChef',
  music: OFFICE,
  paint,
  drawBack,
  walkable: [{ x: 8, y: 114 }, { x: 312, y: 114 }, { x: 312, y: 142 }, { x: 8, y: 142 }],
  depth: { farY: 104, nearY: 142, farScale: 0.84, nearScale: 1 },
  figureEnv: fortEnv(WINDOWS),
  enter: async (g) => {
    if (g.flags.bureauIntro) return;
    g.flags.bureauIntro = true;
    await g.say('Le bureau du chef de service. Personne. De la poussière partout, même sur la poussière.');
  },
  hotspots: [
    {
      id: 'exit', name: 'couloir', area: { x: 0, y: 108, w: 10, h: 36 },
      walkTo: { x: 12, y: 128 }, face: 'left',
      onWalk: (g) => g.enterRoom('guichets', { x: 228, y: 122 }, 'down'),
      verbs: { look: (g) => g.say('Retour au couloir des guichets.') },
    },
    {
      id: 'manteau', name: 'manteau à épaulettes', area: { x: 26, y: 40, w: 24, h: 44 },
      visible: (g) => !g.flags.manteauTaken,
      walkTo: { x: 48, y: 120 }, face: 'up',
      verbs: {
        look: (g) => g.say("Un grand manteau bleu à épaulettes dorées. Le manteau du chef. Il a l'air plus important que le chef."),
        pickup: async (g) => {
          g.flags.manteauTaken = true;
          g.addItem('manteau');
          await g.say("Je le prends. Personne ne l'a porté depuis 1687, il a besoin de prendre l'air.");
        },
      },
    },
    {
      id: 'tampon', name: 'tampon « APPROUVÉ »', area: { x: 176, y: 70, w: 24, h: 18 },
      visible: (g) => !g.flags.tamponTaken,
      walkTo: { x: 190, y: 118 }, face: 'up',
      verbs: {
        look: (g) => g.say('Le tampon du chef de service. « APPROUVÉ ». Le plus puissant objet de l\'archipel.'),
        pickup: async (g) => {
          if (!g.flags.chef) return g.say("Je ne suis pas le chef. On ne tamponne pas sans être le chef. Même moi, je sais ça.");
          g.flags.tamponTaken = true;
          g.addItem('tampon');
          await g.say('Le chef reprend son tampon. Rien de plus normal.');
        },
        use: (g) => g.say("Je ne vais pas tamponner le bureau. Il est déjà approuvé, ça se voit."),
      },
    },
    {
      id: 'chair', name: 'fauteuil', area: { x: 144, y: 56, w: 32, h: 28 },
      walkTo: { x: 170, y: 118 }, face: 'up',
      verbs: {
        look: (g) => g.say('« En réunion ». La pancarte est posée sur le fauteuil. Couverte de poussière. Une réunion de deux siècles.'),
        push: (g) => g.say("Il ne bouge pas. Il est en réunion, lui aussi."),
      },
    },
    {
      id: 'portrait', name: 'portrait', area: { x: 64, y: 18, w: 32, h: 40 },
      walkTo: { x: 80, y: 118 }, face: 'up',
      verbs: { look: (g) => g.say('« Le dernier chef de service, 1687 ». Il a l\'air de quelqu\'un qui allait partir en réunion.') },
    },
    {
      id: 'cabinet', name: 'classeur', area: { x: 262, y: 40, w: 34, h: 68 },
      walkTo: { x: 278, y: 118 }, face: 'up',
      verbs: {
        look: (g) => g.say('Un classeur métallique. Étiquette du tiroir du haut : « Réunions à venir ». Il est vide.'),
        open: (g) => g.say("« Réunions à venir » : vide. « Réunions en cours » : une. « Réunions passées » : une aussi. La même."),
      },
    },
    {
      id: 'window', name: 'fenêtre', area: { x: 146, y: 14, w: 28, h: 40 },
      walkTo: { x: 160, y: 118 }, face: 'up',
      verbs: { look: (g) => g.say('Par la fenêtre, la cour du fort. Fendlair sèche sa moustache au soleil.') },
    },
  ],
};
