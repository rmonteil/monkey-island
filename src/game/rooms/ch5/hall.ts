import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import type { Actor } from '../../../engine/actor';
import { LitCanvas } from '../../../engine/light';
import { font } from '../../../engine/font';
import { W, H, K, rgb, mix, pillow, cylX, noise, woodAt } from '../../art/kit';
import { fortLights, fortEnv, fortWall, tiles, tallWindow, filePile, officeDoor } from './common';
import { createHuissier, createWaiting, createBarbeGrise, createBaronne, createAgrafe } from '../../cast/fort';
import { OFFICE } from '../../music-story';

/** The waiting hall of Fort-Paperasse: a ticket dispenser, a flip display, a crowd that has grown beards. */
const WINDOWS = [60, 236], DOOR_X = 270;

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  fortLights(p, WINDOWS);
  fortWall(p, 0, 106, 300);
  tiles(p, 106, 301);
  tallWindow(p, 48, 16, 24, 54);
  tallWindow(p, 224, 16, 24, 54);
  // The balcony of the Baronne, high on the back wall.
  p.rect(126, 0, 68, 44, { albedo: rgb('#1e1c22'), h: -4 });
  p.rect(122, 0, 4, 46, { albedo: K.stone, h: 6 }); p.rect(194, 0, 4, 46, { albedo: K.stone, h: 6 });
  p.rect(112, 44, 96, 6, { albedo: (x, y) => mix(K.stone, K.stoneDark, noise(x / 3, y, 302) * 0.5), h: pillow(112, 44, 96, 6, 2, 8) });
  for (let x = 116; x < 206; x += 6) p.rect(x, 50, 3, 4, { albedo: K.stoneDark, h: cylX(x, 3, 5) }); // corbels
  // Ticket dispenser on its post, left.
  p.rect(22, 64, 4, 42, { albedo: K.iron, h: cylX(22, 4, 3), spec: 0.6 });
  p.rect(14, 50, 20, 18, { albedo: rgb('#a8302a'), h: pillow(14, 50, 20, 18, 2, 6), spec: 0.5 });
  p.rect(18, 62, 12, 2, { albedo: rgb('#1a1010'), h: 2 });
  p.rect(21, 64, 6, 3, { albedo: K.paper, h: 8 }); // a ticket sticking out
  // Benches along the wall, with files left behind.
  for (const [x0, x1] of [[80, 120], [176, 216]]) {
    p.rect(x0, 92, x1 - x0, 4, { albedo: (x, y) => woodAt(x, y, x0, K.woodPale), h: 6 });
    p.rect(x0 + 2, 96, 2, 10, { albedo: K.timber, h: 5 }); p.rect(x1 - 4, 96, 2, 10, { albedo: K.timber, h: 5 });
  }
  filePile(p, 84, 92, 12, 14, 303);
  // The table with blank forms.
  p.rect(136, 88, 48, 4, { albedo: (x, y) => woodAt(x, y, 304, K.wood), h: 7, spec: 0.3 });
  p.rect(138, 92, 3, 14, { albedo: K.timber, h: 5 }); p.rect(179, 92, 3, 14, { albedo: K.timber, h: 5 });
  filePile(p, 150, 88, 18, 10, 305);
  // The door to the counters, and the bell on its pedestal.
  officeDoor(p, DOOR_X, 44, 36, 62, 306);
  p.rect(252, 88, 8, 18, { albedo: (x, y) => woodAt(x, y, 307, K.woodDark, true), h: pillow(252, 88, 8, 18, 1.5, 4) });
  p.ellipse(256, 85, 4, 3, { albedo: K.brass, h: 10, spec: 1.4 });
  p.rect(255, 81, 2, 2, { albedo: K.brass, h: 12, spec: 1.4 });
  // Contact shadow along the wall.
  p.darken(0, 106, W, 112, (_x, y) => 0.6 + (y - 106) * 0.07);
  const c = p.toCanvas();
  const g = c.getContext('2d')!;
  font.draw(g, 'GUICHETS', DOOR_X + 18, 46, '#2a1a10', { align: 'center' });
  font.draw(g, 'TICKETS', 24, 40, '#e8e0c8', { align: 'center', outline: '#3a1a14' });
  font.draw(g, 'FORMULAIRES', 160, 72, '#e8e0c8', { align: 'center', outline: '#2a2a22' });
  return c;
}

