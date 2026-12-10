import type { Room } from '../../../engine/types';
import type { Game } from '../../../engine/game';
import { LitCanvas } from '../../../engine/light';
import { W, H, K, rgb, mix, pillow, noise, woodAt, stones } from '../../art/kit';
import { fortEnv } from './common';
import { createBarbeGrise } from '../../cast/fort';
import { voice } from '../../../engine/actor';
import { leaveFort } from './hall';
import { OFFICE } from '../../music-story';

/** The cell: comfortable but sad, with a barred window and a captain whose beard serves as a rug. */
const SKY = [230];

function lights(p: LitCanvas): void {
  p.ambient = [0.24, 0.23, 0.27];
  p.lights = [
    { x: 236, y: 20, z: 30, color: [1.1, 1.05, 0.9], radius: 150 },
    { x: 40, y: 40, z: 20, color: [0.9, 0.6, 0.3], radius: 80 }, // torch by the stairs
    { dir: [0, -0.3, 0.95], z: 0, color: [0.1, 0.1, 0.12] },
  ];
}

function paint(): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  lights(p);
  stones(p, 0, 0, W, 110, 9, 380, rgb('#4a4650'), rgb('#7a7480'), 3);
  // Flagstone floor.
  p.rect(0, 110, W, H - 110, {
    albedo: (x, y) => mix(rgb('#5a5458'), rgb('#3a363a'), noise(x / 10, y / 5, 381) + ((x + (y >> 3) * 13) % 26 === 0 ? 0.5 : 0)),
    h: (x, y) => ((x + (y >> 3) * 13) % 26 === 0 || y % 8 === 0 ? -1 : 0.5) + noise(x, y, 382) * 0.3,
  });
  // Stairs up, left, with a torch.
  for (let k = 0; k < 6; k++) p.rect(0, 40 + k * 12, 34 - k * 3, 12, { albedo: (x, y) => mix(K.stone, K.stoneDark, k / 8 + noise(x, y, 383) * 0.2), h: 12 - k * 2 });
  p.rect(44, 36, 3, 10, { albedo: K.timber, h: 8 });
  p.rect(43, 30, 5, 6, { unlit: true, albedo: (x, y) => mix(rgb('#ffe080'), rgb('#e86020'), (y - 30) / 6 + noise(x, y, 384) * 0.3) });
  // Barred window high on the cell wall.
  p.rect(222, 12, 28, 18, { unlit: true, albedo: (_x, y) => mix(rgb('#d8ecf8'), rgb('#8ab8e0'), (y - 12) / 18) });
  for (let x = 226; x < 250; x += 6) p.rect(x, 12, 2, 18, { albedo: K.iron, h: 8, spec: 0.8 });
  // Inside the cell: a cot with a patched blanket, a stool, a cup, a little mouse house.
  p.rect(256, 88, 56, 10, { albedo: (x, y) => woodAt(x, y, 385, K.wood), h: 8 });
  p.rect(256, 82, 56, 7, { albedo: (x, y) => ((x >> 3) + (y >> 2)) % 2 ? rgb('#7a3a2a') : rgb('#8a6a3a'), h: pillow(256, 82, 56, 7, 2, 10) });
  p.rect(258, 98, 3, 10, { albedo: K.timber, h: 6 }); p.rect(307, 98, 3, 10, { albedo: K.timber, h: 6 });
  p.rect(204, 96, 4, 12, { albedo: K.timber, h: 6 }); p.ellipse(206, 95, 7, 2, { albedo: K.wood, h: 9 });
  p.rect(200, 90, 4, 5, { albedo: K.iron, h: 10, spec: 0.8 });
  p.rect(290, 102, 10, 8, { albedo: (x, y) => woodAt(x, y, 386, K.woodPale), h: 6 }); // Hubert's house
  p.rect(294, 105, 3, 5, { albedo: rgb('#1a1010'), h: 2 });
  // Scratches on the wall: ten years of tally marks.
  for (let k = 0; k < 28; k++) p.rect(168 + (k % 14) * 3, 40 + Math.floor(k / 14) * 10, 1, 7, { albedo: rgb('#c8c0b8'), h: -1 });
  p.darken(0, 110, W, 116, (_x, y) => 0.6 + (y - 110) * 0.07);
  return p.toCanvas();
}

