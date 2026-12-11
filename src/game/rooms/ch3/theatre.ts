import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas } from '../../../engine/light';
import { W, H, K, rgb, mix, pillow, cylX, dome, noise, fbm, grain, clamp01, daySky, planks } from '../../art/kit';
import { createParrot } from '../../cast/island';
import { duel } from '../../../engine/duel';
import { PARROT_ATTACKS } from '../../duel-data';
import { THEATRE, DUEL } from '../../music-story';
import { audio } from '../../../engine/audio';
import { tropicSun, TROPIC_ENV } from './plage';
import { learnRiposte } from './common';

/** The ruined open-air theatre of Maître Pointevers. */
const STAGE_Y = 98;
const STATUE_X = 266;

const STONE = rgb('#9a8670'), STONE_DARK = rgb('#584c40'), MOSS = rgb('#3e6a32');

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  tropicSun(p);
  p.ambient = [0.4, 0.38, 0.42];
  daySky(p, 30, 140);
  // Jungle wall behind.
  p.rect(0, 8, W, 60, {
    albedo: (x, y) => mix(mix(rgb('#1a4a22'), rgb('#4a8a3a'), fbm(x / 8, y / 8, 141)), rgb('#2a6a2a'), noise(x / 6, y / 6, 142) * 0.3),
    h: (x, y) => fbm(x / 7, y / 7, 143) * 4,
  });
  p.fill(0, 0, W, 20, (x, y) => fbm(x / 10, y / 6, 144) > 0.5 + y / 40, { albedo: (x, y) => mix(rgb('#2a6a2a'), rgb('#6aaa4a'), noise(x / 5, y / 5, 145)), h: 10 });
  // Tiered stone seats on the left: curved rows.
  for (let r = 0; r < 7; r++) {
    const y0 = 36 + r * 9, x1 = 150 - r * 6;
    p.rect(0, y0, x1, 9, {
      albedo: (x, y) => {
        let c = mix(STONE_DARK, STONE, clamp01(0.5 + noise(x / 6, y / 4, 146 + r) * 0.4 - (y - y0) * 0.05));
        if (Math.floor(x / 14 + r * 0.5) % 2 === 0 && y === y0 + 8) c = rgb('#3a342c');
        if (fbm(x / 6, y / 4, 147) > 0.68) c = mix(c, MOSS, 0.7);
        return c;
      },
      h: (x, y) => (y - y0 < 3 ? 6 : 6 - (y - y0 - 3) * 0.6) + noise(x / 2, y, 148),
    });
  }
  // Stage: plank deck on a stone base.
  planks(p, 150, 70, 170, 28, 8, false, rgb('#8a6a46'), 150, 2);
  p.rect(150, STAGE_Y, 170, 14, { albedo: (x, y) => mix(STONE_DARK, STONE, noise(x / 4, y / 3, 151)), h: (x, y) => pillow(Math.floor(x / 22) * 22, STAGE_Y, 21, 14, 2, 4)(x, y) });
  // Back wall of the stage with arches.
  p.rect(160, 20, 150, 50, {
    albedo: (x, y) => mix(mix(STONE, STONE_DARK, fbm(x / 7, y / 7, 152)), MOSS, clamp01(fbm(x / 9, y / 9, 153) - 0.55) * 2),
    h: (x, y) => fbm(x / 6, y / 6, 154) * 1,
  });
  for (const ax of [176, 214]) p.fill(ax, 30, ax + 22, 70, (x, y) => y > 40 || Math.hypot(x - ax - 11, y - 40) < 11, { albedo: rgb('#1a2a1a'), h: -4 });
  // Column with the torn poster place.
  p.rect(126, 22, 12, 82, { albedo: (x, y) => mix(STONE_DARK, STONE, noise(x / 4, y / 8, 155)), h: cylX(126, 12, 6) });
  p.rect(123, 18, 18, 5, { albedo: STONE, h: 8 });
  // The statue of Maître Pointevers on its pedestal.
  p.rect(STATUE_X - 16, 74, 32, 26, { albedo: (x, y) => mix(STONE_DARK, STONE, noise(x / 6, y / 6, 156)), h: pillow(STATUE_X - 16, 74, 32, 26, 2, 7) });
  p.rect(STATUE_X - 11, 84, 22, 10, { albedo: (x, y) => mix(rgb('#7a4a2a'), rgb('#a86a3a'), noise(x / 4, y / 4, 157)), h: 8, spec: 0.3 }); // rusty plaque
  const bronze = (x: number, y: number) => mix(rgb('#5a7a6a'), rgb('#8aa890'), clamp01(noise(x / 5, y / 5, 158) * 0.8));
  p.ellipse(STATUE_X, 66, 9, 10, { albedo: bronze, h: dome(STATUE_X, 66, 9, 10, 8) }); // cape/body
  p.rect(STATUE_X - 5, 52, 10, 18, { albedo: bronze, h: cylX(STATUE_X - 5, 10, 8) });
  p.ellipse(STATUE_X, 46, 4.5, 5, { albedo: bronze, h: dome(STATUE_X, 46, 4.5, 5, 9) });
  p.ellipse(STATUE_X + 1, 41, 7, 2, { albedo: bronze, h: 9 }); // plumed hat
  p.line(STATUE_X + 4, 40, STATUE_X + 10, 33, { albedo: bronze, h: 10 }, 2);
  p.line(STATUE_X - 5, 56, STATUE_X - 9, 70, { albedo: bronze, h: 9 }, 3); // left arm down
  p.line(STATUE_X + 5, 55, STATUE_X + 12, 46, { albedo: bronze, h: 10 }, 3); // right arm raised
  for (const lx of [STATUE_X - 3, STATUE_X + 2]) p.rect(lx, 70, 3, 5, { albedo: bronze, h: 7 });
  // Lianas.
  for (let k = 0; k < 9; k++) {
    const x0 = Math.floor(grain(k, 0, 159) * W), len = 20 + Math.floor(grain(k, 1, 159) * 40);
    for (let i = 0; i < len; i++) p.put(Math.round(x0 + Math.sin(i / 6 + k) * 2), i, { albedo: mix(rgb('#2a5a22'), rgb('#5a9a3a'), (i % 4) / 4), h: 12 });
  }
  // Ground: packed earth and broken flagstones.
  p.rect(0, 100, 150, 12, { albedo: (x, y) => mix(STONE_DARK, STONE, noise(x / 4, y / 2, 160)), h: (x, y) => pillow(Math.floor(x / 18) * 18, 100, 17, 12, 2, 3)(x, y) });
  p.rect(0, 112, W, H - 112, {
    albedo: (x, y) => (Math.floor(x / 26 + (Math.floor(y / 10) % 2) * 0.5) % 4 === 0 && noise(x / 8, y / 8, 161) > 0.4 ? mix(STONE_DARK, STONE, 0.5) : mix(rgb('#6a5a3a'), rgb('#8a7a52'), fbm(x / 6, y / 4, 162))),
    h: (x, y) => fbm(x / 6, y / 6, 163) * 1,
  });
  p.darken(150, 110, 320, 118, (_x, y) => 0.5 + (y - 110) * 0.07);
  return p.toCanvas();
}

