import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas } from '../../../engine/light';
import { voice } from '../../../engine/actor';
import { duel, FUMBLE, type DuelCtx } from '../../../engine/duel';
import { audio } from '../../../engine/audio';
import { W, H, K, rgb, mix, cylX, noise, woodAt, daySky, planks, stones } from '../../art/kit';
import { primSun, PRIM_ENV, lawn, fortress } from './common';
import { createFendlair } from '../../cast/tamponnee';
import { createOctave } from '../../cast/crew';
import { FENDLAIR_ATTACKS } from '../../duel-data';
import { PRIM, DUEL } from '../../music-story';

/** The drawbridge of Fort-Paperasse, over a moat full of well-fed carp. */
const pontState = { open: false };
const DECK = 112, GATE_X = 262;

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  primSun(p);
  daySky(p, 70, 200, { x: 60, y: 14 });
  lawn(p, 0, 62, 250, 30, 201);
  // Fortress wall on the right, with the gate.
  fortress(p, 236, 330, 6, 112, 202);
  p.rect(GATE_X, 54, 40, 58, { albedo: K.timber, h: 4 });
  planks(p, GATE_X + 3, 57, 34, 55, 6, true, rgb('#5a3a22'), 203, 3);
  for (const y of [66, 98]) p.rect(GATE_X + 3, y, 34, 3, { albedo: K.iron, h: 5, spec: 0.8 });
  p.ellipse(GATE_X + 30, 84, 2, 2, { albedo: K.brass, h: 6, spec: 1 });
  // Moat.
  p.rect(0, 90, W, H - 90, {
    unlit: true,
    albedo: (x, y) => {
      let c = mix(rgb('#2a6a6a'), rgb('#123a42'), (y - 90) / 54);
      const w = noise(x / 8, y * 0.8, 204);
      if (w > 0.72) c = mix(c, rgb('#8ad0d0'), (w - 0.72) * 2);
      return c;
    },
  });
  stones(p, 0, 88, 236, 94, 6, 205, rgb('#6a6a70'), rgb('#9a9aa0'), 3); // far bank wall
  // The drawbridge deck, seen from the side, with its chains.
  for (let y = DECK, row = 0; y < DECK + 18; row++) { const h = 3 + (row >> 1); planks(p, 0, y, GATE_X, Math.min(h, DECK + 18 - y), h, false, rgb('#a87a50'), 206 + row, 2); y += h; }
  p.rect(0, DECK + 18, GATE_X, 5, { albedo: (x, y) => woodAt(x, y, 207, K.timber), h: 6 });
  for (let x = 10; x < GATE_X; x += 50) p.rect(x, DECK + 23, 6, 21, { albedo: (xx, yy) => woodAt(xx, yy, x, K.timber, true), h: cylX(x, 6, 5) });
  for (const [x0, y0] of [[GATE_X - 2, 50], [GATE_X - 2, 60]]) {
    for (let i = 0; i < 40; i++) {
      const t = i / 40, x = x0 - t * 60, y = y0 + t * (DECK - y0) + Math.sin(t * Math.PI) * 6;
      p.rect(Math.round(x), Math.round(y), 2, 2, { albedo: K.iron, h: 8, spec: 1 });
    }
  }
  return p.toCanvas();
}

function drawBack(g: CanvasRenderingContext2D, game: Game): void {
  // Carp gliding below the bridge.
  const t = game.time;
  for (let k = 0; k < 3; k++) {
    const x = Math.round(((t * (10 + k * 4) + k * 110) % 360) - 20), y = 136 + k * 2;
    g.fillStyle = k === 1 ? '#f0a040' : '#e8783a';
    g.fillRect(x, y, 8, 3); g.fillRect(x - 2, y + 1, 2, 1); g.fillRect(x + 8, y - 1 + (Math.floor(t * 4) % 2), 2, 5);
  }
}

const fendlair = createFendlair(176, 124);
fendlair.facing = 'left';
const octave = createOctave(-30, 124);
const whisper = voice('alexandrinVoice', 0, 0, '#ff6a5a', 0);

fendlair.hotspot = {
  id: 'fendlair', name: 'Chevalier de Fendlair', area: { x: 162, y: 64, w: 30, h: 60 },
  walkTo: { x: 148, y: 124 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say(g.flags.fendlairBeaten
      ? 'Le Chevalier, trempé, avec une carpe sur la tête. Il garde une certaine allure.'
      : "Le Chevalier Valère de Fendlair. Pourpoint violet, moustache cirée, une rose entre les dents."),
    talk: talkToFendlair,
  },
};

