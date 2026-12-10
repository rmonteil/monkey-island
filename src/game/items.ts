import type { Item } from '../engine/types';
import { setHeroHat } from './hero';

function px(g: CanvasRenderingContext2D, col: string, x: number, y: number, w = 1, h = 1) {
  g.fillStyle = col;
  g.fillRect(x, y, w, h);
}

export const ITEMS: Record<string, Item> = {
  rope: {
    id: 'rope',
    name: 'corde',
    icon: (g) => {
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
  herring: {
    id: 'herring',
    name: 'hareng saur',
    icon: (g) => {
      px(g, '#8a7a5a', 6, 7, 18, 5);
      px(g, '#a8956a', 8, 6, 14, 2);
      px(g, '#6a5a3a', 24, 5, 4, 3);
      px(g, '#6a5a3a', 24, 11, 4, 3);
      px(g, '#1a1010', 9, 8, 1, 1);
      px(g, '#6a5a3a', 12, 11, 10, 1);
    },
    verbs: {
      look: (g) => g.say("Un hareng saur. Il est mort de vieillesse, et ça se sent."),
      use: (g) => g.say("Le manger ? Il m'a l'air plus vieux que moi."),
    },
  },
  hat: {
    id: 'hat',
    name: 'tricorne',
    icon: (g) => {
      px(g, '#1e1620', 9, 4, 14, 7);
      px(g, '#1e1620', 4, 10, 24, 4);
      px(g, '#1e1620', 3, 8, 3, 3);
      px(g, '#1e1620', 26, 8, 3, 3);
      px(g, '#d4a83a', 4, 13, 24, 1);
      px(g, '#e8e8f0', 14, 6, 3, 2); // a stray feather
    },
    verbs: {
      look: (g) => g.say('Un authentique tricorne de pirate. Avec une plume de mouette en bonus.'),
      use: async (g) => {
        g.removeItem('hat');
        g.flags.hatWorn = true;
        setHeroHat(true);
        await g.say("Voilà. J'ai l'air terriblement menaçant.");
      },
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
      look: (g) => g.say("Une pièce de huit. Enfin, d'après la gravure. Elle a l'air de valoir plutôt sept."),
    },
  },
  grog: {
    id: 'grog',
    name: 'chope de grog',
    icon: (g) => {
      px(g, '#8a8a96', 10, 3, 12, 13);
      px(g, '#b0b0bc', 11, 4, 10, 11);
      px(g, '#7ad04a', 11, 4, 10, 2);
      px(g, '#8a8a96', 22, 6, 4, 2);
      px(g, '#8a8a96', 24, 6, 2, 7);
      px(g, '#8a8a96', 22, 11, 4, 2);
    },
    verbs: {
      look: (g) => g.say("Du grog. Ça fume légèrement. La chope a l'air de fondre un peu."),
      use: async (g) => {
        g.removeItem('grog');
        await g.say('Bon. À la santé de ma future carrière.');
        await g.wait(500);
        await g.say('...');
        await g.say("C'est... délicieusement corrosif.");
        await g.showCard([
          'Fin du prototype',
          '',
          'Gaspard Lacrevette a fait ses premiers pas de pirate.',
          'La suite au prochain épisode !',
          '',
          '(cliquer pour continuer)',
        ]);
      },
    },
  },
};
