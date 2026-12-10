/**
 * Fullscreen button (top-right corner) and "F" key.
 *
 * Uses the Fullscreen API where it exists (desktop, Android, iPad), then
 * tries to lock the screen in landscape. iPhone Safari has no Fullscreen API
 * for pages: there the button explains how to add the game to the home
 * screen, which opens it without browser bars (see the web manifest).
 */

type FsDoc = Document & {
  webkitFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type FsEl = HTMLElement & { webkitRequestFullscreen?: (opts?: unknown) => Promise<void> | void };

const doc = document as FsDoc;

const ICON_ENTER = '<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="currentColor" d="M1 1h5v2H3v3H1zM10 1h5v5h-2V3h-3zM1 10h2v3h3v2H1zM13 10h2v5h-5v-2h3z"/></svg>';
const ICON_EXIT = '<svg viewBox="0 0 16 16" width="20" height="20" shape-rendering="crispEdges"><path fill="currentColor" d="M4 1h2v5H1V4h3zM10 1h2v3h3v2h-5zM1 10h5v5H4v-3H1zM10 10h5v2h-3v3h-2z"/></svg>';

export const isFullscreen = (): boolean => !!(doc.fullscreenElement ?? doc.webkitFullscreenElement);

/** Already running without browser chrome (home-screen app). */
const standalone = (): boolean =>
  matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

const apiAvailable = (): boolean => !!(doc.fullscreenEnabled || doc.webkitFullscreenEnabled);

export async function toggleFullscreen(): Promise<void> {
  try {
    if (isFullscreen()) {
      await (doc.exitFullscreen ? doc.exitFullscreen() : doc.webkitExitFullscreen?.());
      return;
    }
    const el = document.documentElement as FsEl;
    if (el.requestFullscreen) await el.requestFullscreen({ navigationUI: 'hide' });
    else await el.webkitRequestFullscreen?.();
    // Android Chrome allows this only in fullscreen; elsewhere it just fails.
    const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> };
    await o?.lock?.('landscape').catch(() => {});
  } catch {
    /* refused (no user gesture, iframe without permission...): stay windowed */
  }
}

let tip: HTMLElement | null = null;

function showHomeScreenTip(): void {
  if (tip) { tip.remove(); tip = null; return; }
  tip = document.createElement('div');
  tip.className = 'fs-tip';
  tip.innerHTML =
    '<p>Pour jouer en plein écran sur iPhone :</p>' +
    '<p>touchez <b>Partager</b> puis <b>« Sur l\'écran d\'accueil »</b>, ' +
    'et lancez le jeu depuis sa nouvelle icône.</p><p class="fs-ok">OK</p>';
  tip.addEventListener('click', () => { tip?.remove(); tip = null; });
  document.body.append(tip);
}

export function setupFullscreen(): void {
  if (standalone()) return; // nothing left to hide
  const api = apiAvailable();
  const btn = document.createElement('button');
  btn.className = 'fs-btn';
  btn.type = 'button';
  const refresh = () => {
    const on = isFullscreen();
    btn.innerHTML = on ? ICON_EXIT : ICON_ENTER;
    btn.title = on ? 'Quitter le plein écran (F)' : 'Plein écran (F)';
    btn.setAttribute('aria-label', btn.title);
  };
  refresh();
  btn.addEventListener('click', () => (api ? void toggleFullscreen() : showHomeScreenTip()));
  // Do not let the game see this tap as a click in the scene.
  btn.addEventListener('pointerdown', (e) => e.stopPropagation());
  document.addEventListener('fullscreenchange', refresh);
  document.addEventListener('webkitfullscreenchange', refresh);
  document.body.append(btn);

  addEventListener('keydown', (e) => {
    if ((e.key === 'f' || e.key === 'F') && !e.ctrlKey && !e.metaKey && !e.altKey && api) void toggleFullscreen();
  });
}
