import type { Actor } from './actor';
import type { Game } from './game';
import { font } from './font';
import { WIDTH } from './screen';

/**
 * The Botte Rimée: sword duels where every exchange is a double parry.
 *
 * The opponent lunges with an attack: a line that says where the blade is
 * going (head, heart, legs) and ends on a rhyme. The player picks a guard
 * (high, middle, low), then a riposte from those the hero knows.
 *
 * - right guard and rhyming riposte: a hit, the hero gains a step;
 * - rhyming riposte, wrong guard: blades cross, nobody moves;
 * - wrong riposte: the hero loses a step. If he did not know the right one,
 *   a teaching opponent mocks him with it, and it joins his notebook.
 *
 * The duel is won when the opponent is pushed `win` steps back, lost when
 * the hero is pushed `lose` steps back. An optional finale (a secret thrust)
 * decides the last step.
 */
export type Stance = 'high' | 'mid' | 'low';

export interface Riposte { id: string; text: string }

export interface Attack {
  line: string;
  stance: Stance;
  /** Id of the riposte that rhymes with it. */
  riposte: string;
}

export interface DuelCtx {
  game: Game;
  opponent: Actor;
  /** Animate a lunge and a clash of blades (1 = hero lunges, 2 = opponent). */
  clash: (who: 1 | 2) => Promise<void>;
  /** Ripostes the hero knows, in notebook order. */
  known: () => Riposte[];
  /** Set a fighter's blade position. */
  stance: (who: 1 | 2, s: Stance) => void;
  banner: (text: string) => void;
}

export interface DuelSpec {
  opponent: Actor;
  /** Name on the gauge. */
  name?: string;
  /** The opponent fights without a sword (a beak will do). */
  bladeless?: boolean;
  attacks: Attack[];
  /** Floor of the lane: left edge, right edge, depth. The hero fights on the left. */
  lane: { left: number; right: number; y: number };
  /** Net hits needed to win, and steps the hero can lose before falling. */
  win: number;
  lose: number;
  /** Reveal the right riposte after a wrong one, and teach it. */
  teaches?: boolean;
  /** Lines when the opponent is hit, parried, or answered with a bad rhyme. */
  hit?: string[];
  parried?: string[];
  badRhyme?: string[];
  /** After a bad rhyme from a teaching opponent: prefix before the right riposte. */
  teach?: string;
  /**
   * Run when the opponent reaches the edge, instead of winning at once.
   * Resolve true for victory; false pushes the hero back one step.
   */
  finale?: (ctx: DuelCtx) => Promise<boolean>;
}

/** Always offered, always wrong. */
export const FUMBLE = 'Euh... ta mère !';
const FUMBLE_REPLY = "Ça ne rime avec rien, et c'est vulgaire.";

export const GUARDS: [Stance, string][] = [['high', 'Garde haute'], ['mid', 'Garde au milieu'], ['low', 'Garde basse']];

const RIPOSTES = new Map<string, Riposte>();
const ORDER: string[] = [];

/** Declare the ripostes of the game, in notebook order. */
export function registerRipostes(list: Riposte[]): void {
  for (const r of list) {
    if (!RIPOSTES.has(r.id)) ORDER.push(r.id);
    RIPOSTES.set(r.id, r);
  }
}

export const riposte = (id: string) => RIPOSTES.get(id);
export const ripostesKnown = (game: Game): Riposte[] => ORDER.filter((id) => game.knows(`r:${id}`)).map((id) => RIPOSTES.get(id)!);

const pick = <T,>(a: T[] | undefined, k: number, fallback: T) => (a?.length ? a[k % a.length] : fallback);

