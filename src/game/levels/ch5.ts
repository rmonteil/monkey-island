import type { Level } from '../../engine/level';
import { hall } from '../rooms/ch5/hall';
import { guichets } from '../rooms/ch5/guichets';
import { archives } from '../rooms/ch5/archives';
import { bureauChef } from '../rooms/ch5/bureau';
import { cachot } from '../rooms/ch5/cachot';
import { fuite } from '../rooms/ch5/fuite';
import { setHeroHat } from '../hero';

/** Chapter 5: free Barbe-Grise legally, by turning the paperwork against itself. */
export const ch5: Level = {
  id: 'ch5',
  title: 'Fort-Paperasse',
  rooms: { hall, guichets, archives, bureauChef, cachot, fuite },
  start: { room: 'hall', at: { x: 40, y: 128 }, facing: 'right' },
  inventory: ['ardoise', 'perroquet', 'carnet'],
  setup: (s) => setHeroHat(!!s.flags.hatWorn),
};
