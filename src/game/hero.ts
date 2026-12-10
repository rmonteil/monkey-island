import { Actor, type Pose } from '../engine/actor';
import type { Painter } from '../engine/paint';
import { flipped } from '../engine/sprite';
import { P, cyl, sprite, striped } from './art/people';

const W = 24, H = 54;
const TOP = 4; // headroom for the hat
let hat = false;

/** The hero swaps his bandana for the tricorn once he finds it. */
export function setHeroHat(on: boolean): void {
  hat = on;
  cache.clear();
}

function tricorn(p: Painter, cx: number, y: number): void {
  p.rect(cx - 4, y - 3, 9, 4, P.hat, (x) => cyl(x, cx - 4, 9, 0.5));
  p.rect(cx - 8, y, 17, 3, P.hat, (x) => cyl(x, cx - 8, 17, 0.4));
  p.rect(cx - 9, y - 2, 2, 3, P.hat, 0.55);
  p.rect(cx + 8, y - 2, 2, 3, P.hat, 0.55);
  p.rect(cx - 8, y + 2, 17, 1, P.gold, (x) => cyl(x, cx - 8, 17, 0.5));
}

/** Side view, facing right. `step` is the walk phase 0-3. */
function side(step: number, talk: boolean): HTMLCanvasElement {
  return sprite(W, H, (p) => {
    const swing = [3, 0, -3, 0][step];
    const y0 = TOP + (swing === 0 ? 0 : 1);
    const cx = 11;
    // Legs and boots (back leg darker).
    p.rect(cx - 2 - swing, y0 + 30, 4, 14, P.pants, 0.25);
    p.rect(cx - 2 - swing, y0 + 44, 5, 4, P.boot, 0.35);
    p.rect(cx - 2 + swing, y0 + 30, 4, 14, P.pants, (x) => cyl(x, cx - 2 + swing, 4, 0.5));
    p.rect(cx - 2 + swing, y0 + 44, 6, 4, P.boot, (x, y) => (y === y0 + 44 ? 0.85 : 0.5) - (x - cx) * 0.03);
    // Torso, belt with buckle.
    striped(p, cx - 4, y0 + 15, 9, 14);
    p.rect(cx - 4, y0 + 28, 9, 2, P.leather, (x) => cyl(x, cx - 4, 9, 0.5));
    p.rect(cx + 2, y0 + 28, 2, 2, P.gold, 0.8);
    // Neck and head.
    p.rect(cx - 1, y0 + 12, 3, 3, P.skin, 0.35);
    p.rect(cx - 3, y0 + 3, 8, 10, P.skin, (x) => cyl(x, cx - 3, 8, 0.6, 0.35, 0.6));
    p.rect(cx - 3, y0 + 11, 2, 2, P.hair, 0); // jaw corner
    p.rect(cx + 5, y0 + 6, 1, 3, P.skin, 0.85); // nose
    p.set(cx + 5, y0 + 9, P.skin, 0.4);
    p.rect(cx - 4, y0 + 3, 3, 8, P.hair, (_x, y) => 0.35 + (y - y0) * 0.02); // hair at the back
    p.rect(cx - 1, y0 + 6, 2, 3, P.skin, 0.3); // ear
    p.set(cx, y0 + 7, P.skin, 0.1);
    p.rect(cx + 2, y0 + 5, 3, 1, P.hair, 0.3); // eyebrow
    p.set(cx + 2, y0 + 7, P.white, 1);
    p.set(cx + 3, y0 + 7, P.dark, 0);
    if (talk) p.rect(cx + 3, y0 + 10, 2, 2, P.dark, 0);
    else p.rect(cx + 2, y0 + 10, 3, 1, P.skin, 0.15);
    if (hat) tricorn(p, cx + 1, y0 + 2);
    else {
      p.rect(cx - 3, y0 + 1, 8, 3, P.bandana, (x) => cyl(x, cx - 3, 8, 0.55));
      p.rect(cx - 4, y0 + 3, 2, 2, P.bandana, 0.4);
      const flap = step & 1;
      p.rect(cx - 7, y0 + 3 + flap, 3, 2, P.bandana, 0.3);
      p.set(cx - 8, y0 + 5 + flap, P.bandana, 0.25);
    }
    // Arm swinging opposite to the front leg.
    const ax = cx - 1 - Math.round(swing / 2);
    for (let y = y0 + 15; y < y0 + 24; y++) p.rect(ax, y, 3, 1, (y - y0) % 3 === 2 ? P.stripe : P.shirt, (x) => cyl(x, ax, 3, 0.65));
    p.rect(ax, y0 + 24, 3, 3, P.skin, (x) => cyl(x, ax, 3, 0.55));
  });
}

