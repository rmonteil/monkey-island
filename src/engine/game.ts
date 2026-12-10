import { Screen, WIDTH, HEIGHT } from './screen';
import { trackPointer, type Pointer } from './input';
import { font, LINE_HEIGHT } from './font';
import { clampToPoly, pointInPoly, type Pt } from './geom';
import { paintCanvas } from './sprite';
import type { Actor } from './actor';
import { audio, type Sfx } from './audio';
import {
  VERB_GRID, VERB_LABELS,
  type Facing, type Handler, type Hotspot, type Interactive, type Item, type Room, type Verb,
} from './types';

export const ROOM_H = 144;

// UI layout (native pixels).
const SENTENCE_Y = 146;
const VERB_X = [6, 56, 106];
const VERB_Y = [158, 171, 184];
const VERB_W = 48;
const INV_X = 166;
const INV_Y = [158, 179];
const SLOT_W = 37;
const SLOT_H = 20;
const INV_COLS = 4;
const ARROW_X = 152;

const COLORS = {
  verb: '#4fa3a5',
  verbHot: '#f7e26b',
  verbDefault: '#ffffff',
  sentence: '#9fe0e8',
  uiBg: '#120a1c',
  slot: '#2b1a3d',
  slotHot: '#4a2e66',
  choice: '#c86bd6',
  choiceHot: '#f7e26b',
};

const DEFAULT_REPLY: Record<Verb, string> = {
  look: 'Rien de particulier.',
  pickup: 'Je ne peux pas prendre ça.',
  use: 'Ça ne marche pas.',
  open: "Ça ne s'ouvre pas.",
  close: 'Ça ne se ferme pas.',
  push: 'Ça ne bouge pas.',
  pull: 'Ça ne bouge pas.',
  talk: 'Ça ne répond pas. Étonnant.',
  give: "Je ne crois pas que ce soit une bonne idée.",
};

type Target =
  | { kind: 'hotspot'; obj: Hotspot }
  | { kind: 'item'; obj: Item };

type UiHit =
  | { kind: 'verb'; verb: Verb }
  | { kind: 'slot'; index: number }
  | { kind: 'arrow'; dir: -1 | 1 }
  | { kind: 'choice'; index: number };

export interface GameState {
  room: string;
  inventory: string[];
  flags: Record<string, boolean | number | string>;
}

/**
 * Point-and-click engine: verb interface, inventory, rooms, actors and
 * async scripts. Content (rooms, items) is plugged in from outside.
 */
export class Game {
  readonly screen: Screen;
  readonly g: CanvasRenderingContext2D;
  private pointer: Pointer;
  state: GameState;
  room!: Room;
  private background!: HTMLCanvasElement;
  time = 0;

  private verb: Verb | null = null; // null = walk
  private pending: Item | null = null; // first object of use/give
  private hover: Target | null = null;
  private uiHover: UiHit | null = null;
  private invScroll = 0;
  private busy = 0;
  private actionToken = 0;
  private choice: { options: string[]; resolve: (i: number) => void } | null = null;
  private card: { lines: string[]; resolve: () => void } | null = null;
  private iconCache = new Map<string, HTMLCanvasElement>();
  private bgCache = new Map<string, HTMLCanvasElement>();
  /** Black overlay over the room, 0..1, animated towards fadeTarget. */
  private fade = 1;
  private fadeTarget = 1;
  private fadeDone: (() => void) | null = null;
  /** Called whenever the game reaches a stable state worth saving. */
  /** True while the title card is shown. */
  onTitle = false;
  onSave?: (state: GameState, hero: { x: number; y: number }) => void;

  constructor(
    canvas: HTMLCanvasElement,
    readonly hero: Actor,
    readonly rooms: Record<string, Room>,
    readonly items: Record<string, Item>,
    initial: GameState,
  ) {
    this.screen = new Screen(canvas);
    this.g = this.screen.ctx;
    this.pointer = trackPointer(this.screen);
    this.state = initial;
    addEventListener('keydown', (e) => {
      if (e.key === '.' || e.key === 'Escape') this.skipSpeech();
      if (e.key === 'm' || e.key === 'M') audio.toggleMute();
    });
    canvas.addEventListener('pointerdown', () => audio.unlock());
  }

  // ---------------------------------------------------------------- scripting API

