import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas, type Light } from '../../../engine/light';
import { font } from '../../../engine/font';
import { envFrom } from '../../../engine/envs';
import { voice } from '../../../engine/actor';
import { W, H, K, rgb, mix, pillow, cylX, dome, noise, fbm, clamp01, woodAt, daySky, daySea, palm } from '../../art/kit';
import { createFirmin, createPaulette, createOctave } from '../../cast/crew';
import { ISLAND } from '../../music-story';
import { learnRiposte } from './common';

/** The beach of the Île aux Alexandrins: the stranded ship, the crew, a campfire. */
export const TROPIC_ENV = (x: number, y: number) => envFrom(x, y, [0.5, 0.48, 0.5], [
  { dir: [0.4, -0.6, 0.7], color: [1.15, 1.0, 0.75] },
  { dir: [-0.5, 0.2, 0.84], color: [0.12, 0.18, 0.24] },
], []);

export function tropicSun(p: LitCanvas): void {
  p.ambient = [0.5, 0.48, 0.52];
  p.lights = [{ dir: [0.4, -0.6, 0.7], z: 0, color: [1.25, 1.08, 0.82] }, { dir: [-0.5, 0.2, 0.84], z: 0, color: [0.12, 0.18, 0.26] }] as Light[];
}

const FIRE = { x: 252, y: 118 };

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  tropicSun(p);
  daySky(p, 66, 120, { x: 250, y: 12 });
  daySea(p, 66, 96, 121);
  // Lighthouse on its rock, far left.
  p.fill(0, 44, 64, 96, (x, y) => y > 52 + Math.abs(x - 26) * 0.5 + noise(x / 4, 0, 122) * 6, {
    albedo: (x, y) => mix(rgb('#5a5450'), rgb('#9a9088'), fbm(x / 5, y / 5, 123)), h: (x, y) => fbm(x / 3, y / 3, 124) * 6,
  });
  p.poly([{ x: 20, y: 56 }, { x: 34, y: 56 }, { x: 32, y: 14 }, { x: 22, y: 14 }], {
    albedo: (_x, y) => ((y >> 3) % 2 ? rgb('#c83a2a') : rgb('#ece6dc')), h: (x) => cylX(19, 16, 6)(x),
  });
  p.rect(20, 6, 14, 8, { albedo: rgb('#2a3a3a'), h: 6 });
  p.rect(22, 8, 10, 5, { albedo: (x, y) => mix(rgb('#7a8a70'), rgb('#c8d8b0'), noise(x, y, 125)), h: 6, spec: 1 }); // dirty lens
  p.poly([{ x: 18, y: 6 }, { x: 36, y: 6 }, { x: 27, y: 1 }], { albedo: rgb('#2a2a2a'), h: 7 });
  // Sand: dry and pale at the back, wet and darker along the water line.
  p.rect(0, 92, W, H - 92, {
    albedo: (x, y) => {
      const wet = clamp01((100 - y + Math.sin(x / 13) * 3) / 8);
      return mix(mix(K.sand, rgb('#e8d8a8'), fbm(x / 9, y / 5, 126) * 0.6), rgb('#a8946a'), wet * 0.6);
    },
    h: (x, y) => fbm(x / 6, y / 3, 127) * 2 + Math.sin(x / 7 + y / 3) * 0.4,
  });
  // The Vieille Godasse, stranded and leaning.
  const tilt = (x: number) => (x - 80) * 0.12;
  p.fill(76, 40, 182, 104, (x, y) => y > 56 + tilt(x) && y < 100 - Math.max(0, (x - 160) / 5) ** 2 + tilt(x) * 0.3, {
    albedo: (x, y) => {
      const k = Math.floor((y - tilt(x)) / 5);
      let c = woodAt(x, y, k * 5 + 128, rgb('#6a5038'));
      if (Math.floor(y - tilt(x)) % 5 === 4) c = rgb('#1a120a');
      if (fbm(x / 7, y / 4, 129) + (y - 56) / 90 > 1) c = mix(c, rgb('#2a5a2a'), 0.6);
      return c;
    },
    h: (x, y) => 6 + Math.sin(((y - 56 - tilt(x)) / 44) * Math.PI) * 6,
  });
  for (const mx of [104, 140]) p.line(mx, 58 + tilt(mx), mx + 14, 4, { albedo: K.timber, h: 9 }, 4);
  p.poly([{ x: 112, y: 10 }, { x: 150, y: 16 }, { x: 142, y: 44 }, { x: 108, y: 38 }], {
    albedo: (x, y) => mix(rgb('#e8dcc0'), rgb('#b8a888'), noise(x / 6, y / 6, 130)), h: (x) => 8 + Math.sin((x - 108) / 8) * 3,
  });
  p.darken(70, 98, 190, 108, (x, y) => 0.55 + (y - 98) * 0.05 + Math.abs(x - 130) / 200);
  // Palms.
  palm(p, 292, 112, 72, -18, 131);
  palm(p, 222, 96, 52, 10, 132);
  // The sign of the island.
  p.rect(178, 88, 3, 26, { albedo: K.timber, h: cylX(178, 3, 3) });
  p.rect(214, 88, 3, 26, { albedo: K.timber, h: cylX(214, 3, 3) });
  p.rect(164, 70, 66, 22, { albedo: (x, y) => woodAt(x, y, 133, K.woodPale), h: pillow(164, 70, 66, 22, 2, 5) });
  // Campfire stones and logs.
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, sx = FIRE.x + Math.cos(a) * 9, sy = FIRE.y + Math.sin(a) * 3;
    p.ellipse(sx, sy, 2.5, 2, { albedo: K.stoneDark, h: dome(sx, sy, 2.5, 2, 3) });
  }
  p.line(FIRE.x - 6, FIRE.y + 1, FIRE.x + 6, FIRE.y - 1, { albedo: rgb('#3a2412'), h: 3 }, 2);
  // Octave's (invisible) sandcastle has a visible moat.
  p.fill(146, 120, 176, 128, (x, y) => Math.abs(((x - 161) / 15) ** 2 + ((y - 124) / 4) ** 2 - 0.8) < 0.2, { albedo: rgb('#8a7a5a'), h: -2 });
  const c = p.toCanvas();
  const g = c.getContext('2d')!;
  font.draw(g, 'Île aux', 197, 72, '#3a2010', { align: 'center' });
  font.draw(g, 'Alexandrins', 197, 81, '#3a2010', { align: 'center' });
  return c;
}

