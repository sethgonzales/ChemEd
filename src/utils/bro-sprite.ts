// A Tug of Bonds bro in pixel art: a round body, long arms as thick as its
// electronegativity (a bicep that bulges, an elbow, a forearm and a fist),
// and stick legs. Drawn facing right; the left-hand bro is the mirror image.

import type { Bro } from '~/constants/bros';
import { armWidth } from '~/utils/tug-of-bonds';

const BODY = 13; // the body's diameter, art px
export const TILE = { x: 0, y: 0, width: BODY, height: BODY }; // the body's box
export const SHOULDER_X = BODY; // the arm's first column
const ARM_ROW = 7; // the arm's centre row, a little below the body's middle
const REACH = 12; // art px from shoulder to wrist
const FIST = 3; // the fist's width, art px
const LEG_LENGTH = 9;
const LEGS = [4, 8]; // columns
const OUTLINE = '#1f2937';

export const SPRITE_WIDTH = SHOULDER_X + REACH + FIST;
export const SPRITE_HEIGHT = BODY + LEG_LENGTH + 1;
export const HAND = { x: SPRITE_WIDTH - 1, y: ARM_ROW }; // where the rope is held

/** A colour darkened by a fraction, for the arms' shading */
function darken(hex: string, by: number) {
  const n = parseInt(hex.slice(1), 16);
  const channel = (shift: number) =>
    Math.round(((n >> shift) & 255) * (1 - by))
      .toString(16)
      .padStart(2, '0');
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}

/** A pixel disc: inside if the pixel's centre is within the radius */
const inBody = (x: number, y: number) => {
  const r = BODY / 2;
  return (x + 0.5 - r) ** 2 + (y + 0.5 - r) ** 2 <= r * r;
};

/**
 * A bro facing left or right. `reach` shortens the arms, for drawings with
 * less room (the home page's door).
 */
export function broSprite(bro: Bro, facing: 'left' | 'right', reach = REACH) {
  const width = SHOULDER_X + reach + FIST;
  const grid = Array.from({ length: SPRITE_HEIGHT }, () =>
    Array<string>(width).fill('.'),
  );
  const set = (x: number, y: number, p: string) => {
    if (grid[y]?.[x] !== undefined) grid[y][x] = p;
  };

  // the body: a disc outlined where it meets the outside
  for (let y = 0; y < BODY; y++)
    for (let x = 0; x < BODY; x++) {
      if (!inBody(x, y)) continue;
      const edge = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx, dy]) => !inBody(x + dx, y + dy));
      set(x, y, edge ? 'k' : 'B');
    }
  // eyes looking at the rope
  for (const x of [6, 9]) {
    set(x, 3, 'e');
    set(x + 1, 3, 'p');
  }

  // the arm: an upper arm as thick as the bro is electronegative, a bicep
  // peaking over it, then a thinner forearm out to the fist
  const w = armWidth(bro.en);
  const band = (thickness: number) => {
    const top = ARM_ROW - Math.floor((thickness - 1) / 2);
    return [top, top + thickness] as const;
  };
  const elbow = SHOULDER_X + Math.ceil(reach / 2);
  const wrist = SHOULDER_X + reach;
  const [upperTop, upperBottom] = band(w);
  for (let x = SHOULDER_X; x < elbow; x++)
    for (let y = upperTop; y < upperBottom; y++) set(x, y, 'A');
  // the bicep: a dome over the upper arm, up to half the arm's thickness tall
  const bicep = Math.floor(w / 2);
  const span = elbow - SHOULDER_X - 2;
  for (let i = 0; i < span; i++) {
    const height = Math.round(bicep * Math.sin((Math.PI * (i + 0.5)) / span));
    for (let dy = 1; dy <= height; dy++)
      set(SHOULDER_X + 1 + i, upperTop - dy, 'A');
  }
  // the forearm narrows past the elbow, more for a big arm, so it reads as one
  const [foreTop, foreBottom] = band(Math.max(1, w - 1 - Math.floor(w / 3)));
  for (let x = elbow; x < wrist; x++)
    for (let y = foreTop; y < foreBottom; y++) set(x, y, 'A');
  // the fist, round the rope
  const fistHeight = w >= 4 ? 3 : 2;
  const fistTop = ARM_ROW - (fistHeight === 3 ? 1 : 0);
  for (let x = wrist; x < width; x++)
    for (let y = fistTop; y < fistTop + fistHeight; y++) set(x, y, 'H');
  // outlined like the body, so the arm reads as a limb against the scene
  const limb = (x: number, y: number) => 'AH'.includes(grid[y]?.[x] ?? '.');
  for (let y = 0; y < BODY; y++)
    for (let x = SHOULDER_X; x < width; x++)
      if (
        grid[y][x] === '.' &&
        (limb(x - 1, y) || limb(x + 1, y) || limb(x, y - 1) || limb(x, y + 1))
      )
        set(x, y, 'k');

  // stick legs and little feet: leg day was skipped
  for (const x of LEGS) {
    for (let y = BODY; y < SPRITE_HEIGHT - 1; y++) set(x, y, 'L');
    set(x, SPRITE_HEIGHT - 1, 'f');
    set(x + 1, SPRITE_HEIGHT - 1, 'f');
  }

  const right = grid.map((row) => row.join(''));
  return {
    rows:
      facing === 'right'
        ? right
        : right.map((row) => [...row].reverse().join('')),
    palette: {
      B: bro.color,
      k: OUTLINE,
      e: '#ffffff',
      p: OUTLINE,
      A: bro.color, // arms in the body's colour, so they're clearly theirs
      H: darken(bro.color, 0.25),
      L: OUTLINE,
      f: OUTLINE,
    },
  };
}