/** The flip display "NUMÉRO APPELÉ", and the dust in the window light. */
function drawBack(g: CanvasRenderingContext2D, game: Game): void {
  g.fillStyle = '#18161a'; g.fillRect(250, 8, 52, 30);
  g.fillStyle = '#3a363e'; g.fillRect(250, 8, 52, 1); g.fillRect(250, 37, 52, 1);
  font.draw(g, 'APPELÉ', 276, 10, '#a8a090', { align: 'center' });
  const n = String(game.flags.called ?? 12).padStart(4, ' ');
  for (let i = 0; i < 4; i++) {
    const x = 256 + i * 10;
    g.fillStyle = '#2a282e'; g.fillRect(x, 22, 9, 13);
    g.fillStyle = '#0e0c10'; g.fillRect(x, 28, 9, 1);
    if (n[i] !== ' ') font.draw(g, n[i], x + 5, 24, '#f0d890', { align: 'center' });
  }
  g.fillStyle = 'rgba(255,250,220,0.25)';
  for (let k = 0; k < 10; k++) {
    const t = game.time * 0.1 + k * 0.37;
    const x = WINDOWS[k % 2] - 10 + ((k * 13 + t * 20) % 30), y = 30 + ((k * 23 + t * 9) % 60);
    g.fillRect(Math.round(x), Math.round(y), 1, 1);
  }
}

/** The balcony rail, in front of the Baronne when she appears. */
let front: HTMLCanvasElement | null = null;
function paintFront(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  fortLights(p, WINDOWS);
  p.rect(112, 32, 96, 3, { albedo: K.stone, h: 8 });
  for (let x = 116; x < 206; x += 7) p.rect(x, 35, 3, 9, { albedo: K.stone, h: cylX(x, 3, 6) });
  return p.toCanvas();
}

// ---- The cast of the hall ----

export const huissier = createHuissier(290, 112);
const crowd: Actor[] = [
  createWaiting('attente1', 70, 112, 0), createWaiting('attente2', 100, 116, 1),
  createWaiting('attente3', 196, 112, 2), createWaiting('attente4', 222, 116, 3),
];
const barbe = createBarbeGrise(-60, 124);
const baronne = createBaronne(-60, 44);
const agrafe = createAgrafe(-60, 118);

const CROWD_LINES = [
  "J'attends depuis le règne précédent. Mon ticket a jauni.",
  "Je suis venu renouveler ma carte de file d'attente.",
  "Ma barbe a poussé dans la file. Je l'ai fait enregistrer.",
  "Ne doublez pas, jeune homme. Il y a des gens qui sont nés ici.",
];
crowd.forEach((a, i) => {
  a.hotspot = {
    id: a.id, name: 'gens qui attendent', area: { x: a.x - 12, y: a.y - 58, w: 24, h: 58 },
    walkTo: { x: a.x + (i % 2 ? 14 : -14), y: 128 }, face: 'up', defaultVerb: 'talk',
    verbs: {
      look: (g) => g.say(i % 2 ? 'Un citoyen patient. Très patient. Géologiquement patient.' : "Un monsieur avec une barbe jusqu'aux genoux et un ticket à la main."),
      talk: async (g) => {
        await a.say(CROWD_LINES[i]);
        if (i === 0 && !g.flags.ticketSeen) await g.say("Il faut un ticket, et attendre son numéro. Simple. Et éternel.");
      },
    },
  };
});

huissier.hotspot = {
  id: 'huissier', name: 'huissier', area: { x: 276, y: 52, w: 28, h: 60 },
  walkTo: { x: 264, y: 124 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("L'huissier. Il garde la porte des guichets, et il a une chaîne en or. On ne discute pas avec une chaîne en or."),
    talk: talkToHuissier,
  },
  giveWith: {
    ticket: giveTicket,
    formulaire: () => huissier.say("Un formulaire n'est pas un ticket. Un ticket n'est pas un formulaire. C'est la base."),
  },
  useWith: { perroquet: (g) => parrotBell(g) },
};

async function talkToHuissier(g: Game): Promise<void> {
  if (g.flags.hallOpen) return huissier.say('Numéro neuf mille neuf cent quatre-vingt-dix-neuf, vous êtes déjà passé. Circulez.');
  if (!g.flags.huissierMet) {
    g.flags.huissierMet = true;
    await huissier.say("Bonjour. Vous avez un ticket ?");
    await g.say('Je viens faire libérer le capitaine Barbe-Grise.');
    await huissier.say('Très bien. Prenez un ticket et attendez votre numéro. Nous en sommes au douze.');
  }
  for (;;) {
    const i = await g.choose([
      'Je peux passer avant tout le monde ?',
      'Vous appelez les numéros souvent ?',
      "C'est quoi, cette sonnette ?",
      'Je vais attendre.',
    ]);
    if (i === 0) await huissier.say('Ici, tout le monde passe après tout le monde. Sauf le chef. Mais le chef est en réunion.');
    if (i === 1) {
      await huissier.say('Numéro treize !');
      await g.wait(900);
      await huissier.say('... Numéro treize ?');
      await g.wait(700);
      await huissier.say('Bon. Pause café.');
    }
    if (i === 2) {
      await huissier.say('Quand ma sonnette fait « ding », l\'afficheur avance d\'un numéro. C\'est de la haute technologie.');
      g.flags.bellHint = true;
    }
    if (i === 3) return huissier.say('Tout le monde dit ça. Le monsieur à la barbe, là, il a dit ça en 1702.');
  }
}