function drawBack(g: CanvasRenderingContext2D, game: Game): void {
  const t = game.time;
  // Fire.
  for (let i = 0; i < 12; i++) {
    const h = 3 + Math.round((Math.sin(t * 12 + i * 1.3) + 1) * 3 * Math.sin((i / 12) * Math.PI));
    g.fillStyle = i % 4 === 0 ? '#fcd060' : '#f07a28';
    g.fillRect(FIRE.x - 6 + i, FIRE.y - h, 1, h);
  }
  // Pot on the fire, steam.
  g.fillStyle = '#2a2a30'; g.fillRect(FIRE.x - 5, FIRE.y - 11, 10, 6);
  g.fillStyle = '#4a4a52'; g.fillRect(FIRE.x - 5, FIRE.y - 11, 10, 1);
  g.fillStyle = 'rgba(255,255,255,0.45)';
  for (let i = 0; i < 4; i++) { const a = (t * 0.6 + i / 4) % 1; g.fillRect(Math.round(FIRE.x - 2 + Math.sin(t * 2 + i) * 3), Math.round(FIRE.y - 13 - a * 20), 2, 2); }
  // The crab Paulette is mapping, scuttling sideways.
  const cx = Math.round(100 + Math.sin(t * 0.7) * 12), cy = 136;
  g.fillStyle = '#c83a2a'; g.fillRect(cx - 3, cy - 2, 7, 3);
  g.fillStyle = '#e85a3a'; g.fillRect(cx - 2, cy - 3, 5, 1);
  g.fillStyle = '#c83a2a';
  g.fillRect(cx - 5, cy - 4 + (Math.floor(t * 4) % 2), 2, 2); g.fillRect(cx + 4, cy - 4 + (Math.floor(t * 4 + 1) % 2), 2, 2);
  for (const lx of [-3, -1, 2, 4]) g.fillRect(cx + lx, cy + 1, 1, 1 + (Math.floor(t * 8 + lx) % 2));
  g.fillStyle = '#000'; g.fillRect(cx - 1, cy - 3, 1, 1); g.fillRect(cx + 1, cy - 3, 1, 1);
  // Waves lapping.
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 8; i++) {
    const x = ((i * 43 + t * 8) % 340) - 10;
    g.fillRect(Math.round(x), 94 + Math.round(Math.sin(t * 1.5 + i) * 1.5), 6, 1);
  }
}

