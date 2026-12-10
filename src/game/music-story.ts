import type { Track } from '../engine/audio';

// Note helpers: MIDI numbers. _ = hold the previous note.
const N: Record<string, number> = {};
['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'].forEach((n, i) => {
  for (let o = 1; o < 7; o++) N[`${n}${o}`] = 12 * (o + 1) + i;
});
const seq = (s: string) => s.trim().split(/\s+/).map((t) => (t === '_' ? null : N[t]));

/** The harbour by day: a bouncy hornpipe in F (2/4). */
export const HARBOUR_DAY: Track = {
  bpm: 120, steps: 2, leadWave: 'square', ambient: 'waves', volume: 0.55,
  lead: seq(`
    C5 A4 F4 A4   C5 _ A4 C5   D5 C5 A#4 A4  G4 _ _ _
    A#4 G4 E4 G4  A#4 _ G4 A#4 C5 A#4 A4 G4  F4 _ _ _`),
  bass: seq(`
    F2 C3 F2 C3   F2 C3 F2 C3  A#2 F3 A#2 F3  C3 G3 C3 G3
    C3 G3 C3 G3   C3 G3 C3 G3  F2 C3 A#2 C3  F2 C3 F2 _`),
};

/** The harbour office: a slow, dreary waltz that never quite resolves (3/4). */
export const OFFICE: Track = {
  bpm: 84, steps: 1, leadWave: 'triangle', volume: 0.6,
  lead: seq(`
    E4 _ F4  G4 _ _  F4 _ E4  D4 _ _
    E4 _ F4  G4 _ A4 G4 _ F4  E4 _ _
    D4 _ E4  F4 _ _  E4 _ D4  C#4 _ _
    D4 E4 F4 E4 _ D4 C#4 _ _  D4 _ _`),
  bass: seq(`
    A2 _ _ A2 _ _ D3 _ _ D3 _ _
    A2 _ _ A2 _ _ D3 _ _ A2 _ _
    D3 _ _ D3 _ _ A2 _ _ A2 _ _
    D3 _ _ A2 _ _ A2 _ _ D3 _ _`),
};

/** The fish market: a busy jig in G (6/8). */
export const MARKET: Track = {
  bpm: 104, steps: 3, leadWave: 'sawtooth', tremolo: true, ambient: 'waves', volume: 0.5,
  lead: seq(`
    G4 B4 D5  G5 D5 B4  C5 E5 C5  A4 B4 C5
    D5 B4 G4  B4 A4 G4  A4 F#4 D4 G4 _ _
    B4 D5 G5  F#5 E5 D5 E5 C5 A4  B4 G4 E4
    D4 G4 B4  A4 G4 F#4 G4 _ _    G4 _ _`),
  bass: seq(`
    G2 _ _ D3 _ _  C3 _ _ A2 _ _
    G2 _ _ G2 _ _  D3 _ _ G2 _ _
    G2 _ _ B2 _ _  C3 _ _ E3 _ _
    D3 _ _ D3 _ _  G2 _ _ G2 _ _`),
};

/** Tropical island: lazy, swaying, in C with a sixth (4/4 swing-ish). */
export const ISLAND: Track = {
  bpm: 96, steps: 2, leadWave: 'triangle', ambient: 'waves', volume: 0.7,
  lead: seq(`
    E5 _ D5 C5  A4 _ C5 _   D5 _ C5 A4  G4 _ _ _
    A4 _ C5 D5  E5 _ G5 _   E5 D5 C5 D5 E5 _ _ _
    E5 _ D5 C5  A4 _ C5 _   D5 _ E5 D5  C5 _ A4 _
    G4 A4 C5 _  D5 _ C5 _   A4 _ _ _    C5 _ _ _`),
  bass: seq(`
    C3 _ G2 _ A2 _ E2 _  F2 _ C3 _ G2 _ D3 _
    C3 _ G2 _ A2 _ E2 _  F2 _ G2 _ C3 _ _ _
    C3 _ G2 _ A2 _ E2 _  F2 _ C3 _ G2 _ D3 _
    F2 _ C3 _ G2 _ D3 _  A2 _ G2 _ C3 _ _ _`),
};