/** The bars of the cell, and its door (closed, then open). */
const bars: Record<string, HTMLCanvasElement> = {};
function paintBars(open: boolean): HTMLCanvasElement {
  const p = new LitCanvas(W, H);
  lights(p);
  p.rect(150, 4, 4, 140, { albedo: K.iron, h: 14, spec: 1 });
  p.rect(150, 4, 170, 4, { albedo: K.iron, h: 14, spec: 1 });
  for (let x = 160; x < W; x += 10) {
    const door = x >= 160 && x < 200;
    if (door && open) continue;
    p.rect(x, 8, 2, 136, { albedo: K.iron, h: 14, spec: 1 });
  }
  if (open) for (let x = 120; x < 150; x += 10) p.rect(x, 8, 2, 136, { albedo: K.iron, h: 14, spec: 1 }); // swung out
  for (const y of [50, 100]) p.rect(open ? 120 : 160, y, open ? 30 : 160, 2, { albedo: K.iron, h: 14, spec: 1 });
  p.rect(open ? 140 : 194, 72, 6, 8, { albedo: K.iron, h: 15, spec: 1 }); // lock
  return p.toCanvas();
}

const barbe = createBarbeGrise(250, 122);
barbe.facing = 'left';
const jailer = voice('geolierVoice', 60, 70, '#a8c8ff', 0);

barbe.hotspot = {
  id: 'barbegrise', name: 'Barbe-Grise', area: { x: 232, y: 56, w: 40, h: 66 },
  walkTo: { x: 136, y: 128 }, face: 'right', defaultVerb: 'talk',
  verbs: {
    look: (g) => g.say("Le capitaine Barbe-Grise. Sa barbe est si longue qu'elle sert de tapis à toute la cellule."),
    talk: talkToBarbe,
    open: (g) => g.say("Fouiller sa barbe ? Il y a quelqu'un dedans. Je l'ai vu bouger."),
  },
  giveWith: {
    ardoise: async () => {
      await barbe.say('Mon ardoise chez Trognon ! Trois tournées. Trois, vraiment ? Bon. Je ne suis pas doué avec les chiffres.');
    },
    l12: () => barbe.say("Un L-12 ! Je n'en ai jamais vu de si près. On dirait un papier qui peut ouvrir des portes."),
  },
};

async function talkToBarbe(g: Game): Promise<void> {
  if (g.flags.released) {
    await barbe.say('La porte est ouverte ? Par la barbe de ma barbe. Je suis libre ?');
    await g.say("Libre, capitaine. Légalement. Avec tampon. Venez, on s'en va.");
    await barbe.say('Hubert ! On s\'en va ! ... Il dit qu\'il était bien, ici. Il viendra quand même.');
    await leaveFort(g);
    return;
  }
  if (!g.flags.barbeMet) {
    g.flags.barbeMet = true;
    await barbe.say('Qui va là ? Un geôlier ? Un fantôme ? Un vendeur de brosses à barbe ?');
    await g.say('Gaspard Lacrevette, futur pirate. Je viens vous libérer, capitaine. De la part de la Mère Trognon.');
    await barbe.say('Trognon ! Ma douce, ma terrible Trognon ! Elle m\'attend toujours ?');
    await g.say('Elle attend surtout ses trois tournées. (Je lui montre l\'ardoise.)');
    await barbe.say("Trois ? J'aurais juré quatre. Ou douze. Je ne suis pas doué avec les chiffres.");
    await barbe.say("C'est pour ça que j'ai caché mon trésor avec un code à chiffres. Pour que personne ne le trouve.");
    await barbe.say('Même pas moi.');
  }
  for (;;) {
    const opts = [
      'Pourquoi la Baronne vous a fait enfermer ?',
      "C'est quoi, le Trésor des Trois Tournées ?",
      "Qu'est-ce qu'il y a dans votre barbe ?",
      g.flags.attestationDone ? 'Votre peine est finie depuis hier, vous savez ?' : "Signez-moi ça, s'il vous plaît.",
      'À tout à l\'heure, capitaine.',
    ];
    const i = await g.choose(opts);
    if (i === 0) {
      await barbe.say("Je n'en sais rien ! Je ne l'ai jamais vue. Enfin... je crois.");
      await barbe.say('Elle a une voix qui me dit quelque chose.');
    }
    if (i === 1) {
      await barbe.say('Ce que j\'ai de plus précieux. Dans une grotte de la Crique du Crâne Chauve.');
      await barbe.say('Avec de quoi payer Trognon, et bien plus.');
    }
    if (i === 2) await barbe.say('Une boussole, un biscuit et Hubert. Ne réveille pas Hubert.');
    if (i === 3) {
      if (g.flags.attestationDone) {
        await barbe.say("Hier ? Ah. J'avais perdu le compte. Les traits sur le mur, ce n'est pas très précis.");
        continue;
      }
      await signAttestation(g);
    }
    if (i === 4) return barbe.say("Je ne bouge pas. Enfin, je ne peux pas. Mais l'intention y est.");
  }
}