  get flags() { return this.state.flags; }
  has(item: string): boolean { return this.state.inventory.includes(item); }

  sfx(name: Sfx): void { audio.sfx(name); }

  addItem(item: string): void {
    if (!this.has(item)) this.state.inventory.push(item);
    audio.sfx(item === 'coin' ? 'coin' : 'pickup');
    // Keep the new item visible.
    this.invScroll = Math.max(0, Math.ceil(this.state.inventory.length / INV_COLS) - 2);
  }

  removeItem(item: string): void {
    this.state.inventory = this.state.inventory.filter((i) => i !== item);
    this.invScroll = Math.min(this.invScroll, Math.max(0, Math.ceil(this.state.inventory.length / INV_COLS) - 2));
  }

  /** True when the player has control and the hero stands still. */
  get idle(): boolean { return this.busy === 0 && !this.hero.walking && !this.card; }

  /** Pause a script for a while. */
  wait(ms: number): Promise<void> { return new Promise((r) => setTimeout(r, ms)); }

  /** The hero says a line. */
  say(text: string): Promise<void> { return this.hero.say(text); }

  private fadeTo(target: number): Promise<void> {
    this.fadeTarget = target;
    return new Promise((r) => (this.fadeDone = r));
  }

  async enterRoom(id: string, at?: Pt, facing?: Facing): Promise<void> {
    this.busy++;
    if (this.room) await this.fadeTo(1);
    this.room = this.rooms[id];
    this.state.room = id;
    let bg = this.bgCache.get(id);
    if (!bg) this.bgCache.set(id, (bg = this.room.paint()));
    this.background = bg;
    audio.play(this.room.music);
    if (at) {
      this.hero.stop();
      this.hero.x = at.x;
      this.hero.y = at.y;
    }
    if (facing) this.hero.facing = facing;
    this.hover = null;
    await this.fadeTo(0);
    this.busy--;
    if (this.room.enter) await this.cutscene(this.room.enter);
    this.save();
  }

  /** Paint the other rooms' backgrounds in idle time so doors open instantly. */
  prewarm(): void {
    const todo = Object.keys(this.rooms).filter((id) => !this.bgCache.has(id));
    const next = () => {
      const id = todo.shift();
      if (!id) return;
      if (!this.bgCache.has(id)) this.bgCache.set(id, this.rooms[id].paint());
      setTimeout(next, 50);
    };
    setTimeout(next, 500);
  }

  private save(): void {
    if (this.busy === 0) this.onSave?.(this.state, { x: Math.round(this.hero.x), y: Math.round(this.hero.y) });
  }

  /** Run a script with player input locked (clicks only skip speech). */
  async cutscene(fn: Handler): Promise<void> {
    this.busy++;
    try { await fn(this); } finally { this.busy--; this.save(); }
  }

  /** Show dialogue options in place of the verbs; the hero says the chosen line. */
  async choose(options: string[]): Promise<number> {
    const index = await new Promise<number>((resolve) => (this.choice = { options, resolve }));
    this.choice = null;
    await this.say(options[index]);
    return index;
  }

  /** Full-screen text card (chapter titles, endings), dismissed by a click. */
  showCard(lines: string[]): Promise<void> {
    return new Promise((resolve) => (this.card = { lines, resolve }));
  }

  // ---------------------------------------------------------------- loop

  update(dt: number): void {
    this.time += dt;
    if (this.fade !== this.fadeTarget) {
      this.fade += Math.sign(this.fadeTarget - this.fade) * Math.min(Math.abs(this.fadeTarget - this.fade), dt / 0.35);
      if (this.fade === this.fadeTarget) { const r = this.fadeDone; this.fadeDone = null; r?.(); }
    } else if (this.fadeDone) { const r = this.fadeDone; this.fadeDone = null; r(); }
    this.updateHover();
    for (const c of this.pointer.clicks) this.click(c.x, c.y, c.button === 2);
    this.pointer.clicks.length = 0;
    if (this.room) for (const a of this.allActors()) a.update(dt, this.scaleAt(a.y));
  }

  private allActors(): Actor[] {
    return [this.hero, ...(this.room.actors ?? [])];
  }

  scaleAt(y: number): number {
    const { farY, nearY, farScale, nearScale } = this.room.depth;
    const t = Math.max(0, Math.min(1, (y - farY) / (nearY - farY)));
    return farScale + (nearScale - farScale) * t;
  }

