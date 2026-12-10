import { Painter, type Ramp } from '../../engine/paint';

/** Character ramps (dark → light). */
export const P = {
  skin: ['#3a1c14', '#6a3624', '#9a5638', '#c47a52', '#e0a074', '#f4c49a'],
  skinPale: ['#4a2a24', '#7a4a3c', '#aa7058', '#d09878', '#ecbc98', '#fcdcbc'],
  skinTan: ['#2a140c', '#4e2614', '#74401e', '#985a2c', '#b8763e', '#d49456'],
  hair: ['#100806', '#22120a', '#3a2012', '#54301a'],
  grey: ['#3a3640', '#5e5a66', '#8a8692', '#b4b0ba', '#dcd8e0'],
  shirt: ['#3e3e52', '#6a6a80', '#9c9cae', '#cac8d0', '#eeeae6'],
  stripe: ['#0c1230', '#16224e', '#243676', '#364ca0'],
  pants: ['#0a0a18', '#16182e', '#222648', '#323862', '#444c7e'],
  leather: ['#120a04', '#28160a', '#422612', '#5e3a1c', '#7a5028'],
  boot: ['#080404', '#180e08', '#2a1a10', '#40281a'],
  bandana: ['#300810', '#5a1220', '#8a1e2e', '#b82e3e', '#e04c52'],
  hat: ['#06040a', '#121018', '#201c28', '#322c3c'],
  gold: ['#4a2e0c', '#8a5e1c', '#c8962e', '#f0cc5c'],
  tank: ['#0e0e14', '#1c1c26', '#2c2c3a', '#3e3e50', '#54546a'],
  dress: ['#0a1a10', '#14301e', '#204a2e', '#2e6440', '#408052'],
  apron: ['#4a463e', '#7a7468', '#aaa496', '#d4cec0', '#f0ece2'],
  white: ['#c8c8d0', '#ffffff'],
  dark: ['#0a0608'],
  red: ['#5a1a1a', '#9a3030', '#d05050'],
} satisfies Record<string, Ramp>;

/** Cylindrical shading across [x0, x0+w), light from the front-left. */
export const cyl = (x: number, x0: number, w: number, base = 0.5, amp = 0.45, peak = 0.35) =>
  base + amp * Math.cos(Math.min(1.4, Math.abs((x + 0.5 - x0) / w - peak) * 2.2));

/** Paint a sprite with the ramp painter, outline it, return a canvas. */
export function sprite(w: number, h: number, draw: (p: Painter) => void, outline: Ramp = ['#140a10']): HTMLCanvasElement {
  const p = new Painter(w, h);
  p.dither = 0.6;
  draw(p);
  p.outline(outline);
  return p.toCanvas();
}

/** Striped marinière torso. */
export function striped(p: Painter, x0: number, y0: number, w: number, h: number, phase = 0): void {
  for (let y = y0; y < y0 + h; y++) {
    const stripe = (y - y0 + phase) % 3 === 2;
    p.rect(x0, y, w, 1, stripe ? P.stripe : P.shirt, (x) => cyl(x, x0, w, stripe ? 0.45 : 0.55));
  }
}
