import type { Game } from '../../../engine/game';

/** The hero learns a riposte outside a duel (pages, plaques, a lighthouse keeper). */
export async function learnRiposte(g: Game, id: string): Promise<void> {
  if (!g.learn(`r:${id}`)) return;
  g.sfx('pickup');
  if (g.has('carnet')) await g.say('Je la note dans le carnet du Maître.');
  else await g.say('Je la note dans ma tête. Il y a de la place.');
  const n = (g.state.known ?? []).filter((k) => k.startsWith('r:')).length;
  if (n === 5 && g.flags.parrotTeaching) await g.say("Cinq ripostes ! Le perroquet devrait être content.");
}
