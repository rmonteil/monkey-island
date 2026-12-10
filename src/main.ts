import { Game, type GameState } from './engine/game';
import { startLoop } from './engine/loop';
import { duel } from './engine/duel';
import { createHero } from './game/hero';
import { ITEMS } from './game/items';
import { LEVELS } from './game/levels';
import { audio } from './engine/audio';
import { drawTitle } from './game/art/title';
import { TITLE_THEME } from './game/music-story';

/** Autosave of the game in progress. */
const SAVE_KEY = 'sardine-save-v1';
/** State at the start of every chapter reached, for "Chapitres" in the menu. */
const CHAPTERS_KEY = 'sardine-chapters-v1';
interface Save { state: GameState; hero: { x: number; y: number } }

function read<T>(key: string): T | null {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') as T | null; } catch { return null; }
}

let save = read<Save>(SAVE_KEY);
if (!save?.state?.room) save = null;
const chapters = read<Record<string, GameState>>(CHAPTERS_KEY) ?? {};

const hero = createHero();
const fresh = (): GameState => ({ room: LEVELS[0].start.room, level: LEVELS[0].id, inventory: [], flags: {}, known: [] });
const game = new Game(document.getElementById('game') as HTMLCanvasElement, hero, LEVELS, ITEMS, save?.state ?? fresh());
game.onSave = (s, h) => localStorage.setItem(SAVE_KEY, JSON.stringify({ state: s, hero: h }));
game.onCheckpoint = (id, s) => {
  chapters[id] = s;
  localStorage.setItem(CHAPTERS_KEY, JSON.stringify(chapters));
};
game.onFinish = async () => {
  localStorage.removeItem(SAVE_KEY);
  await game.showCard(['Merci d\'avoir joué !', '', 'La Sardine Borgne', 'Une aventure de Gaspard Lacrevette', '', '(cliquer pour revenir au menu)']);
  location.reload();
};

startLoop((dt) => game.update(dt), () => game.render());


async function titleMenu(): Promise<void> {
  game.backdrop = drawTitle;
  audio.play(TITLE_THEME);
  // A first click unlocks the sound (browser rule), so the theme plays under the menu.
  await game.menu([], ['Cliquer pour commencer']);
  for (;;) {
    game.backdrop = drawTitle;
    const reached = LEVELS.filter((l) => chapters[l.id]);
    const options: [string, () => Promise<void>][] = [];
    if (save) {
      const s = save;
      options.push(['Reprendre la partie', async () => {
        // The gull's departure time is relative to the old session's clock.
        if (s.state.flags.gullLeftAt !== undefined) s.state.flags.gullLeftAt = -100;
        game.state = s.state;
        game.level.setup?.(game.state);
        await game.enterRoom(s.state.room, s.hero, 'down');
        game.prewarm();
      }]);
    }
    options.push(['Nouvelle partie', async () => {
      game.state = fresh();
      await game.startLevel(LEVELS[0].id);
    }]);
    if (reached.length > 1) options.push(['Chapitres', async () => {
      const i = await game.menu(['Chapitres'], [...reached.map((l, k) => `${k + 1}. ${l.title}`), 'Retour']);
      if (i >= reached.length) throw BACK;
      game.backdrop = null;
      await game.startLevel(reached[i].id, chapters[reached[i].id]);
    }]);
    const i = await game.menu([], options.map((o) => o[0]));
    try {
      if (options[i][0] !== 'Chapitres') game.backdrop = null;
      return await options[i][1]();
    } catch (e) { if (e !== BACK) throw e; }
  }
}
const BACK = Symbol('back');

void titleMenu();

// Debug handle for automated play-tests: add ?debug to the URL.
if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { game, duel });
