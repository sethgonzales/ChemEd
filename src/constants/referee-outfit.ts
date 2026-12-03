// Tug of Bonds' referee: the Guide's lab coat and shirt swapped for a black
// and white striped shirt. A layer over any frame on the Guide's grid, like
// the balloon outfit, so the face and trousers stay the Guide's own.

export const REFEREE_PALETTE = {
  W: '#f8fafc', // white stripe
  X: '#111827', // black stripe
  Y: '#facc15', // the flag
  y: '#ca8a04', // its hem
} as const;

const SHIRT = ['C', 'c', 'R', 'r']; // the coat and the shirt, with their shadows

/** Dress a frame of the Guide as the referee */
export const refereeOutfit = (rows: string[]) =>
  rows.map((row) =>
    [...row]
      .map((p, x) => (SHIRT.includes(p) ? (x % 2 ? 'X' : 'W') : p))
      .join(''),
  );

// Raising the flag for the winner, an arm up on their side
export const FLAG_PAD = 8; // px added each side of the sprite, for the flag
const SHOULDER_Y = 17; // on the Guide's grid
const HAND_Y = 22; // the row the hands hang at
const REACH = 5; // px the raised arm goes out from the shoulder
const RAISE = 8; // px it goes up
const POLE_TOP = 1;
const FLAG = { width: 5, height: 4 };

/**
 * The Guide with one arm up, flying a flag out to that side: the rows padded
 * by FLAG_PAD each side, for drawing FLAG_PAD further left. `hand` is the
 * column the left hand hangs in, which depends on the build.
 */
export function raiseFlag(
  rows: string[],
  side: 'left' | 'right',
  hand: number,
) {
  const grid = rows.map((r) => [
    ...('.'.repeat(FLAG_PAD) + r + '.'.repeat(FLAG_PAD)),
  ]);
  const width = grid[0].length;
  // drawn for the left; mirrored in place for the right, so the face isn't
  const at = (x: number) => (side === 'left' ? x : width - 1 - x);
  const paint = (x: number, y: number, p: string) => {
    if (grid[y]?.[at(x)] !== undefined) grid[y][at(x)] = p;
  };
  const stripe = (x: number) => (at(x) % 2 ? 'X' : 'W');
  const edge = (x: number, y: number) => {
    if (grid[y]?.[at(x)] === '.') paint(x, y, 'K');
  };

  // the hanging hand goes up: shirt where it was
  paint(FLAG_PAD + hand, HAND_Y, stripe(FLAG_PAD + hand));
  // the sleeve, two px wide, up and out from the shoulder
  const sleeveX = (i: number) =>
    FLAG_PAD + hand - Math.round((REACH * i) / (RAISE - 1));
  for (let i = 0; i < RAISE; i++) {
    const x = sleeveX(i);
    paint(x, SHOULDER_Y - i, stripe(x));
    paint(x + 1, SHOULDER_Y - i, stripe(x + 1));
  }
  for (let i = 0; i < RAISE; i++) {
    edge(sleeveX(i) - 1, SHOULDER_Y - i);
    edge(sleeveX(i) + 2, SHOULDER_Y - i);
  }
  // the hand round the pole, the pole, and the flag flying outward
  const top = sleeveX(RAISE - 1);
  const handY = SHOULDER_Y - RAISE;
  paint(top, handY, 'S');
  paint(top + 1, handY, 'S');
  for (let y = POLE_TOP; y < handY; y++) paint(top, y, 'K');
  for (let y = POLE_TOP; y < POLE_TOP + FLAG.height; y++)
    for (let x = top - FLAG.width; x < top; x++)
      paint(x, y, y === POLE_TOP + FLAG.height - 1 ? 'y' : 'Y');
  return grid.map((r) => r.join(''));
}
