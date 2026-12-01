import { BROS, broBySymbol } from '~/constants/bros';
import { armWidth } from './tug-of-bonds';
import { broSprite, HAND, SHOULDER_X, TILE } from './bro-sprite';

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

  it('gives every bro a round body, not a square tile', () => {
    for (const b of BROS) {
      const { rows } = broSprite(b, 'right');
      const corners = [
        [TILE.x, TILE.y],
        [TILE.x + TILE.width - 1, TILE.y],
        [TILE.x, TILE.y + TILE.height - 1],
        [TILE.x + TILE.width - 1, TILE.y + TILE.height - 1],
      ];
      for (const [x, y] of corners) expect(rows[y][x]).toBe('.');
      // but the middle of each edge is body
      expect(rows[TILE.y][TILE.x + 6]).not.toBe('.');
      expect(rows[TILE.y + 6][TILE.x]).not.toBe('.');
    }
  });

  it('reaches out with arms longer than the body is wide', () => {
    expect(HAND.x - SHOULDER_X).toBeGreaterThan(TILE.width);
  });

  it('bends at the elbow: the forearm is thinner than the upper arm, past a skinny arm', () => {
    const thick = (rows: string[], x: number) =>
      rows.filter((r) => r[x] === 'A').length;
    for (const b of BROS.filter((b) => armWidth(b.en) >= 2)) {
      const { rows } = broSprite(b, 'right');
      expect(thick(rows, HAND.x - 4)).toBeLessThan(thick(rows, SHOULDER_X));
    }
  });

  it('bulges a bigger bicep the more electronegative the bro', () => {
    // arm pixels above the shoulder's top: the bicep's peak
    const bicep = (symbol: string) => {
      const { rows } = broSprite(broBySymbol(symbol), 'right');
      const top = rows.findIndex((r) => r[SHOULDER_X] === 'A');
      return rows
        .slice(0, top)
        .join('')
        .split('')
        .filter((p) => p === 'A').length;
    };
    expect(bicep('Na')).toBe(0);
    expect(bicep('H')).toBeGreaterThan(0);
    expect(bicep('O')).toBeGreaterThan(bicep('H'));
    expect(bicep('F')).toBeGreaterThan(bicep('O'));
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
