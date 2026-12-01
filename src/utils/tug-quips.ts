// What the bros say once a tug is over: the winner first, then the loser
// (who sometimes has a second thought); in a draw, left then right.

import {
  DRAW_LINES,
  FLUORINE_WINS,
  IONIC_LINES,
  lineFor,
  POLAR_LINES,
} from '~/constants/tug-lines';
import { bondType, outcome } from '~/utils/tug-of-bonds';

export type Quip = { side: 'left' | 'right'; text: string };

export function quipsFor(a: string, b: string, seed: number): Quip[] {
  const { winner, loser } = outcome(a, b);
  if (!winner || !loser) {
    const l = lineFor(DRAW_LINES, seed);
    return [
      { side: 'left', text: l.left },
      { side: 'right', text: l.right },
    ];
  }
  const sideOf = (s: string): Quip['side'] => (s === a ? 'left' : 'right');
  const l = lineFor(
    bondType(a, b) === 'ionic' ? IONIC_LINES : POLAR_LINES,
    seed,
  );
  return [
    {
      side: sideOf(winner),
      text: winner === 'F' ? lineFor(FLUORINE_WINS, seed) : l.winner,
    },
    { side: sideOf(loser), text: l.loser },
    ...(l.after ? [{ side: sideOf(loser), text: l.after }] : []),
  ];
}
