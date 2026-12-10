import type { Level } from '../../engine/level';
import { plage } from '../rooms/ch3/plage';
import { theatre } from '../rooms/ch3/theatre';
import { phare } from '../rooms/ch3/phare';
import { setHeroHat } from '../hero';
import '../duel-data';

/** Chapter 3: a sword, a parrot and five rhyming ripostes. */
export const ch3: Level = {
  id: 'ch3',
  title: "L'Île aux Alexandrins",
  rooms: { plage, theatre, phare },
  start: { room: 'plage', at: { x: 200, y: 132 }, facing: 'down' },
  inventory: ['ardoise'],
  setup: (s) => setHeroHat(!!s.flags.hatWorn),
  intro: async (g) => {
    await g.say("L'Île Tamponnée, d'après Paulette. Une plage, des palmiers, et un panneau qui dit le contraire.");
  },
};
