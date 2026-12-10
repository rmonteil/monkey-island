import type { Env } from './figure';
import type { RGB } from './light';

export interface PointLight { x: number; y: number; z: number; color: RGB; radius: number }

/** Build the light environment around an actor from a room's light sources. */
export function envFrom(x: number, y: number, ambient: RGB, dirs: Env['lights'], points: PointLight[], height = 26): Env {
  const cy = y - height;
  const lights = [...dirs];
  for (const L of points) {
    const vx = L.x - x, vy = L.y - cy, vz = L.z + 8;
    const d = Math.hypot(vx, vy, vz);
    const att = Math.max(0, 1 - d / L.radius) ** 1.5;
    if (att < 0.02) continue;
    lights.push({ dir: [vx / d, vy / d, vz / d], color: [L.color[0] * att, L.color[1] * att, L.color[2] * att] });
  }
  return { ambient, lights };
}