async function talkToFendlair(g: Game): Promise<void> {
  if (g.flags.fendlairBeaten) {
    await fendlair.say('Va, Lacrevette. La porte est à toi. Moi, je vais me sécher en alexandrins.');
    return;
  }
  if (!g.flags.fendlairMet) {
    g.flags.fendlairMet = true;
    fendlair.rose = false;
    await fendlair.say('Halte, voyageur. Nul ne franchit ce pont sans croiser le fer avec moi.');
    await g.say('Je m\'appelle Gaspard Lacrevette, et je viens libérer le capitaine Barbe-Grise.');
    await fendlair.say('Lacrevette ? Charmant. On dirait un nom d\'entrée froide.');
    await fendlair.say('Sache que je ne me bats qu\'en vers. Une riposte qui ne rime pas est une insulte à l\'art,');
    await fendlair.say('et je ne réponds pas aux insultes. Je les fais tomber dans la douve.');
    await g.say("Ça tombe bien, j'ai un carnet.");
    fendlair.rose = true;
  }
  for (;;) {
    const i = await g.choose(['En garde !', 'Pourquoi vous travaillez pour la Baronne ?', 'Elle est jolie, votre rose.', 'Je reviendrai.']);
    if (i === 0) {
      const n = (g.state.known ?? []).filter((k) => k.startsWith('r:')).length;
      if (!g.has('epee')) { await fendlair.say('Sans épée ? Même la rime a besoin d\'une pointe.'); continue; }
      if (n < 8 || !g.flags.guardBeaten) {
        await fendlair.say('Reviens quand tu sauras rimer en huit couleurs.');
        if (!g.flags.guardBeaten) await g.say("Et il faudrait peut-être que je m'entraîne contre un garde, d'abord.");
        return;
      }
      await fendlairDuel(g);
      return;
    }
    if (i === 1) await fendlair.say('Elle me paie en sonnets. Enfin, elle me paie, et j\'écris des sonnets avec.');
    if (i === 2) await fendlair.say('Elle est en papier. La Baronne interdit les fleurs non déclarées.');
    if (i === 3) { await fendlair.say('Je ne bougerai pas. C\'est mon pont.'); return; }
  }
}

async function fendlairDuel(g: Game): Promise<void> {
  audio.play(DUEL);
  let announced = false;
  const finale = async (ctx: DuelCtx): Promise<boolean> => {
    fendlair.rose = false;
    if (!announced) {
      announced = true;
      await fendlair.say('Assez joué. Voici ma botte secrète, que nul n\'a jamais parée. La botte numéro quatorze !');
      await fendlair.say('Car rien, sous le soleil, ne rime avec « quatorze » !');
      if (g.has('perroquet')) {
        whisper.x = g.hero.x; whisper.y = g.hero.y - 46;
        await whisper.say("Contre ce qui ne rime, il n'est qu'une parade : se taire avec art. Demande au camarade.");
      }
    } else await fendlair.say('La botte numéro quatorze ! Encore !');
    ctx.stance(2, 'high');
    await ctx.clash(2);
    const known = ctx.known();
    const sign = '(Faire signe à Octave)';
    const i = await g.choose([...known.map((r) => r.text), FUMBLE, sign], { say: false });
    if (i < known.length + 1) {
      await g.say(i < known.length ? known[i].text : FUMBLE);
      await ctx.clash(2);
      await fendlair.say('Rien ne rime avec quatorze, malheureux !');
      return false;
    }
    // Octave's silent riposte.
    await g.say('(Je fais signe à Octave.)');
    octave.x = -20; octave.y = 124; octave.boxed = false;
    const mid = (g.hero.x + fendlair.x) / 2;
    await octave.walkTo({ x: mid, y: 126 }, pontlevis.walkable);
    octave.facing = 'right';
    await octave.say('...');
    await g.say('Octave dégaine une épée invisible, salue, pare, se fend, et remet l\'épée invisible au fourreau.');
    await g.say('Pas un mot.');
    await fendlair.say('... Une riposte muette ?');
    await fendlair.say('Sans un mot... elle ne peut pas mal rimer. Elle rime avec tout. Elle rime avec quatorze.');
    await fendlair.say("C'est... c'est la plus belle chose que j'aie jamais vue.");
    await g.say('Il applaudit, recule d\'un pas pour mieux admirer...');
    return true;
  };
  for (;;) {
    const won = await duel(g, {
      opponent: fendlair, name: 'Fendlair', attacks: FENDLAIR_ATTACKS,
      lane: { left: 20, right: 256, y: 124 }, win: 2, lose: 3, finale,
      hit: ['Touché... et joliment rimé.', 'Ah ! Une rime riche ! J\'en ai le frisson.', 'Ma moustache en tremble.'],
      badRhyme: ['Une rime pauvre ! Quelle douleur !'],
      parried: ['Belle rime, mauvaise garde !'],
    });
    if (won) break;
    await g.say('Plouf. Je ressors de la douve en crachant une carpe.');
    await fendlair.say('Encore un essai ? La douve ne ferme jamais.');
    const i = await g.choose(['En garde !', 'Plus tard.']);
    g.hero.x = 60; g.hero.y = 124; fendlair.x = 176; fendlair.y = 124; fendlair.rose = true;
    if (i === 1) { audio.play(PRIM); return; }
  }
  await g.say('... et tombe dans la douve. Plouf.');
  await g.wait(800);
  g.flags.fendlairBeaten = true;
  pontState.open = true;
  octave.x = -30;
  fendlair.x = 220; fendlair.y = 124; fendlair.facing = 'left';
  g.hero.x = 150; g.hero.facing = 'right';
  await g.say('Merci, Octave.');
  await g.say('Octave s\'incline, et repart vers le navire en mimant un triomphe modeste.');
  await fendlair.say('Je suis vaincu, et par un mime. C\'est la défaite la plus élégante de ma carrière.');
  await g.say("Il a une carpe sur la tête. Je n'ose pas le lui dire.");
  await fendlair.say('Tiens, prends ceci. La Baronne m\'a confié la porte. Elle ne m\'a jamais dit de ne pas la donner.');
  g.addItem('cleFort');
  await fendlair.say("Ce n'était pas dans le formulaire.");
  await fendlair.say("Mais prends garde : à l'intérieur, ce n'est pas l'épée qui te menace. C'est le guichet.");
  audio.play(PRIM);
}

