import type { Actor } from './actor';
import type { Game } from './game';
import { font } from './font';
import { WIDTH } from './screen';

/**
 * Sword duels where the lines matter as much as the blade.
 *
 * Each exchange, the fighter holding the initiative lunges with a barb (a
 * jab of wit); the other must answer with the matching riposte. A correct
 * riposte wins ground and the initiative, a wrong one loses ground. Push the
 * opponent off the end of the lane to win.
 *
 * The hero learns as he fights: every barb thrown at him joins his
 * repertoire, and so does every riposte an opponent uses against him. Lines
 * learned in one duel are remembered for the next (game.state.known).
 *
 * Panache: three exchanges won in a row trigger a flourish worth an extra
 * step, so a well-read hero finishes a duel quickly.
 */
export interface Barb {
  id: string;
  /** The jab, said by the attacker. */
  attack: string;
  /** The one answer that parries it. */
  riposte: string;
  /** Barbs that share a riposte name the barb whose riposte they use. */
  counter?: string;
}

export interface DuelSpec {
  opponent: Actor;
  /** Barbs the opponent may throw (and whose ripostes are correct). */
  barbs: Barb[];
  /** Barb ids whose riposte the opponent knows when attacked (default: all of his barbs). */
  opponentKnows?: string[];
  /** Exchanges to win (default 3): the lane is 2 × ground + 1 steps long. */
  ground?: number;
  /** The lane's floor: from left edge to right edge, at depth y. The hero fights on the left. */
  lane: { left: number; right: number; y: number };
  heroFirst?: boolean;
  /** Hero's lines when he has nothing better (always offered). */
  fumbles?: string[];
  /** What the opponent says when he has no answer to the hero's barb. */
  stumped?: string[];
  /** What the opponent says after a wrong riposte from the hero. */
  gloats?: string[];
  /** Lines the hero says on a flourish. */
  flourishes?: string[];
  /** Name shown on the gauge. */
  name?: string;
}

const REPERTOIRE = new Map<string, Barb>();

/** Make barbs known to the engine so learned lines can be listed in any duel. */
export function registerBarbs(barbs: Barb[]): void {
  for (const b of barbs) REPERTOIRE.set(b.id, b);
}

const counterOf = (b: Barb) => b.counter ?? b.id;
const pick = <T,>(a: T[], k: number) => a[k % a.length];

const DEFAULT_FUMBLES = ['Euh... Votre lacet est défait !', "Je... reviens tout de suite, j'ai oublié le gaz."];
const DEFAULT_STUMPED = ['Grmbl... Celle-là, je ne la connaissais pas.', "Je... C'est déloyal !"];
const DEFAULT_GLOATS = ['Pathétique.', "C'est tout ce que tu as ?"];
const DEFAULT_FLOURISH = ['Et voilà le panache !', 'Admirez le moulinet !'];

