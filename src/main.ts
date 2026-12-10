import { Game } from './engine/game';
import { startLoop } from './engine/loop';
import { createHero } from './game/hero';
import { ITEMS } from './game/items';
import { dock } from './game/rooms/dock';

const hero = createHero();
const game = new Game(
  document.getElementById('game') as HTMLCanvasElement,
  hero,
  { dock },
  ITEMS,
  { room: 'dock', inventory: [], flags: {} },
);
void game.enterRoom('dock', { x: 60, y: 132 });
startLoop((dt) => game.update(dt), () => game.render());
