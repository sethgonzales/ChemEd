import { BROS, broBySymbol } from '~/constants/bros';
import {
  ARM_SCALE,
  broSprite,
  flatSprite,
  HAND,
  SPRITE_HEIGHT,
  SPRITE_WIDTH,
  TILE,
} from './bro-sprite';

const ARM = 'Aahs'; // arm pixels: skin, shadow, highlight and soft shadow
const FINE = 1 / ARM_SCALE;

const sprite = (symbol: string, facing: 'left' | 'right' = 'right') =>
  broSprite(broBySymbol(symbol), facing);
const count = (rows: string[], letters: string) =>
  [...rows.join('')].filter((p) => letters.includes(p)).length;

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

  it('draws the arms at four times the body’s pixel density, for rounded muscles', () => {
    expect(ARM_SCALE).toBe(0.25);
  });

  it('has two arms, both hands on the rope, the back one nearer the body', () => {
    const { front, back } = sprite('O').arms;
    const y = Math.floor(HAND.y * FINE);
    const hands = (rows: string[]) =>
      [...rows[y]].flatMap((p, x) => (p === 'H' ? [x] : []));
    expect(hands(front.rows).length).toBeGreaterThan(0);
    expect(hands(back.rows).length).toBeGreaterThan(0);
    expect(Math.max(...hands(back.rows))).toBeLessThan(
      Math.max(...hands(front.rows)),
    );
  });

  it('keeps the arms short: the hand reaches past the body, but by less than half its width', () => {
    const past = HAND.x - (TILE.x + TILE.width);
    expect(past).toBeGreaterThan(0);
    expect(past).toBeLessThan(TILE.width / 2);
  });

  it('gives a more electronegative bro more muscle', () => {
    const muscle = (s: string) => count(sprite(s).arms.front.rows, ARM);
    expect(muscle('Na')).toBeLessThan(muscle('H'));
    expect(muscle('H')).toBeLessThan(muscle('O'));
    expect(muscle('O')).toBeLessThan(muscle('F'));
  });

  it('makes fluorine, the super chad, clearly the most muscular: over three times sodium', () => {
    const muscle = (s: string) => count(sprite(s).arms.front.rows, ARM);
    expect(muscle('F')).toBeGreaterThan(muscle('Na') * 3);
    expect(muscle('F')).toBeGreaterThan(muscle('O') * 1.25);
  });

  it('keeps fluorine’s bicep low: at most half an art pixel above oxygen’s', () => {
    const top = (s: string, x: number) =>
      sprite(s).arms.front.rows.findIndex((r) => ARM.includes(r[x]));
    // across the bicep, from 13 to 14 art px
    for (let x = 13 * FINE; x <= 14 * FINE; x++)
      expect(top('O', x) - top('F', x)).toBeLessThanOrEqual(FINE / 2);
  });

  it('marks the shoulder cap subtly: a short arc in a soft shadow', () => {
    const { rows, palette } = sprite('F').arms.front;
    const cap = rows.flatMap((row, y) =>
      [...row].flatMap((p, x) =>
        // the shoulder's columns, where it meets the upper arm
        x >= 11 * FINE && x < 13 * FINE && p === 's' ? [y] : [],
      ),
    );
    expect(cap.length).toBeGreaterThan(0);
    expect(cap.length).toBeLessThanOrEqual(6);
    expect(palette.s).not.toBe(palette.a);
  });

  it('shows the shoulder and tricep with shading inside the arm, not dark lines', () => {
    const { rows } = sprite('F').arms.front;
    const skin = (x: number, y: number) => ARM.includes(rows[y]?.[x] ?? '.');
    const upperArm = (x: number) => x < 14.5 * FINE; // up to the elbow
    let shading = 0;
    let lines = 0;
    rows.forEach((row, y) =>
      [...row].forEach((p, x) => {
        if (!upperArm(x)) return;
        // well inside the arm: arm above it and three rows below
        const inside = [-1, 1, 2, 3].every((dy) => skin(x, y + dy));
        if (p === 'a' && inside) shading++;
        if (p === 'k' && skin(x, y - 1) && skin(x, y + 1)) lines++;
      }),
    );
    expect(shading).toBeGreaterThanOrEqual(6);
    expect(lines).toBe(0);
  });

  it('keeps even fluorine’s arm strong, not monstrous: thinner than a third of the body', () => {
    for (const b of BROS) {
      const { rows } = broSprite(b, 'right').arms.front;
      // the upper arm, just past the body's edge
      const x = (TILE.width + 1) * FINE;
      const thick = rows.filter((r) => ARM.includes(r[x])).length;
      expect(thick * ARM_SCALE).toBeLessThan(TILE.height / 3);
    }
  });

  it('shades the arms round: a highlight on top, a shadow underneath', () => {
    for (const arm of Object.values(sprite('H').arms)) {
      expect(count(arm.rows, 'h')).toBeGreaterThan(0);
      expect(count(arm.rows, 'a')).toBeGreaterThan(0);
    }
  });

  it('holds the rope in its front hand, on the side it faces', () => {
    for (const facing of ['right', 'left'] as const) {
      const { front } = sprite('F', facing).arms;
      const hx = facing === 'right' ? HAND.x : SPRITE_WIDTH - HAND.x;
      expect(front.rows[Math.floor(HAND.y * FINE)][Math.floor(hx * FINE)]).toBe(
        'H',
      );
    }
    const right = sprite('F', 'right').arms.front.rows;
    const left = sprite('F', 'left').arms.front.rows;
    expect(left.map((r) => [...r].reverse().join(''))).toEqual(right);
  });

  it('shades the back arm darker, as it’s further away', () => {
    const { front, back } = sprite('O').arms;
    expect(back.palette.A).not.toBe(front.palette.A);
    expect(front.palette.A).toBe(broBySymbol('O').color);
  });

  it('gives everyone the same stick legs: they all skip leg day', () => {
    const legs = (rows: string[]) =>
      rows.map((r) => r.split('').filter((p) => p === 'L').length);
    const na = legs(sprite('Na').body.rows);
    for (const b of BROS)
      expect(legs(broSprite(b, 'right').body.rows)).toEqual(na);
    expect(Math.max(...na)).toBeLessThanOrEqual(2); // one pixel per leg
  });

  it('bends its knees to pull, feet braced toward the rope', () => {
    const legs = (pose: 'stand' | 'pull') =>
      broSprite(broBySymbol('O'), 'right', pose).body.rows.map((r) =>
        [...r].flatMap((p, x) => (p === 'L' ? [x] : [])),
      );
    const standing = legs('stand');
    const pulling = legs('pull');
    // the first leg's column, from hip to ankle
    const first = pulling.filter((xs) => xs.length).map((xs) => xs[0]);
    const knee = Math.max(...first);
    expect(knee).toBeGreaterThan(first[0]); // ahead of the hip
    expect(knee).toBeGreaterThan(first[first.length - 1]); // and the ankle
    const feet = (pose: 'stand' | 'pull') =>
      broSprite(broBySymbol('O'), 'right', pose).body.rows[
        SPRITE_HEIGHT - 1
      ].indexOf('f');
    expect(feet('pull')).toBeGreaterThan(feet('stand'));
    expect(standing.every((xs) => xs.length <= 2)).toBe(true);
    expect(pulling.every((xs) => xs.length <= 2)).toBe(true);
  });

  it('flattens to one map at the body’s density, for small drawings like the door', () => {
    const flat = flatSprite(sprite('F'));
    expect(flat.rows[0]).toHaveLength(SPRITE_WIDTH);
    expect(flat.rows.join('')).toContain('A');
    expect(flat.rows.join('')).toContain('H');
  });
});
