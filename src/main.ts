import { Game } from './engine/game';
import { startLoop } from './engine/loop';
import { createHero } from './game/hero';
import { ITEMS } from './game/items';
import { dock } from './game/rooms/dock';
import { tavern } from './game/rooms/tavern';

const hero = createHero();
const game = new Game(
  document.getElementById('game') as HTMLCanvasElement,
  hero,
  { dock, tavern },
  ITEMS,
  { room: 'dock', inventory: [], flags: {} },
);
void game.enterRoom('dock', { x: 200, y: 136 }, 'down');
startLoop((dt) => game.update(dt), () => game.render());

// Debug handle for automated play-tests: add ?debug to the URL.
if (new URLSearchParams(location.search).has('debug')) (window as unknown as { game: Game }).game = game;
