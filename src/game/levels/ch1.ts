import type { Level } from '../../engine/level';
import { dock } from '../rooms/dock';
import { tavern } from '../rooms/tavern';
import { setHeroHat } from '../hero';

/** Chapter 1: the harbour and the Sardine Borgne (the original prototype). */
export const ch1: Level = {
  id: 'ch1',
  title: 'La Sardine Borgne',
  rooms: { dock, tavern },
  start: { room: 'dock', at: { x: 200, y: 136 }, facing: 'down' },
  setup: (s) => setHeroHat(!!s.flags.hatWorn),
};
