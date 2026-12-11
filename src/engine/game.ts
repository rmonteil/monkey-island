import { Screen, WIDTH, HEIGHT } from './screen';
import { trackPointer, type Pointer, type TouchKind } from './input';
import { font, LINE_HEIGHT } from './font';
import { clampToPoly, pointInPoly, type Pt } from './geom';
import { paintCanvas } from './sprite';
import type { Actor } from './actor';
import { audio, type Sfx } from './audio';
import type { Level } from './level';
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
  | { kind: 'choice'; index: number }
  | { kind: 'page'; dir: -1 | 1 };

interface Choice {
  options: string[];
  /** Wrapped lines of each option. */
  lines: string[][];
  /** Option indices shown on each page. */
  pages: number[][];
  page: number;
  resolve: (i: number) => void;
}

/** Lines available for dialogue options under the room. */
const CHOICE_ROWS = 5;
const MENU_Y = 120;

export interface GameState {
  room: string;
  inventory: string[];
  flags: Record<string, boolean | number | string>;
  /** Current chapter (see Level). Missing in saves from the prototype. */
  level?: string;
  /** Duel lines the hero has learned ("a:<id>" attacks, "r:<id>" ripostes). */
  known?: string[];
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
  /** Touch: the scene object last named by a tap or slide (next tap acts on it). */
  private armed: Interactive | null = null;
  private uiHover: UiHit | null = null;
  private invScroll = 0;
  private busy = 0;
  private actionToken = 0;
  private choice: Choice | null = null;
  private card: { lines: string[]; resolve: (i: number) => void; options?: string[]; hot?: number } | null = null;
  /** Seconds of screen shake left. */
  private shakeLeft = 0;
  /** Extra layer drawn over the room and under the speech (duel gauge…). */
  overlay: ((g: CanvasRenderingContext2D) => void) | null = null;
  /** Drawn behind menu cards instead of black (the title screen); gets the panel rows to frame. */
  backdrop: ((g: CanvasRenderingContext2D, time: number, panel: { top: number; bottom: number }) => void) | null = null;
  /** Where the menu options sit when a backdrop is shown (title screen layout). */
  menuAt = { x: WIDTH / 2, y: MENU_Y };
  /** Full-screen animation (end credits): returns true when finished. */
  private screenFn: { draw: (g: CanvasRenderingContext2D, t: number) => boolean; t0: number; done: () => void } | null = null;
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
  /** Called with a copy of the state at the start of every chapter. */
  onCheckpoint?: (level: string, state: GameState) => void;
  /** Called after the last chapter is completed. */
  onFinish?: () => Promise<void>;
  readonly rooms: Record<string, Room> = {};
  private roomLevel = new Map<string, string>();

