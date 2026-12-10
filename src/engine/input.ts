import type { Screen } from './screen';

export interface Pointer {
  x: number;
  y: number;
  inside: boolean;
  /** Clicks received since the last call to consumeClicks(). */
  clicks: { x: number; y: number; button: number }[];
}

export function trackPointer(screen: Screen): Pointer {
  const p: Pointer = { x: 0, y: 0, inside: false, clicks: [] };
  const c = screen.canvas;
  c.addEventListener('pointermove', (e) => {
    Object.assign(p, screen.toGame(e), { inside: true });
  });
  c.addEventListener('pointerleave', () => (p.inside = false));
  c.addEventListener('pointerdown', (e) => {
    const pos = screen.toGame(e);
    Object.assign(p, pos, { inside: true });
    p.clicks.push({ ...pos, button: e.button });
  });
  c.addEventListener('contextmenu', (e) => e.preventDefault());
  return p;
}