let swordImg: HTMLCanvasElement | null = null;
function paintSword(): HTMLCanvasElement {
  const p = new LitCanvas(20, 24);
  tropicSun(p);
  p.ambient = [0.4, 0.38, 0.42];
  p.line(4, 21, 17, 1, { albedo: rgb('#d8dce8'), h: 6, spec: 1.4 });
  p.line(5, 21, 18, 1, { albedo: rgb('#9aa0b0'), h: 5, spec: 1.2 });
  p.line(1, 18, 7, 22, { albedo: K.brass, h: 7, spec: 1 }, 2);
  return p.toCanvas();
}
let posterImg: HTMLCanvasElement | null = null;
function paintPoster(): HTMLCanvasElement {
  const p = new LitCanvas(14, 22);
  tropicSun(p);
  p.ambient = [0.4, 0.38, 0.42];
  p.poly([{ x: 0, y: 0 }, { x: 13, y: 1 }, { x: 12, y: 15 }, { x: 8, y: 21 }, { x: 5, y: 16 }, { x: 1, y: 19 }], {
    albedo: (x, y) => (y > 3 && y < 7 ? rgb('#a83a2a') : (x + y) % 5 === 0 && y > 9 ? rgb('#3a2a1a') : mix(K.paper, rgb('#b8a070'), noise(x, y, 170))),
    h: 1,
  });
  return p.toCanvas();
}

const parrot = createParrot(STATUE_X - 8, 50);
parrot.facing = 'right';

