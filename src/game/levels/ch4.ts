import type { Level } from '../../engine/level';
import { ponton, allee } from '../rooms/ch4/ile';
import { pontlevis } from '../rooms/ch4/pontlevis';
import { setHeroHat } from '../hero';
import '../duel-data';

/** Chapter 4: train against the guards, then beat the Chevalier de Fendlair. */
export const ch4: Level = {
  id: 'ch4',
  title: 'Le Duel du Pont-Levis',
  rooms: { ponton, allee, pontlevis },
  start: { room: 'ponton', at: { x: 160, y: 128 }, facing: 'right' },
  inventory: ['ardoise', 'epee', 'carnet', 'perroquet'],
  known: ['r:R1', 'r:R2', 'r:R3', 'r:R4', 'r:R5'],
  setup: (s) => setHeroHat(!!s.flags.hatWorn),
};
