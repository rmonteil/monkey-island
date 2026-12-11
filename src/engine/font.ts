import { GLYPHS } from './fontdata';

export const LINE_HEIGHT = 10;
const ROWS = 9;
const FALLBACK: Record<string, string> = {
  'É': 'E', 'È': 'E', 'Ê': 'E', 'À': 'A', 'Â': 'A', 'Ç': 'C', 'Ô': 'O', 'Î': 'I', 'Ù': 'U',
  'ü': 'u', '’': "'", '‘': "'", '—': '-', '–': '-', ' ': ' ',
};

/** Capitals have no room for accents in the 9-row sheet: draw them above the letter. */
const ACUTE = [[0, -2], [1, -3]], GRAVE = [[0, -3], [1, -2]], CIRC = [[-1, -2], [0, -3], [1, -2]];
const ACCENTS: Record<string, number[][]> = { 'É': ACUTE, 'È': GRAVE, 'Ê': CIRC, 'À': GRAVE, 'Â': CIRC, 'Î': CIRC, 'Ô': CIRC, 'Ù': GRAVE };

interface Glyph { w: number; sx: number }

/**
 * Variable-width bitmap font. Glyphs live in one white sprite sheet; tinted
 * copies are made once per colour and cached, so drawing is just drawImage.
 */
class BitmapFont {
  private glyphs = new Map<string, Glyph>();
  private sheet: HTMLCanvasElement;
  private tinted = new Map<string, HTMLCanvasElement>();

  constructor() {
    let sx = 0;
    for (const [ch, w] of GLYPHS) {
      this.glyphs.set(ch, { w, sx });
      sx += w + 1;
    }
    this.sheet = document.createElement('canvas');
    this.sheet.width = sx;
    this.sheet.height = ROWS;
    const g = this.sheet.getContext('2d')!;
    g.fillStyle = '#fff';
    for (const [ch, w, rows] of GLYPHS) {
      const { sx: ox } = this.glyphs.get(ch)!;
      rows.forEach((bits, y) => {
        for (let x = 0; x < w; x++) if (bits & (1 << x)) g.fillRect(ox + x, y, 1, 1);
      });
    }
  }

  private glyph(ch: string): Glyph {
    return this.glyphs.get(ch) ?? this.glyphs.get(FALLBACK[ch]) ?? this.glyphs.get('?')!;
  }

  measure(text: string): number {
    let w = 0;
    for (const ch of text) w += this.glyph(ch).w + 1;
    return Math.max(0, w - 1);
  }

  private sheetFor(color: string): HTMLCanvasElement {
    let c = this.tinted.get(color);
    if (!c) {
      c = document.createElement('canvas');
      c.width = this.sheet.width;
      c.height = ROWS;
      const g = c.getContext('2d')!;
      g.drawImage(this.sheet, 0, 0);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = color;
      g.fillRect(0, 0, c.width, ROWS);
      this.tinted.set(color, c);
    }
    return c;
  }

  draw(
    g: CanvasRenderingContext2D, text: string, x: number, y: number, color: string,
    opts: { align?: 'left' | 'center'; outline?: string } = {},
  ): void {
    if (opts.align === 'center') x -= Math.floor(this.measure(text) / 2);
    x = Math.round(x);
    y = Math.round(y);
    if (opts.outline) {
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) {
        this.blit(g, text, x + dx, y + dy, opts.outline);
      }
    }
    this.blit(g, text, x, y, color);
  }

  private blit(g: CanvasRenderingContext2D, text: string, x: number, y: number, color: string): void {
    const sheet = this.sheetFor(color);
    for (const ch of text) {
      const gl = this.glyph(ch);
      if (ch !== ' ') g.drawImage(sheet, gl.sx, 0, gl.w, ROWS, x, y, gl.w, ROWS);
      const acc = ACCENTS[ch];
      if (acc) {
        g.fillStyle = color;
        const m = Math.floor((gl.w - 1) / 2);
        for (const [dx, dy] of acc) g.fillRect(x + m + dx, y + dy, 1, 1);
      }
      x += gl.w + 1;
    }
  }

  /** Greedy word wrap to a maximum pixel width. */
  wrap(text: string, maxWidth: number): string[] {
    const lines: string[] = [];
    for (const para of text.split('\n')) {
      let line = '';
      for (const word of para.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (line && this.measure(next) > maxWidth) {
          lines.push(line);
          line = word;
        } else line = next;
      }
      lines.push(line);
    }
    return lines;
  }
}

export const font = new BitmapFont();
