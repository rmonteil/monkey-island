import type { Item } from '../engine/types';
import { setHeroHat } from './hero';
import { ICONS } from './art/icons';
import { STORY_ICONS } from './art/story-icons';
import { lucienWakes } from './rooms/tavern';

import { STORY_ITEMS } from './items-story';

export const ITEMS: Record<string, Item> = {
  ...STORY_ITEMS,
  rope: {
    id: 'rope',
    name: 'corde',
    icon: ICONS.rope,
    verbs: {
      look: (g) => g.say('Une bonne vieille corde de chanvre. Ça sert toujours.'),
    },
  },
  herring: {
    id: 'herring',
    name: 'hareng saur',
    icon: ICONS.herring,
    verbs: {
      look: (g) => g.say("Un hareng saur. Il est mort de vieillesse, et ça se sent."),
      use: (g) => g.say("Le manger ? Il m'a l'air plus vieux que moi."),
    },
  },
  hat: {
    id: 'hat',
    name: 'tricorne',
    icon: ICONS.hat,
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
    icon: ICONS.coin,
    verbs: {
      look: (g) => g.say("Une pièce de huit. Enfin, d'après la gravure. Elle a l'air de valoir plutôt sept."),
    },
  },
  grog: {
    id: 'grog',
    name: 'chope de grog',
    icon: ICONS.grog,
    verbs: {
      look: (g) => g.say("Du grog. Ça fume légèrement. La chope a l'air de fondre un peu."),
      use: async (g) => {
        g.removeItem('grog');
        await g.say('Bon. À la santé de ma future carrière.');
        g.sfx('glug');
        await g.wait(900);
        await g.say('...');
        await g.say("C'est... délicieusement corrosif.");
        await lucienWakes(g);
      },
    },
  },
  ardoise: {
    id: 'ardoise',
    name: 'ardoise',
    icon: STORY_ICONS.ardoise,
    verbs: {
      look: async (g) => {
        await g.say("Une ardoise couverte de dettes. « Barbe-Grise : 3 tournées. Depuis 10 ans. Intérêts : beaucoup. »");
        if (g.flags.treasure) {
          await g.say('Tiens, il y a une ligne au dos. « Hortense (pirate) : 47 grogs. Jamais payés. »');
          g.flags.slateBack = true;
        }
      },
    },
  },
  titre: {
    id: 'titre',
    name: 'titre de propriété',
    icon: STORY_ICONS.titre,
    verbs: {
      look: (g) => g.say("Le titre de propriété de la Vieille Godasse. Il y a une tache de grog en forme d'Afrique."),
      open: (g) => g.say("« La Vieille Godasse, trois-mâts, état : flotte (parfois). »"),
    },
  },
};
