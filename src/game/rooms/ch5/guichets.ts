import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas } from '../../../engine/light';
import { font } from '../../../engine/font';
import { W, H, K, rgb, mix, pillow, noise, woodAt, planks } from '../../art/kit';
import { fortLights, fortEnv, fortWall, tiles, filePile, officeDoor } from './common';
import { createAgrafe, createArchiviste, createGeolier } from '../../cast/fort';
import { createCachet } from '../../cast/crew';
import { OFFICE } from '../../music-story';

/** The corridor of counters: releases, visits, archives, the boss's office, and the stairs to the cells. */
const LAMPS = [68, 136, 230];

function counterWindow(p: LitCanvas, x: number, w: number, seed: number): void {
  p.rect(x - 3, 26, w + 6, 60, { albedo: K.timber, h: 5 });
  p.rect(x, 30, w, 56, { albedo: (xx, yy) => mix(rgb('#3a3226'), rgb('#2a241c'), noise(xx / 4, yy / 4, seed) * 0.6), h: -2 });
  filePile(p, x + 4, 80, 14, 34, seed + 1);
  filePile(p, x + w - 18, 80, 14, 40, seed + 2);
  for (let xx = x + 2; xx < x + w; xx += 6) p.rect(xx, 30, 1, 30, { albedo: K.brass, h: 10, spec: 1 });
  p.rect(x, 58, w, 2, { albedo: K.brass, h: 10, spec: 1 });
}

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  fortLights(p, [], LAMPS);
  fortWall(p, 0, 108, 320);
  tiles(p, 108, 321);
  officeDoor(p, 4, 44, 26, 64, 322); // back to the hall
  counterWindow(p, 38, 60, 323);
  counterWindow(p, 106, 60, 326);
  officeDoor(p, 176, 44, 28, 64, 329); // archives
  officeDoor(p, 214, 44, 28, 64, 330); // boss
  // Stairs down to the cells, behind a grille.
  p.rect(252, 36, 44, 72, { albedo: K.stoneDark, h: 5 });
  for (let k = 0; k < 8; k++) {
    const y = 44 + k * 8;
    p.rect(256 + k * 2, y, 36 - k * 2, 8, { albedo: (xx, yy) => mix(rgb('#4a4448'), rgb('#141216'), k / 8 + (yy - y) * 0.04 + noise(xx, yy, 331) * 0.1), h: 8 - k });
  }
  // Green-shaded lamps.
  for (const x of LAMPS) {
    p.rect(x, 0, 1, 10, { albedo: K.iron, h: 8 });
    p.poly([{ x: x - 7, y: 16 }, { x: x + 8, y: 16 }, { x: x + 4, y: 10 }, { x: x - 3, y: 10 }], { albedo: rgb('#2a7a4a'), h: 10, spec: 0.8 });
    p.rect(x - 4, 16, 9, 1, { unlit: true, albedo: rgb('#fff8c0') });
  }
  p.darken(0, 108, W, 114, (_x, y) => 0.6 + (y - 108) * 0.07);
  const c = p.toCanvas();
  const g = c.getContext('2d')!;
  font.draw(g, 'A LIBÉRATIONS', 68, 16, '#e8e0c8', { align: 'center', outline: '#2a1a10' });
  font.draw(g, 'B VISITES', 136, 16, '#e8e0c8', { align: 'center', outline: '#2a1a10' });
  font.draw(g, 'ARCHIVES', 190, 30, '#e8e0c8', { align: 'center', outline: '#2a1a10' });
  font.draw(g, 'CHEF', 228, 52, '#2a1a10', { align: 'center' });
  font.draw(g, 'CACHOTS', 274, 24, '#e8e0c8', { align: 'center', outline: '#2a1a10' });
  return c;
}

