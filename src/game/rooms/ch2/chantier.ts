import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import type { Poly } from '../../../engine/geom';
import { LitCanvas, type Light } from '../../../engine/light';
import { font } from '../../../engine/font';
import { W, H, K, rgb, mix, pillow, cylX, cylY, noise, fbm, grain, clamp01, woodAt, daySky, daySea, stones } from '../../art/kit';
import { createBertrand, createOctave } from '../../cast/crew';
import { DAY_ENV } from './dock-day';
import { HARBOUR_DAY } from '../../music-story';
import { pontCrew } from './pont';

/** The shipyard and pound: the Vieille Godasse on blocks, a gate, a twin, a mime. */
function sun(p: LitCanvas): void {
  p.ambient = [0.48, 0.5, 0.58];
  p.lights = [
    { dir: [-0.45, -0.55, 0.7], z: 0, color: [1.15, 1.02, 0.82] },
    { dir: [0.5, 0.2, 0.84], z: 0, color: [0.12, 0.16, 0.24] },
  ] as Light[];
}

const HULL_TOP = 50, HULL_BOT = 98, BOW = 314, STERN = 168;
/** Hull profile: y of the keel line at x (rounded bow on the right). */
const keel = (x: number) => HULL_BOT - Math.max(0, (x - 290) / 24) ** 2 * 22 - Math.max(0, (184 - x) / 16) ** 2 * 6;

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  sun(p);
  daySky(p, 66, 50, { x: 40, y: 12 });
  daySea(p, 66, 100, 51);
  // Far breakwater.
  stones(p, 0, 60, 140, 70, 5, 52, rgb('#6a6a70'), rgb('#9a9aa0'), 2);
  // Yard ground: packed dirt, sawdust, planks.
  p.rect(0, 100, W, H - 100, {
    albedo: (x, y) => mix(mix(rgb('#8a7a5a'), rgb('#6a5a40'), fbm(x / 12, y / 6, 53)), rgb('#d8c08a'), clamp01((noise(x / 2, y / 2, 54) - 0.75) * 3)),
    h: (x, y) => fbm(x / 3, y / 3, 55) * 1.5,
  });
  // Slipway rails under the ship.
  for (const ry of [104, 112]) p.rect(150, ry, 170, 3, { albedo: (x, y) => woodAt(x, y, ry, K.timber), h: cylY(ry, 3, 3) });
  // Cradle blocks.
  for (const bx of [190, 236, 282]) {
    p.rect(bx, keel(bx + 6), 12, 108 - keel(bx + 6), { albedo: (x, y) => woodAt(x, y, bx, rgb('#5a3a22'), true), h: (x, y) => pillow(bx, 80, 12, 30, 2, 6)(x, y) });
  }
  // Props holding the hull upright.
  for (const [x0, x1] of [[200, 214], [258, 246]]) p.line(x0, 108, x1, 74, { albedo: K.timber, h: 9 }, 3);
  // The hull: planks, barnacles, seaweed, a hole or three.
  p.fill(STERN, HULL_TOP, BOW, 104, (x, y) => y >= HULL_TOP + Math.max(0, (x - 300) / 3) && y <= keel(x), {
    albedo: (x, y) => {
      const k = Math.floor((y - HULL_TOP) / 5);
      let c = woodAt(x, y, k * 7 + 60, mix(rgb('#6a5038'), rgb('#4a4438'), grain(k, 0, 61) * 0.6));
      if ((y - HULL_TOP) % 5 === 4) c = rgb('#1a120a');
      const weed = fbm(x / 7, y / 4, 62) + (y - HULL_TOP) / 80;
      if (weed > 0.95) c = mix(c, rgb('#2a5a2a'), clamp01((weed - 0.95) * 4));
      if (noise(x / 1.5, y / 1.5, 63) > 0.86 && y > 74) c = rgb('#c8c0b0'); // barnacles
      return c;
    },
    h: (x, y) => cylY(HULL_TOP, keel(x) - HULL_TOP + 6, 12)(x, y) + pillow(0, HULL_TOP + Math.floor((y - HULL_TOP) / 5) * 5, 400, 4, 1, 1)(x, y),
  });
  // Holes in the planking.
  for (const [hx, hy, r] of [[226, 70, 4], [262, 82, 3], [205, 62, 2.5]] as const) p.ellipse(hx, hy, r + 1, r, { albedo: rgb('#0a0604'), h: 2 });
  // Rail, stumps of masts, a tattered sail.
  p.rect(STERN - 2, HULL_TOP - 4, BOW - STERN - 10, 4, { albedo: (x, y) => woodAt(x, y, 64, K.woodPale), h: 13 });
  for (const mx of [206, 252]) p.rect(mx, 6, 5, HULL_TOP - 6, { albedo: (x, y) => woodAt(x, y, mx, K.timber, true), h: cylX(mx, 5, 5) });
  p.poly([{ x: 211, y: 12 }, { x: 246, y: 16 }, { x: 240, y: 40 }, { x: 214, y: 36 }], {
    albedo: (x, y) => (noise(x / 3, y / 3, 65) > 0.78 ? rgb('#5a8ab8') : mix(rgb('#d8ccb0'), rgb('#a8987a'), noise(x / 5, y / 5, 66))),
    h: (x, y) => 6 + Math.sin((x - 211) / 6) * 2 + (y - 12) * 0.05,
  });
  p.rect(150, 40, 20, 12, { albedo: (x, y) => woodAt(x, y, 67, K.timber), h: 12 }); // sterncastle
  // Rudder at the stern.
  p.rect(160, 58, 8, 44, { albedo: (x, y) => woodAt(x, y, 68, K.timber, true), h: pillow(160, 58, 8, 44, 2, 7) });
  // The fence of the pound with its gate.
  for (let x = 120; x < 152; x += 4) p.rect(x, 54, 2, 54, { albedo: K.iron, h: cylX(x, 2, 3), spec: 0.8 });
  for (let x = 120; x < 152; x += 4) p.poly([{ x: x - 1, y: 54 }, { x: x + 3, y: 54 }, { x: x + 1, y: 49 }], { albedo: K.iron, h: 3, spec: 0.8 });
  for (const ry of [60, 100]) p.rect(118, ry, 36, 2, { albedo: K.iron, h: 4, spec: 0.8 });
  p.rect(116, 46, 4, 62, { albedo: K.stone, h: cylX(116, 4, 4) });
  // Sign on the fence.
  p.rect(108, 36, 52, 12, { albedo: K.timber, h: 6 });
  p.rect(110, 38, 48, 8, { albedo: K.paper, h: 7 });
  // Lumber pile and a saw horse on the left.
  for (let k = 0; k < 5; k++) p.rect(10 + k * 2, 96 - k * 4, 60 - k * 4, 4, { albedo: (x, y) => woodAt(x, y, 70 + k, K.woodPale), h: cylY(96 - k * 4, 4, 4) });
  p.darken(0, 100, W, 110, (x, y) => (x < 80 || x > 150 ? 0.55 + (y - 100) * 0.045 : 1));
  const c = p.toCanvas();
  font.draw(c.getContext('2d')!, 'FOURRIÈRE', 134, 37, '#8a2a20', { align: 'center' });
  return c;
}

