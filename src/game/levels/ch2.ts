import type { Level } from '../../engine/level';
import { dockDay } from '../rooms/ch2/dock-day';
import { capitainerie } from '../rooms/ch2/capitainerie';
import { marche } from '../rooms/ch2/marche';
import { chantier } from '../rooms/ch2/chantier';
import { pont } from '../rooms/ch2/pont';
import { setHeroHat } from '../hero';

/** Chapter 2: get the ship out of the pound and hire a crew. */
export const ch2: Level = {
  id: 'ch2',
  title: 'La Vieille Godasse',
  rooms: { dockDay, capitainerie, marche, chantier, pont },
  start: { room: 'dockDay', at: { x: 150, y: 132 }, facing: 'down' },
  inventory: ['titre', 'ardoise'],
  setup: (s) => setHeroHat(!!s.flags.hatWorn),
};