/** Counters in front of the clerks, and the grille (closed or open). */
let front: HTMLCanvasElement | null = null;
function paintFront(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  fortLights(p, [], LAMPS);
  for (const x of [36, 104]) {
    p.rect(x, 84, 64, 4, { albedo: (xx, yy) => woodAt(xx, yy, x, K.woodPale), h: pillow(x, 84, 64, 4, 1.5, 8), spec: 0.3 });
    planks(p, x + 2, 88, 60, 22, 8, true, rgb('#6a4428'), x + 1, 4);
    p.rect(x, 108, 64, 2, { albedo: K.timber, h: 5 });
  }
  // A bell and a "Fermé" sign on B, an inkwell on A.
  p.ellipse(60, 82, 3, 2, { albedo: K.ink, h: 10, spec: 1 });
  p.rect(150, 78, 12, 6, { albedo: K.paper, h: 9 });
  return p.toCanvas();
}
let grille: HTMLCanvasElement | null = null;
function paintGrille(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  fortLights(p, [], LAMPS);
  for (let x = 254; x < 296; x += 5) p.rect(x, 38, 2, 70, { albedo: K.iron, h: 10, spec: 1 });
  for (const y of [40, 72, 104]) p.rect(252, y, 44, 2, { albedo: K.iron, h: 11, spec: 1 });
  return p.toCanvas();
}

// ---- Clerks ----

const agrafe = createAgrafe(68, 104);
const cachet = createCachet(136, 104);
const archiviste = createArchiviste(190, 118);
const geolier = createGeolier(306, 120);
geolier.facing = 'left';

agrafe.hotspot = {
  id: 'agrafe', name: 'Madame Agrafe', area: { x: 56, y: 50, w: 24, h: 34 },
  walkTo: { x: 68, y: 122 }, face: 'up', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("Madame Agrafe, guichet des libérations. Lunettes en demi-lune. Elle n'a pas levé les yeux depuis que je suis entré. Ni probablement depuis 1690."),
    talk: talkToAgrafe,
  },
  giveWith: {
    extrait: (g) => handToAgrafe(g, 'extrait'),
    attestation: (g) => handToAgrafe(g, 'attestation'),
    formulaire: (g) => fillForm(g),
    l12: (g) => stampL12(g),
    permisVisite: () => agrafe.say('Les visites, c\'est au guichet B. Ici, on libère. Rarement.'),
    ardoise: () => agrafe.say('Une dette de grog ? Guichet 34. Il est fermé depuis que le guichetier a payé la sienne.'),
  },
  useWith: { tampon: (g) => stampL12(g) },
};

async function talkToAgrafe(g: Game): Promise<void> {
  if (g.flags.chef && g.has('l12')) return stampL12(g);
  if (g.flags.released) return agrafe.say('Libération enregistrée. Bonne journée, monsieur le chef.');
  if (!g.flags.agrafeMet) {
    g.flags.agrafeMet = true;
    await agrafe.say('Guichet des libérations. Nom du détenu ?');
    await g.say('Barbe-Grise. Le capitaine Barbe-Grise.');
    await agrafe.say('Pour toute libération, il me faut un formulaire L-12, le numéro de dossier du détenu,');
    await agrafe.say('une attestation de présence signée par le détenu, un motif valable,');
    await agrafe.say('et le tampon du chef de service. Suivant.');
    await g.say("Il n'y a personne derrière moi.");
    await agrafe.say("C'est une formule.");
  }
  for (;;) {
    const i = await g.choose([
      'Vous pouvez me rappeler ce qu\'il vous faut ?',
      'Où est le chef de service ?',
      'Vous ne levez jamais les yeux ?',
      'Merci, madame.',
    ]);
    if (i === 0) {
      const need = [
        !g.flags.l12Filled && (g.has('formulaire') ? 'Le L-12, je le remplirai moi-même. Donnez-le-moi le moment venu.' : 'Un L-12 vierge. Il y en a sur la table de la salle d\'attente.'),
        !g.flags.agrafeExtrait && 'Le numéro de dossier. Aux archives.',
        !g.flags.agrafeAttestation && 'L\'attestation de présence signée par le détenu.',
        !g.flags.l12Filled && 'Un motif valable.',
        'Le tampon du chef de service.',
      ].filter(Boolean) as string[];
      for (const n of need) await agrafe.say(n);
    }
    if (i === 1) await agrafe.say('En réunion. Depuis longtemps. Sa porte est au bout du couloir, mais on ne dérange pas le chef.');
    if (i === 2) await agrafe.say('Je reconnais les gens à leurs manches. Les vôtres sont à rayures. Ce n\'est pas réglementaire.');
    if (i === 3) return agrafe.say('Suivant.');
  }
}

