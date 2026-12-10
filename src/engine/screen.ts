/** Native resolution, in the spirit of early-90s VGA adventure games. */
export const WIDTH = 320;
export const HEIGHT = 200;

/**
 * A fixed low-resolution canvas scaled up to the window by an integer factor
 * (falls back to fractional on tiny screens), so pixels stay crisp.
 */
export class Screen {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  scale = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas 2D indisponible');
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;
    this.resize();
    addEventListener('resize', () => this.resize());
  }

  private resize(): void {
    const fit = Math.min(innerWidth / WIDTH, innerHeight / HEIGHT);
    this.scale = fit >= 1 ? Math.floor(fit) : fit;
    this.canvas.style.width = `${WIDTH * this.scale}px`;
    this.canvas.style.height = `${HEIGHT * this.scale}px`;
  }

  /** Convert a pointer event to game coordinates. */
  toGame(e: { clientX: number; clientY: number }): { x: number; y: number } {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: Math.floor(((e.clientX - r.left) / r.width) * WIDTH),
      y: Math.floor(((e.clientY - r.top) / r.height) * HEIGHT),
    };
  }
}
