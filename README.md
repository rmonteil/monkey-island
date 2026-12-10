# La Sardine Borgne

Prototype de jeu d'aventure point and click dans le navigateur, dans l'esprit des jeux de pirates humoristiques des années 1990 (univers, personnages et graphismes originaux).

**Jouer : https://rmonteil.github.io/monkey-island/**

## Commandes

- Clic sur un verbe puis sur un objet : « Prendre corde », « Utiliser corde avec… ».
- Clic droit : action par défaut (le verbe affiché en blanc).
- `.` ou `Échap` : passer une réplique. `M` : couper le son. `N` sur l'écran titre : nouvelle partie.
- La partie est sauvegardée automatiquement dans le navigateur.

## Technique

- TypeScript + Vite, aucune dépendance à l'exécution, rendu Canvas 2D en 320×200 agrandi en pixels nets.
- Décors générés par code avec `src/engine/light.ts` : hauteur par pixel, normales, lumières colorées, occlusion ambiante, tramage ordonné.
- Musique et bruitages synthétisés en Web Audio (`src/engine/audio.ts`).
- Déployé sur GitHub Pages à chaque push sur `main`.

```sh
npm install
npm run dev      # serveur local
npm run build    # vérification des types + build dans dist/
```

`?debug` dans l'URL expose `window.game` pour les tests automatisés.