/** Front (facing the player) or back view. */
function frontBack(front: boolean, step: number, talk: boolean): HTMLCanvasElement {
  return sprite(W, H, (p) => {
    const lift = [0, 1, 0, -1][step];
    const y0 = TOP;
    const cx = 12;
    const l = Math.max(0, lift), r = Math.max(0, -lift);
    p.rect(cx - 5, y0 + 30 - l, 4, 14, P.pants, (x) => cyl(x, cx - 5, 4, 0.45));
    p.rect(cx + 1, y0 + 30 - r, 4, 14, P.pants, (x) => cyl(x, cx + 1, 4, 0.4));
    p.rect(cx - 5, y0 + 44 - l, 4, 4, P.boot, (_x, y) => (y === y0 + 44 - l ? 0.8 : 0.45));
    p.rect(cx + 1, y0 + 44 - r, 4, 4, P.boot, (_x, y) => (y === y0 + 44 - r ? 0.8 : 0.45));
    striped(p, cx - 6, y0 + 15, 12, 14);
    p.rect(cx - 6, y0 + 28, 12, 2, P.leather, (x) => cyl(x, cx - 6, 12, 0.5));
    if (front) p.rect(cx - 1, y0 + 28, 2, 2, P.gold, 0.8);
    for (const ax of [cx - 9, cx + 6]) {
      for (let y = y0 + 16; y < y0 + 25; y++) p.rect(ax, y, 3, 1, (y - y0) % 3 === 2 ? P.stripe : P.shirt, (x) => cyl(x, ax, 3, 0.5));
      p.rect(ax, y0 + 25, 3, 3, P.skin, (x) => cyl(x, ax, 3, 0.5));
    }
    p.rect(cx - 1, y0 + 12, 3, 3, P.skin, 0.35);
    if (front) {
      p.rect(cx - 4, y0 + 3, 8, 10, P.skin, (x) => cyl(x, cx - 4, 8, 0.6, 0.35, 0.4));
      p.rect(cx - 5, y0 + 6, 1, 3, P.skin, 0.35); p.rect(cx + 4, y0 + 6, 1, 3, P.skin, 0.3); // ears
      p.rect(cx - 4, y0 + 3, 8, 2, P.hair, 0.4);
      p.rect(cx - 3, y0 + 5, 2, 1, P.hair, 0.3); p.rect(cx + 1, y0 + 5, 2, 1, P.hair, 0.3);
      p.set(cx - 3, y0 + 7, P.white, 1); p.set(cx - 2, y0 + 7, P.dark, 0);
      p.set(cx + 1, y0 + 7, P.dark, 0); p.set(cx + 2, y0 + 7, P.white, 1);
      p.rect(cx - 1, y0 + 8, 1, 2, P.skin, 0.3); p.set(cx, y0 + 8, P.skin, 0.9);
      if (talk) p.rect(cx - 1, y0 + 10, 3, 2, P.dark, 0);
      else p.rect(cx - 1, y0 + 11, 3, 1, P.skin, 0.15);
    } else {
      p.rect(cx - 4, y0 + 3, 8, 10, P.hair, (x) => cyl(x, cx - 4, 8, 0.45, 0.3));
      p.rect(cx - 5, y0 + 6, 1, 3, P.skin, 0.3); p.rect(cx + 4, y0 + 6, 1, 3, P.skin, 0.3);
      if (!hat) p.rect(cx - 1, y0 + 3, 3, 4 + (step & 1), P.bandana, 0.35);
    }
    if (hat) tricorn(p, cx, y0 + 2);
    else p.rect(cx - 4, y0 + 1, 8, 3, P.bandana, (x) => cyl(x, cx - 4, 8, 0.55));
  });
}

const cache = new Map<string, HTMLCanvasElement>();

function heroSprite(pose: Pose): HTMLCanvasElement {
  const step = pose.walking ? pose.frame % 4 : 1;
  const talk = pose.talking && pose.talkFrame % 2 === 1;
  const key = `${pose.facing}${step}${talk}`;
  let c = cache.get(key);
  if (!c) {
    if (pose.facing === 'right') c = side(step, talk);
    else if (pose.facing === 'left') c = flipped(side(step, talk));
    else c = frontBack(pose.facing === 'down', step, talk);
    cache.set(key, c);
  }
  return c;
}

export function createHero(): Actor {
  return new Actor('hero', 60, 130, heroSprite, { textColor: '#ffffff', height: H - TOP });
}