async function giveTicket(g: Game): Promise<void> {
  if ((g.flags.called ?? 12) !== 9999) {
    await huissier.say('Neuf mille neuf cent quatre-vingt-dix-neuf ? Nous en sommes au douze. Revenez dans... voyons...');
    await huissier.say('... deux cents ans. Environ.');
    return;
  }
  g.removeItem('ticket');
  g.flags.hallOpen = true;
  await huissier.say('Parfait. Le numéro appelé. Passez, monsieur.');
  await g.say("Toute la salle me regarde. Je me sens un peu coupable. Mais juste un peu.");
  await g.enterRoom('guichets', { x: 22, y: 128 }, 'right');
}

/** Alexandrin imitates the "ding" of the bell, very fast. */
async function parrotBell(g: Game): Promise<void> {
  if (g.flags.hallOpen) return g.say("On est déjà passés. Pas la peine de recommencer, la salle me déteste déjà.");
  if (!g.has('ticket')) return g.say("Si je fais avancer les numéros sans ticket, je ne serai jamais appelé.");
  await g.say('Alexandrin, tu sais faire « ding » ?');
  await g.say('Alexandrin regarde la sonnette, gonfle ses plumes, et...');
  g.flags.ticketSeen = true;
  let n = Number(g.flags.called ?? 12);
  for (let step = 0; n < 9999; step++) {
    if (step % 3 === 0) g.sfx('blip');
    n = Math.min(9999, n + Math.max(1, Math.floor(n * 0.18)));
    g.flags.called = n;
    await g.wait(60);
  }
  g.sfx('clang');
  await huissier.say('...');
  await huissier.say('Numéro... neuf mille neuf cent quatre-vingt-dix-neuf ?');
  await g.say('Toute la salle regarde son ticket. Et soupire.');
  await crowd[2].say('Bon. On se revoit au prochain millénaire.');
}

/** Exit cinematic: called from the cell once Barbe-Grise is free. */
export async function leaveFort(g: Game): Promise<void> {
  barbe.x = DOOR_X + 6; barbe.y = 118; barbe.facing = 'down';
  await g.enterRoom('hall', { x: DOOR_X - 20, y: 124 }, 'left');
  await barbe.walkTo({ x: 180, y: 126 }, hall.walkable);
  await g.hero.walkTo({ x: 150, y: 128 }, hall.walkable);
  await barbe.say("La lumière du jour ! Enfin, la lumière d'une salle d'attente. C'est déjà ça.");
  for (const a of crowd) { a.say('Bravo !'); g.sfx('blip'); await g.wait(250); }
  await g.wait(800);
  await g.say('Toute la salle applaudit. Puis tout le monde reprend son ticket.');
  baronne.x = 160; baronne.y = 44; baronne.facing = 'down';
  g.sfx('door');
  await baronne.say("Qu'est-ce que c'est que ça ? Qui a libéré ce forban ?");
  agrafe.x = DOOR_X + 4; agrafe.y = 116;
  await agrafe.say('Le chef de service, madame la Baronne. Tout est en règle.');
  await baronne.say("Nous n'avons pas de chef de service depuis 1687 !");
  g.shake(0.3);
  await baronne.say('Ce dossier est... INCOMPLET ! Gardes ! Rattrapez-les !');
  await barbe.say('On court, moussaillon ?');
  await g.say('On court.');
  await g.showCard([
    'Gaspard et Barbe-Grise traversent la cour,',
    'franchissent le pont-levis en courant...',
    '',
    '... où le Chevalier de Fendlair, une serviette',
    'autour du cou, leur fait une révérence.',
  ]);
  await g.enterRoom('fuite', { x: 120, y: 128 }, 'right');
}

