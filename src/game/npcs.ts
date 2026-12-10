import { Actor, type Pose } from '../engine/actor';
import { P, cyl, sprite } from './art/people';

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
  const W = 30, H = 60;
  const sprite_ = cached((talk, blink) => sprite(W, H, (p) => {
    const cx = 15;
    // Legs, boots.
    p.rect(cx - 8, 36, 7, 18, P.leather, (x) => cyl(x, cx - 8, 7, 0.45));
    p.rect(cx + 1, 36, 7, 18, P.leather, (x) => cyl(x, cx + 1, 7, 0.4));
    p.rect(cx - 9, 54, 8, 5, P.boot, (_x, y) => (y === 54 ? 0.8 : 0.4));
    p.rect(cx + 1, 54, 8, 5, P.boot, (_x, y) => (y === 54 ? 0.8 : 0.4));
    p.rect(cx - 8, 34, 16, 3, P.leather, 0.2); // belt
    p.rect(cx - 2, 34, 4, 3, P.grey, 0.7);
    // Barrel chest in a tank top, massive shoulders and arms.
    p.rect(cx - 10, 15, 20, 20, P.tank, (x, y) => cyl(x, cx - 10, 20, 0.5) - (y - 15) * 0.01);
    p.ellipse(cx - 11, 19, 4, 5, P.skinTan, (x) => cyl(x, cx - 15, 8, 0.6));
    p.ellipse(cx + 11, 19, 4, 5, P.skinTan, (x) => cyl(x, cx + 7, 8, 0.45));
    p.rect(cx - 15, 19, 5, 9, P.skinTan, (x) => cyl(x, cx - 15, 5, 0.55));
    p.rect(cx + 10, 19, 5, 9, P.skinTan, (x) => cyl(x, cx + 10, 5, 0.45));
    // Crossed forearms.
    p.rect(cx - 14, 25, 26, 5, P.skinTan, (x, y) => (y === 25 ? 0.75 : 0.5) + (x - cx) * -0.008);
    p.rect(cx - 12, 29, 26, 4, P.skinTan, (x, y) => (y === 29 ? 0.6 : 0.35) + (x - cx) * -0.008);
    p.line(cx - 10, 27, cx - 4, 27, P.skinTan, 0.25); // tattoo line
    p.rect(cx - 9, 26, 3, 3, P.stripe, 0.6); // anchor tattoo
    // Neck, head, stubble, brow, eyes, ear with gold ring.
    p.rect(cx - 3, 11, 7, 5, P.skinTan, (x) => cyl(x, cx - 3, 7, 0.45));
    p.ellipse(cx, 6, 6, 6, P.skinTan, (x, y) => cyl(x, cx - 6, 12, 0.55) + (6 - y) * 0.02);
    p.rect(cx - 5, 8, 11, 4, P.skinTan, (x) => cyl(x, cx - 5, 11, 0.35, 0.2));
    p.set(cx - 2, 1, P.skinTan, 1); p.set(cx - 1, 1, P.skinTan, 1); // shine on the scalp
    p.rect(cx - 4, 4, 3, 1, P.hair, 0.2); p.rect(cx + 2, 4, 3, 1, P.hair, 0.2);
    if (!blink) { p.set(cx - 3, 6, P.dark, 0); p.set(cx + 3, 6, P.dark, 0); }
    else { p.rect(cx - 4, 6, 2, 1, P.skinTan, 0.2); p.rect(cx + 2, 6, 2, 1, P.skinTan, 0.2); }
    p.rect(cx, 6, 1, 3, P.skinTan, 0.85);
    if (talk) p.rect(cx - 1, 10, 3, 2, P.dark, 0);
    else p.rect(cx - 2, 10, 5, 1, P.skinTan, 0.1);
    p.rect(cx - 7, 5, 2, 3, P.skinTan, 0.35);
    p.set(cx - 7, 8, P.gold, 1);
  }));
  const a = new Actor('doorman', x, y, sprite_, { textColor: '#f39c5a', height: H });
  a.facing = 'down';
  return a;
}

/**
 * Mère Trognon, who runs the tavern. Only her upper body exists: she is
 * placed so that her sprite ends exactly at the top of the counter.
 */
export function createBarkeep(x: number, y: number): Actor {
  const W = 26, H = 34;
  const sprite_ = cached((talk, blink) => sprite(W, H, (p) => {
    const cx = 13;
    // Dress, shawl, apron, rolled sleeves.
    p.rect(cx - 8, 17, 16, 17, P.dress, (x) => cyl(x, cx - 8, 16, 0.5));
    p.rect(cx - 5, 21, 10, 13, P.apron, (x) => cyl(x, cx - 5, 10, 0.55));
    p.rect(cx - 5, 21, 10, 1, P.apron, 0.95);
    p.rect(cx - 12, 18, 4, 9, P.dress, (x) => cyl(x, cx - 12, 4, 0.5));
    p.rect(cx + 8, 18, 4, 9, P.dress, (x) => cyl(x, cx + 8, 4, 0.4));
    p.rect(cx - 12, 27, 4, 5, P.skinPale, (x) => cyl(x, cx - 12, 4, 0.55));
    p.rect(cx + 8, 27, 4, 5, P.skinPale, (x) => cyl(x, cx + 8, 4, 0.45));
    p.rect(cx - 8, 16, 16, 3, P.red, (x) => cyl(x, cx - 8, 16, 0.5)); // shawl
    // Neck and round face.
    p.rect(cx - 2, 14, 4, 3, P.skinPale, 0.4);
    p.ellipse(cx, 9, 6, 6, P.skinPale, (x) => cyl(x, cx - 6, 12, 0.6, 0.35));
    // Grey hair in a bun.
    p.ellipse(cx, 1, 3, 2, P.grey, (x) => cyl(x, cx - 3, 6, 0.6));
    p.rect(cx - 6, 3, 12, 3, P.grey, (x) => cyl(x, cx - 6, 12, 0.6));
    p.rect(cx - 7, 5, 2, 6, P.grey, 0.45); p.rect(cx + 5, 5, 2, 6, P.grey, 0.4);
    // Face: eyes, rosy cheeks, mouth, a beauty mark.
    if (!blink) { p.set(cx - 3, 8, P.dark, 0); p.set(cx + 2, 8, P.dark, 0); }
    else { p.rect(cx - 4, 8, 2, 1, P.skinPale, 0.2); p.rect(cx + 2, 8, 2, 1, P.skinPale, 0.2); }
    p.rect(cx - 4, 7, 2, 1, P.grey, 0.3); p.rect(cx + 2, 7, 2, 1, P.grey, 0.3);
    p.rect(cx - 5, 10, 2, 1, P.red, 2); p.rect(cx + 3, 10, 2, 1, P.red, 2);
    p.set(cx, 9, P.skinPale, 0.95); p.set(cx, 10, P.skinPale, 0.35);
    if (talk) p.rect(cx - 1, 12, 3, 2, P.dark, 0);
    else p.rect(cx - 1, 12, 3, 1, P.red, 0.5);
    p.set(cx + 3, 11, P.hair, 0);
  }));
  const a = new Actor('barkeep', x, y, sprite_, { textColor: '#8fe08a', height: H });
  a.facing = 'down';
  return a;
}