async function handToAgrafe(g: Game, item: 'extrait' | 'attestation'): Promise<void> {
  if (item === 'extrait') {
    if (g.flags.agrafeExtrait) return agrafe.say('Je l\'ai déjà.');
    if (!g.flags.visitGranted) {
      await agrafe.say('Dossier B-G 0001. Bien. Gardez-le pour l\'instant, il vous faudra d\'abord un permis de visite.');
      await agrafe.say('Pour l\'attestation. Guichet B.');
      return;
    }
    g.removeItem('extrait');
    g.flags.agrafeExtrait = true;
    await agrafe.say('Dossier B-G 0001. Fin de peine : hier. Je note.');
  } else {
    g.removeItem('attestation');
    g.flags.agrafeAttestation = true;
    await agrafe.say("Attestation de présence. Signée d'une... empreinte de souris. C'est valable. La souris est assermentée ?");
    await g.say("Elle s'appelle Hubert. Il signe mieux que son capitaine.");
  }
  if (g.flags.agrafeExtrait && g.flags.agrafeAttestation) await fillForm(g);
}

async function fillForm(g: Game): Promise<void> {
  if (g.flags.l12Filled) return agrafe.say('Votre L-12 est rempli. Il ne manque que le tampon du chef de service.');
  if (!(g.flags.agrafeExtrait && g.flags.agrafeAttestation)) {
    return agrafe.say("Un L-12 sans numéro de dossier ni attestation, c'est un papier. Je ne traite pas les papiers. Je traite les dossiers.");
  }
  if (!g.has('formulaire')) {
    await agrafe.say('Il me faut un formulaire L-12 vierge. Je n\'en ai plus : ils sont tous dans la salle d\'attente.');
    return;
  }
  await agrafe.say('Bien. Motif de la libération ?');
  for (;;) {
    const i = await g.choose(['Erreur administrative.', 'Il est très gentil.', 'Peine purgée.']);
    if (i === 0) await agrafe.say("Il n'y a jamais d'erreur administrative. Motif suivant.");
    if (i === 1) await agrafe.say("Ce n'est pas un motif. C'est un défaut. Motif suivant.");
    if (i === 2) break;
  }
  await agrafe.say('...');
  await g.wait(700);
  await agrafe.say("C'est valable.");
  g.removeItem('formulaire');
  g.flags.l12Filled = true;
  g.sfx('whoosh');
  await agrafe.say('Je remplis votre L-12. Case 1, case 2, case 4 bis, case 4 ter...');
  g.addItem('l12');
  await agrafe.say('Voilà. Il manque le tampon du chef de service. Le chef est en réunion.');
  await g.say('Depuis quand ?');
  await agrafe.say('Depuis toujours. Suivant.');
}

export async function stampL12(g: Game): Promise<void> {
  if (!g.has('l12')) return agrafe.say("Je n'ai rien à tamponner. Et vous n'êtes pas habilité.");
  if (!g.flags.chef) return agrafe.say('Il manque le tampon du chef de service. Je ne le répéterai pas. Enfin, si : il manque le tampon.');
  if (!g.has('tampon')) {
    await agrafe.say('Ah, monsieur le chef. Vous tombez bien, j\'ai un L-12 à tamponner.');
    await g.say("Le manteau fait son effet. Mais je n'ai pas le tampon. Il est resté sur le bureau.");
    return;
  }
  await agrafe.say('Ah, monsieur le chef. Vous tombez bien, j\'ai un L-12 à tamponner.');
  await g.say('Hum. Oui. Donnez. Je suis le chef.');
  g.sfx('clang');
  g.shake(0.25);
  await g.say('« APPROUVÉ ».');
  g.removeItem('l12');
  g.flags.released = true;
  await agrafe.say('Libération enregistrée. Bonne journée, monsieur le chef.');
  await g.say('Je garde le tampon. Un chef ne se sépare jamais de son tampon.');
}

cachet.hotspot = {
  id: 'cachet', name: 'Monsieur Cachet', area: { x: 124, y: 50, w: 24, h: 34 },
  walkTo: { x: 136, y: 122 }, face: 'up', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('Monsieur Cachet ! Le type de la capitainerie. Il a été muté ici. Sa moustache est encore plus triste.'),
    talk: talkToCachet,
  },
  giveWith: {
    extrait: giveExtrait,
    l12: () => cachet.say('Les libérations, c\'est le guichet A. Moi, je fais les visites. C\'est très différent : on ressort.'),
    ardoise: () => cachet.say("Encore cette ardoise ? Je vous ai dit : guichet 34."),
  },
};