export const hall: Room = {
  id: 'hall',
  music: OFFICE,
  paint,
  drawBack,
  drawFront: (g) => g.drawImage((front ??= paintFront()), 0, 0),
  walkable: [{ x: 8, y: 112 }, { x: 312, y: 112 }, { x: 312, y: 142 }, { x: 8, y: 142 }],
  depth: { farY: 104, nearY: 142, farScale: 0.82, nearScale: 1 },
  figureEnv: fortEnv(WINDOWS),
  actors: [...crowd, huissier, barbe, baronne, agrafe],
  enter: async (g) => {
    barbe.x = baronne.x = agrafe.x = -60;
    if (g.flags.hallIntro) return;
    g.flags.hallIntro = true;
    await g.say('Fort-Paperasse. Pas un garde, pas un canon.');
    await g.say("Rien que des gens qui attendent. Certains ont l'air d'attendre depuis très, très longtemps.");
  },
  hotspots: [
    {
      id: 'dispenser', name: 'distributeur de tickets', area: { x: 12, y: 48, w: 24, h: 58 },
      walkTo: { x: 26, y: 120 }, face: 'up',
      verbs: {
        look: (g) => g.say('« Prenez un ticket. » Celui-là, au moins, il marche.'),
        pickup: takeTicket, pull: takeTicket, use: takeTicket,
      },
    },
    {
      id: 'display', name: 'afficheur', area: { x: 250, y: 8, w: 52, h: 30 },
      walkTo: { x: 250, y: 120 }, face: 'up',
      verbs: { look: (g) => g.say(`« NUMÉRO APPELÉ : ${g.flags.called ?? 12} ». Des palettes qui tournent. Quand elles veulent.`) },
      useWith: { perroquet: parrotBell, ticket: (g) => g.say("Je pourrais le coller dessus. Mais l'huissier sait lire.") },
    },
    {
      id: 'bell', name: 'sonnette', area: { x: 250, y: 78, w: 12, h: 28 },
      walkTo: { x: 244, y: 120 }, face: 'up',
      verbs: {
        look: (g) => g.say("La sonnette de l'huissier. Un « ding », et l'afficheur avance d'un numéro."),
        use: () => huissier.say('Ne touchez pas à la sonnette. Elle est assermentée.'),
        push: () => huissier.say('Ne touchez pas à la sonnette. Elle est assermentée.'),
        pickup: () => huissier.say('Pas touche.'),
      },
      useWith: { perroquet: parrotBell },
    },
    {
      id: 'forms', name: 'formulaires vierges', area: { x: 136, y: 76, w: 48, h: 30 },
      walkTo: { x: 160, y: 118 }, face: 'up',
      verbs: {
        look: (g) => g.say('Une pile de formulaires vierges. Il y en a de toutes les couleurs, pour tous les malheurs.'),
        pickup: async (g) => {
          if (g.has('formulaire') || g.has('l12') || g.flags.l12Filled) return g.say("J'en ai déjà un. Un formulaire, c'est déjà beaucoup.");
          g.addItem('formulaire');
          await g.say("Un formulaire vierge. Le modèle L-12. Il y a des cases partout, même dans les marges.");
        },
      },
    },
    {
      id: 'door', name: 'porte des guichets', area: { x: DOOR_X, y: 44, w: 36, h: 62 },
      walkTo: { x: DOOR_X + 16, y: 116 }, face: 'up', defaultVerb: 'open',
      onWalk: (g) => throughDoor(g),
      verbs: {
        look: (g) => g.say('« GUICHETS ». Derrière, la libération de Barbe-Grise. Devant, l\'huissier.'),
        open: (g) => throughDoor(g),
      },
    },
    {
      id: 'balcony', name: 'balcon', area: { x: 112, y: 0, w: 96, h: 54 },
      walkTo: { x: 160, y: 120 }, face: 'up',
      verbs: { look: (g) => g.say("Un balcon d'honneur, vide. Pour regarder les gens attendre de plus haut.") },
    },
    {
      id: 'outside', name: 'sortie', area: { x: 0, y: 112, w: 8, h: 32 },
      walkTo: { x: 12, y: 130 }, face: 'left',
      verbs: { look: (g) => g.say("Dehors, Fendlair se sèche. Je ne ressors pas sans Barbe-Grise.") },
    },
  ],
};

async function takeTicket(g: Game): Promise<void> {
  if (g.has('ticket') || g.flags.hallOpen) return g.say("Un ticket par personne. C'est écrit en tout petit.");
  g.sfx('pickup');
  g.addItem('ticket');
  g.flags.ticketSeen = true;
  await g.say('Ticket numéro... neuf mille neuf cent quatre-vingt-dix-neuf.');
  await g.say("L'afficheur indique douze. J'ai le temps de laisser pousser une barbe, moi aussi.");
}

async function throughDoor(g: Game): Promise<void> {
  if (g.flags.hallOpen) return g.enterRoom('guichets', { x: 22, y: 128 }, 'right');
  await huissier.say('Halte. Attendez votre numéro, comme tout le monde.');
}
