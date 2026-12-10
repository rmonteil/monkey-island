import { Game, type GameState } from './engine/game';
import { startLoop } from './engine/loop';
import { createHero, setHeroHat } from './game/hero';
import { ITEMS } from './game/items';
import { dock } from './game/rooms/dock';
import { tavern } from './game/rooms/tavern';

const SAVE_KEY = 'sardine-save-v1';
interface Save { state: GameState; hero: { x: number; y: number } }

function loadSave(): Save | null {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) ?? 'null') as Save | null;
    return s && s.state && s.state.room ? s : null;
  } catch { return null; }
}

const save = loadSave();
const hero = createHero();
const state: GameState = save?.state ?? { room: 'dock', inventory: [], flags: {} };
// The gull's departure time is relative to the old session's clock.
if (state.flags.gullLeftAt !== undefined) state.flags.gullLeftAt = -100;
setHeroHat(!!state.flags.hatWorn);

const game = new Game(document.getElementById('game') as HTMLCanvasElement, hero, { dock, tavern }, ITEMS, state);
game.onSave = (s, h) => localStorage.setItem(SAVE_KEY, JSON.stringify({ state: s, hero: h }));

addEventListener('keydown', (e) => {
  if ((e.key === 'n' || e.key === 'N') && game.onTitle) {
    localStorage.removeItem(SAVE_KEY);
    location.reload();
  }
});

startLoop((dt) => game.update(dt), () => game.render());

void (async () => {
  game.onTitle = true;
  await game.showCard([
    'La Sardine Borgne',
    '',
    'Une aventure de Gaspard Lacrevette',
    '',
    save ? 'Cliquer pour reprendre la partie' : 'Cliquer pour commencer',
    save ? '(N : nouvelle partie)' : '',
    '',
    'Clic droit : action par défaut   M : son   . : passer',
  ]);
  game.onTitle = false;
  const at = save?.hero ?? { x: 200, y: 136 };
  await game.enterRoom(state.room, at, 'down');
  game.prewarm();
})();

// Debug handle for automated play-tests: add ?debug to the URL.
if (new URLSearchParams(location.search).has('debug')) (window as unknown as { game: Game }).game = game;
