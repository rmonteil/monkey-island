import type { Level } from '../../engine/level';
import { crique } from '../rooms/ch6/crique';
import { grotte } from '../rooms/ch6/grotte';
import { tavernFinale } from '../rooms/ch6/finale';
import { setHeroHat } from '../hero';

/** Chapter 6: the treasure of the three rounds, and the Baronne undone by her own stamp. */
export const ch6: Level = {
  id: 'ch6',
  title: 'Le Trésor des Trois Tournées',
  rooms: { crique, grotte, tavernFinale },
  start: { room: 'crique', at: { x: 160, y: 132 }, facing: 'left' },
  inventory: ['ardoise', 'perroquet', 'tampon'],
  setup: (s) => setHeroHat(!!s.flags.hatWorn),
};