async function signAttestation(g: Game): Promise<void> {
  if (!g.flags.agrafeMet) {
    await barbe.say('Signer quoi ? Tu n\'as rien à me faire signer, moussaillon.');
    await g.say("C'est vrai. Il faudrait d'abord savoir ce qu'il faut pour le libérer. Au guichet A.");
    return;
  }
  await g.say('Une attestation de présence. Pour Madame Agrafe. Elle dit que vous êtes bien là.');
  await barbe.say('Bien sûr que je suis là ! Où veux-tu que je sois ?');
  await barbe.say("Mais je ne sais pas signer. Hubert, viens ici. Hubert signe mieux que moi.");
  await g.wait(600);
  await g.say('Une petite souris sort de la barbe, trempe sa patte dans la tasse de café et pose une empreinte parfaite.');
  g.sfx('pickup');
  g.flags.attestationDone = true;
  g.addItem('attestation');
  await barbe.say('Merci, Hubert. Retourne dormir.');
}

export const cachot: Room = {
  id: 'cachot',
  music: OFFICE,
  paint,
  drawFront: (g, game) => {
    const open = !!game.flags.released;
    g.drawImage((bars[String(open)] ??= paintBars(open)), 0, 0);
  },
  walkable: [{ x: 40, y: 114 }, { x: 146, y: 114 }, { x: 146, y: 142 }, { x: 40, y: 142 }],
  depth: { farY: 104, nearY: 142, farScale: 0.86, nearScale: 1 },
  figureEnv: fortEnv(SKY),
  actors: [barbe, jailer],
  enter: async (g) => {
    if (g.flags.released && !g.flags.cellOpened) {
      g.flags.cellOpened = true;
      await jailer.say('Libération approuvée ! Je vous ouvre la cellule. J\'ai fini le chausson, tiens, pile à temps.');
      g.sfx('door');
    }
  },
  hotspots: [
    {
      id: 'stairs', name: 'escalier', area: { x: 0, y: 36, w: 36, h: 76 },
      walkTo: { x: 44, y: 120 }, face: 'left',
      onWalk: (g) => g.enterRoom('guichets', { x: 274, y: 122 }, 'down'),
      verbs: { look: (g) => g.say('L\'escalier qui remonte vers les guichets.') },
    },
    {
      id: 'tally', name: 'traits sur le mur', area: { x: 166, y: 38, w: 44, h: 20 },
      walkTo: { x: 140, y: 120 }, face: 'right',
      verbs: { look: (g) => g.say("Vingt-huit traits. Pour dix ans. Il n'est vraiment pas doué avec les chiffres.") },
    },
    {
      id: 'mouse', name: 'maison de souris', area: { x: 288, y: 100, w: 14, h: 10 },
      walkTo: { x: 140, y: 128 }, face: 'right',
      verbs: { look: (g) => g.say("Une petite maison en bois. Avec une boîte aux lettres. « Hubert ».") },
    },
  ],
};