/** The yellow wheel clamp on the rudder, until it is removed. */
let clampImg: HTMLCanvasElement | null = null;
function paintClamp(): HTMLCanvasElement {
  const p = new LitCanvas(20, 24);
  sun(p);
  p.rect(1, 2, 18, 20, { albedo: rgb('#e8c020'), h: pillow(1, 2, 18, 20, 3, 6), spec: 0.8 });
  p.rect(4, 8, 12, 8, { albedo: rgb('#2a2a2a'), h: 3 });
  p.ellipse(10, 12, 3, 3, { albedo: rgb('#9a9aa0'), h: 6, spec: 1.2 });
  for (const y of [3, 19]) p.rect(1, y, 18, 1, { albedo: rgb('#1a1a1a'), h: 7 });
  return p.toCanvas();
}

const bertrand = createBertrand(152, 124);
const octave = createOctave(86, 128);
octave.boxed = true;

bertrand.hotspot = {
  id: 'bertrand', name: 'Bertrand', area: { x: 136, y: 58, w: 34, h: 66 },
  walkTo: { x: 128, y: 126 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("Le gardien de la fourrière. C'est Bernard, avec une casquette. Ou alors son jumeau."),
    talk: async (g) => {
      if (!g.flags.bertrandMet) {
        g.flags.bertrandMet = true;
        await bertrand.say("Mon frère juge les chapeaux. Moi, je juge les chaussures. C'est une affaire de famille.");
      }
      if (!g.flags.bertrandLetIn && g.flags.bootsWorn) {
        g.flags.bertrandLetIn = true;
        return letIn();
      }
      if (!g.flags.bertrandLetIn) {
        await bertrand.say('Avec des chaussures de terrien ? Non.');
        await g.say('Ce sont des chaussures très marines. Elles ont déjà vu la mer. De loin.');
        await bertrand.say('Non.');
        return;
      }
      if (!g.flags.shipFreed) {
        await bertrand.say("Le sabot ne bouge pas sans un papier tamponné. Pas de papier, pas de navire.");
        return;
      }
      await bertrand.say('Bon vent. Et rapporte-moi une casquette de Fort-Paperasse, si tu y passes.');
    },
  },
  giveWith: {
    permis: async (g) => {
      if (!g.flags.bertrandLetIn) return bertrand.say("D'abord, les chaussures.");
      await bertrand.say('Un permis d\'enlèvement d\'épave. Tamponné et tout.');
      g.removeItem('permis');
      await bertrand.say('Bon. Je retire le sabot.');
      bertrand.walkTo({ x: 172, y: 110 }, YARD);
      await g.wait(800);
      g.sfx('clang');
      g.shake(0.3);
      await g.wait(300);
      g.sfx('clang');
      g.flags.shipFreed = true;
      await g.wait(500);
      bertrand.walkTo({ x: 164, y: 114 }, YARD);
      await bertrand.say("Voilà. Elle est à toi. Bonne chance pour la faire flotter.");
    },
    titre: () => bertrand.say("Je ne lis pas. Je regarde les chaussures."),
  },
};

