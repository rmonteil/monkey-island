import type { Item } from '../engine/types';

function px(g: CanvasRenderingContext2D, col: string, x: number, y: number, w = 1, h = 1) {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
}

export const ITEMS: Record<string, Item> = {
  rope: {
    id: 'rope',
    name: 'corde',
    icon: (g) => {
      // A coil of rope.
      for (let i = 0; i < 3; i++) {
        px(g, '#c9a15a', 8 + i * 2, 4 + i, 16 - i * 4, 1);
        px(g, '#c9a15a', 8 + i * 2, 14 - i, 16 - i * 4, 1);
        px(g, '#c9a15a', 7 + i * 2, 5 + i, 1, 9 - i * 2);
        px(g, '#c9a15a', 24 - i * 2, 5 + i, 1, 9 - i * 2);
      }
      px(g, '#8a6a32', 24, 13, 5, 1);
      px(g, '#8a6a32', 28, 14, 1, 3);
    },
    verbs: {
      look: (g) => g.say('Une bonne vieille corde de chanvre. Ça sert toujours.'),
    },
  },
  coin: {
    id: 'coin',
    name: 'pièce de huit',
    icon: (g) => {
      px(g, '#b8892a', 11, 3, 10, 12);
      px(g, '#b8892a', 10, 5, 12, 8);
      px(g, '#f3cf5a', 12, 4, 8, 10);
      px(g, '#f3cf5a', 11, 6, 10, 6);
      px(g, '#b8892a', 15, 6, 2, 6);
    },
    verbs: {
      look: (g) => g.say("Une pièce de huit. Enfin, d'après le vendeur. Elle a l'air de valoir plutôt sept."),
    },
  },
};
