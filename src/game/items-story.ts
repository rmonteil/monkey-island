import type { Item } from '../engine/types';
import { STORY_ICONS } from './art/story-icons';
import { wearBoots } from './rooms/ch2/chantier';

/** Items of chapters 2 onwards. */
export const STORY_ITEMS: Record<string, Item> = {
  panneau: {
    id: 'panneau', name: 'panneau « Vous êtes ici »', icon: STORY_ICONS.panneau,
    verbs: { look: (g) => g.say('Un plan avec une flèche. Où qu\'on l\'emporte, on est toujours « ici ». C\'est philosophique.') },
  },
  carteTerre: {
    id: 'carteTerre', name: 'carte de l\'archipel', icon: STORY_ICONS.carteTerre,
    verbs: { look: (g) => g.say("Une carte magnifique. Toutes les îles sont reliées par la terre. C'est faux, mais c'est magnifique.") },
  },
  bottes: {
    id: 'bottes', name: 'bottes de marin', icon: STORY_ICONS.bottes,
    verbs: {
      look: (g) => g.say('Des bottes de marin en caoutchouc jaune. Elles sentent la soupe.'),
      use: wearBoots,
    },
  },
  cleInvisible: {
    id: 'cleInvisible', name: 'clé invisible', icon: STORY_ICONS.cleInvisible,
    verbs: { look: (g) => g.say("Je ne la vois pas. C'est bon signe : c'est bien une clé invisible.") },
  },
  planche: {
    id: 'planche', name: 'planche vermoulue', icon: STORY_ICONS.planche,
    verbs: { look: (g) => g.say("Un morceau de la Vieille Godasse. Il s'effrite rien qu'en le regardant.") },
  },
  permis: {
    id: 'permis', name: 'permis d\'enlèvement', icon: STORY_ICONS.permis,
    verbs: { look: (g) => g.say('« ÉPAVE. Enlèvement autorisé. » Avec un magnifique tampon. Monsieur Cachet avait l\'air heureux.') },
  },
};
