import { BROS, broBySymbol } from '~/constants/bros';
import {
  ARM_SCALE,
  broSprite,
  flatSprite,
  HAND,
  SPRITE_WIDTH,
  TILE,
} from './bro-sprite';

const ARM = 'Aah'; // arm pixels: skin, shadow and highlight

/** The arm's top and bottom rows in a column, as fine pixels */
function column(rows: string[], x: number) {
  const ys = rows.flatMap((r, y) => (ARM.includes(r[x]) ? [y] : []));
  return { top: Math.min(...ys), bottom: Math.max(...ys), thick: ys.length };
}
const armOf = (symbol: string) => broSprite(broBySymbol(symbol), 'right').arm;
// columns at a fraction of the way from shoulder to wrist
const at = (arm: ReturnType<typeof armOf>, t: number) =>
  column(arm.rows, Math.floor(arm.reach * t));

describe('a bro’s sprite', () => {
  it('gives every bro a round body, not a square tile', () => {
    for (const b of BROS) {
      const { rows } = broSprite(b, 'right').body;
      const corners = [
        [TILE.x, TILE.y],
        [TILE.x + TILE.width - 1, TILE.y],
        [TILE.x, TILE.y + TILE.height - 1],
        [TILE.x + TILE.width - 1, TILE.y + TILE.height - 1],
      ];
      for (const [x, y] of corners) expect(rows[y][x]).toBe('.');
      expect(rows[TILE.y][TILE.x + 6]).not.toBe('.');
      expect(rows[TILE.y + 6][TILE.x]).not.toBe('.');
    }
  });

  it('draws the arms at twice the body’s pixel density, for detail', () => {
    expect(ARM_SCALE).toBe(0.5);
  });

  it('reaches out with arms longer than the body is wide', () => {
    expect(armOf('Na').reach * ARM_SCALE).toBeGreaterThan(TILE.width);
  });

  it('gives a more electronegative bro a thicker upper arm', () => {
    const upper = (s: string) => at(armOf(s), 0.27).thick;
    expect(upper('Na')).toBeLessThan(upper('H'));
    expect(upper('H')).toBeLessThan(upper('O'));
    expect(upper('O')).toBeLessThanOrEqual(upper('F'));
    expect(upper('F')).toBeGreaterThan(upper('Na') * 2);
  });

  it('keeps even fluorine’s arm strong, not monstrous: under half the body’s height', () => {
    for (const b of BROS) {
      const arm = broSprite(b, 'right').arm;
      const thickest = Math.max(
        ...Array.from(
          { length: arm.reach },
          (_, x) => column(arm.rows, x).thick,
        ),
      );
      expect(thickest * ARM_SCALE).toBeLessThan(TILE.height / 2);
    }
  });

  it('shapes the arm like an arm: a bicep over the upper arm, narrower at the elbow, a tapering forearm', () => {
    for (const b of BROS) {
      const arm = broSprite(b, 'right').arm;
      const bicep = at(arm, 0.27);
      const elbow = at(arm, 0.5);
      const wrist = at(arm, 0.95);
      expect(bicep.top).toBeLessThan(elbow.top); // the bicep rises over it
      expect(elbow.thick).toBeLessThan(bicep.thick);
      expect(wrist.thick).toBeLessThanOrEqual(at(arm, 0.65).thick);
    }
  });

  it('shades the arm: a highlight along the top, a shadow underneath', () => {
    const arm = armOf('O');
    const c = at(arm, 0.27);
    expect(arm.rows[c.top][Math.floor(arm.reach * 0.27)]).toBe('h');
    expect(arm.rows[c.bottom][Math.floor(arm.reach * 0.27)]).toBe('a');
  });

  it('grips the rope in a fist with knuckle creases', () => {
    const arm = armOf('F');
    const fist = arm.rows.join('');
    expect(fist).toContain('H');
    expect(fist).toContain('c');
  });

  it('holds the rope at its hand, on the side it faces', () => {
    const f = broBySymbol('F');
    for (const facing of ['right', 'left'] as const) {
      const { arm } = broSprite(f, facing);
      const hx = facing === 'right' ? HAND.x : SPRITE_WIDTH - HAND.x;
      const fx = Math.floor((hx - arm.x) / ARM_SCALE);
      const fy = Math.floor((HAND.y - arm.y) / ARM_SCALE);
      expect(arm.rows[fy][fx]).toBe('H');
    }
    const right = broSprite(f, 'right').arm.rows;
    const left = broSprite(f, 'left').arm.rows;
    expect(left.map((r) => [...r].reverse().join(''))).toEqual(right);
  });

  it('gives everyone the same stick legs: they all skip leg day', () => {
    const legs = (rows: string[]) =>
      rows.map((r) => r.split('').filter((p) => p === 'L').length);
    const na = legs(broSprite(broBySymbol('Na'), 'right').body.rows);
    for (const b of BROS)
      expect(legs(broSprite(b, 'right').body.rows)).toEqual(na);
    expect(Math.max(...na)).toBeLessThanOrEqual(2); // one pixel per leg
  });

  it('is drawn in the bro’s own colour, arms too', () => {
    const o = broSprite(broBySymbol('O'), 'right');
    expect(o.body.palette.B).toBe(broBySymbol('O').color);
    expect(o.arm.palette.A).toBe(broBySymbol('O').color);
  });

  it('flattens to one map at the body’s density, for small drawings like the door', () => {
    const flat = flatSprite(broSprite(broBySymbol('F'), 'right'));
    expect(flat.rows[0]).toHaveLength(SPRITE_WIDTH);
    expect(flat.rows.join('')).toContain('A');
    expect(flat.rows.join('')).toContain('H');
  });
});
