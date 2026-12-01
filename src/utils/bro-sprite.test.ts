import { BROS, broBySymbol } from '~/constants/bros';
import { armWidth } from './tug-of-bonds';
import { broSprite, HAND, SHOULDER_X } from './bro-sprite';

// rows of the shoulder column that are arm
const armRows = (rows: string[], x: number) =>
  rows.filter((r) => r[x] === 'A').length;

describe('a bro’s sprite', () => {
  it.each(BROS)('gives $name arms as thick as their electronegativity', (b) => {
    const { rows } = broSprite(b, 'right');
    expect(armRows(rows, SHOULDER_X)).toBe(armWidth(b.en));
  });

  it('gives fluorine bigger arms than sodium', () => {
    const na = broSprite(broBySymbol('Na'), 'right').rows;
    const f = broSprite(broBySymbol('F'), 'right').rows;
    const arm = (rows: string[]) =>
      rows
        .join('')
        .split('')
        .filter((p) => p === 'A').length;
    expect(arm(f)).toBeGreaterThan(arm(na) * 3);
  });

  it('gives everyone the same stick legs: they all skip leg day', () => {
    const legs = (rows: string[]) =>
      rows.map((r) => r.split('').filter((p) => p === 'L').length);
    const na = legs(broSprite(broBySymbol('Na'), 'right').rows);
    for (const b of BROS) expect(legs(broSprite(b, 'right').rows)).toEqual(na);
    expect(Math.max(...na)).toBeLessThanOrEqual(2); // one pixel per leg
  });

  it('holds the rope in its hand, on the side it faces', () => {
    const f = broBySymbol('F');
    const right = broSprite(f, 'right');
    const left = broSprite(f, 'left');
    expect(right.rows[HAND.y][HAND.x]).toBe('H');
    expect(left.rows[HAND.y][right.rows[0].length - 1 - HAND.x]).toBe('H');
    expect(left.rows.map((r) => [...r].reverse().join(''))).toEqual(right.rows);
  });

  it('is drawn in the bro’s own colour', () => {
    expect(broSprite(broBySymbol('O'), 'right').palette.B).toBe(
      broBySymbol('O').color,
    );
  });
});