const firmin = createFirmin(236, 128);
const paulette = createPaulette(118, 130);
const octave = createOctave(176, 118);
const gertrudeFar = voice('gertrudeFar', 27, 54, '#e8b0e0', 0);

firmin.hotspot = {
  id: 'firmin', name: 'Firmin', area: { x: 224, y: 70, w: 26, h: 58 },
  walkTo: { x: 212, y: 132 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: async (g) => {
      if (g.knows('r:R2')) return g.say('Firmin cuisine en chantonnant. Il est sur la terre ferme, il revit.');
      await g.say("Firmin emballe ses poissons dans... une page de carnet ! Avec des vers écrits dessus !");
      g.flags.sawPage = true;
    },
    talk: async (g) => {
      if (!g.flags.gotSoup) {
        await firmin.say('La terre ferme ! Enfin ! Je refais de la soupe pour fêter ça.');
        await firmin.say("Ma soupe de poisson ! Elle nourrit, elle réchauffe, elle décape.");
        await firmin.say("J'ai repeint la cambuse avec, la semaine dernière. Tiens, prends un bol.");
        g.flags.gotSoup = true;
        g.addItem('soupe');
        return;
      }
      if (g.flags.sawPage && !g.knows('r:R2')) {
        await g.say('Firmin, la page dans laquelle vous emballez vos poissons...');
        await firmin.say("Et j'emballe mes poissons dans quoi, moi ? Dans mes chaussettes ?");
        return;
      }
      await firmin.say('Encore un bol ? Non ? Tu as tort, il y a des morceaux.');
    },
  },
  giveWith: {
    affiche: async (g) => {
      g.removeItem('affiche');
      await firmin.say("Une affiche de théâtre ? C'est grand, c'est solide, ça emballe trois maquereaux d'un coup !");
      await firmin.say('Tiens, je te donne ma vieille page en échange.');
      await g.say('« Tu as la fougue d\'un lion... mais d\'un lion en carton. »');
      await learnRiposte(g, 'R2');
    },
    soupe: () => firmin.say("Tu me rends ma soupe ? Tu n'aimes pas ? ... Ce n'était pas pour manger, de toute façon."),
  },
};

paulette.hotspot = {
  id: 'paulette', name: 'Paulette', area: { x: 104, y: 72, w: 30, h: 58 },
  walkTo: { x: 140, y: 132 }, face: 'left', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("Paulette cartographie un crabe. C'est le crabe le mieux cartographié de l'archipel."),
    talk: async (g) => {
      await paulette.say("Je fais le plan de ce crabe. Il bouge tout le temps, c'est un cauchemar.");
      await paulette.say("D'après ma carte, nous sommes à l'Île Tamponnée.");
      await g.say("Il y a un panneau, là, qui dit « Île aux Alexandrins ».");
      await paulette.say('Le panneau doit être perdu.');
    },
  },
};