  constructor(
    canvas: HTMLCanvasElement,
    readonly hero: Actor,
    readonly levels: Level[],
    readonly items: Record<string, Item>,
    initial: GameState,
  ) {
    for (const lv of levels) for (const [id, room] of Object.entries(lv.rooms)) {
      if (this.rooms[id]) throw new Error(`Salle en double : ${id}`);
      this.rooms[id] = room;
      this.roomLevel.set(id, lv.id);
    }
    initial.level ??= this.roomLevel.get(initial.room) ?? levels[0].id;
    this.screen = new Screen(canvas);
    this.g = this.screen.ctx;
    this.pointer = trackPointer(this.screen);
    this.state = initial;
    addEventListener('keydown', (e) => {
      if (e.key === '.' || e.key === 'Escape') this.skipSpeech();
      if (e.key === 'm' || e.key === 'M') audio.toggleMute();
    });
    canvas.addEventListener('pointerdown', () => audio.unlock());
    // iOS only grants audio on the end of a touch.
    canvas.addEventListener('pointerup', () => audio.unlock());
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

  /** Shake the room view (hiccups, cannon shots, crashes). */
  shake(seconds = 0.5): void { this.shakeLeft = seconds; }

  /** Pause a script for a while. */
  wait(ms: number): Promise<void> { return new Promise((r) => setTimeout(r, ms)); }

  /** The hero says a line. */
  say(text: string): Promise<void> { return this.hero.say(text); }

  fadeTo(target: number): Promise<void> {
    this.fadeTarget = target;
    return new Promise((r) => (this.fadeDone = r));
  }

  async enterRoom(id: string, at?: Pt, facing?: Facing): Promise<void> {
    this.busy++;
    if (this.room) await this.fadeTo(1);
    this.room = this.rooms[id];
    if (!this.room) throw new Error(`Salle inconnue : ${id}`);
    this.state.room = id;
    this.overlay = null;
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

  get level(): Level {
    return this.levels.find((l) => l.id === this.state.level) ?? this.levels[0];
  }

  /**
   * Start a chapter: chapter card, fresh state (or a saved checkpoint),
   * first room, intro. Flags and duel knowledge carry over from the
   * previous chapter unless a checkpoint is given.
   */
  async startLevel(id: string, checkpoint?: GameState): Promise<void> {
    const lv = this.levels.find((l) => l.id === id);
    if (!lv) throw new Error(`Chapitre inconnu : ${id}`);
    this.busy++;
    if (this.room) await this.fadeTo(1);
    const n = this.levels.indexOf(lv) + 1;
    await this.showCard([`Chapitre ${n}`, '', lv.title, ...(lv.subtitle ? [lv.subtitle] : []), '', '']);
    const fresh = !checkpoint;
    if (checkpoint) this.state = structuredClone(checkpoint);
    else {
      const known = new Set([...(this.state.known ?? []), ...(lv.known ?? [])]);
      this.state = {
        room: lv.start.room, level: id,
        inventory: [...(lv.inventory ?? [])],
        flags: { ...this.state.flags, ...lv.flags },
        known: [...known],
      };
      this.onCheckpoint?.(id, structuredClone(this.state));
    }
    this.invScroll = 0;
    lv.setup?.(this.state);
    this.busy--;
    await this.enterRoom(lv.start.room, lv.start.at, lv.start.facing ?? 'down');
    this.prewarm();
    if (fresh && lv.intro) await this.cutscene(lv.intro);
  }

  /** Finish the current chapter and move on to the next (or the ending). */
  async completeLevel(): Promise<void> {
    const i = this.levels.indexOf(this.level);
    const next = this.levels[i + 1];
    if (next) await this.startLevel(next.id);
    else {
      this.busy++;
      await this.fadeTo(1);
      await this.onFinish?.();
      this.busy--;
    }
  }

  /** Paint the chapter's other backgrounds in idle time so doors open instantly. */
  prewarm(): void {
    const level = this.state.level;
    const todo = Object.keys(this.rooms).filter((id) => !this.bgCache.has(id) && this.roomLevel.get(id) === level);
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

  /**
   * Show dialogue options in place of the verbs; the hero says the chosen
   * line unless `say` is false. Long lists are split into pages.
   */
  async choose(options: string[], opts: { say?: boolean } = {}): Promise<number> {
    const index = await new Promise<number>((resolve) => (this.choice = layoutChoice(options, resolve)));
    this.choice = null;
    if (opts.say !== false) await this.say(options[index]);
    return index;
  }

  /** Full-screen text card (chapter titles, endings), dismissed by a click. */
  showCard(lines: string[]): Promise<void> {
    return new Promise((resolve) => (this.card = { lines, resolve: () => resolve() }));
  }

  /** Full-screen card with clickable options under the text (title menu). */
  menu(lines: string[], options: string[]): Promise<number> {
    return new Promise((resolve) => (this.card = { lines, options, resolve }));
  }

  // ---------------------------------------------------------------- duel knowledge

  knows(key: string): boolean { return !!this.state.known?.includes(key); }

  learn(key: string): boolean {
    const k = (this.state.known ??= []);
    if (k.includes(key)) return false;
    k.push(key);
    return true;
  }

  // ---------------------------------------------------------------- loop

  update(dt: number): void {
    this.time += dt;
    this.shakeLeft = Math.max(0, this.shakeLeft - dt);
    if (this.fade !== this.fadeTarget) {
      this.fade += Math.sign(this.fadeTarget - this.fade) * Math.min(Math.abs(this.fadeTarget - this.fade), dt / 0.35);
      if (this.fade === this.fadeTarget) { const r = this.fadeDone; this.fadeDone = null; r?.(); }
    } else if (this.fadeDone) { const r = this.fadeDone; this.fadeDone = null; r(); }
    this.updateHover();
    for (const c of this.pointer.clicks) this.click(c.x, c.y, c.button === 2, c.touch);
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
    if (this.card?.options) {
      const i = Math.floor((y - this.menuY()) / 12);
      this.card.hot = inside && i >= 0 && i < this.card.options.length ? i : undefined;
    }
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
      const ch = this.choice;
      if (ch.pages.length > 1 && x >= PAGE_X) {
        if (y < SENTENCE_Y + 2 * LINE_HEIGHT) return { kind: 'page', dir: -1 };
        if (y >= SENTENCE_Y + 3 * LINE_HEIGHT) return { kind: 'page', dir: 1 };
        return null;
      }
      let row = SENTENCE_Y;
      for (const i of ch.pages[ch.page]) {
        const h = ch.lines[i].length * LINE_HEIGHT;
        if (y >= row && y < row + h) return { kind: 'choice', index: i };
        row += h;
      }
      return null;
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

  private click(x: number, y: number, right: boolean, touch?: TouchKind): void {
    if (this.screenFn) {
      if (this.time - this.screenFn.t0 > 1.5) { const s = this.screenFn; this.screenFn = null; s.done(); }
      return;
    }
    // Touch: a finger that slid only pointed at things (names them, like hovering).
    if (touch === 'slide') {
      this.armed = this.hover?.kind === 'hotspot' ? this.hover.obj : null;
      return;
    }
    if (this.card) {
      const c = this.card;
      if (c.options) {
        const i = Math.floor((y - this.menuY()) / 12);
        if (i < 0 || i >= c.options.length) return;
        audio.sfx('blip');
        this.card = null;
        c.resolve(i);
        return;
      }
      this.card = null;
      c.resolve(0);
      return;
    }
    if (this.busy > 0 && !this.choice) {
      this.skipSpeech();
      return;
    }
    if (this.choice) {
      const hit = this.uiHit(x, y);
      if (hit?.kind === 'choice') this.choice.resolve(hit.index);
      if (hit?.kind === 'page') {
        const n = this.choice.pages.length;
        this.choice.page = (this.choice.page + hit.dir + n) % n;
        audio.sfx('blip');
      }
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
      // Touch has no hover: with a verb chosen, the first tap on something in
      // the scene only names it ("Prendre la corde"); a second tap does it.
      if (touch && hover.kind === 'hotspot') {
        const named = this.armed === hover.obj;
        this.armed = hover.obj;
        if (!right && verb && !named) { audio.sfx('blip'); return; }
      }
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

  /** Play a full-screen animation until it reports it is done, or the player clicks. */
  playScreen(draw: (g: CanvasRenderingContext2D, t: number) => boolean): Promise<void> {
    return new Promise((done) => (this.screenFn = { draw, t0: this.time, done }));
  }

  render(): void {
    const g = this.g;
    if (this.screenFn) {
      const s = this.screenFn;
      if (s.draw(g, this.time - s.t0)) { this.screenFn = null; s.done(); }
      this.screen.present();
      return;
    }
    if (!this.room || (this.card && this.fade >= 1)) {
      g.fillStyle = '#000';
      g.fillRect(0, 0, WIDTH, HEIGHT);
      if (this.card) this.drawCard();
      this.drawCursor();
      this.screen.present();
      return;
    }
    const shaking = this.shakeLeft > 0;
    if (shaking) {
      g.save();
      g.beginPath(); g.rect(0, 0, WIDTH, ROOM_H); g.clip();
      g.translate(Math.round(Math.sin(this.time * 70) * 2), Math.round(Math.cos(this.time * 53) * 1.5));
    }
    g.drawImage(this.background, 0, 0);
    this.room.drawBack?.(g, this);
    for (const h of this.room.hotspots) if (h.draw && (!h.visible || h.visible(this))) h.draw(g, this);
    const actors = this.allActors().sort((a, b) => a.y - b.y);
    // Soft contact shadows under everyone standing in the room.
    g.fillStyle = 'rgba(8,4,16,0.3)';
    for (const a of actors) {
      if (a.height <= 0 || a.x < -10 || a.x > WIDTH + 10) continue;
      const s = this.scaleAt(a.y), rx = Math.max(3, a.height * 0.17 * s);
      g.beginPath(); g.ellipse(Math.round(a.x), Math.round(a.y - 1), rx, Math.max(1.5, rx * 0.25), 0, 0, Math.PI * 2); g.fill();
    }
    for (const a of actors) a.draw(g, this.scaleAt(a.y), this.room.figureEnv?.(a.x, a.y));
    this.room.drawFront?.(g, this);
    if (shaking) g.restore();
    this.overlay?.(g);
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
    this.screen.present();
  }

  /** Top of the menu options: lifted when there are many, so they stay on screen. */
  private menuY(): number {
    const y = this.backdrop ? this.menuAt.y : MENU_Y;
    return Math.min(y, HEIGHT - 4 - (this.card?.options?.length ?? 0) * 12);
  }

  private drawCard(): void {
    const g = this.g;
    const { lines, options, hot } = this.card!;
    if (options && this.backdrop) {
      const my = this.menuY();
      this.backdrop(g, this.time, { top: Math.max(8, my - 8 - lines.length * 12) - 4, bottom: my + options.length * 12 });
    } else {
      g.fillStyle = '#000';
      g.fillRect(0, 0, WIDTH, HEIGHT);
    }
    if (options) {
      // Title menu: text at the top, options below.
      const my = this.menuY();
      const top = Math.max(8, my - 8 - lines.length * 12);
      lines.forEach((l, i) => font.draw(g, l, this.backdrop ? this.menuAt.x : WIDTH / 2, top + i * 12, i === 0 ? '#f7e26b' : '#ffffff', { align: 'center', outline: this.backdrop ? '#1a0a1e' : undefined }));
      options.forEach((o, i) => font.draw(g, o, this.backdrop ? this.menuAt.x : WIDTH / 2, my + i * 12, i === hot ? COLORS.choiceHot : COLORS.choice, { align: 'center', outline: this.backdrop ? '#1a0a1e' : undefined }));
      return;
    }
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
      const ch = this.choice;
      let row = SENTENCE_Y;
      for (const i of ch.pages[ch.page]) {
        const hot = this.uiHover?.kind === 'choice' && this.uiHover.index === i;
        for (const l of ch.lines[i]) {
          font.draw(g, l, 6, row, hot ? COLORS.choiceHot : COLORS.choice);
          row += LINE_HEIGHT;
        }
      }
      if (ch.pages.length > 1) {
        const hu = this.uiHover?.kind === 'page' ? this.uiHover.dir : 0;
        this.drawArrowAt(PAGE_X + 1, SENTENCE_Y + 2, -1, true, hu === -1);
        this.drawArrowAt(PAGE_X + 1, SENTENCE_Y + 3 * LINE_HEIGHT + 4, 1, true, hu === 1);
        font.draw(g, `${ch.page + 1}/${ch.pages.length}`, PAGE_X + 6, SENTENCE_Y + 2 * LINE_HEIGHT + 1, COLORS.verb, { align: 'center' });
      }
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
    const hot = enabled && this.uiHover?.kind === 'arrow' && this.uiHover.dir === dir;
    this.drawArrowAt(ARROW_X, y + 7, dir, enabled, hot);
  }

  private drawArrowAt(x: number, y: number, dir: -1 | 1, enabled: boolean, hot: boolean): void {
    const g = this.g;
    g.fillStyle = !enabled ? COLORS.slot : hot ? COLORS.verbHot : COLORS.verb;
    for (let i = 0; i < 5; i++) {
      const row = dir < 0 ? i : 4 - i;
      g.fillRect(x + 5 - i, y + row, 1 + i * 2, 1);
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
    if (!inside || this.pointer.touch) return;
    const g = this.g;
    const blink = Math.floor(this.time * 5) % 2;
    g.fillStyle = this.busy > 0 && !this.choice ? '#666' : blink ? '#ffffff' : '#f7e26b';
    g.fillRect(x - 5, y, 4, 1);
    g.fillRect(x + 2, y, 4, 1);
    g.fillRect(x, y - 5, 1, 4);
    g.fillRect(x, y + 2, 1, 4);
  }
}

const PAGE_X = 304;

/** Wrap options and split them into pages of CHOICE_ROWS lines. */
function layoutChoice(options: string[], resolve: (i: number) => void): Choice {
  const wrapAll = (w: number) => options.map((o) => font.wrap(o, w));
  let lines = wrapAll(308);
  const total = lines.reduce((s, l) => s + l.length, 0);
  if (total > CHOICE_ROWS) lines = wrapAll(PAGE_X - 10);
  const pages: number[][] = [[]];
  let used = 0;
  lines.forEach((l, i) => {
    if (used + l.length > CHOICE_ROWS && pages[pages.length - 1].length) { pages.push([]); used = 0; }
    pages[pages.length - 1].push(i);
    used += l.length;
  });
  return { options, lines, pages, page: 0, resolve };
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
