// Tug of Bonds' referee: Mr. G's lab coat and flannel swapped for a black and
// white striped shirt. A layer over any frame on his grid, like the balloon
// outfit, so his face and trousers stay his own.

export const REFEREE_PALETTE = {
  W: '#f8fafc', // white stripe
  X: '#111827', // black stripe
} as const;

const SHIRT = ['C', 'c', 'R', 'r']; // the coat, its shadow, the flannel's checks

/** Dress a frame of Mr. G as the referee */
export const refereeOutfit = (rows: string[]) =>
  rows.map((row) =>
    [...row]
      .map((p, x) => (SHIRT.includes(p) ? (x % 2 ? 'X' : 'W') : p))
      .join(''),
  );
