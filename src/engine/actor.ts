import { findPath, type Pt, type Poly } from './geom';
import type { Facing, Hotspot } from './types';

export type Pose = { facing: Facing; walking: boolean; frame: number; talking: boolean; talkFrame: number };

/**
 * A character in a room: walks along paths, talks with timed speech
 * bubbles, and is drawn by a pose → sprite function.
 */
export class Actor {
  x: number;
  y: number;
  facing: Facing = 'right';
  speed = 55; // px/s at scale 1
  path: Pt[] = [];
  speech: string | null = null;
  textColor: string;
  /** Pixel height at scale 1, used to place speech. */
  height: number;
  /** Optional hotspot so the player can interact with this actor. */
  hotspot?: Hotspot;

  private walkTime = 0;
  private talkTime = 0;
  private speechLeft = 0;
  private arrive: (() => void) | null = null;
  private spoken: (() => void) | null = null;

  constructor(
    readonly id: string,
    x: number, y: number,
    readonly sprite: (pose: Pose) => HTMLCanvasElement,
    opts: { textColor: string; height: number },
  ) {
    this.x = x;
    this.y = y;
    this.textColor = opts.textColor;
    this.height = opts.height;
  }

  get walking(): boolean { return this.path.length > 0; }
  get talking(): boolean { return this.speech !== null; }

  walkTo(target: Pt, floor: Poly): Promise<void> {
    this.arrive?.(); // a new walk supersedes the old one
    this.path = findPath(this, target, floor);
    return new Promise((res) => {
      if (!this.path.length) return res();
      this.arrive = res;
    });
  }

  stop(): void {
    this.path = [];
    this.arrive?.();
    this.arrive = null;
  }

  say(text: string): Promise<void> {
    this.spoken?.();
    this.speech = text;
    // Roughly reading speed, with a floor for short lines.
    this.speechLeft = Math.max(1.5, 0.7 + text.length * 0.06);
    this.talkTime = 0;
    return new Promise((res) => (this.spoken = res));
  }

  skipSpeech(): void {
    if (this.speech === null) return;
    this.speech = null;
    const r = this.spoken;
    this.spoken = null;
    r?.();
  }

  update(dt: number, scale: number): void {
    if (this.path.length) {
      const target = this.path[0];
      const dx = target.x - this.x, dy = target.y - this.y;
      const d = Math.hypot(dx, dy);
      // Slower vertically to sell the perspective.
      const step = this.speed * scale * dt * (Math.abs(dy) > Math.abs(dx) ? 0.6 : 1);
      if (Math.abs(dx) > Math.abs(dy)) this.facing = dx > 0 ? 'right' : 'left';
      else if (d > 0.5) this.facing = dy > 0 ? 'down' : 'up';
      if (d <= step) {
        this.x = target.x;
        this.y = target.y;
        this.path.shift();
        if (!this.path.length) {
          const r = this.arrive;
          this.arrive = null;
          r?.();
        }
      } else {
        this.x += (dx / d) * step;
        this.y += (dy / d) * step;
      }
      this.walkTime += dt;
    } else this.walkTime = 0;

    if (this.speech !== null) {
      this.talkTime += dt;
      this.speechLeft -= dt;
      if (this.speechLeft <= 0) this.skipSpeech();
    }
  }

  pose(): Pose {
    return {
      facing: this.facing,
      walking: this.walking,
      frame: Math.floor(this.walkTime * 8),
      talking: this.talking,
      talkFrame: Math.floor(this.talkTime * 7),
    };
  }

  draw(g: CanvasRenderingContext2D, scale: number, tint?: [number, number, number]): void {
    let img = this.sprite(this.pose());
    if (!img.width) return;
    if (tint) img = tinted(img, tint);
    const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
    g.drawImage(img, Math.round(this.x - w / 2), Math.round(this.y - h), w, h);
  }
}

const tintCache = new WeakMap<HTMLCanvasElement, Map<string, HTMLCanvasElement>>();

/** Multiply a sprite by a light colour (cached per sprite and quantised colour). */
function tinted(img: HTMLCanvasElement, t: [number, number, number]): HTMLCanvasElement {
  const q = t.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 20));
  const key = q.join(',');
  let m = tintCache.get(img);
  if (!m) tintCache.set(img, (m = new Map()));
  let c = m.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = img.width; c.height = img.height;
    const g = c.getContext('2d')!;
    g.drawImage(img, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = `rgb(${q.map((v) => Math.round((v / 20) * 255)).join(',')})`;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(img, 0, 0);
    m.set(key, c);
  }
  return c;
}

const NOTHING = Object.assign(document.createElement('canvas'), { width: 0, height: 0 });

/**
 * A speaker with no sprite of its own: for characters painted into the
 * background (a sleeping pirate) or off-screen voices.
 */
export function voice(id: string, x: number, y: number, textColor: string, height = 40): Actor {
  return new Actor(id, x, y, () => NOTHING, { textColor, height });
}
