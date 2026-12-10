import type { Track } from '../engine/audio';

// Note helpers: MIDI numbers. _ = hold the previous note.
const _ = null;
const N: Record<string, number> = {};
['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].forEach((n, i) => {
  for (let o = 1; o < 7; o++) N[`${n}${o}`] = 12 * (o + 1) + i;
});
const seq = (s: string) => s.trim().split(/\s+/).map((t) => (t === '_' ? _ : N[t]));

/** The quay at night: a slow, swaying shanty in D minor (6/8). */
export const QUAY: Track = {
  bpm: 92, steps: 3, leadWave: 'triangle', ambient: 'waves', volume: 0.8,
  lead: seq(`
    D4 F4 A4  A4 G4 F4   E4 G4 C5  A4 _ _
    D4 F4 A4  D5 C5 A4   G4 E4 C4  D4 _ _
    A4 _ G4   F4 _ E4    D4 F4 A4  G4 _ _
    F4 E4 D4  C4 E4 G4   F4 E4 C#4 D4 _ _`),
  bass: seq(`
    D2 _ _ A2 _ _  C3 _ _ C3 _ _
    D2 _ _ F2 _ _  C3 _ _ D2 _ _
    F2 _ _ C3 _ _  D2 _ _ G2 _ _
    A2 _ _ C3 _ _  A2 _ _ D2 _ _`),
};

/** Inside the tavern: a cheerful polka in G (2/4) with an accordion-ish lead. */
export const TAVERN: Track = {
  bpm: 132, steps: 2, leadWave: 'sawtooth', tremolo: true, ambient: 'fire', volume: 0.6,
  lead: seq(`
    G4 B4 D5 B4   C5 A4 F#4 A4   G4 B4 D5 G5   F#5 D5 A4 _
    E5 C5 A4 C5   D5 B4 G4 B4    A4 F#4 D4 F#4 G4 _ G4 _`),
  bass: seq(`
    G2 D3 G2 D3   D2 A2 D2 A2    G2 D3 G2 D3   D2 A2 D2 A2
    C3 G3 C3 G3   G2 D3 G2 D3    D2 A2 D2 A2   G2 D3 G2 _`),
};