/** The ruined theatre: a stately minuet in A minor (3/4), a bit haunted. */
export const THEATRE: Track = {
  bpm: 100, steps: 1, leadWave: 'square', volume: 0.45,
  lead: seq(`
    A4 C5 E5  D5 _ C5  B4 G#4 B4  A4 _ _
    C5 E5 A5  G5 _ F5  E5 D5 C5   B4 _ _
    A4 C5 E5  D5 _ F5  E5 C5 A4   G#4 _ B4
    A4 _ E4   F4 G#4 B4 A4 _ _    A4 _ _`),
  bass: seq(`
    A2 _ _ D3 _ _ E2 _ _ A2 _ _
    A2 _ _ C3 _ _ E2 _ _ E2 _ _
    A2 _ _ D3 _ _ E2 _ _ E2 _ _
    F2 _ _ E2 _ _ A2 _ _ A2 _ _`),
};

/** Duels: a fast, driving minor tune (2/4) with stabbing bass. */
export const DUEL: Track = {
  bpm: 152, steps: 2, leadWave: 'square', volume: 0.5,
  lead: seq(`
    D5 _ A4 D5  F5 E5 D5 C#5  D5 _ A4 _   F4 G4 A4 _
    A#4 _ G4 A#4 D5 C5 A#4 A4 G4 A4 A#4 C5 A4 _ _ _
    D5 _ A4 D5  F5 E5 D5 F5   G5 F5 E5 D5 C#5 _ A4 _
    A#4 A4 G4 F4 E4 F4 G4 E4  D4 _ D5 _   D4 _ _ _`),
  bass: seq(`
    D2 D3 D2 D3 D2 D3 D2 D3  D2 D3 D2 D3 F2 F3 F2 F3
    G2 G3 G2 G3 G2 G3 G2 G3  C3 C2 C3 C2 F2 F3 F2 F3
    D2 D3 D2 D3 D2 D3 D2 D3  G2 G3 G2 G3 A2 A3 A2 A3
    G2 G3 G2 G3 A2 A3 A2 A3  D2 D3 D2 D3 D2 _ _ _`),
};

/** The square-trimmed island: a prim little march in B♭ (2/4). */
export const PRIM: Track = {
  bpm: 112, steps: 2, leadWave: 'triangle', volume: 0.6,
  lead: seq(`
    A#4 _ D5 _  F5 _ D5 _   D#5 _ C5 _  A4 _ F4 _
    G4 _ A#4 _  D5 _ C5 A#4 A4 _ C5 _   A#4 _ _ _`),
  bass: seq(`
    A#2 _ F2 _ A#2 _ F2 _  F2 _ C3 _ F2 _ C3 _
    D#2 _ A#2 _ D#2 _ G2 _ F2 _ C3 _ A#2 _ _ _`),
};

/** Title screen: a rollicking hornpipe in D, full sail (2/4). */
export const TITLE_THEME: Track = {
  bpm: 152, steps: 2, leadWave: 'square', ambient: 'waves', volume: 0.6,
  lead: seq(`
    D5 F#5 A5 F#5  D5 _ A4 _    B4 D5 G5 D5    B4 _ G4 _
    A4 C#5 E5 A5   G5 F#5 E5 D5 C#5 E5 A4 C#5  E5 _ _ _
    D5 F#5 A5 D6   C#6 B5 A5 G5 F#5 A5 D5 F#5  G5 _ E5 _
    F#5 D5 E5 C#5  D5 B4 C#5 A4 D5 _ A4 _      D5 _ _ _`),
  bass: seq(`
    D3 A3 D3 A3   D3 A3 D3 A3   G2 D3 G2 D3   G2 D3 G2 D3
    A2 E3 A2 E3   A2 E3 A2 E3   A2 E3 A2 E3   A2 C#3 E3 A2
    D3 A3 D3 A3   D3 A3 F#3 A3  D3 A3 D3 A3   G2 D3 G2 D3
    D3 A3 A2 E3   G2 D3 A2 E3   D3 A3 D3 A3   D3 _ _ _`),
};
