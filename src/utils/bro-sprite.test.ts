import { BROS, broBySymbol } from '~/constants/bros';
import { COVALENT_RADIUS } from '~/constants/covalent-radius';
import {
  ARM_SCALE,
  broSprite,
  flatSprite,
  HAND_Y,
  SPRITE_HEIGHT,
} from './bro-sprite';

const ARM = 'Aahs'; // arm pixels: skin, shadow, highlight and soft shadow
const FINE = 1 / ARM_SCALE;

const sprite = (symbol: string, facing: 'left' | 'right' = 'right') =>
  broSprite(broBySymbol(symbol), facing);
const count = (rows: string[], letters: string) =>
  [...rows.join('')].filter((p) => letters.includes(p)).length;
const widthOf = (symbol: string) => sprite(symbol).tile.width;

describe('a bro’s sprite', () => {
  it('gives every bro a round body, not a square tile', () => {
    for (const b of BROS) {
      const { body, tile } = broSprite(b, 'right');
      const { rows } = body;
      const [left, top] = [tile.x, tile.y];
      const [right, bottom] = [left + tile.width - 1, top + tile.height - 1];
      for (const [x, y] of [
        [left, top],
        [right, top],
        [left, bottom],
        [right, bottom],
      ])
        expect(rows[y][x]).toBe('.');
      const mid = Math.floor(tile.width / 2);
      expect(rows[top][left + mid]).not.toBe('.');
      expect(rows[top + mid][left]).not.toBe('.');
    }
  });

  it('sizes each bro by its atomic (covalent) radius: a bigger atom, a bigger bro', () => {
    const byRadius = [...BROS].sort(
      (a, b) => COVALENT_RADIUS[a.symbol] - COVALENT_RADIUS[b.symbol],
    );
    for (let i = 1; i < byRadius.length; i++)
      expect(widthOf(byRadius[i].symbol)).toBeGreaterThanOrEqual(
        widthOf(byRadius[i - 1].symbol),
      );
    expect(widthOf('F')).toBeLessThan(widthOf('Na'));
    expect(widthOf('Cl')).toBeLessThan(widthOf('Br'));
    expect(widthOf('K')).toBeGreaterThan(widthOf('Na'));
  });

  it('changes size as an ion: a cation shrinks, an anion swells, on the same scale', () => {
    const ion = (symbol: string) =>
      broSprite(broBySymbol(symbol), 'right', 'stand', true).tile.width;
    for (const symbol of ['K', 'Na', 'Li', 'Ca', 'Mg', 'Al'])
      expect(ion(symbol)).toBeLessThan(widthOf(symbol));
    for (const symbol of ['F', 'Cl', 'O', 'N'])
      expect(ion(symbol)).toBeGreaterThan(widthOf(symbol));
    expect(ion('F')).toBeGreaterThan(ion('Na')); // F⁻ 133 pm, Na⁺ 102 pm
    // and still stands on the same ground, hands at the rope's height
    const fluoride = broSprite(broBySymbol('F'), 'right', 'stand', true);
    expect(fluoride.hand.y).toBe(HAND_Y);
    expect(fluoride.body.rows).toHaveLength(SPRITE_HEIGHT);
  });

  it('sizes each symbol to its body: smaller on hydrogen, never more than half the body across', () => {
    expect(sprite('H').symbolSize).toBeLessThan(sprite('Na').symbolSize);
    for (const b of BROS) {
      const { symbolSize, tile } = broSprite(b, 'right');
      expect(symbolSize).toBeLessThanOrEqual(tile.width / 2);
    }
  });

  it('keeps even the smallest bro big enough to read', () => {
    expect(widthOf('H')).toBeGreaterThanOrEqual(9);
  });

  it('stands every bro on the same ground, hands at one height, so the rope is level', () => {
    for (const b of BROS) {
      const s = broSprite(b, 'right');
      expect(s.body.rows).toHaveLength(SPRITE_HEIGHT);
      expect(s.hand.y).toBe(HAND_Y);
      expect(s.tile.y + s.tile.height).toBe(
        sprite('H').tile.y + sprite('H').tile.height,
      );
    }
  });

  it('keeps every bro’s eye whites visible against their body, so no one looks blank-eyed', () => {
    // WCAG relative luminance and contrast ratio
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5]
        .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const blankEyed = BROS.filter((b) => {
      const { e, B } = broSprite(b, 'right').body.palette;
      const [hi, lo] = [luminance(e), luminance(B)].sort((x, y) => y - x);
      return (hi + 0.05) / (lo + 0.05) < 1.35;
    }).map((b) => b.symbol);
    expect(blankEyed).toEqual([]);
  });

  it('draws the arms at four times the body’s pixel density, for rounded muscles', () => {
    expect(ARM_SCALE).toBe(0.25);
  });

  it('has two arms, both hands on the rope, the back one nearer the body', () => {
    const { front, back } = sprite('O').arms;
    const y = Math.floor(HAND_Y * FINE);
    const hands = (rows: string[]) =>
      [...rows[y]].flatMap((p, x) => (p === 'H' ? [x] : []));
    expect(hands(front.rows).length).toBeGreaterThan(0);
    expect(hands(back.rows).length).toBeGreaterThan(0);
    expect(Math.max(...hands(back.rows))).toBeLessThan(
      Math.max(...hands(front.rows)),
    );
  });

  it('keeps the arms short: the hand reaches past the body, but by less than half its width', () => {
    for (const b of BROS) {
      const { hand, tile } = broSprite(b, 'right');
      const past = hand.x - (tile.x + tile.width);
      expect(past).toBeGreaterThan(0);
      expect(past).toBeLessThan(tile.width / 2);
    }
  });

  it('gives a more electronegative bro more muscle', () => {
    const muscle = (s: string) => count(sprite(s).arms.front.rows, ARM);
    expect(muscle('Na')).toBeLessThan(muscle('H'));
    expect(muscle('H')).toBeLessThan(muscle('O'));
    expect(muscle('O')).toBeLessThan(muscle('F'));
  });

  it('makes fluorine clearly the most muscular: over twice as thick as sodium', () => {
    // average thickness, as arms are longer on a bigger bro
    const thickness = (symbol: string) => {
      const { rows } = sprite(symbol).arms.front;
      const columns = new Set(
        rows.flatMap((r) =>
          [...r].flatMap((p, x) => (ARM.includes(p) ? [x] : [])),
        ),
      );
      return count(rows, ARM) / columns.size;
    };
    expect(thickness('F')).toBeGreaterThan(thickness('Na') * 2);
    for (const b of BROS)
      if (b.symbol !== 'F')
        expect(thickness('F')).toBeGreaterThan(thickness(b.symbol));
  });

  it('keeps fluorine’s bicep low: past the body, the arm rises no higher than the shoulder', () => {
    const { arms, tile } = sprite('F');
    const top = (from: number, to: number) =>
      arms.front.rows.findIndex((r) =>
        [...r.slice(from, to)].some((p) => ARM.includes(p)),
      );
    const edge = (tile.x + tile.width) * FINE;
    expect(top(edge, Infinity)).toBeGreaterThanOrEqual(top(0, edge));
  });

  it('marks the shoulder cap subtly: a short arc in a soft shadow', () => {
    const { arms } = sprite('F');
    const { rows, palette } = arms.front;
    const cap = count(rows, 's');
    expect(cap).toBeGreaterThan(0);
    expect(cap).toBeLessThanOrEqual(6);
    expect(palette.s).not.toBe(palette.a);
  });

  it('shows the shoulder and tricep with shading inside the arm, not dark lines', () => {
    const { arms, tile } = sprite('F');
    const { rows } = arms.front;
    const skin = (x: number, y: number) => ARM.includes(rows[y]?.[x] ?? '.');
    // up to the elbow, a little past the body's edge
    const upperArm = (x: number) => x < (tile.x + tile.width + 1.5) * FINE;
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

  it('keeps even fluorine’s arm strong, not monstrous: thinner than a third of its body', () => {
    for (const b of BROS) {
      const { arms, tile } = broSprite(b, 'right');
      // the upper arm, just past the body's edge
      const x = (tile.x + tile.width + 1) * FINE;
      const thick = arms.front.rows.filter((r) => ARM.includes(r[x])).length;
      expect(thick * ARM_SCALE).toBeLessThan(tile.height / 3);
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
      const { arms, hand, width } = sprite('F', facing);
      const hx = facing === 'right' ? hand.x : width - hand.x;
      expect(
        arms.front.rows[Math.floor(hand.y * FINE)][Math.floor(hx * FINE)],
      ).toBe('H');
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
    const s = sprite('F');
    const flat = flatSprite(s);
    expect(flat.rows[0]).toHaveLength(s.width);
    expect(flat.rows.join('')).toContain('A');
    expect(flat.rows.join('')).toContain('H');
  });
});
