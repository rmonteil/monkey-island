import type { Item } from '../engine/types';
import { STORY_ICONS } from './art/story-icons';
import { wearBoots } from './rooms/ch2/chantier';
import { ripostesKnown } from '../engine/duel';
import { font } from '../engine/font';
import type { Game } from '../engine/game';

/** Show the notebook: every riposte the hero knows, on a card. */
async function readNotebook(g: Game): Promise<void> {
  const known = ripostesKnown(g);
  if (!known.length) return g.say('Des pages arrachées, des taches d\'encre. Rien que je sache par cœur.');
  const lines = ['Carnet de ripostes', ''];
  for (const r of known) lines.push(...font.wrap(`${r.id.slice(1)}. ${r.text}`, 300));
  lines.push('', `${known.length} riposte${known.length > 1 ? 's' : ''} sur 8`);
  await g.showCard(lines);
}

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
  soupe: {
    id: 'soupe', name: 'bol de soupe', icon: STORY_ICONS.soupe,
    verbs: {
      look: (g) => g.say("La soupe de Firmin. Le bol commence à fondre. C'est bon signe, ou très mauvais."),
      use: (g) => g.say('La manger ? Je préfère garder mon estomac pour plus tard.'),
    },
  },
  burette: {
    id: 'burette', name: 'burette d\'huile', icon: STORY_ICONS.burette,
    verbs: { look: (g) => g.say("La burette de Gertrude. Ça glisse, ça huile, ça dégrippe.") },
  },
  epee: {
    id: 'epee', name: 'épée', icon: STORY_ICONS.epee,
    verbs: {
      look: (g) => g.say("L'épée de Maître Pointevers. Gravé sur la lame : « Pointe d'abord, rime ensuite. »"),
      use: (g) => g.say('Je ne vais pas me battre contre le vide. Octave le fait très bien sans moi.'),
    },
  },
  affiche: {
    id: 'affiche', name: 'affiche', icon: STORY_ICONS.affiche,
    verbs: { look: (g) => g.say('« Le Cid... en vers et contre tous ». Grande, solide, parfaite pour emballer du poisson.') },
  },
  carnet: {
    id: 'carnet', name: 'carnet de ripostes', icon: STORY_ICONS.carnet,
    verbs: { look: readNotebook, open: readNotebook, use: readNotebook },
  },
  perroquet: {
    id: 'perroquet', name: 'Alexandrin', icon: STORY_ICONS.perroquet,
    verbs: {
      look: (g) => g.say('Alexandrin, perché sur mon épaule. Il compte les syllabes de tout ce que je dis.'),
      talk: (g) => g.say('Il me répond en douze pieds. Je ne comprends que la moitié. Six pieds, donc.'),
    },
  },
  cleFort: {
    id: 'cleFort', name: 'clé du fort', icon: STORY_ICONS.cleFort,
    verbs: { look: (g) => g.say("La clé de Fort-Paperasse. L'anneau est un anneau de classeur. Évidemment.") },
  },
};
