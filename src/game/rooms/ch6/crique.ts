import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas, type Light } from '../../../engine/light';
import { envFrom } from '../../../engine/envs';
import { W, H, rgb, mix, dome, noise, fbm, grain, clamp01, daySky, daySea } from '../../art/kit';
import { createBarbeGrise } from '../../cast/fort';
import { createPaulette, createFirmin } from '../../cast/crew';
import { ISLAND } from '../../music-story';

/** The Cove of the Bald Skull: black pebbles, a shiny skull-shaped rock, three cave mouths. */
export const COVE_ENV = (x: number, y: number) => envFrom(x, y, [0.46, 0.44, 0.48], [
  { dir: [-0.4, -0.6, 0.7], color: [1.15, 1.0, 0.8] },
  { dir: [0.5, 0.2, 0.84], color: [0.12, 0.16, 0.24] },
], []);

function sun(p: LitCanvas): void {
  p.ambient = [0.42, 0.4, 0.46];
  p.lights = [{ dir: [-0.4, -0.6, 0.7], z: 0, color: [1.3, 1.12, 0.85] }, { dir: [0.5, 0.2, 0.84], z: 0, color: [0.12, 0.16, 0.26] }] as Light[];
}

export const MOUTHS = [{ x: 140, name: 'Bouche de Gauche' }, { x: 206, name: 'Bouche du Milieu' }, { x: 272, name: 'Bouche de Droite' }];
const MOUTH_Y = 98;

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  sun(p);
  daySky(p, 62, 400, { x: 40, y: 14 });
  daySea(p, 62, 100, 401);
  // The Vieille Godasse at anchor, far left.
  p.poly([{ x: 14, y: 58 }, { x: 52, y: 58 }, { x: 48, y: 64 }, { x: 18, y: 64 }], { albedo: rgb('#4a2e1c'), h: 4 });
  p.rect(32, 34, 1, 24, { albedo: rgb('#3a2a1a'), h: 5 });
  p.poly([{ x: 24, y: 38 }, { x: 31, y: 36 }, { x: 31, y: 54 }, { x: 22, y: 54 }], { albedo: rgb('#e8dcc0'), h: 6 });
  // The cliff, with three cave mouths.
  p.fill(90, 0, W, 104, (x, y) => y > 70 - (x - 90) * 0.9 + noise(x / 8, 0, 402) * 10 || x > 150, {
    albedo: (x, y) => mix(rgb('#4a4038'), rgb('#8a7a68'), clamp01(fbm(x / 16, y / 12, 403) * 1.1 - 0.05)),
    h: (x, y) => fbm(x / 7, y / 7, 404) * 6 + (y > 90 ? 0 : 4),
  });
  for (const m of MOUTHS) {
    p.fill(m.x - 20, 50, m.x + 20, MOUTH_Y + 2, (x, y) => ((x - m.x) / 17) ** 2 + ((y - MOUTH_Y) / 40) ** 2 < 1, {
      albedo: (_x, y) => mix(rgb('#0a0808'), rgb('#2a2420'), clamp01((y - 70) / 40)), h: -6,
    });
  }
  // Stalactite teeth at the middle mouth, for drama.
  for (let k = -2; k <= 2; k++) p.poly([{ x: 206 + k * 6 - 2, y: 60 + Math.abs(k) * 3 }, { x: 206 + k * 6 + 2, y: 60 + Math.abs(k) * 3 }, { x: 206 + k * 6, y: 68 + Math.abs(k) * 2 }], { albedo: rgb('#6a5a4a'), h: 8 });
  // Black pebble beach.
  p.rect(0, 96, W, H - 96, {
    albedo: (x, y) => {
      const c = grain(Math.floor(x / 6), Math.floor(y / 3), 405);
      return mix(mix(rgb('#22222a'), rgb('#3e3e48'), c * 0.6 + (y < 100 ? 0.3 : 0)), rgb('#16161a'), clamp01((noise(x / 14, y / 7, 406) - 0.5) * 0.8));
    },
    h: (x, y) => { const cx = ((x % 6) - 2.5) / 3, cy = ((y % 3) - 1) / 1.5; return 1.5 - (cx * cx + cy * cy) * 0.8; },
    spec: 0.35,
  });
  // The bald skull rock, polished by the wind.
  p.fill(48, 52, 112, 106, (x, y) => ((x - 80) / 30) ** 2 + ((y - 82) / 28) ** 2 < 1 && y < 104, {
    albedo: (x, y) => {
      const eye = ((x - 70) / 6) ** 2 + ((y - 82) / 6) ** 2 < 1 || ((x - 90) / 6) ** 2 + ((y - 82) / 6) ** 2 < 1;
      const nose = Math.abs(x - 80) < 2 && y > 88 && y < 94;
      const teeth = y > 97 && y < 103 && Math.abs(x - 80) < 12 && x % 4 !== 0;
      if (eye || nose) return rgb('#14100e');
      if (fbm(x / 7, y / 5, 408) > 0.62 && y > 86) return mix(rgb('#4a6a3a'), rgb('#6a8a4a'), noise(x / 4, y / 4, 409));
      return teeth ? rgb('#b8ac98') : mix(rgb('#8a7a68'), rgb('#c8b8a0'), fbm(x / 8, y / 8, 407) * 0.6);
    },
    h: dome(80, 82, 30, 28, 18),
    spec: 0.35,
  });
  p.darken(0, 104, W, 110, (_x, y) => 0.7 + (y - 104) * 0.05);
  return p.toCanvas();
}