/** Run a duel; resolves true when the hero wins. Call it from a cutscene. */
export async function duel(game: Game, spec: DuelSpec): Promise<boolean> {
  registerBarbs(spec.barbs);
  const hero = game.hero, opp = spec.opponent;
  const ground = spec.ground ?? 3;
  const { left, right, y } = spec.lane;
  const stepPx = (right - left - 48) / (2 * ground);
  const mid = (left + right) / 2;
  const fumbles = spec.fumbles ?? DEFAULT_FUMBLES;
  const oppKnows = new Set(spec.opponentKnows ?? spec.barbs.map(counterOf));

  let pos = 0; // >0: the hero has pushed the opponent back
  let streak = 0;
  let heroTurn = !!spec.heroFirst;
  let turn = 0;
  const recent: string[] = [];

  // Visual state, eased each frame by the overlay.
  const vis = { lunge: 0, lunger: 0 as 0 | 1 | 2, spark: 0, sparkX: 0, sparkY: 0, banner: '', bannerT: 0, last: game.time };
  const target = () => ({ h: mid - 20 + pos * stepPx, o: mid + 20 + pos * stepPx });
  hero.stop();
  hero.y = opp.y = y;

  game.overlay = (g) => {
    const dt = Math.min(0.05, game.time - vis.last);
    vis.last = game.time;
    const t = target();
    const ease = (from: number, to: number) => from + (to - from) * Math.min(1, dt * 8);
    const lungeOff = vis.lunge * 7;
    hero.x = ease(hero.x, t.h + (vis.lunger === 1 ? lungeOff : 0));
    opp.x = ease(opp.x, t.o - (vis.lunger === 2 ? lungeOff : 0));
    hero.facing = 'right';
    opp.facing = 'left';
    vis.lunge = Math.max(0, vis.lunge - dt * 3);
    drawBlade(g, game, hero, 1, game.time);
    drawBlade(g, game, opp, -1, game.time + 1.3);
    if (vis.spark > 0) {
      vis.spark -= dt;
      g.fillStyle = vis.spark * 10 % 2 > 1 ? '#fff6c0' : '#f7e26b';
      for (let k = 0; k < 6; k++) {
        const a = k * 1.05 + game.time * 20, r = 2 + (0.25 - vis.spark) * 20;
        g.fillRect(Math.round(vis.sparkX + Math.cos(a) * r), Math.round(vis.sparkY + Math.sin(a) * r * 0.7), 1, 1);
      }
    }
    drawGauge(g, pos, ground, opp.textColor, spec.name);
    if (vis.bannerT > 0) {
      vis.bannerT -= dt;
      font.draw(g, vis.banner, WIDTH / 2, 18, '#f7e26b', { align: 'center', outline: '#000' });
    }
  };

  const clash = async (who: 1 | 2) => {
    vis.lunger = who;
    vis.lunge = 1;
    game.sfx('whoosh');
    await game.wait(180);
    vis.spark = 0.25;
    vis.sparkX = (hero.x + opp.x) / 2;
    vis.sparkY = y - hero.height * game.scaleAt(y) * 0.55;
    game.sfx('clang');
    await game.wait(250);
  };
  const win = async () => {
    pos++;
    if (++streak >= 3 && pos < ground) {
      streak = 0;
      pos++;
      vis.banner = 'Panache !';
      vis.bannerT = 1.6;
      await clash(1);
      await hero.say(pick(spec.flourishes ?? DEFAULT_FLOURISH, turn));
    }
  };
  const lose = () => { pos--; streak = 0; };

  try {
    await game.wait(400);
    while (pos < ground && pos > -ground) {
      turn++;
      if (!heroTurn) {
        // The opponent attacks: prefer barbs not used lately.
        const fresh = spec.barbs.filter((b) => !recent.includes(b.id));
        const barb = pick(fresh.length ? fresh : spec.barbs, Math.floor(Math.random() * 97));
        recent.push(barb.id);
        if (recent.length > Math.min(3, spec.barbs.length - 1)) recent.shift();
        await clash(2);
        await opp.say(barb.attack);
        game.learn(`a:${barb.id}`);
        const ripostes = knownRipostes(game);
        const options = [...ripostes.map((b) => b.riposte), pick(fumbles, turn)];
        const i = await game.choose(options);
        if (i < ripostes.length && counterOf(ripostes[i]) === counterOf(barb)) {
          await clash(1);
          heroTurn = true;
          await win();
        } else {
          await clash(2);
          await opp.say(pick(spec.gloats ?? DEFAULT_GLOATS, turn));
          lose();
        }
      } else {
        const attacks = knownAttacks(game);
        const options = [...attacks.map((b) => b.attack), pick(fumbles, turn)];
        const i = await game.choose(options);
        await clash(1);
        const barb = attacks[i];
        if (!barb) { // fumbled: the opponent takes over
          lose();
          heroTurn = false;
          continue;
        }
        if (oppKnows.has(counterOf(barb))) {
          const answer = REPERTOIRE.get(counterOf(barb)) ?? barb;
          await opp.say(answer.riposte);
          await clash(2);
          game.learn(`r:${counterOf(barb)}`);
          heroTurn = false;
          lose();
        } else {
          await opp.say(pick(spec.stumped ?? DEFAULT_STUMPED, turn));
          await win();
        }
      }
    }
    // Final shove off the lane.
    const heroWon = pos >= ground;
    await clash(heroWon ? 1 : 2);
    vis.banner = heroWon ? 'Touché !' : 'Désarmé...';
    vis.bannerT = 2;
    await game.wait(900);
    return heroWon;
  } finally {
    game.overlay = null;
  }
}

/** Ripostes the hero knows, in the order he learned them. */
function knownRipostes(game: Game): Barb[] {
  return (game.state.known ?? []).filter((k) => k.startsWith('r:')).map((k) => REPERTOIRE.get(k.slice(2))).filter((b): b is Barb => !!b);
}

function knownAttacks(game: Game): Barb[] {
  return (game.state.known ?? []).filter((k) => k.startsWith('a:')).map((k) => REPERTOIRE.get(k.slice(2))).filter((b): b is Barb => !!b);
}

/** A rapier held at hand height, swaying slightly. */
function drawBlade(g: CanvasRenderingContext2D, game: Game, a: Actor, dir: 1 | -1, t: number): void {
  const s = game.scaleAt(a.y);
  const hx = a.x + dir * 5 * s, hy = a.y - a.height * s * 0.5;
  const ang = -0.35 + Math.sin(t * 2.3) * 0.12;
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

/** Ground gauge at the top of the screen: hero on the left, opponent on the right. */
function drawGauge(g: CanvasRenderingContext2D, pos: number, ground: number, color: string, name?: string): void {
  const n = 2 * ground + 1, w = 9, x0 = Math.round(WIDTH / 2 - (n * w) / 2), y0 = 4;
  g.fillStyle = 'rgba(0,0,0,0.55)';
  g.fillRect(x0 - 3, y0 - 2, n * w + 5, 9);
  for (let i = 0; i < n; i++) {
    g.fillStyle = i === 0 || i === n - 1 ? '#6a2a2a' : '#4a3a2a';
    g.fillRect(x0 + i * w, y0 + 2, w - 1, 2);
  }
  // Both markers sit on the middle pips: the pair slides as ground changes.
  const hi = ground + pos - 1, oi = ground + pos + 1;
  if (hi >= 0) { g.fillStyle = '#ffffff'; g.fillRect(x0 + hi * w + 2, y0, 4, 4); }
  if (oi < n) { g.fillStyle = color; g.fillRect(x0 + oi * w + 2, y0, 4, 4); }
  if (name) font.draw(g, name, x0 + n * w + 6, y0 - 2, color, { outline: '#000' });
}
