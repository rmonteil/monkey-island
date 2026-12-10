import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { paintDockDay, paintDockFront } from '../../art/dock-night';
import { gull } from '../../art/props';
import { font } from '../../../engine/font';
import { envFrom } from '../../../engine/envs';
import { createDoorman } from '../../npcs';
import { voice } from '../../../engine/actor';
import { HARBOUR_DAY } from '../../music-story';

/** Port-Bigorneau the morning after: sun, gulls, the tavern closed. */
export const DAY_ENV = (x: number, y: number) => envFrom(x, y, [0.5, 0.52, 0.6], [
  { dir: [-0.45, -0.55, 0.7], color: [1.0, 0.92, 0.75] },
  { dir: [0.5, 0.2, 0.84], color: [0.1, 0.14, 0.2] },
], []);

function paint(): HTMLCanvasElement {
  const c = paintDockDay();
  const g = c.getContext('2d')!;
  font.draw(g, 'La Sardine', 54, 43, '#f0c060', { align: 'center' });
  font.draw(g, 'Borgne', 54, 51, '#f0c060', { align: 'center' });
  // "Closed" board nailed across the door.
  g.fillStyle = '#3a2414'; g.fillRect(41, 80, 30, 11);
  g.fillStyle = '#d8c8a0'; g.fillRect(42, 81, 28, 9);
  font.draw(g, 'FERMÉ', 56, 81, '#8a2a20', { align: 'center' });
  return c;
}

/** Gulls circling over the harbour, sparkles on the water. */
function drawBack(g: CanvasRenderingContext2D, game: Game): void {
  const t = game.time;
  for (let i = 0; i < 3; i++) {
    const a = t * (0.4 + i * 0.13) + i * 2;
    g.drawImage(gull(Math.floor(t * 6 + i) % 2 === 0), Math.round(200 + Math.cos(a) * (40 + i * 20)), Math.round(18 + i * 9 + Math.sin(a) * 6));
  }
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 6; i++) {
    const k = Math.floor(t * 2 + i * 1.7);
    if ((k + i) % 3) continue;
    g.fillRect((i * 53 + k * 37) % 300 + 10, 74 + ((i * 7 + k * 5) % 26), 2, 1);
  }
  // Bernard snores on his crate.
  const z = (t * 0.8) % 3;
  if (z < 2) {
    const y = Math.round(58 - z * 10), x = Math.round(104 + z * 6);
    g.fillStyle = '#ffffff';
    g.fillRect(x, y, 4, 1); g.fillRect(x + 2, y + 1, 1, 1); g.fillRect(x + 1, y + 2, 1, 1); g.fillRect(x, y + 3, 4, 1);
  }
}

const bernard = createDoorman(98, 122);
const bernardVoice = voice('bernardSleep', 98, 70, '#f39c5a', 0);
bernard.hotspot = {
  id: 'doorman', name: 'Bernard', area: { x: 81, y: 60, w: 34, h: 62 },
  walkTo: { x: 124, y: 124 }, face: 'left', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("Bernard dort debout, adossé à la porte. Il a le tricorne de quelqu'un d'autre sur le nez."),
    talk: async (g) => {
      await g.say('Bernard ? Bonjour !');
      await bernardVoice.say('Zzz... pas de chapeau... pas d\'entrée... zzz...');
      await g.say('Même endormi, il fait son travail.');
    },
    push: (g) => g.say("Le réveiller ? Il a l'air de mauvaise humeur même quand il dort."),
  },
};

let front: HTMLCanvasElement | null = null;

export const dockDay: Room = {
  id: 'dockDay',
  music: HARBOUR_DAY,
  paint,
  drawBack,
  drawFront: (g) => g.drawImage((front ??= paintDockFront(true)), 0, 0),
  walkable: [
    { x: 4, y: 116 }, { x: 196, y: 116 }, { x: 196, y: 128 }, { x: 256, y: 128 },
    { x: 256, y: 116 }, { x: 316, y: 116 }, { x: 316, y: 142 }, { x: 4, y: 142 },
  ],
  depth: { farY: 116, nearY: 142, farScale: 0.82, nearScale: 1 },
  figureEnv: DAY_ENV,
  actors: [bernard, bernardVoice],
  hotspots: [
    {
      id: 'toCapitainerie', name: 'vers la capitainerie', area: { x: 0, y: 112, w: 10, h: 32 },
      walkTo: { x: 6, y: 128 }, face: 'left', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('capitainerie', { x: 300, y: 132 }, 'left'),
      verbs: { look: (g) => g.say('Par là, la capitainerie de la Compagnie.') },
    },
    {
      id: 'toMarche', name: 'vers le marché', area: { x: 310, y: 112, w: 10, h: 32 },
      walkTo: { x: 314, y: 128 }, face: 'right', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('marche', { x: 14, y: 132 }, 'right'),
      verbs: { look: (g) => g.say('Par là, le marché aux poissons. Ça se sent d\'ici.') },
    },
    {
      id: 'toChantier', name: 'vers le chantier naval', area: { x: 198, y: 104, w: 56, h: 22 },
      walkTo: { x: 226, y: 118 }, face: 'up', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('chantier', { x: 20, y: 130 }, 'right'),
      verbs: { look: (g) => g.say('Le long du quai, derrière les caisses : le chantier naval et la fourrière.') },
    },
    {
      id: 'door', name: 'porte de la taverne', area: { x: 42, y: 66, w: 28, h: 46 },
      walkTo: { x: 56, y: 118 }, face: 'up',
      verbs: {
        look: (g) => g.say('« Fermé pour cause de lendemain. » Je compatis.'),
        open: (g) => g.say("C'est fermé. Et Bernard dort devant. Double sécurité."),
      },
    },
    {
      id: 'sign', name: 'enseigne', area: { x: 28, y: 40, w: 52, h: 22 },
      walkTo: { x: 54, y: 120 }, face: 'up',
      verbs: { look: (g) => g.say('La Sardine Borgne. De jour, elle a l\'air presque respectable.') },
    },
    {
      id: 'ship', name: 'galion', area: { x: 254, y: 28, w: 46, h: 42 },
      verbs: { look: (g) => g.say("Le galion de la Compagnie. Il est tellement propre qu'il en est suspect.") },
    },
    {
      id: 'barrel', name: 'tonneau', area: { x: 140, y: 88, w: 26, h: 28 },
      walkTo: { x: 172, y: 120 }, face: 'left',
      verbs: {
        look: (g) => g.say('Le tonneau du hareng. Il sent encore.'),
        open: (g) => g.say("Plus de hareng. Il n'y a qu'un hareng par aventure, c'est la règle."),
      },
    },
  ],
  enter: async (g) => {
    if (g.flags.dockDayVisited) return;
    g.flags.dockDayVisited = true;
    await g.say("Le lendemain matin. J'ai un navire, j'ai un chapeau, et j'ai une migraine.");
    await g.say('Bon. La capitainerie à gauche, le marché à droite, le chantier naval le long du quai.');
  },
};
