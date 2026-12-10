import { Screen, WIDTH } from './engine/screen';
import { startLoop } from './engine/loop';
import { trackPointer } from './engine/input';
import { paintBackground, drawWater } from './placeholder';

const screen = new Screen(document.getElementById('game') as HTMLCanvasElement);
const pointer = trackPointer(screen);
const g = screen.ctx;
const background = paintBackground();

let time = 0;
const ripples: { x: number; y: number; age: number }[] = [];

function update(dt: number): void {
  time += dt;
  for (const c of pointer.clicks) ripples.push({ x: c.x, y: c.y, age: 0 });
  pointer.clicks.length = 0;
  for (const r of ripples) r.age += dt;
  while (ripples.length && ripples[0].age > 0.4) ripples.shift();
}

function render(): void {
  g.drawImage(background, 0, 0);
  drawWater(g, time);

  g.fillStyle = '#ffe9b0';
  g.font = '8px monospace';
  g.textAlign = 'center';
  g.fillText('PROTOTYPE - ETAPE 1', WIDTH / 2, 20);

  g.strokeStyle = '#ffffff';
  for (const r of ripples) {
    const s = Math.round(2 + r.age * 20);
    g.strokeRect(r.x - s + 0.5, r.y - s + 0.5, s * 2, s * 2);
  }
  if (pointer.inside) drawCursor(pointer.x, pointer.y);
}

/** Classic crosshair cursor, blinking between two colours. */
function drawCursor(x: number, y: number): void {
  g.fillStyle = Math.floor(time * 4) % 2 ? '#ffffff' : '#ffd27a';
  g.fillRect(x - 5, y, 4, 1);
  g.fillRect(x + 2, y, 4, 1);
  g.fillRect(x, y - 5, 1, 4);
  g.fillRect(x, y + 2, 1, 4);
}

startLoop(update, render);