  private nameOf(o: Interactive): string {
    return typeof o.name === 'function' ? o.name(this) : o.name;
  }

  // ---------------------------------------------------------------- input

  private visibleHotspots(): Hotspot[] {
    const list = this.room.hotspots.filter((h) => !h.visible || h.visible(this));
    for (const a of this.room.actors ?? []) if (a.hotspot) list.push(a.hotspot);
    return list;
  }

  private updateHover(): void {
    const { x, y, inside } = this.pointer;
    this.hover = null;
    this.uiHover = null;
    if (!inside || !this.room) return;
    if (y < ROOM_H) {
      if (this.choice) return;
      const hs = this.visibleHotspots();
      for (let i = hs.length - 1; i >= 0; i--) {
        if (hitArea(hs[i], x, y)) { this.hover = { kind: 'hotspot', obj: hs[i] }; break; }
      }
      return;
    }
    this.uiHover = this.uiHit(x, y);
    if (this.uiHover?.kind === 'slot') {
      const id = this.state.inventory[this.uiHover.index];
      if (id) this.hover = { kind: 'item', obj: this.items[id] };
    }
  }

  private uiHit(x: number, y: number): UiHit | null {
    if (this.choice) {
      const i = Math.floor((y - SENTENCE_Y) / LINE_HEIGHT);
      return i >= 0 && i < this.choice.options.length ? { kind: 'choice', index: i } : null;
    }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      if (x >= VERB_X[c] && x < VERB_X[c] + VERB_W && y >= VERB_Y[r] - 2 && y < VERB_Y[r] + 11) {
        return { kind: 'verb', verb: VERB_GRID[r][c] };
      }
    }
    if (x >= ARROW_X && x < ARROW_X + 12) {
      if (y >= INV_Y[0] && y < INV_Y[0] + SLOT_H) return { kind: 'arrow', dir: -1 };
      if (y >= INV_Y[1] && y < INV_Y[1] + SLOT_H) return { kind: 'arrow', dir: 1 };
    }
    for (let r = 0; r < 2; r++) for (let c = 0; c < INV_COLS; c++) {
      const sx = INV_X + c * SLOT_W, sy = INV_Y[r];
      if (x >= sx && x < sx + SLOT_W - 1 && y >= sy && y < sy + SLOT_H) {
        return { kind: 'slot', index: (this.invScroll + r) * INV_COLS + c };
      }
    }
    return null;
  }

  private skipSpeech(): void {
    for (const a of this.allActors()) a.skipSpeech();
  }

  private click(x: number, y: number, right: boolean): void {
    if (this.card) {
      const r = this.card.resolve;
      this.card = null;
      r();
      return;
    }
    if (this.busy > 0 && !this.choice) {
      this.skipSpeech();
      return;
    }
    if (this.choice) {
      const hit = this.uiHit(x, y);
      if (hit?.kind === 'choice') this.choice.resolve(hit.index);
      return;
    }
    const hover = this.hover;
    const ui = this.uiHover;

    if (ui?.kind === 'verb') {
      audio.sfx('blip');
      this.verb = ui.verb;
      this.pending = null;
      return;
    }
    if (ui?.kind === 'arrow') {
      const maxRow = Math.max(0, Math.ceil(this.state.inventory.length / INV_COLS) - 2);
      this.invScroll = Math.max(0, Math.min(maxRow, this.invScroll + ui.dir));
      return;
    }

    if (hover) {
      const verb = right ? hover.obj.defaultVerb ?? 'look' : this.verb;
      if (!right && verb === null) {
        // Walk mode: walk to hotspots, ignore items.
        if (hover.kind === 'hotspot') void this.walkThenExit(hover.obj);
        return;
      }
      if (!verb) return;
      // "Utiliser X avec…" / "Donner X à…": the first click picks an item.
      if (!right && (verb === 'use' || verb === 'give') && !this.pending && hover.kind === 'item') {
        if (verb === 'give' || !hover.obj.verbs?.use) {
          this.pending = hover.obj;
          return;
        }
      }
      const withItem = right ? null : this.pending;
      if (withItem && withItem === hover.obj) return;
      this.verb = null;
      this.pending = null;
      void this.act(verb, hover, withItem);
      return;
    }

    if (y < ROOM_H) {
      // Clicking the floor walks there and cancels a half-built sentence.
      this.verb = null;
      this.pending = null;
      ++this.actionToken;
      void this.hero.walkTo({ x, y }, this.room.walkable);
    }
  }

  private async walkThenExit(h: Hotspot): Promise<void> {
    const arrived = await this.walkToHotspot(h, ++this.actionToken);
    if (arrived && h.onWalk) await this.cutscene(h.onWalk);
  }

  private async walkToHotspot(h: Hotspot, token: number): Promise<boolean> {
    const dest = h.walkTo ?? clampToPoly(areaBottom(h), this.room.walkable);
    await this.hero.walkTo(dest, this.room.walkable);
    if (token !== this.actionToken) return false;
    if (h.face) this.hero.facing = h.face;
    else {
      const c = areaCenter(h);
      if (Math.abs(c.x - this.hero.x) > 4) this.hero.facing = c.x < this.hero.x ? 'left' : 'right';
    }
    return true;
  }

  private async act(verb: Verb, target: Target, withItem: Item | null): Promise<void> {
    const token = ++this.actionToken;
    if (target.kind === 'hotspot' && !(await this.walkToHotspot(target.obj, token))) return;

    let handler: Handler | undefined;
    const t = target.obj;
    if (withItem && verb === 'use') handler = t.useWith?.[withItem.id] ?? withItem.useWith?.[t.id];
    else if (withItem && verb === 'give') handler = t.giveWith?.[withItem.id];
    else handler = t.verbs?.[verb];

    // Inventory items: "Prendre" makes no sense, and "Regarder" has a default.
    if (!handler && target.kind === 'item' && verb === 'pickup') handler = (g) => g.say("Je l'ai déjà.");
    await this.cutscene(handler ?? ((g) => g.say(DEFAULT_REPLY[verb])));
  }

  // ---------------------------------------------------------------- rendering

  render(): void {
    const g = this.g;
    if (!this.room) {
      g.fillStyle = '#000';
      g.fillRect(0, 0, WIDTH, HEIGHT);
      if (this.card) this.drawCard();
      this.drawCursor();
      return;
    }
    g.drawImage(this.background, 0, 0);
    this.room.drawBack?.(g, this);
    for (const h of this.room.hotspots) if (h.draw && (!h.visible || h.visible(this))) h.draw(g, this);
    const actors = this.allActors().sort((a, b) => a.y - b.y);
    for (const a of actors) a.draw(g, this.scaleAt(a.y), this.room.figureEnv?.(a.x, a.y));
    this.room.drawFront?.(g, this);
    if (this.fade > 0) {
      g.globalAlpha = this.fade;
      g.fillStyle = '#000';
      g.fillRect(0, 0, WIDTH, ROOM_H);
      g.globalAlpha = 1;
    }
    for (const a of actors) if (a.speech) this.drawSpeech(a);
    this.drawUi();
    if (this.card) this.drawCard();
    this.drawCursor();
  }

  private drawCard(): void {
    const g = this.g;
    g.fillStyle = '#000';
    g.fillRect(0, 0, WIDTH, HEIGHT);
    const lines = this.card!.lines;
    const top = HEIGHT / 2 - (lines.length * 12) / 2;
    lines.forEach((l, i) => font.draw(g, l, WIDTH / 2, top + i * 12, i === 0 ? '#f7e26b' : i === lines.length - 1 ? '#8a8aa0' : '#ffffff', { align: 'center' }));
  }

  private drawSpeech(a: Actor): void {
    const lines = font.wrap(a.speech!, 180);
    const top = a.y - a.height * this.scaleAt(a.y) - 6 - lines.length * LINE_HEIGHT;
    const y0 = Math.max(2, top);
    const widest = Math.max(...lines.map((l) => font.measure(l)));
    const cx = Math.max(widest / 2 + 3, Math.min(WIDTH - widest / 2 - 3, a.x));
    lines.forEach((l, i) => font.draw(this.g, l, cx, y0 + i * LINE_HEIGHT, a.textColor, { align: 'center', outline: '#000' }));
  }

  private drawUi(): void {
    const g = this.g;
    g.fillStyle = COLORS.uiBg;
    g.fillRect(0, ROOM_H, WIDTH, HEIGHT - ROOM_H);

    if (this.choice) {
      this.choice.options.forEach((o, i) => {
        const hot = this.uiHover?.kind === 'choice' && this.uiHover.index === i;
        font.draw(g, o, 6, SENTENCE_Y + i * LINE_HEIGHT, hot ? COLORS.choiceHot : COLORS.choice);
      });
      return;
    }
    if (this.busy > 0) return; // UI hidden while a script runs

    font.draw(g, this.sentence(), WIDTH / 2, SENTENCE_Y, COLORS.sentence, { align: 'center' });

    const suggested = this.hover?.obj.defaultVerb ?? (this.hover ? 'look' : null);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const v = VERB_GRID[r][c];
      const hot = (this.uiHover?.kind === 'verb' && this.uiHover.verb === v) || this.verb === v;
      const color = hot ? COLORS.verbHot : v === suggested ? COLORS.verbDefault : COLORS.verb;
      font.draw(g, VERB_LABELS[v], VERB_X[c], VERB_Y[r], color);
    }

    // Inventory.
    const inv = this.state.inventory;
    for (let r = 0; r < 2; r++) for (let c = 0; c < INV_COLS; c++) {
      const index = (this.invScroll + r) * INV_COLS + c;
      const sx = INV_X + c * SLOT_W, sy = INV_Y[r];
      const hot = this.uiHover?.kind === 'slot' && this.uiHover.index === index && inv[index];
      g.fillStyle = hot || (this.pending && inv[index] === this.pending.id) ? COLORS.slotHot : COLORS.slot;
      g.fillRect(sx, sy, SLOT_W - 1, SLOT_H);
      if (inv[index]) g.drawImage(this.icon(inv[index]), sx + 2, sy + 1);
    }
    const rows = Math.ceil(inv.length / INV_COLS);
    this.drawArrow(INV_Y[0], -1, this.invScroll > 0);
    this.drawArrow(INV_Y[1], 1, this.invScroll + 2 < rows);
  }

  private drawArrow(y: number, dir: -1 | 1, enabled: boolean): void {
    const g = this.g;
    const hot = enabled && this.uiHover?.kind === 'arrow' && this.uiHover.dir === dir;
    g.fillStyle = !enabled ? COLORS.slot : hot ? COLORS.verbHot : COLORS.verb;
    for (let i = 0; i < 5; i++) {
      const row = dir < 0 ? i : 4 - i;
      g.fillRect(ARROW_X + 5 - i, y + 7 + row, 1 + i * 2, 1);
    }
  }

  private icon(id: string): HTMLCanvasElement {
    let c = this.iconCache.get(id);
    if (!c) {
      c = paintCanvas(32, 18, this.items[id].icon);
      this.iconCache.set(id, c);
    }
    return c;
  }

  private sentence(): string {
    let s = this.verb ? VERB_LABELS[this.verb] : 'Marcher vers';
    if (this.pending) s += ` ${this.nameOf(this.pending)} ${this.verb === 'give' ? 'à' : 'avec'}`;
    if (this.hover && this.hover.obj !== this.pending) {
      if (this.verb || this.hover.kind === 'hotspot') s += ` ${this.nameOf(this.hover.obj)}`;
    }
    return s;
  }

  private drawCursor(): void {
    const { x, y, inside } = this.pointer;
    if (!inside) return;
    const g = this.g;
    const blink = Math.floor(this.time * 5) % 2;
    g.fillStyle = this.busy > 0 && !this.choice ? '#666' : blink ? '#ffffff' : '#f7e26b';
    g.fillRect(x - 5, y, 4, 1);
    g.fillRect(x + 2, y, 4, 1);
    g.fillRect(x, y - 5, 1, 4);
    g.fillRect(x, y + 2, 1, 4);
  }
}

function hitArea(h: Hotspot, x: number, y: number): boolean {
  const a = h.area;
  if (Array.isArray(a)) return pointInPoly({ x, y }, a);
  return x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h;
}

function areaCenter(h: Hotspot): Pt {
  const a = h.area;
  if (!Array.isArray(a)) return { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  return { x: a.reduce((s, p) => s + p.x, 0) / a.length, y: a.reduce((s, p) => s + p.y, 0) / a.length };
}

function areaBottom(h: Hotspot): Pt {
  const a = h.area;
  if (!Array.isArray(a)) return { x: a.x + a.w / 2, y: a.y + a.h + 4 };
  return { x: areaCenter(h).x, y: Math.max(...a.map((p) => p.y)) + 4 };
}