octave.hotspot = {
  id: 'octave', name: 'Octave', area: { x: 162, y: 62, w: 30, h: 56 },
  walkTo: { x: 150, y: 134 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('Octave mime un château de sable. Il y a même des tourelles. Et un pont-levis.'),
    talk: async (g) => {
      await octave.say('...');
      await g.say("Il m'invite à entrer dans son château. Je m'essuie les pieds par politesse.");
    },
  },
};

async function leaveIsland(g: Game): Promise<void> {
  if (!g.flags.parrotJoined) {
    await g.say("La Vieille Godasse est échouée. Et je n'ai toujours pas d'épée, ni la moindre rime.");
    return;
  }
  await gertrudeFar.say("Ohé ! La seule île qu'on voit d'ici, celle avec la forteresse en forme de classeur...");
  await gertrudeFar.say("C'est l'Île Tamponnée !");
  await paulette.say('Attendez. Je retourne ma carte...');
  await paulette.say('Dans le bon sens. Pour la première fois de ma vie. Ça donne le vertige.');
  await firmin.say('On remonte à bord ? Déjà ? Snif.');
  await g.wait(300);
  await g.showCard([
    'Fin du chapitre 3',
    '',
    "La Vieille Godasse met le cap sur l'Île Tamponnée.",
    'Pour une fois, dans la bonne direction.',
    '',
    '',
  ]);
  await g.completeLevel();
}

export const plage: Room = {
  id: 'plage',
  music: ISLAND,
  paint,
  drawBack,
  walkable: [{ x: 4, y: 112 }, { x: 70, y: 106 }, { x: 190, y: 110 }, { x: 316, y: 114 }, { x: 316, y: 142 }, { x: 4, y: 142 }],
  depth: { farY: 104, nearY: 142, farScale: 0.82, nearScale: 1 },
  figureEnv: (x, y) => {
    const e = TROPIC_ENV(x, y);
    const d = Math.hypot(x - FIRE.x, y - FIRE.y);
    if (d < 50) e.lights.push({ dir: [Math.sign(FIRE.x - x) * 0.7 || 0.1, -0.3, 0.6], color: [0.5 * (1 - d / 50), 0.25 * (1 - d / 50), 0.05] });
    return e;
  },
  actors: [paulette, octave, firmin, gertrudeFar],
  hotspots: [
    {
      id: 'toPhare', name: 'chemin du phare', area: { x: 0, y: 90, w: 16, h: 54 },
      walkTo: { x: 8, y: 124 }, face: 'left', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('phare', { x: 270, y: 132 }, 'left'),
      verbs: { look: (g) => g.say('Un sentier sur les rochers, jusqu\'au phare.') },
    },
    {
      id: 'toTheatre', name: 'sentier de la jungle', area: { x: 306, y: 96, w: 14, h: 48 },
      walkTo: { x: 312, y: 126 }, face: 'right', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('theatre', { x: 20, y: 132 }, 'right'),
      verbs: { look: (g) => g.say('Un sentier dans la jungle. On entend quelqu\'un déclamer au loin.') },
    },
    {
      id: 'ship', name: 'Vieille Godasse', area: { x: 76, y: 10, w: 106, h: 92 },
      walkTo: { x: 128, y: 112 }, face: 'up',
      verbs: {
        look: (g) => g.say("La Vieille Godasse, échouée en douceur. Elle a l'air contente d'être au sec, elle aussi."),
        use: leaveIsland,
        open: leaveIsland,
      },
    },
    {
      id: 'sign', name: 'panneau', area: { x: 164, y: 70, w: 66, h: 22 },
      walkTo: { x: 198, y: 114 }, face: 'up',
      verbs: { look: (g) => g.say('« Île aux Alexandrins. Ici enseigna Maître Pointevers. Défense de rimer pauvrement. »') },
    },
    {
      id: 'lighthouse', name: 'phare', area: { x: 16, y: 0, w: 24, h: 56 },
      verbs: { look: (g) => g.say(g.flags.lensClean ? 'Le phare brille de nouveau. Gertrude doit être aux anges.' : "Un phare. Sa lumière est toute grise, comme un œil qui aurait besoin de lunettes.") },
    },
  ],
};