/** Run a duel from a cutscene; resolves true when the hero wins. */
export async function duel(game: Game, spec: DuelSpec): Promise<boolean> {
  const hero = game.hero, opp = spec.opponent;
  const { left, right, y } = spec.lane;
  const steps = spec.win + spec.lose;
  const stepPx = (right - left - 44) / steps;
  // Centre of the pair when pos = 0: the hero starts `lose` steps from his edge.
  const base = left + 22 + spec.lose * stepPx;

  let pos = 0;
  let turn = 0;
  let bag: Attack[] = [];
  const draw = () => {
    if (!bag.length) {
      bag = shuffle(spec.attacks);
      // A teaching opponent leads with what the hero has yet to learn (popped from the end).
      if (spec.teaches) bag.sort((a, b) => Number(!game.knows(`r:${a.riposte}`)) - Number(!game.knows(`r:${b.riposte}`)));
    }
    return bag.pop()!;
  };

  const vis = {
    lunge: 0, lunger: 0 as 0 | 1 | 2, spark: 0, sparkX: 0, sparkY: 0,
    banner: '', bannerT: 0, last: game.time, stance: { 1: 'mid', 2: 'mid' } as Record<1 | 2, Stance>,
  };
  const target = () => ({ h: base - 18 + pos * stepPx, o: base + 18 + pos * stepPx });
  hero.stop();
  hero.y = opp.y = y;

  game.overlay = (g) => {
    const dt = Math.min(0.05, game.time - vis.last);
    vis.last = game.time;
    const t = target();
    const ease = (from: number, to: number) => from + (to - from) * Math.min(1, dt * 8);
    const off = vis.lunge * 7;
    hero.x = ease(hero.x, t.h + (vis.lunger === 1 ? off : 0));
    opp.x = ease(opp.x, t.o - (vis.lunger === 2 ? off : 0));
    hero.facing = 'right';
    opp.facing = 'left';
    vis.lunge = Math.max(0, vis.lunge - dt * 3);
    drawBlade(g, game, hero, 1, vis.stance[1], game.time);
    if (!spec.bladeless) drawBlade(g, game, opp, -1, vis.stance[2], game.time + 1.3);
    if (vis.spark > 0) {
      vis.spark -= dt;
      g.fillStyle = (vis.spark * 10) % 2 > 1 ? '#fff6c0' : '#f7e26b';
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05 + game.time * 20, r = 2 + (0.25 - vis.spark) * 20;
        g.fillRect(Math.round(vis.sparkX + Math.cos(a) * r), Math.round(vis.sparkY + Math.sin(a) * r * 0.7), 1, 1);
      }
    }
    drawGauge(g, spec.lose + pos, steps + 1, opp.textColor, spec.name);
    if (vis.bannerT > 0) {
      vis.bannerT -= dt;
      font.draw(g, vis.banner, WIDTH / 2, 18, '#f7e26b', { align: 'center', outline: '#000' });
    }
  };
  const banner = (text: string) => { vis.banner = text; vis.bannerT = 1.4; };

  const clash = async (who: 1 | 2) => {
    vis.lunger = who;
    vis.lunge = 1;
    game.sfx('whoosh');
    await game.wait(180);
    vis.spark = 0.25;
    vis.sparkX = (hero.x + opp.x) / 2;
    vis.sparkY = y - hero.height * game.scaleAt(y) * STANCE_Y[vis.stance[2]];
    game.sfx('clang');
    await game.wait(250);
  };
  const ctx: DuelCtx = {
    game, opponent: opp, clash, banner,
    known: () => ripostesKnown(game),
    stance: (who, s) => { vis.stance[who] = s; },
  };

  try {
    await game.wait(300);
    while (pos > -spec.lose) {
      if (pos >= spec.win) {
        if (!spec.finale || (await spec.finale(ctx))) break;
        pos--;
        banner('Recul !');
        continue;
      }
      turn++;
      const atk = draw();
      vis.stance[2] = atk.stance;
      await clash(2);
      await opp.say(atk.line);
      const gi = await game.choose(GUARDS.map((gd) => gd[1]), { say: false });
      vis.stance[1] = GUARDS[gi][0];
      const known = ripostesKnown(game);
      const ri = await game.choose([...known.map((r) => r.text), FUMBLE]);
      const answer = known[ri];
      if (!answer || answer.id !== atk.riposte) {
        await clash(2);
        pos--;
        banner('Recul !');
        await opp.say(answer ? pick(spec.badRhyme, turn, 'Une rime pauvre !') : FUMBLE_REPLY);
        if (spec.teaches && !game.knows(`r:${atk.riposte}`)) {
          const right = RIPOSTES.get(atk.riposte);
          if (right) {
            await opp.say(`${spec.teach ?? 'Ha ! Il fallait répondre :'} « ${right.text} »`);
            game.learn(`r:${atk.riposte}`);
            game.sfx('pickup');
            banner('Riposte notée dans le carnet');
          }
        }
      } else if (GUARDS[gi][0] !== atk.stance) {
        await clash(1);
        banner('Parade');
        await opp.say(pick(spec.parried, turn, 'Belle rime, mauvaise garde !'));
      } else {
        await clash(1);
        pos++;
        banner('Touche !');
        await opp.say(pick(spec.hit, turn, 'Touché... et joliment rimé.'));
      }
      vis.stance[1] = vis.stance[2] = 'mid';
    }
    const won = pos > -spec.lose;
    // Final shove off the lane.
    if (won) pos++; else pos--;
    await clash(won ? 1 : 2);
    banner(won ? 'Victoire !' : 'Défaite...');
    game.sfx('splash');
    await game.wait(900);
    return won;
  } finally {
    game.overlay = null;
  }
}

function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Hand height (fraction of the figure) and blade angle for each stance. */
const STANCE_Y: Record<Stance, number> = { high: 0.62, mid: 0.5, low: 0.4 };
const STANCE_ANGLE: Record<Stance, number> = { high: -0.85, mid: -0.15, low: 0.45 };

/** A rapier held at the stance's height, swaying slightly. */
function drawBlade(g: CanvasRenderingContext2D, game: Game, a: Actor, dir: 1 | -1, stance: Stance, t: number): void {
  const s = game.scaleAt(a.y);
  const hx = a.x + dir * 5 * s, hy = a.y - a.height * s * STANCE_Y[stance];
  const ang = STANCE_ANGLE[stance] + Math.sin(t * 2.3) * 0.1;
  const len = 17 * s;
  const tx = hx + dir * Math.cos(ang) * len, ty = hy + Math.sin(ang) * len;
  const n = Math.ceil(len);
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    g.fillStyle = k > 0.85 ? '#ffffff' : i % 3 === 0 ? '#9a9aae' : '#d8d8e8';
    g.fillRect(Math.round(hx + (tx - hx) * k), Math.round(hy + (ty - hy) * k), 1, 1);
  }
  g.fillStyle = '#c8962e'; // guard
  g.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 2, 3);
}

/** Position gauge at the top of the screen: one pip per cell, the hero's lit, the edges blue (water). */
function drawGauge(g: CanvasRenderingContext2D, at: number, n: number, color: string, name?: string): void {
  const w = 9, x0 = Math.round(WIDTH / 2 - (n * w) / 2), y0 = 4;
  g.fillStyle = 'rgba(0,0,0,0.55)';
  g.fillRect(x0 - 3, y0 - 2, n * w + 5, 9);
  for (let i = 0; i < n; i++) {
    const edge = i === 0 || i === n - 1;
    const lit = i === at;
    g.fillStyle = lit ? '#ffffff' : edge ? '#3a5a8a' : '#4a3a2a';
    g.fillRect(x0 + i * w + 1, lit ? y0 : y0 + 2, w - 2, lit ? 5 : 2);
  }
  if (name) font.draw(g, name, x0 + n * w + 6, y0 - 2, color, { outline: '#000' });
}
