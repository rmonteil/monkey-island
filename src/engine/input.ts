import type { Screen } from './screen';

/**
 * How a click was made with a finger:
 * - 'tap': short touch;
 * - 'slide': the finger moved, then lifted (it only pointed at things, like hovering).
 * A long press is reported as a right click (button 2) with touch 'tap'.
 */
export type TouchKind = 'tap' | 'slide';

export interface Click { x: number; y: number; button: number; touch?: TouchKind }

export interface Pointer {
  x: number;
  y: number;
  inside: boolean;
  /** The last input came from a finger (no hover, no visible cursor). */
  touch: boolean;
  /** Clicks received since the last call to consumeClicks(). */
  clicks: Click[];
}

/** Hold this long to get the default action (the mouse's right click). */
const LONG_PRESS_MS = 450;
/** Moving more than this many game pixels turns a touch into a slide. */
const SLIDE_PX = 5;

export function trackPointer(screen: Screen): Pointer {
  const p: Pointer = { x: 0, y: 0, inside: false, touch: false, clicks: [] };
  const c = screen.canvas;

  // State of the finger currently down (only one is followed).
  let finger: number | null = null;
  let start = { x: 0, y: 0 };
  let slid = false;
  let longPressed = false;
  let timer = 0;
  const clearTimer = () => { clearTimeout(timer); timer = 0; };

  c.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') {
      Object.assign(p, screen.toGame(e), { inside: true, touch: false });
      return;
    }
    if (e.pointerId !== finger) return;
    const pos = screen.toGame(e);
    Object.assign(p, pos);
    if (!slid && Math.hypot(pos.x - start.x, pos.y - start.y) > SLIDE_PX) {
      slid = true;
      clearTimer();
    }
  });
  c.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') p.inside = false;
  });
  c.addEventListener('pointerdown', (e) => {
    const pos = screen.toGame(e);
    if (e.pointerType === 'mouse') {
      Object.assign(p, pos, { inside: true, touch: false });
      p.clicks.push({ ...pos, button: e.button });
      return;
    }
    if (finger !== null) return; // ignore a second finger
    e.preventDefault();
    finger = e.pointerId;
    start = pos;
    slid = false;
    longPressed = false;
    Object.assign(p, pos, { inside: true, touch: true });
    clearTimer();
    timer = window.setTimeout(() => {
      timer = 0;
      if (finger === null || slid) return;
      longPressed = true;
      p.clicks.push({ x: p.x, y: p.y, button: 2, touch: 'tap' });
      navigator.vibrate?.(15);
    }, LONG_PRESS_MS);
  });
  const end = (e: PointerEvent, cancelled: boolean) => {
    if (e.pointerId !== finger) return;
    finger = null;
    clearTimer();
    if (cancelled || longPressed) return;
    const pos = screen.toGame(e);
    Object.assign(p, slid ? pos : start);
    p.clicks.push({ x: p.x, y: p.y, button: 0, touch: slid ? 'slide' : 'tap' });
  };
  c.addEventListener('pointerup', (e) => end(e, false));
  c.addEventListener('pointercancel', (e) => end(e, true));
  c.addEventListener('contextmenu', (e) => e.preventDefault());
  return p;
}
