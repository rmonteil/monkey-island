import { setupFullscreen } from './fullscreen';

/** Native resolution, in the spirit of early-90s VGA adventure games. */
export const WIDTH = 320;
export const HEIGHT = 200;

/** Largest integer prescale; beyond it the browser's smooth upscale is invisible anyway. */
const MAX_PRESCALE = 6;

/**
 * The game draws into a fixed 320x200 offscreen canvas. Each frame present()
 * copies it with nearest-neighbour onto the visible canvas at an integer
 * factor k (just above the size it will be shown at), and the browser then
 * resamples that smoothly to fill the screen ("sharp bilinear"): pixels stay
 * square and crisp at any fractional size, with no uneven 3/4-pixel columns
 * that would make dithering shimmer.
 */
export class Screen {
  /** The visible canvas (receives pointer events). */
  readonly canvas: HTMLCanvasElement;
  /** Drawing context of the 320x200 frame. */
  readonly ctx: CanvasRenderingContext2D;
  /** CSS pixels per game pixel. */
  scale = 1;
  private readonly frame: HTMLCanvasElement;
  private readonly out: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.frame = document.createElement('canvas');
    this.frame.width = WIDTH;
    this.frame.height = HEIGHT;
    const ctx = this.frame.getContext('2d', { alpha: false });
    const out = canvas.getContext('2d', { alpha: false });
    if (!ctx || !out) throw new Error('Canvas 2D indisponible');
    ctx.imageSmoothingEnabled = false;
    this.ctx = ctx;
    this.out = out;
    this.resize();
    addEventListener('resize', () => this.resize());
    // Rotating a phone does not always fire 'resize' at the final size.
    screen.orientation?.addEventListener?.('change', () => setTimeout(() => this.resize(), 100));
    visualViewport?.addEventListener('resize', () => this.resize());
    setupFullscreen();
  }

  private resize(): void {
    const vw = visualViewport?.width ?? innerWidth;
    const vh = visualViewport?.height ?? innerHeight;
    const fit = Math.min(vw / WIDTH, vh / HEIGHT);
    const dpr = devicePixelRatio || 1;
    // Exact integer fit (in device pixels) when it is within 3%: no resampling at all.
    const devFit = fit * dpr;
    const snapped = Math.floor(devFit) >= 1 && devFit - Math.floor(devFit) < devFit * 0.03 ? Math.floor(devFit) : devFit;
    this.scale = snapped / dpr;
    const k = Math.max(1, Math.min(MAX_PRESCALE, Math.ceil(snapped - 1e-6)));
    if (this.canvas.width !== WIDTH * k) {
      this.canvas.width = WIDTH * k;
      this.canvas.height = HEIGHT * k;
      this.out.imageSmoothingEnabled = false;
    }
    // Integer display size in device pixels: smooth downscale only when needed.
    this.canvas.style.imageRendering = snapped === k ? 'pixelated' : 'auto';
    this.canvas.style.width = `${(WIDTH * this.scale).toFixed(3)}px`;
    this.canvas.style.height = `${(HEIGHT * this.scale).toFixed(3)}px`;
  }

  /** Copy the finished frame to the visible canvas. */
  present(): void {
    this.out.drawImage(this.frame, 0, 0, this.canvas.width, this.canvas.height);
  }

  /** Convert a pointer event to game coordinates. */
  toGame(e: { clientX: number; clientY: number }): { x: number; y: number } {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(WIDTH - 1, Math.floor(((e.clientX - r.left) / r.width) * WIDTH))),
      y: Math.max(0, Math.min(HEIGHT - 1, Math.floor(((e.clientY - r.top) / r.height) * HEIGHT))),
    };
  }
}
