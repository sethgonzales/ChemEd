// A Tug of Bonds bro in pixel art: an element tile for a body, arms as thick
// as its electronegativity, and stick legs. Drawn facing right; the left-hand
// bro is the mirror image.

import type { Bro } from '~/constants/bros';
import { armWidth } from '~/utils/tug-of-bonds';

export const SPRITE_WIDTH = 20;
export const SPRITE_HEIGHT = 22;
// the element tile the symbol is written on
export const TILE = { x: 1, y: 0, width: 12, height: 12 };
export const SHOULDER_X = 13;
const ARM_ROW = 6; // the arm's centre row, and the top of the fist
export const HAND = { x: 19, y: ARM_ROW }; // where the rope is held
const LEGS = [4, 9]; // columns
const OUTLINE = '#1f2937';

/** A colour darkened by a fraction, for the arms' shading */
function darken(hex: string, by: number) {
  const n = parseInt(hex.slice(1), 16);
  const channel = (shift: number) =>
    Math.round(((n >> shift) & 255) * (1 - by))
      .toString(16)
      .padStart(2, '0');
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}

export function broSprite(bro: Bro, facing: 'left' | 'right') {
  const grid = Array.from({ length: SPRITE_HEIGHT }, () =>
    Array<string>(SPRITE_WIDTH).fill('.'),
  );
  const set = (x: number, y: number, p: string) => (grid[y][x] = p);

  // the tile: outlined, filled with the bro's colour, eyes looking at the rope
  for (let y = TILE.y; y < TILE.y + TILE.height; y++)
    for (let x = TILE.x; x < TILE.x + TILE.width; x++) {
      const edge =
        y === TILE.y ||
        y === TILE.y + TILE.height - 1 ||
        x === TILE.x ||
        x === TILE.x + TILE.width - 1;
      set(x, y, edge ? 'k' : 'B');
    }
  for (const x of [6, 9]) {
    set(x, 3, 'e');
    set(x + 1, 3, 'p');
  }

  // the arm, reaching for the rope, with a bicep once there's muscle to bulge
  const w = armWidth(bro.en);
  const top = ARM_ROW - Math.floor((w - 1) / 2);
  for (let y = top; y < top + w; y++)
    for (let x = SHOULDER_X; x < HAND.x - 1; x++) set(x, y, 'A');
  if (w >= 3) for (const x of [14, 15]) set(x, top - 1, 'A');
  for (const [x, y] of [
    [HAND.x - 1, ARM_ROW],
    [HAND.x, ARM_ROW],
    [HAND.x - 1, ARM_ROW + 1],
    [HAND.x, ARM_ROW + 1],
  ])
    set(x, y, 'H');

  // stick legs and little feet: leg day was skipped
  for (const x of LEGS) {
    for (let y = TILE.height; y < SPRITE_HEIGHT - 1; y++) set(x, y, 'L');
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
      A: darken(bro.color, 0.2),
      H: darken(bro.color, 0.35),
      L: OUTLINE,
      f: OUTLINE,
    },
  };
}
