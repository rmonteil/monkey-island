import { registerRipostes, type Attack } from '../engine/duel';

/** The eight ripostes of the Botte Rimée (docs/scenario.md, niveau 4). */
export const RIPOSTES = [
  { id: 'R1', text: 'Dommage que ta lame arrive toujours en retard.' },
  { id: 'R2', text: "Tu as la fougue d'un lion... mais d'un lion en carton." },
  { id: 'R3', text: "Cause toujours : tu feras moins de bruit sous l'eau." },
  { id: 'R4', text: 'Ta menace est molle comme une vieille cerise.' },
  { id: 'R5', text: 'Même un perroquet aurait meilleure allure.' },
  { id: 'R6', text: 'Range donc ta lame : on dirait une fourchette.' },
  { id: 'R7', text: 'Tu ferais mieux de croiser le fer avec ton miroir.' },
  { id: 'R8', text: "Une idée t'a traversé ? Elle doit se sentir bien isolée." },
];
registerRipostes(RIPOSTES);

/** Learn a riposte outside a duel (pages, plaques, lighthouse keepers). */
export const learnKey = (id: string) => `r:${id}`;

export const PARROT_ATTACKS: Attack[] = [
  { line: 'Je pique ta caboche, en avance, avec art !', stance: 'high', riposte: 'R1' },
  { line: 'Je mords à ton nombril comme on croque un croûton !', stance: 'mid', riposte: 'R2' },
  { line: "Je te pince l'orteil comme on pince un pipeau !", stance: 'low', riposte: 'R3' },
  { line: "Je fonds sur ton chapeau d'une aile qui s'aiguise !", stance: 'high', riposte: 'R4' },
  { line: 'Je vise ton cœur avec un bec dur et sûr !', stance: 'mid', riposte: 'R5' },
];

export const GUARD_ATTACKS: Attack[] = [
  { line: 'Je vise ta tête, et je frappe sans crier gare !', stance: 'high', riposte: 'R1' },
  { line: "Je t'embroche le ventre comme un vulgaire poisson !", stance: 'mid', riposte: 'R2' },
  { line: 'Je vais te plier les genoux comme un roseau !', stance: 'low', riposte: 'R3' },
  { line: 'Sur ta tête, ma lame tombera par surprise !', stance: 'high', riposte: 'R4' },
  { line: "Je vais t'ouvrir le cœur, une belle ouverture !", stance: 'mid', riposte: 'R5' },
  { line: 'Je fauche tes chevilles comme on fauche une herbette !', stance: 'low', riposte: 'R6' },
  { line: 'Je frôle ton front si vite que tu ne peux pas le voir !', stance: 'high', riposte: 'R7' },
  { line: 'Je vise ta panse, bien ronde et bien gavée !', stance: 'mid', riposte: 'R8' },
];

export const FENDLAIR_ATTACKS: Attack[] = [
  { line: "À ta tête je destine un coup digne d'un César !", stance: 'high', riposte: 'R1' },
  { line: 'Mon estoc dans ton cœur jouera du violon !', stance: 'mid', riposte: 'R2' },
  { line: 'Tes jambes vont danser la gigue du matelot !', stance: 'low', riposte: 'R3' },
  { line: 'Ma lame sur ton front gravera ma devise !', stance: 'high', riposte: 'R4' },
  { line: 'Je percerai ton cœur d\'une pointe fine et pure !', stance: 'mid', riposte: 'R5' },
  { line: 'Tes genoux plieront devant ma silhouette !', stance: 'low', riposte: 'R6' },
  { line: 'Ma lame vers ton front vole comme un espoir !', stance: 'high', riposte: 'R7' },
  { line: "En ta panse j'entrerai, d'une pointe ciselée !", stance: 'mid', riposte: 'R8' },
];
