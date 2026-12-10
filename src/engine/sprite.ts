/**
 * Build a sprite canvas from rows of palette characters ('.' = transparent).
 * Handy for hand-authored pixel art kept as text in the source.
 */
export function pixelArt(rows: string[], palette: Record<string, string>, flip = false): HTMLCanvasElement {
  const w = Math.max(...rows.map((r) => r.length));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = rows.length;
  const g = c.getContext('2d')!;
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const col = palette[row[x]];
      if (!col) continue;
      g.fillStyle = col;
      g.fillRect(flip ? w - 1 - x : x, y, 1, 1);
    }
  });
  return c;
}

/** Paint into a fresh canvas once, for caching procedural art. */
export function paintCanvas(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  paint(g);
  return c;
}

export function flipped(src: HTMLCanvasElement): HTMLCanvasElement {
  return paintCanvas(src.width, src.height, (g) => {
    g.scale(-1, 1);
    g.drawImage(src, -src.width, 0);
  });
}