octave.hotspot = {
  id: 'octave', name: 'mime', area: { x: 72, y: 70, w: 30, h: 58 },
  walkTo: { x: 60, y: 130 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say(g.flags.octaveFree
      ? "Octave, mon matelot. Il mime un marin qui hisse une voile. C'est très ressemblant."
      : 'Un mime. Il est enfermé dans une boîte invisible. Ça a l\'air très inconfortable.'),
    talk: async (g) => {
      if (g.flags.octaveFree) {
        await octave.say('...');
        await g.say('Il mime un capitaine qui donne des ordres. Ça doit être moi. Je me trouve très bien.');
        return;
      }
      await octave.say('...');
      await g.say('Il mime une serrure... une clé qui tourne... puis il fait non de la tête, désespéré.');
      g.flags.octaveLock = true;
    },
    open: (g) => g.say("Je n'ai pas la clé. Ni la boîte, d'ailleurs."),
    push: (g) => g.say("Je pousse la boîte. Elle ne bouge pas. Évidemment, elle n'existe pas."),
  },
  useWith: { cleInvisible: freeOctave },
  giveWith: { cleInvisible: freeOctave },
};

async function freeOctave(g: Game): Promise<void> {
  g.removeItem('cleInvisible');
  await g.say('Voyons... la clé invisible dans la serrure invisible...');
  g.sfx('door');
  await g.wait(500);
  octave.boxed = false;
  g.flags.octaveFree = true;
  await octave.say('...');
  await g.say("Il mime une porte qui s'ouvre. Il sort. Il s'étire. Il me serre la main avec effusion.");
  await g.say('Et maintenant il mime un marin qui hisse une voile. Je crois que ça veut dire oui.');
  g.flags.crewOctave = true;
  const n = ['crewFirmin', 'crewPaulette', 'crewOctave'].filter((f) => g.flags[f]).length;
  await g.say(n === 3 ? "Ça me fait un équipage complet !" : `Ça me fait ${n === 1 ? 'un membre' : n === 2 ? 'deux membres' : 'trois membres'} d'équipage sur trois.`);
}

async function departure(g: Game): Promise<void> {
  if (!g.flags.shipFreed) return g.say('Il y a un sabot de fourrière sur le gouvernail. Elle ne bougera pas d\'un pouce.');
  if (!(g.flags.crewFirmin && g.flags.crewPaulette && g.flags.crewOctave)) {
    await g.say('Je ne vais pas manœuvrer un trois-mâts tout seul.');
    await g.say('Il me faut un équipage. Un vrai. Enfin, un équipage.');
    return;
  }
  await g.say('Équipage ! On embarque !');
  await g.enterRoom('pont', { x: 150, y: 128 }, 'right');
  await g.cutscene(sailAway);
}

/** Departure on deck: the meadow that moves. */
async function sailAway(g: Game): Promise<void> {
  const { paulette, firmin, octave: oc } = pontCrew;
  await g.wait(600);
  await paulette.say("Cap sur l'Île Tamponnée ! C'est... par là.");
  await firmin.say("Dites, c'est bizarre, cette prairie. Elle bouge.");
  await paulette.say("Sur ma carte, c'est une prairie.");
  await firmin.say("C'EST DE L'EAU !");
  g.shake(0.3);
  await g.say('Firmin s\'enferme dans la cambuse avec son parapluie ouvert.');
  await oc.say('...');
  await g.say('Octave mime un capitaine qui scrute l\'horizon... puis un poisson... puis un naufrage.');
  await g.say('Merci, Octave. Très encourageant.');
  await g.wait(400);
  await g.showCard([
    'Fin du chapitre 2',
    '',
    'Trois jours plus tard, la Vieille Godasse',
    "s'échoue en douceur sur une île",
    "qui n'est pas du tout l'Île Tamponnée.",
    '',
  ]);
  await g.completeLevel();
}

