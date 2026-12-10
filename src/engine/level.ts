import type { Pt } from './geom';
import type { Facing, Handler, Room } from './types';
import type { GameState } from './game';

/**
 * A chapter of the story: its own set of rooms, where the hero starts, and
 * what he carries. Finishing one (game.completeLevel) starts the next; the
 * state at the start of each chapter is kept as a checkpoint so the player
 * can replay it from the title menu.
 */
export interface Level {
  id: string;
  /** Shown on the chapter card, e.g. "Le grog de la discorde". */
  title: string;
  subtitle?: string;
  rooms: Record<string, Room>;
  start: { room: string; at: Pt; facing?: Facing };
  /** Inventory at the start of the chapter (default: empty pockets). */
  inventory?: string[];
  /** Flags set when the chapter starts (merged over the previous ones). */
  flags?: GameState['flags'];
  /** Duel lines the hero is guaranteed to know when the chapter starts. */
  known?: string[];
  /** Called whenever the chapter's state is (re)loaded: sync visuals to flags. */
  setup?: (state: GameState) => void;
  /** Cutscene run once, the first time the chapter starts. */
  intro?: Handler;
}
