// Tug of Bonds' roster: the elements used to teach bonding. Each pulls on a
// shared pair with its Pauling electronegativity (cited in electronegativity.ts).

import { ELECTRONEGATIVITY } from '~/constants/electronegativity';

export interface Bro {
  symbol: string;
  name: string;
  en: number; // Pauling electronegativity
  color: string; // their body colour, so each bro is easy to tell apart
  metal: boolean;
}

const METALS = ['K', 'Na', 'Li', 'Ca', 'Mg', 'Al'];

// prettier-ignore
const ROSTER: [string, string, string][] = [
  ['K', 'Potassium', '#a78bfa'],
  ['Na', 'Sodium', '#c4b5fd'],
  ['Li', 'Lithium', '#e879f9'],
  ['Ca', 'Calcium', '#4ade80'],
  ['Mg', 'Magnesium', '#86efac'],
  ['Al', 'Aluminum', '#cbd5e1'],
  ['P', 'Phosphorus', '#fb923c'],
  ['H', 'Hydrogen', '#f8fafc'],
  ['C', 'Carbon', '#64748b'],
  ['S', 'Sulfur', '#facc15'],
  ['I', 'Iodine', '#9333ea'],
  ['Br', 'Bromine', '#b91c1c'],
  ['N', 'Nitrogen', '#3b82f6'],
  ['Cl', 'Chlorine', '#22c55e'],
  ['O', 'Oxygen', '#ef4444'],
  ['F', 'Fluorine', '#a3e635'],
];

export const BROS: Bro[] = ROSTER.map(([symbol, name, color]) => ({
  symbol,
  name,
  en: ELECTRONEGATIVITY[symbol],
  color,
  metal: METALS.includes(symbol),
}));

export const broBySymbol = (symbol: string) =>
  BROS.find((b) => b.symbol === symbol)!;
