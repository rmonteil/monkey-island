import type { Item } from '../engine/types';
import { STORY_ICONS } from './art/story-icons';
import { wearBoots } from './rooms/ch2/chantier';
import { ripostesKnown } from '../engine/duel';
import { font } from '../engine/font';
import type { Game } from '../engine/game';
import { stampL12 } from './rooms/ch5/guichets';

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
  ticket: {
    id: 'ticket', name: 'ticket n° 9999', icon: STORY_ICONS.ticket,
    verbs: { look: (g) => g.say(`Ticket numéro 9999. L'afficheur en est au ${g.flags.called ?? 12}.`) },
  },
  formulaire: {
    id: 'formulaire', name: 'formulaire vierge', icon: STORY_ICONS.formulaire,
    verbs: {
      look: (g) => g.say('Un formulaire L-12 vierge. « Demande de libération, en trois exemplaires, dont un pour le détenu. »'),
      use: (g) => g.say("Le remplir moi-même ? Je n'ai pas la bonne écriture. Il faut une écriture de guichet."),
    },
  },
  l12: {
    id: 'l12', name: 'formulaire L-12 rempli', icon: STORY_ICONS.l12,
    verbs: { look: (g) => g.say('Le L-12, rempli par Madame Agrafe. Motif : « Peine purgée ». Il manque juste le tampon du chef.') },
    useWith: { tampon: stampWithTampon },
  },
  extrait: {
    id: 'extrait', name: 'extrait du dossier', icon: STORY_ICONS.extrait,
    verbs: { look: (g) => g.say('« Dossier B-G 0001. Peine : dix ans. Fin de peine : hier. Statut : en attente de traitement. »') },
  },
  permisVisite: {
    id: 'permisVisite', name: 'permis de visite', icon: STORY_ICONS.permisVisite,
    verbs: { look: (g) => g.say('Un permis de visite, tamponné en bleu. Valable pour une visite. Ou pour faire encadrer.') },
  },
  attestation: {
    id: 'attestation', name: 'attestation de présence', icon: STORY_ICONS.attestation,
    verbs: { look: (g) => g.say("« Le détenu atteste être présent. » Signé : une empreinte de patte de souris. Très lisible.") },
  },
  manteau: {
    id: 'manteau', name: 'manteau de chef de service', icon: STORY_ICONS.manteau,
    verbs: {
      look: (g) => g.say('Un manteau bleu à épaulettes dorées. Avec ça, on doit pouvoir entrer partout sans ticket.'),
      use: async (g) => {
        g.removeItem('manteau');
        g.flags.chef = true;
        g.sfx('whoosh');
        await g.say("Je l'enfile. Il est un peu grand. Les épaulettes dépassent de chaque côté comme deux petits soleils.");
        await g.say('Me voilà chef de service. Sans réunion.');
      },
    },
  },
  tampon: {
    id: 'tampon', name: 'tampon « APPROUVÉ »', icon: STORY_ICONS.tampon,
    verbs: {
      look: (g) => g.say('Le tampon « APPROUVÉ » du chef de service. Je le garde. On ne sait jamais ce qu\'on aura à approuver.'),
      use: (g) => g.say("Approuver quoi ? Il me faut un document."),
    },
    useWith: { avis: stampWanted },
  },
  boussole: {
    id: 'boussole', name: 'boussole', icon: STORY_ICONS.boussole,
    verbs: { look: (g) => g.say('Elle indique le sud. Toujours. Quoi qu\'on fasse. Elle est cassée.') },
  },
  biscuit: {
    id: 'biscuit', name: 'biscuit de mer', icon: STORY_ICONS.biscuit,
    verbs: {
      look: (g) => g.say("Un biscuit de mer fossile. Il date de l'ancien régime."),
      use: (g) => g.say("Le manger ? J'ai encore toutes mes dents. J'aimerais les garder."),
    },
  },
  or: {
    id: 'or', name: 'sacoche de pièces de huit', icon: STORY_ICONS.or,
    verbs: { look: (g) => g.say('Une sacoche pleine de pièces de huit. De quoi payer trois tournées. Et quarante-sept grogs, peut-être.') },
  },
  avis: {
    id: 'avis', name: 'avis de recherche', icon: STORY_ICONS.avis,
    verbs: { look: (g) => g.say("« RECHERCHÉE : Hortense la Fouine, mousse de Barbe-Grise. Piraterie sans licence. » Un monocle, une perruque en classeur...") },
  },
  avisTampon: {
    id: 'avisTampon', name: 'avis de recherche tamponné', icon: STORY_ICONS.avisTampon,
    verbs: { look: (g) => g.say('L\'avis de recherche d\'Hortense la Fouine. « APPROUVÉ ». Maintenant, c\'est un document officiel.') },
  },

  cleFort: {
    id: 'cleFort', name: 'clé du fort', icon: STORY_ICONS.cleFort,
    verbs: { look: (g) => g.say("La clé de Fort-Paperasse. L'anneau est un anneau de classeur. Évidemment.") },
  },
};

async function stampWithTampon(g: Game): Promise<void> {
  if (g.room.id !== 'guichets') return g.say("Un L-12 se tamponne devant Madame Agrafe, au guichet A. Sinon, ça ne compte pas.");
  await stampL12(g);
}

async function stampWanted(g: Game): Promise<void> {
  g.removeItem('avis');
  g.sfx('clang');
  g.addItem('avisTampon');
  await g.say('« APPROUVÉ ». Un avis de recherche tamponné. Ce n\'est plus un vieux papier : c\'est un document officiel.');
}