async function openGate(g: Game): Promise<void> {
  if (!g.has('cleFort')) return g.say("Fermée. Et le Chevalier est entre la porte et moi.");
  g.sfx('door');
  await g.wait(400);
  await g.showCard([
    'Fin du chapitre 4',
    '',
    'La porte de Fort-Paperasse s\'ouvre en grinçant',
    'sur un couloir sans fin,',
    'plein de gens qui attendent.',
    '',
  ]);
  await g.completeLevel();
}

export const pontlevis: Room = {
  id: 'pontlevis',
  music: PRIM,
  paint,
  drawBack,
  get walkable() { return pontState.open ? OPEN : BLOCKED; },
  depth: { farY: 112, nearY: 130, farScale: 0.94, nearScale: 1 },
  figureEnv: PRIM_ENV,
  actors: [fendlair, octave, whisper],
  hotspots: [
    {
      id: 'toAllee', name: "vers l'allée", area: { x: 0, y: 100, w: 10, h: 30 },
      walkTo: { x: 6, y: 124 }, face: 'left', defaultVerb: 'look',
      onWalk: (g) => g.enterRoom('allee', { x: 306, y: 128 }, 'left'),
      verbs: { look: (g) => g.say("Retour à l'allée.") },
    },
    {
      id: 'gate', name: 'porte du fort', area: { x: GATE_X, y: 54, w: 40, h: 58 },
      walkTo: { x: 252, y: 124 }, face: 'right', defaultVerb: 'open',
      verbs: {
        look: (g) => g.say('La porte de Fort-Paperasse. Au-dessus, une inscription : « Entrée. Sortie : voir formulaire. »'),
        open: openGate,
      },
      useWith: { cleFort: openGate },
    },
    {
      id: 'moat', name: 'douves', area: { x: 0, y: 134, w: W, h: 10 },
      verbs: { look: (g) => g.say('Des carpes énormes, très bien nourries. Je préfère ne pas savoir avec quoi.') },
    },
  ],
  enter: async (g) => {
    pontState.open = !!g.flags.fendlairBeaten;
    fendlair.rose = !g.flags.fendlairBeaten;
    if (g.flags.fendlairBeaten) { fendlair.x = 220; }
  },
};

const BLOCKED = [{ x: 4, y: 118 }, { x: 150, y: 118 }, { x: 150, y: 130 }, { x: 4, y: 130 }];
const OPEN = [{ x: 4, y: 118 }, { x: 256, y: 118 }, { x: 256, y: 130 }, { x: 4, y: 130 }];