parrot.hotspot = {
  id: 'alexandrin', name: 'perroquet', area: { x: STATUE_X - 17, y: 28, w: 18, h: 22 },
  walkTo: { x: STATUE_X - 20, y: 118 }, face: 'up', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say('Un perroquet perché sur l\'épaule de la statue. Il compte quelque chose sur ses griffes.'),
    talk: talkToParrot,
    pickup: (g) => g.say("Il m'a regardé. Il a compté jusqu'à douze. J'ai renoncé."),
  },
};

async function talkToParrot(g: Game): Promise<void> {
  if (!g.has('epee')) {
    await parrot.say('Je ne parle jamais aux rustres désarmés. Reviens avec un fer, et des vers mieux rimés.');
    await g.say('Il a compté sur ses griffes. Douze. Il est sérieux.');
    return;
  }
  if (!g.flags.parrotTeaching) {
    g.flags.parrotTeaching = true;
    await parrot.say('Tiens, la lame du Maître est revenue au jour. Écoute bien, petit : ici, le verbe est lourd.');
    await parrot.say('Le Chevalier Fendlair ne craint ni fer ni feu. Il ne craint qu\'une chose : une rime de mieux.');
    await parrot.say('Il t\'attaque en disant où son coup va frapper. Tu pares avec le corps, et tu réponds en rime.');
    await g.say('Ça, ça ne rimait pas.');
    await parrot.say("C'était pour voir si tu suivais. Tu suis. C'est bien.");
    await parrot.say('Prends le carnet du Maître. Les pages manquantes traînent sur cette île.');
    g.addItem('carnet');
    await parrot.say('Et retiens ma préférée, que je récite à mon sujet :');
    await parrot.say('« Même un perroquet aurait meilleure allure. »');
    await learnRiposte(g, 'R5');
  }
  const n = (g.state.known ?? []).filter((k) => /^r:R[1-5]$/.test(k)).length;
  if (n < 5) {
    await parrot.say(`Tu connais ${n} riposte${n > 1 ? 's' : ''} sur cinq. Cherche les autres : le souffleur, la plaque, la gardienne... et le cuisinier.`);
    return;
  }
  await parrot.say('Cinq ripostes en poche ? Bien. Maintenant, je t\'attaque.');
  const i = await g.choose(['En garde !', 'Plus tard.']);
  if (i === 1) return;
  await parrotDuel(g);
}

async function parrotDuel(g: Game): Promise<void> {
  const home = { x: parrot.x, y: parrot.y };
  audio.play(DUEL);
  parrot.y = 132; parrot.x = 200;
  await g.hero.walkTo({ x: 150, y: 132 }, theatre.walkable);
  for (;;) {
    const won = await duel(g, {
      opponent: parrot, name: 'Alexandrin', bladeless: true,
      attacks: PARROT_ATTACKS, lane: { left: 90, right: 270, y: 132 }, win: 1, lose: 1,
      hit: ['Touché... et joliment rimé.', 'Douze pieds ! Parfait !'],
      parried: ['Belle rime, mauvaise garde !'],
      badRhyme: ['Une rime pauvre ! Quelle douleur !'],
    });
    if (won) break;
    await g.say('Pfff... Il m\'a eu.');
    await parrot.say('On recommence. Sans pénalité. Le savoir est patient.');
  }
  await parrot.say('Je viens avec toi, rimailleur. Il faut bien qu\'on t\'apprenne.');
  g.flags.parrotJoined = true;
  g.addItem('perroquet');
  audio.play(THEATRE);
  parrot.x = home.x; parrot.y = home.y;
  syncTheatre(g);
  await g.say("Alexandrin se perche sur mon épaule. Il est léger, mais il compte mes pas. Ça m'angoisse un peu.");
}

function syncTheatre(g: Game): void {
  theatre.actors = g.flags.parrotJoined ? [] : [parrot];
}

const statueHand = (g: Game) => g.flags.handOiled;