const OUTSIDE: Poly = [{ x: 4, y: 112 }, { x: 140, y: 112 }, { x: 140, y: 142 }, { x: 4, y: 142 }];
const YARD: Poly = [{ x: 4, y: 112 }, { x: 316, y: 112 }, { x: 316, y: 142 }, { x: 4, y: 142 }];

export const chantier: Room = {
  id: 'chantier',
  music: HARBOUR_DAY,
  paint,
  walkable: OUTSIDE,
  depth: { farY: 106, nearY: 142, farScale: 0.84, nearScale: 1 },
  figureEnv: DAY_ENV,
  actors: [octave, bertrand],
  hotspots: [
    {
      id: 'exit', name: 'vers le quai', area: { x: 0, y: 108, w: 10, h: 36 },
      walkTo: { x: 6, y: 128 }, face: 'left', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('dockDay', { x: 226, y: 122 }, 'down'),
      verbs: { look: (g) => g.say('Retour au quai.') },
    },
    {
      id: 'clamp', name: 'sabot de fourrière', area: { x: 158, y: 70, w: 20, h: 24 },
      visible: (g) => !g.flags.shipFreed,
      draw: (g) => g.drawImage((clampImg ??= paintClamp()), 158, 70),
      walkTo: { x: 170, y: 116 }, face: 'up',
      verbs: {
        look: (g) => g.say('Un énorme sabot jaune sur le gouvernail. La Compagnie ne plaisante pas avec le stationnement.'),
        pull: (g) => g.say("Il pèse plus lourd que moi. Et il a l'air plus intelligent."),
        open: (g) => g.say('Il faut la clé de Bertrand. Et Bertrand veut un papier.'),
      },
    },
    {
      id: 'hull', name: 'coque', area: { x: 180, y: 56, w: 120, h: 44 },
      walkTo: { x: 226, y: 116 }, face: 'up', defaultVerb: 'look',
      verbs: {
        look: (g) => g.say("La Vieille Godasse. Des algues, des coquillages, des trous. C'est mon navire, et je l'aime déjà. Un peu."),
        pickup: takePlank,
        push: takePlank,
        pull: takePlank,
        use: departure,
        open: departure,
      },
    },
    {
      id: 'sail', name: 'voile', area: { x: 210, y: 10, w: 38, h: 32 },
      verbs: { look: (g) => g.say('Une voile, ou ce qu\'il en reste. Les mites ont mangé la moitié, et elles ont laissé le reste par politesse.') },
    },
    {
      id: 'fence', name: 'grille', area: { x: 116, y: 46, w: 20, h: 62 },
      walkTo: { x: 128, y: 126 }, face: 'right',
      verbs: { look: (g) => g.say('« FOURRIÈRE ». Une grille, et derrière, mon navire. Prisonnier, comme Barbe-Grise.') },
    },
  ],
};

async function takePlank(g: Game): Promise<void> {
  if (g.has('planche') || g.flags.gavePlanche) return g.say("J'ai déjà pris un morceau. Si j'en prends un autre, il n'y aura plus de navire.");
  g.sfx('door');
  g.addItem('planche');
  await g.say('Oups. Un morceau entier vient de se détacher.');
  await g.say("Bon, c'est pour la bonne cause.");
}

/** Bertrand lets the hero in once he wears sailor's boots. */
export async function wearBoots(g: Game): Promise<void> {
  if (g.flags.bootsWorn) return g.say("Je les porte déjà. Elles font « squik » à chaque pas.");
  g.flags.bootsWorn = true;
  await g.say("J'enfile les bottes de Firmin. Squik, squik.");
  if (g.room.id === 'chantier' && !g.flags.bertrandLetIn) {
    g.flags.bertrandLetIn = true;
    await letIn();
  }
}

async function letIn(): Promise<void> {
  await bertrand.say('Des bottes de marin ! Voilà un homme qui sait vivre. Entre.');
  syncChantier(true);
}

function syncChantier(open: boolean): void {
  chantier.walkable = open ? YARD : OUTSIDE;
  if (open) { bertrand.x = 164; bertrand.y = 114; }
}

chantier.enter = async (g) => {
  syncChantier(!!g.flags.bertrandLetIn);
  octave.boxed = !g.flags.octaveFree;
};