/** The glint on the bald skull. */
function drawBack(g: CanvasRenderingContext2D, game: Game): void {
  const t = (game.time * 0.5) % 4;
  if (t < 0.25) {
    const r = Math.round(3 - Math.abs(t - 0.2) * 10);
    g.fillStyle = '#ffffff';
    g.fillRect(70 - r, 62, r * 2 + 1, 1); g.fillRect(70, 62 - r, 1, r * 2 + 1);
  }
}

const barbe = createBarbeGrise(104, 128);
const paulette = createPaulette(236, 128);
const firmin = createFirmin(30, 134);
firmin.facing = 'right';

barbe.hotspot = {
  id: 'barbegrise', name: 'Barbe-Grise', area: { x: 88, y: 66, w: 32, h: 62 },
  walkTo: { x: 128, y: 130 }, face: 'left', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('Le capitaine Barbe-Grise, au grand air. Sa barbe traîne sur les galets et ramasse des coquillages.'),
    talk: talkToBarbe,
    open: searchBeard, pickup: searchBeard, pull: searchBeard,
  },
  giveWith: { ardoise: (g) => g.say("Il me l'a déjà dit : trois tournées. On verra ça devant le coffre.") },
};

async function talkToBarbe(g: Game): Promise<void> {
  if (!g.flags.criqueBarbe) {
    g.flags.criqueBarbe = true;
    await barbe.say('La Crique du Crâne Chauve ! Rien n\'a changé. Le crâne brille toujours autant.');
    await barbe.say('Le trésor est dans une de ces trois grottes. Une seule est la bonne.');
    await barbe.say('Les deux autres, mieux vaut pas.');
    await g.say('Laquelle, capitaine ?');
    await barbe.say('... Je ne me souviens plus. Dix ans de cachot, ça efface. Et avant, j\'avais pas noté.');
    return;
  }
  const i = await g.choose(['Vous ne vous souvenez vraiment pas ?', "Qu'est-ce qu'il y a dans votre barbe, déjà ?", 'On cherche encore.']);
  if (i === 0) await barbe.say("J'avais une boussole, à l'époque. Je l'ai toujours, d'ailleurs. Quelque part.");
  if (i === 1) await barbe.say('Une boussole, un biscuit et Hubert. Sers-toi, moussaillon. Mais ne réveille pas Hubert.');
  if (i === 2) await barbe.say('Prends ton temps. Le trésor attend depuis dix ans, il n\'est pas pressé.');
}

async function searchBeard(g: Game): Promise<void> {
  if (g.flags.beardSearched) return g.say("Il ne reste qu'Hubert. Et Hubert dort.");
  g.flags.beardSearched = true;
  await barbe.say('Vas-y, fouille. Délicatement.');
  await g.say('Je plonge la main dans la barbe. C\'est chaud, ça sent le biscuit et un peu la souris.');
  g.addItem('boussole');
  await g.say('Une boussole.');
  g.addItem('biscuit');
  await g.say('Un biscuit de mer. Fossile.');
  await g.wait(400);
  await g.say('Et... Hubert. Bonjour, Hubert. Je le repose. Il ne s\'est pas réveillé.');
}

paulette.hotspot = {
  id: 'paulette', name: 'Paulette', area: { x: 224, y: 74, w: 24, h: 54 },
  walkTo: { x: 216, y: 132 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('Paulette tient sa carte à l\'envers, « pour voir l\'autre côté ».'),
    talk: async (g) => {
      if (g.flags.middleKnown) return paulette.say('Celle du milieu. J\'en suis certaine. Pour une fois, j\'ai une boussole.');
      await paulette.say('La Bouche de Gauche. Sans aucun doute. Je le sens.');
      await g.say("Tu sens aussi le port depuis trois jours, Paulette.");
      await paulette.say('Et je l\'ai trouvé ! Avec un panneau. Ça compte.');
    },
  },
  giveWith: {
    boussole: async (g) => {
      g.removeItem('boussole');
      await paulette.say('Une boussole ! Voyons...');
      await g.say('Elle la tient à l\'envers. Sa carte aussi. Elle se tourne trois fois sur elle-même...');
      await paulette.say('Celle-là. La Bouche du Milieu. J\'en suis certaine.');
      await g.say('Une boussole fausse dans les mains de la pire cartographe du monde...');
      await barbe.say('Deux erreurs dans le même sens, ça fait une vérité ! Allons-y !');
      g.flags.middleKnown = true;
    },
    biscuit: () => paulette.say("Non merci. Je ne mange pas les antiquités."),
  },
};

