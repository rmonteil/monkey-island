import { Actor, type Pose } from '../engine/actor';
import { paintCanvas, flipped } from '../engine/sprite';

const W = 18, H = 48;
const TOP = 2; // headroom for the hat
let hat = false;

/** The hero swaps his bandana for the tricorn once he finds it. */
export function setHeroHat(on: boolean): void {
  hat = on;
  cache.clear();
}

const C = {
  bandana: '#c8323c', bandanaDark: '#8a1f2a', hair: '#3b2414', skin: '#e0a172', skinDark: '#b97a50',
  eye: '#1b1020', shirt: '#f1ece0', stripe: '#2c4a9a', pants: '#2a2f55', pantsDark: '#1c1f3a',
  belt: '#5a3314', boot: '#24150c', hat: '#1e1620', hatTrim: '#d4a83a',
};

function rect(g: CanvasRenderingContext2D, col: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
}

function torso(g: CanvasRenderingContext2D, x: number, y: number, w: number) {
  rect(g, C.shirt, x, y, w, 14);
  for (let s = y + 2; s < y + 14; s += 3) rect(g, C.stripe, x, s, w, 1);
}

/** Side view, facing right. `step` is the walk phase 0-3. */
function side(step: number, talk: boolean): HTMLCanvasElement {
  return paintCanvas(W, H, (g) => {
    const swing = [3, 0, -3, 0][step];
    const bob = swing === 0 ? 0 : 1;
    const y0 = TOP + 2 - bob;
    // Back leg, then front leg.
    rect(g, C.pantsDark, 8 - swing, y0 + 27, 3, 14);
    rect(g, C.boot, 8 - swing, y0 + 40, 4, 3);
    rect(g, C.pants, 8 + swing, y0 + 27, 3, 14);
    rect(g, C.boot, 8 + swing, y0 + 40, 5, 3);
    // Torso and belt.
    torso(g, 5, y0 + 12, 8);
    rect(g, C.belt, 5, y0 + 26, 8, 2);
    // Head: hair, face, bandana with its knot flapping behind.
    rect(g, C.hair, 5, y0 + 3, 3, 6);
    rect(g, C.skin, 7, y0 + 2, 6, 9);
    rect(g, C.skin, 13, y0 + 5, 1, 2); // nose
    rect(g, C.eye, 11, y0 + 5, 1, 1);
    rect(g, talk ? C.eye : C.skinDark, 11, y0 + 8, 2, 1);
    if (hat) tricorn(g, 9, y0);
    else {
      rect(g, C.bandana, 6, y0, 7, 3);
      rect(g, C.bandana, 5, y0 + 2, 2, 1);
      rect(g, C.bandanaDark, 3, y0 + 3 + (step & 1), 3, 2);
    }
    rect(g, C.skin, 9, y0 + 11, 2, 1); // neck
    // Arm swings opposite to the front leg.
    rect(g, C.shirt, 8 - swing / 2, y0 + 13, 3, 9);
    rect(g, C.stripe, 8 - swing / 2, y0 + 16, 3, 1);
    rect(g, C.skin, 8 - swing / 2, y0 + 22, 3, 3);
  });
}

/** Front (facing the player) or back view. */
function frontBack(front: boolean, step: number, talk: boolean): HTMLCanvasElement {
  return paintCanvas(W, H, (g) => {
    const lift = [0, 1, 0, -1][step];
    const y0 = TOP + 2;
    rect(g, C.pants, 5, y0 + 27 - Math.max(0, lift), 3, 14);
    rect(g, C.pants, 10, y0 + 27 - Math.max(0, -lift), 3, 14);
    rect(g, C.boot, 5, y0 + 40 - Math.max(0, lift), 3, 3);
    rect(g, C.boot, 10, y0 + 40 - Math.max(0, -lift), 3, 3);
    torso(g, 4, y0 + 12, 10);
    rect(g, C.belt, 4, y0 + 26, 10, 2);
    for (const ax of [2, 14]) {
      torso(g, ax, y0 + 13, 2);
      rect(g, C.skin, ax, y0 + 23, 2, 2);
    }
    rect(g, C.skin, 8, y0 + 11, 2, 1);
    if (front) {
      rect(g, C.hair, 5, y0 + 3, 8, 3);
      rect(g, C.skin, 6, y0 + 3, 6, 8);
      rect(g, C.eye, 7, y0 + 6, 1, 1);
      rect(g, C.eye, 10, y0 + 6, 1, 1);
      rect(g, talk ? C.eye : C.skinDark, 8, y0 + 9, 2, 1);
    } else {
      rect(g, C.hair, 5, y0 + 2, 8, 9);
      if (!hat) rect(g, C.bandanaDark, 8, y0 + 3, 2, 3 + (step & 1));
    }
    if (hat) tricorn(g, 9, y0);
    else rect(g, C.bandana, 5, y0, 8, 3);
  });
}

function tricorn(g: CanvasRenderingContext2D, cx: number, y: number) {
  rect(g, C.hat, cx - 4, y - 3, 8, 4);
  rect(g, C.hat, cx - 7, y, 14, 2);
  rect(g, C.hat, cx - 8, y - 1, 2, 2);
  rect(g, C.hat, cx + 6, y - 1, 2, 2);
  rect(g, C.hatTrim, cx - 7, y + 1, 14, 1);
}

type Key = string;
const cache = new Map<Key, HTMLCanvasElement>();

function heroSprite(p: Pose): HTMLCanvasElement {
  const step = p.walking ? p.frame % 4 : 1;
  const talk = p.talking && p.talkFrame % 2 === 1;
  const key = `${p.facing}${step}${talk}`;
  let c = cache.get(key);
  if (!c) {
    if (p.facing === 'right') c = side(step, talk);
    else if (p.facing === 'left') c = flipped(side(step, talk));
    else c = frontBack(p.facing === 'down', step, talk);
    cache.set(key, c);
  }
  return c;
}

export function createHero(): Actor {
  return new Actor('hero', 60, 130, heroSprite, { textColor: '#ffffff', height: H - TOP });
}
