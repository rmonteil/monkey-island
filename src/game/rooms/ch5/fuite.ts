import type { Room } from '../../../engine/types';
import { pont } from '../ch2/pont';
import { DAY_ENV } from '../ch2/dock-day';
import { createPaulette, createFirmin, createOctave } from '../../cast/crew';
import { createBarbeGrise } from '../../cast/fort';
import { voice } from '../../../engine/actor';
import { HARBOUR_DAY } from '../../music-story';

/** The deck of the Vieille Godasse, fleeing Fort-Paperasse with the captain aboard. */
const barbe = createBarbeGrise(190, 126);
barbe.facing = 'left';
const paulette = createPaulette(70, 124);
const firmin = createFirmin(260, 130);
const octave = createOctave(230, 118);
octave.boxed = false;
const everyone = voice('tous', 160, 60, '#ffffff', 0);

export const fuite: Room = {
  id: 'fuite',
  music: HARBOUR_DAY,
  paint: pont.paint,
  drawBack: pont.drawBack,
  walkable: pont.walkable,
  depth: pont.depth,
  figureEnv: DAY_ENV,
  actors: [paulette, firmin, octave, barbe, everyone],
  hotspots: [],
  enter: async (g) => {
    await g.wait(500);
    await barbe.say('Hisse les voiles ! Ha ! Le vent du large ! Dix ans que je ne l\'avais pas senti dans ma barbe !');
    await firmin.say('Capitaine, sauf votre respect, on est sur l\'eau. On m\'avait promis la terre.');
    await barbe.say('Cap sur la Crique du Crâne Chauve, moussaillon !');
    await paulette.say("C'est par où ?");
    g.shake(0.2);
    await everyone.say('NON !');
    await g.wait(400);
    await g.showCard([
      'Fin du chapitre 5',
      '',
      'La Vieille Godasse file vers le trésor,',
      'la Baronne à ses trousses.',
      '',
    ]);
    await g.completeLevel();
  },
};