export const theatre: Room = {
  id: 'theatre',
  music: THEATRE,
  paint,
  walkable: [{ x: 4, y: 116 }, { x: 316, y: 116 }, { x: 316, y: 142 }, { x: 4, y: 142 }],
  depth: { farY: 100, nearY: 142, farScale: 0.82, nearScale: 1 },
  figureEnv: TROPIC_ENV,
  actors: [parrot],
  hotspots: [
    {
      id: 'exit', name: 'vers la plage', area: { x: 0, y: 100, w: 10, h: 44 },
      walkTo: { x: 6, y: 128 }, face: 'left', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('plage', { x: 306, y: 128 }, 'left'),
      verbs: { look: (g) => g.say('Le sentier qui redescend vers la plage.') },
    },
    {
      id: 'sword', name: 'épée', area: { x: STATUE_X + 6, y: 24, w: 20, h: 24 },
      visible: (g) => !g.has('epee') && !g.flags.swordTaken,
      draw: (g) => g.drawImage((swordImg ??= paintSword()), STATUE_X + 8, 24),
      walkTo: { x: STATUE_X + 2, y: 118 }, face: 'up',
      verbs: {
        look: (g) => g.say('Une vraie épée, dans la main de bronze de la statue. Elle a l\'air bien plus tranchante que moi.'),
        pickup: async (g) => {
          if (!statueHand(g)) return g.say('La main de la statue est soudée par la rouille.');
          g.flags.swordTaken = true;
          g.addItem('epee');
          g.sfx('clang');
          await g.say("L'épée du Maître ! Elle est parfaitement équilibrée. Moi, un peu moins.");
        },
        pull: (g) => g.say(statueHand(g) ? 'Elle vient toute seule, maintenant. Je n\'ai qu\'à la prendre.' : 'Rien à faire. La rouille tient bon.'),
      },
      useWith: { burette: oilHand },
    },
    {
      id: 'statue', name: 'statue', area: { x: STATUE_X - 12, y: 34, w: 24, h: 40 },
      walkTo: { x: STATUE_X, y: 118 }, face: 'up',
      verbs: { look: (g) => g.say('Maître Ambroise Pointevers, bretteur et poète. Il a l\'air de juger ma posture.') },
      useWith: { burette: oilHand },
    },
    {
      id: 'plaque', name: 'plaque', area: { x: STATUE_X - 12, y: 82, w: 24, h: 14 },
      walkTo: { x: STATUE_X, y: 118 }, face: 'up',
      verbs: {
        look: async (g) => {
          if (!g.flags.handOiled) return g.say("Une plaque couverte de rouille. On ne lit plus rien.");
          await g.say('La rouille est tombée avec l\'huile. On lit la devise du Maître :');
          await g.say("« Cause toujours : tu feras moins de bruit sous l'eau. »");
          await learnRiposte(g, 'R3');
        },
      },
      useWith: { burette: (g) => g.say("Il vaudrait mieux graisser la main. La rouille de la plaque tombera avec.") },
    },
    {
      id: 'prompter', name: 'trou du souffleur', area: { x: 214, y: 94, w: 22, h: 8 },
      walkTo: { x: 225, y: 118 }, face: 'up',
      verbs: {
        look: (g) => g.say('Le trou du souffleur, au bord de la scène. Il en sort une odeur de vieux texte.'),
        open: async (g) => {
          if (g.knows('r:R1')) return g.say('Il est vide. Le souffleur a tout soufflé.');
          await g.say("Il y a une page de carnet ! Oubliée là par le souffleur.");
          await g.say('« Dommage que ta lame arrive toujours en retard. »');
          await learnRiposte(g, 'R1');
        },
      },
    },
    {
      id: 'poster', name: 'affiche', area: { x: 126, y: 40, w: 14, h: 22 },
      visible: (g) => !g.flags.posterTaken,
      draw: (g) => g.drawImage((posterImg ??= paintPoster()), 125, 40),
      walkTo: { x: 132, y: 118 }, face: 'up',
      verbs: {
        look: (g) => g.say('« Ce soir : Le Cid... en vers et contre tous ». Une vieille affiche déchirée.'),
        pickup: async (g) => {
          g.flags.posterTaken = true;
          g.addItem('affiche');
          await g.say("Une affiche. Grande, solide. Ça doit bien servir à quelque chose.");
        },
      },
    },
    {
      id: 'seats', name: 'gradins', area: { x: 0, y: 36, w: 120, h: 62 },
      walkTo: { x: 60, y: 118 }, face: 'up',
      verbs: { look: (g) => g.say('Des gradins de pierre envahis de lianes. Le public est parti il y a longtemps. Il a laissé un écho.') },
    },
  ],
  enter: async (g) => {
    syncTheatre(g);
  },
};

async function oilHand(g: Game): Promise<void> {
  if (g.flags.handOiled) return g.say('Elle est déjà bien huilée.');
  g.flags.handOiled = true;
  await g.say('Un peu d\'huile sur les doigts de bronze...');
  g.sfx('door');
  await g.wait(400);
  await g.say('La main s\'ouvre avec un grincement de vieille porte. La rouille de la plaque tombe en poussière.');
}
