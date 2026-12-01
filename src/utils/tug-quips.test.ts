import {
  DRAW_LINES,
  FLUORINE_WINS,
  IONIC_LINES,
  lineFor,
} from '~/constants/tug-lines';
import { quipsFor } from './tug-quips';

describe('the bros’ quips after a tug', () => {
  it('gives each bro a line in a draw, left first', () => {
    const quips = quipsFor('C', 'S', 0);
    const l = lineFor(DRAW_LINES, 0);
    expect(quips).toEqual([
      { side: 'left', text: l.left },
      { side: 'right', text: l.right },
    ]);
  });

  it('lets the winner speak first, then the loser, each by their own side', () => {
    const quips = quipsFor('K', 'Cl', 1);
    const l = lineFor(IONIC_LINES, 1);
    expect(quips[0]).toEqual({ side: 'right', text: l.winner });
    expect(quips[1]).toEqual({ side: 'left', text: l.loser });
    expect(quips.slice(1).every((q) => q.side === 'left')).toBe(true);
  });

  it('gives fluorine its own winning lines', () => {
    expect(quipsFor('Na', 'F', 2)[0]).toEqual({
      side: 'right',
      text: lineFor(FLUORINE_WINS, 2),
    });
  });
});
