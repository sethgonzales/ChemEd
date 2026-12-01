// Tug of Bonds' referee: Mr. G's lab coat and flannel swapped for a black and
// white striped shirt. A layer over any frame on his grid, like the balloon
// outfit, so his face and trousers stay his own.

export const REFEREE_PALETTE = {
  W: '#f8fafc', // white stripe
  X: '#111827', // black stripe
  Y: '#facc15', // his flag
  y: '#ca8a04', // its hem
} as const;

const SHIRT = ['C', 'c', 'R', 'r']; // the coat, its shadow, the flannel's checks

/** Dress a frame of Mr. G as the referee */
export const refereeOutfit = (rows: string[]) =>
  rows.map((row) =>
    [...row]
      .map((p, x) => (SHIRT.includes(p) ? (x % 2 ? 'X' : 'W') : p))
      .join(''),
  );

// Raising his flag for the winner, his arm up on their side
export const FLAG_PAD = 8; // px added each side of his sprite, for the flag
const SHOULDER = { x: 3, y: 17 }; // on his grid, the left-hand side
const HAND_Y = 22; // the row his hands hang at
const REACH = 5; // px his raised arm goes out from the shoulder
const RAISE = 8; // px it goes up
const POLE_TOP = 1;
const FLAG = { width: 5, height: 4 };

/**
 * Mr. G with one arm up, flying a flag out to that side: his rows padded by
 * FLAG_PAD each side, for drawing FLAG_PAD further left
 */
export function raiseFlag(rows: string[], side: 'left' | 'right') {
  const grid = rows.map((r) => [
    ...('.'.repeat(FLAG_PAD) + r + '.'.repeat(FLAG_PAD)),
  ]);
  const width = grid[0].length;
  // drawn for the left; mirrored in place for the right, so his face isn't
  const at = (x: number) => (side === 'left' ? x : width - 1 - x);
  const paint = (x: number, y: number, p: string) => {
    if (grid[y]?.[at(x)] !== undefined) grid[y][at(x)] = p;
  };
  const stripe = (x: number) => (at(x) % 2 ? 'X' : 'W');
  const edge = (x: number, y: number) => {
    if (grid[y]?.[at(x)] === '.') paint(x, y, 'K');
  };

  // the hanging hand goes up: shirt where it was
  paint(FLAG_PAD + SHOULDER.x, HAND_Y, stripe(FLAG_PAD + SHOULDER.x));
  // the sleeve, two px wide, up and out from the shoulder
  let hand = 0;
  for (let i = 0; i < RAISE; i++) {
    const x = FLAG_PAD + SHOULDER.x - Math.round((REACH * i) / (RAISE - 1));
    const y = SHOULDER.y - i;
    paint(x, y, stripe(x));
    paint(x + 1, y, stripe(x + 1));
    hand = x;
  }
  for (let i = 0; i < RAISE; i++) {
    const x = FLAG_PAD + SHOULDER.x - Math.round((REACH * i) / (RAISE - 1));
    edge(x - 1, SHOULDER.y - i);
    edge(x + 2, SHOULDER.y - i);
  }
  // his hand round the pole, the pole, and the flag flying outward
  const handY = SHOULDER.y - RAISE;
  paint(hand, handY, 'S');
  paint(hand + 1, handY, 'S');
  for (let y = POLE_TOP; y < handY; y++) paint(hand, y, 'K');
  for (let y = POLE_TOP; y < POLE_TOP + FLAG.height; y++)
    for (let x = hand - FLAG.width; x < hand; x++)
      paint(x, y, y === POLE_TOP + FLAG.height - 1 ? 'y' : 'Y');
  return grid.map((r) => r.join(''));
}
