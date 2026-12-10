import type { Pt, Poly } from './geom';
import type { Game } from './game';
import type { Actor } from './actor';
import type { Track } from './audio';
import type { Env } from './figure';

export type Verb = 'give' | 'open' | 'close' | 'pickup' | 'look' | 'talk' | 'use' | 'push' | 'pull';
export type Facing = 'left' | 'right' | 'up' | 'down';

export const VERB_LABELS: Record<Verb, string> = {
  give: 'Donner', pickup: 'Prendre', use: 'Utiliser',
  open: 'Ouvrir', look: 'Regarder', push: 'Pousser',
  close: 'Fermer', talk: 'Parler à', pull: 'Tirer',
};
/** Verb grid, row by row. */
export const VERB_GRID: Verb[][] = [
  ['give', 'pickup', 'use'],
  ['open', 'look', 'push'],
  ['close', 'talk', 'pull'],
];

export type Handler = (game: Game) => void | Promise<void>;

/** Something the player can point at: scene hotspot, actor or inventory item. */
export interface Interactive {
  id: string;
  name: string | ((game: Game) => string);
  /** Verb suggested on hover and run by right-click. */
  defaultVerb?: Verb;
  verbs?: Partial<Record<Verb, Handler>>;
  /** "Utiliser <item> avec <this>" / "Donner <item> à <this>", keyed by item id. */
  useWith?: Record<string, Handler>;
  giveWith?: Record<string, Handler>;
}

export interface Hotspot extends Interactive {
  /** Screen area in room coordinates. */
  area: { x: number; y: number; w: number; h: number } | Poly;
  /** Where the hero stands to interact, and which way he faces. */
  walkTo?: Pt;
  face?: Facing;
  visible?: (game: Game) => boolean;
  /** Run when the hero walks to it in plain walk mode (doors, exits). */
  onWalk?: Handler;
  /** Optional per-frame drawing (animated or state-dependent objects). */
  draw?: (g: CanvasRenderingContext2D, game: Game) => void;
}

export interface Item extends Interactive {
  /** Paints the 32x19 inventory icon. */
  icon: (g: CanvasRenderingContext2D) => void;
}

export interface Room {
  id: string;
  /** Static background, painted once. */
  paint: () => HTMLCanvasElement;
  /** Animated layer drawn over the background, behind actors. */
  drawBack?: (g: CanvasRenderingContext2D, game: Game) => void;
  /** Layer drawn in front of actors. */
  drawFront?: (g: CanvasRenderingContext2D, game: Game) => void;
  walkable: Poly;
  /** Perspective: actor scale at the far and near edges of the floor. */
  depth: { farY: number; nearY: number; farScale: number; nearScale: number };
  hotspots: Hotspot[];
  actors?: Actor[];
  /** Lights around an actor standing at (x, y), used to light character sprites. */
  figureEnv?: (x: number, y: number) => Env;
  enter?: Handler;
  music?: Track;
}