firmin.hotspot = {
  id: 'firmin', name: 'Firmin', area: { x: 18, y: 76, w: 26, h: 58 },
  walkTo: { x: 54, y: 134 }, face: 'left', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('Firmin, bottes aux pieds, bouée à la taille, parapluie ouvert. Il fait grand soleil.'),
    talk: (g) => g.say('Firmin ?').then(() => firmin.say("Des galets ! De la terre ! Enfin ! Je ne bouge plus d'ici. Allez chercher le trésor, je garde le sol.")),
  },
  giveWith: {
    biscuit: async (g) => {
      await firmin.say('Un biscuit de mer ? Il date de l\'ancien régime. Je vais le mettre dans la soupe.');
      g.removeItem('biscuit');
      await firmin.say('Ça lui donnera du corps. Ou des dents.');
    },
  },
};

async function mouth(g: Game, k: number): Promise<void> {
  const m = MOUTHS[k];
  if (k === 1) {
    if (!g.flags.middleKnown) {
      await g.say('La Bouche du Milieu. Elle a des dents. Je ne vais pas tirer au sort, il me faut un indice.');
      return;
    }
    await g.say('La Bouche du Milieu. Allons-y.');
    await g.enterRoom('grotte', { x: 30, y: 130 }, 'right');
    return;
  }
  await g.say(`La ${m.name}. J'y vais.`);
  await g.fadeTo(1);
  g.sfx(k === 0 ? 'clang' : 'whoosh');
  await g.wait(700);
  g.shake(0.4);
  await g.fadeTo(0);
  if (k === 0) {
    await g.say('AÏE ! AÏE ! Des crabes ! Partout ! Dans mes bottes !');
    await g.say('Ils me lâchent un par un, en claquant des pinces d\'un air vexé.');
    await paulette.say('Ah. Alors c\'était peut-être celle de droite.');
  } else {
    await g.say('Une chauve-souris ! Très grosse ! Et très vexée !');
    await g.say("Je crois que je l'ai réveillée. Elle m'a dit des choses que je ne répéterai pas.");
    await barbe.say("Ah oui. Bertrande. J'avais oublié Bertrande.");
  }
}

async function sailHome(g: Game): Promise<void> {
  if (!g.flags.treasure) return g.say("On ne repart pas sans le trésor. Barbe-Grise ne l'a pas attendu dix ans pour rien.");
  await g.say('Tout le monde à bord ! Cap sur la Sardine Borgne !');
  await g.showCard([
    'La Vieille Godasse rentre à Port-Bigorneau,',
    'la cale pleine de trésor,',
    'et Paulette, pour une fois, n\'a rien dit.',
    '',
    'Mais à la Sardine Borgne, quelqu\'un les attend.',
  ]);
  await g.enterRoom('tavernFinale', { x: 120, y: 130 }, 'right');
}

export const crique: Room = {
  id: 'crique',
  music: ISLAND,
  paint,
  drawBack,
  walkable: [{ x: 8, y: 108 }, { x: 312, y: 108 }, { x: 312, y: 142 }, { x: 8, y: 142 }],
  depth: { farY: 100, nearY: 142, farScale: 0.82, nearScale: 1 },
  figureEnv: COVE_ENV,
  actors: [barbe, paulette, firmin],
  enter: async (g) => {
    if (g.flags.criqueIntro) return;
    g.flags.criqueIntro = true;
    await g.say('La Crique du Crâne Chauve. Le rocher brille tellement qu\'on dirait qu\'il a été ciré.');
  },
  hotspots: [
    ...MOUTHS.map((m, k) => ({
      id: `mouth${k}`, name: m.name, area: { x: m.x - 17, y: 58, w: 34, h: 42 },
      walkTo: { x: m.x, y: 112 }, face: 'up' as const, defaultVerb: 'open' as const,
      verbs: {
        look: (g: Game) => g.say(k === 1 ? 'La Bouche du Milieu. Des stalactites comme des dents. Accueillant.' : `La ${m.name}. Il en sort ${k === 0 ? 'un bruit de cliquetis' : 'un battement d\'ailes agacé'}.`),
        open: (g: Game) => mouth(g, k), use: (g: Game) => mouth(g, k),
      },
    })),
    {
      id: 'skull', name: 'rocher en forme de crâne', area: { x: 50, y: 54, w: 60, h: 50 },
      walkTo: { x: 82, y: 114 }, face: 'up',
      verbs: {
        look: (g) => g.say("Un crâne de pierre, parfaitement chauve. Il brille au soleil. Je vois mon reflet dedans. J'ai l'air héroïque."),
        push: (g) => g.say("Il ne bouge pas. Il est chauve, pas léger."),
        use: (g) => g.say("Je pourrais m'y recoiffer. Mais j'ai un chapeau."),
      },
    },
    {
      id: 'ship', name: 'Vieille Godasse', area: { x: 10, y: 32, w: 46, h: 34 },
      walkTo: { x: 30, y: 112 }, face: 'left', defaultVerb: 'use',
      verbs: {
        look: (g) => g.say('La Vieille Godasse, à l\'ancre. Elle tient. Je ne sais pas comment, mais elle tient.'),
        use: sailHome, open: sailHome,
      },
    },
  ],
};
