import { Actor, type Pose } from '../engine/actor';
import { paintCanvas } from '../engine/sprite';

function rect(g: CanvasRenderingContext2D, col: string, x: number, y: number, w: number, h: number) {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
}

function cached(draw: (talk: boolean, blink: boolean) => HTMLCanvasElement) {
  const c = new Map<string, HTMLCanvasElement>();
  return (p: Pose) => {
    const talk = p.talking && p.talkFrame % 2 === 1;
    // Blink for one frame every few seconds, driven by wall-clock time.
    const blink = Math.floor(performance.now() / 120) % 32 === 0;
    const key = `${talk}${blink}`;
    let img = c.get(key);
    if (!img) c.set(key, (img = draw(talk, blink)));
    return img;
  };
}

/** Bernard, the doorman of the tavern: huge, bald, arms crossed. */
export function createDoorman(x: number, y: number): Actor {
  const W = 26, H = 56;
  const C = { skin: '#c98a5c', dark: '#94603a', shirt: '#3a3a44', pants: '#5a4030', boot: '#20140c', eye: '#140c10', brow: '#20140c', ring: '#e8c040' };
  const sprite = cached((talk, blink) => paintCanvas(W, H, (g) => {
    rect(g, C.pants, 6, 34, 6, 18); rect(g, C.pants, 14, 34, 6, 18);
    rect(g, C.boot, 5, 51, 8, 5); rect(g, C.boot, 13, 51, 8, 5);
    rect(g, C.shirt, 3, 14, 20, 21);
    rect(g, C.skin, 0, 15, 4, 12); rect(g, C.skin, 22, 15, 4, 12); // shoulders/arms
    rect(g, C.skin, 2, 22, 22, 5); // crossed forearms
    rect(g, C.dark, 2, 26, 22, 1);
    rect(g, C.skin, 9, 11, 8, 4); // neck
    rect(g, C.skin, 7, 0, 12, 12); // head
    rect(g, C.dark, 7, 9, 12, 3); // stubble
    rect(g, C.brow, 8, 4, 4, 1); rect(g, C.brow, 14, 4, 4, 1);
    if (!blink) { rect(g, C.eye, 9, 5, 2, 1); rect(g, C.eye, 15, 5, 2, 1); }
    rect(g, talk ? C.eye : C.dark, 11, 9, 4, talk ? 2 : 1);
    rect(g, C.ring, 6, 7, 1, 2);
  }));
  const a = new Actor('doorman', x, y, sprite, { textColor: '#f39c5a', height: H });
  a.facing = 'down';
  return a;
}

/**
 * Mère Trognon, who runs the tavern. Only her upper body exists: she is
 * placed so that her sprite ends exactly at the top of the counter.
 */
export function createBarkeep(x: number, y: number): Actor {
  const W = 22, H = 32;
  const C = { skin: '#f0c09a', cheek: '#e07a6a', hair: '#c8c4cc', hairDark: '#8a8690', dress: '#2f5a3a', apron: '#e8e2d2', eye: '#1a1014' };
  const sprite = cached((talk, blink) => paintCanvas(W, H, (g) => {
    rect(g, C.dress, 3, 16, 16, 30);
    rect(g, C.apron, 6, 20, 10, 26);
    rect(g, C.dress, 0, 17, 4, 12); rect(g, C.dress, 18, 17, 4, 12);
    rect(g, C.skin, 0, 28, 4, 3); rect(g, C.skin, 18, 28, 4, 3);
    rect(g, C.skin, 9, 13, 4, 3);
    rect(g, C.skin, 5, 3, 12, 11);
    rect(g, C.hair, 4, 1, 14, 4); rect(g, C.hair, 8, -1 + 1, 6, 2); rect(g, C.hairDark, 9, 0, 4, 1);
    rect(g, C.hair, 4, 4, 2, 5); rect(g, C.hair, 16, 4, 2, 5);
    if (!blink) { rect(g, C.eye, 8, 7, 1, 1); rect(g, C.eye, 13, 7, 1, 1); }
    rect(g, C.cheek, 6, 9, 2, 1); rect(g, C.cheek, 14, 9, 2, 1);
    rect(g, talk ? C.eye : C.cheek, 10, 11, 2, talk ? 2 : 1);
  }));
  const a = new Actor('barkeep', x, y, sprite, { textColor: '#8fe08a', height: H });
  a.facing = 'down';
  return a;
}