async function talkToCachet(g: Game): Promise<void> {
  if (!g.flags.cachetFort) {
    g.flags.cachetFort = true;
    await cachet.say('Vous ! L\'épave ! Je vous préviens, ici, c\'est beaucoup plus strict.');
    await g.say('Vous avez été muté ?');
    await cachet.say('Promotion latérale. Même salaire, plus de dossiers, et une fenêtre en moins.');
  }
  for (;;) {
    const i = await g.choose(['Je voudrais voir un prisonnier.', 'Vous vous plaisez, ici ?', 'Au revoir.']);
    if (i === 0) {
      if (g.flags.visitGranted) { await cachet.say('Vous avez déjà votre permis. Je ne délivre pas deux fois. C\'est mon seul luxe.'); continue; }
      await cachet.say('Numéro de dossier du détenu ?');
      await g.say('Euh... Barbe-Grise ?');
      await cachet.say("Ça, c'est un nom. Je ne traite pas les noms. Je traite les numéros. Ils sont aux archives.");
    }
    if (i === 1) {
      await cachet.say('Le règlement est magnifique, ici. Quarante mille articles. Personne ne les respecte tous.');
      await cachet.say("C'est ce qui le rend vivable.");
    }
    if (i === 2) return cachet.say('Prenez un ticket en sortant. Ici, il marche. C\'est pire.');
  }
}

async function giveExtrait(g: Game): Promise<void> {
  if (g.flags.visitGranted) return cachet.say('Je l\'ai déjà vu. Allez donc au guichet A, avec ça.');
  await cachet.say('Dossier B-G 0001. Visite au détenu Barbe-Grise.');
  await cachet.say('Personne ne lui a rendu visite depuis dix ans. Ça me fait un dossier de plus. Merci beaucoup.');
  g.sfx('clang');
  g.addItem('permisVisite');
  g.flags.visitGranted = true;
  await cachet.say('Permis de visite. Gardez l\'extrait, il vous servira au guichet A.');
}

archiviste.hotspot = {
  id: 'archiviste', name: 'archiviste', area: { x: 178, y: 60, w: 24, h: 58 },
  walkTo: { x: 176, y: 128 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("L'archiviste. Une visière verte, des lunettes épaisses comme des hublots."),
    talk: talkToArchiviste,
  },
  giveWith: { formulaire: () => archiviste.say("Gardez-le, collègue. Un dossier, ça se porte à la main. C'est comme ça qu'on se reconnaît.") },
};

async function talkToArchiviste(g: Game): Promise<void> {
  if (g.has('formulaire') || g.has('l12')) {
    await archiviste.say('Ah, un collègue avec un dossier. Passez.');
    return;
  }
  await archiviste.say('Personnel uniquement.');
  await g.say("Comment vous reconnaissez le personnel ?");
  await archiviste.say("Le personnel a toujours un papier à la main. C'est à ça qu'on le reconnaît.");
}

async function enterArchives(g: Game): Promise<void> {
  if (!(g.has('formulaire') || g.has('l12'))) {
    await archiviste.say('Halte. Personnel uniquement.');
    return;
  }
  await archiviste.say('Ah, un collègue avec un dossier. Passez.');
  await g.enterRoom('archives', { x: 40, y: 128 }, 'right');
}

geolier.hotspot = {
  id: 'geolier', name: 'geôlier', area: { x: 292, y: 60, w: 28, h: 60 },
  walkTo: { x: 280, y: 128 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("Le geôlier. Un colosse. Il tricote un petit chausson rose."),
    talk: async (g) => {
      if (g.flags.visitOK) return geolier.say(g.flags.released ? 'Il est libre, votre capitaine ? Je vous ouvre la cellule.' : 'Allez-y, descendez. Et ne réveillez pas la souris.');
      await geolier.say('On ne passe pas sans permis de visite. Maille à l\'endroit, maille à l\'envers.');
      await g.say("C'est pour qui, le chausson ?");
      await geolier.say('Pour la souris du prisonnier. Elle a froid aux pattes. Dix ans de cachot, ça use.');
    },
  },
  giveWith: {
    permisVisite: async (g) => {
      g.removeItem('permisVisite');
      g.flags.visitOK = true;
      await geolier.say('Un permis de visite ! Le premier en dix ans. Je vais le faire encadrer.');
      g.sfx('door');
      await geolier.say("La grille est ouverte. Cellule du fond. Il ne va nulle part, de toute façon.");
    },
  },
};

