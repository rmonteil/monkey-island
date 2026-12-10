export interface Pt { x: number; y: number }
export type Poly = Pt[];

export const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

export function pointInPoly(p: Pt, poly: Poly): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.y > p.y) !== (b.y > p.y) && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

function closestOnSegment(p: Pt, a: Pt, b: Pt): Pt {
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len)) : 0;
  return { x: a.x + t * dx, y: a.y + t * dy };
}

function distToBoundary(p: Pt, poly: Poly): number {
  let best = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    best = Math.min(best, dist(p, closestOnSegment(p, poly[j], poly[i])));
  }
  return best;
}

const insideOrOn = (p: Pt, poly: Poly) => pointInPoly(p, poly) || distToBoundary(p, poly) < 0.6;

/** Nearest point of the polygon to p (p itself when already inside). */
export function clampToPoly(p: Pt, poly: Poly): Pt {
  if (insideOrOn(p, poly)) return { ...p };
  let best = poly[0], bestD = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const c = closestOnSegment(p, poly[j], poly[i]);
    const d = dist(p, c);
    if (d < bestD) { bestD = d; best = c; }
  }
  return best;
}

const cross = (o: Pt, a: Pt, b: Pt) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);

function properIntersect(a: Pt, b: Pt, c: Pt, d: Pt): boolean {
  const d1 = cross(c, d, a), d2 = cross(c, d, b), d3 = cross(a, b, c), d4 = cross(a, b, d);
  return ((d1 > 1e-9 && d2 < -1e-9) || (d1 < -1e-9 && d2 > 1e-9)) &&
         ((d3 > 1e-9 && d4 < -1e-9) || (d3 < -1e-9 && d4 > 1e-9));
}

function canSee(a: Pt, b: Pt, poly: Poly): boolean {
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    if (properIntersect(a, b, poly[j], poly[i])) return false;
  }
  for (const t of [0.25, 0.5, 0.75]) {
    if (!insideOrOn({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }, poly)) return false;
  }
  return true;
}

/**
 * Shortest path inside a (possibly concave) polygon, using a visibility graph
 * over its reflex vertices. Returns waypoints, excluding the start.
 */
export function findPath(from: Pt, to: Pt, poly: Poly): Pt[] {
  const start = clampToPoly(from, poly);
  const goal = clampToPoly(to, poly);
  if (canSee(start, goal, poly)) return [goal];

  let area = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) area += cross({ x: 0, y: 0 }, poly[j], poly[i]);
  const nodes: Pt[] = [start, goal];
  poly.forEach((v, i) => {
    const prev = poly[(i + poly.length - 1) % poly.length], next = poly[(i + 1) % poly.length];
    if (cross(prev, v, next) * area < 0) nodes.push(v); // reflex vertex
  });

  const n = nodes.length;
  const d = new Array<number>(n).fill(Infinity);
  const prev = new Array<number>(n).fill(-1);
  const done = new Array<boolean>(n).fill(false);
  d[0] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i;
    if (u < 0 || d[u] === Infinity || u === 1) break;
    done[u] = true;
    for (let v = 0; v < n; v++) {
      if (done[v]) continue;
      const nd = d[u] + dist(nodes[u], nodes[v]);
      if (nd < d[v] && canSee(nodes[u], nodes[v], poly)) { d[v] = nd; prev[v] = u; }
    }
  }
  if (prev[1] < 0) return [goal];
  const path: Pt[] = [];
  for (let v = 1; v > 0; v = prev[v]) path.unshift(nodes[v]);
  return path;
}