async function toCells(g: Game): Promise<void> {
  if (!g.flags.visitOK) return geolier.say('Pas de permis, pas de visite. Je tricote, mais je surveille.');
  await g.enterRoom('cachot', { x: 40, y: 128 }, 'right');
}

export const guichets: Room = {
  id: 'guichets',
  music: OFFICE,
  paint,
  drawFront: (g, game) => {
    g.drawImage((front ??= paintFront()), 0, 0);
    if (!game.flags.visitOK) g.drawImage((grille ??= paintGrille()), 0, 0);
    // Counters hide the clerks, not the visitor standing in front of them.
    const h = game.hero;
    if (h.y > 112) h.draw(g, game.scaleAt(h.y), guichets.figureEnv?.(h.x, h.y));
  },
  walkable: [{ x: 8, y: 114 }, { x: 312, y: 114 }, { x: 312, y: 142 }, { x: 8, y: 142 }],
  depth: { farY: 104, nearY: 142, farScale: 0.84, nearScale: 1 },
  figureEnv: fortEnv([], LAMPS),
  actors: [agrafe, cachet, archiviste, geolier],
  enter: async (g) => {
    if (g.flags.guichetsIntro) return;
    g.flags.guichetsIntro = true;
    await g.say('Le couloir des guichets. Libérations, visites, archives... et l\'escalier des cachots.');
  },
  hotspots: [
    {
      id: 'toHall', name: 'salle d\'attente', area: { x: 4, y: 44, w: 26, h: 64 },
      walkTo: { x: 18, y: 120 }, face: 'left', defaultVerb: 'open',
      onWalk: (g) => g.enterRoom('hall', { x: 288, y: 120 }, 'left'),
      verbs: { look: (g) => g.say("La salle d'attente."), open: (g) => g.enterRoom('hall', { x: 288, y: 120 }, 'left') },
    },
    {
      id: 'archivesDoor', name: 'porte des archives', area: { x: 176, y: 30, w: 28, h: 30 },
      walkTo: { x: 176, y: 128 }, face: 'up', defaultVerb: 'open',
      verbs: {
        look: (g) => g.say('« ARCHIVES. Personnel uniquement. » L\'archiviste est collé devant.'),
        open: enterArchives,
      },
    },
    {
      id: 'chefDoor', name: 'porte du chef de service', area: { x: 214, y: 44, w: 28, h: 64 },
      walkTo: { x: 228, y: 120 }, face: 'up', defaultVerb: 'open',
      onWalk: (g) => g.enterRoom('bureauChef', { x: 60, y: 128 }, 'right'),
      verbs: {
        look: (g) => g.say('« Chef de service ». La plaque est couverte de poussière. La poignée aussi.'),
        open: (g) => g.enterRoom('bureauChef', { x: 60, y: 128 }, 'right'),
        talk: (g) => g.say('Toc toc ? ... Personne. Il est vraiment en réunion. Ou il est mort. Ou les deux.'),
      },
    },
    {
      id: 'grille', name: 'escalier des cachots', area: { x: 252, y: 36, w: 44, h: 72 },
      walkTo: { x: 274, y: 118 }, face: 'up', defaultVerb: 'open',
      onWalk: (g) => (g.flags.visitOK ? toCells(g) : undefined),
      verbs: {
        look: (g) => g.say(g.flags.visitOK ? "L'escalier des cachots. La grille est ouverte." : "L'escalier des cachots, derrière une grille. Le geôlier a la clé à la ceinture, entre deux pelotes."),
        open: toCells,
      },
    },
    {
      id: 'windowA', name: 'guichet A', area: { x: 38, y: 26, w: 16, h: 58 },
      walkTo: { x: 68, y: 122 }, face: 'up',
      verbs: { look: (g) => g.say('Guichet A : « Libérations ». Le guichet le moins fréquenté du fort.') },
    },
  ],
};
