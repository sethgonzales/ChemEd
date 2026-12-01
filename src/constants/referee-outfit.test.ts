import { spriteRows } from './mr-g-sprite';
import { REFEREE_PALETTE, refereeOutfit } from './referee-outfit';

describe('Mr. G’s referee outfit', () => {
  const idle = spriteRows('idle', false);
  const dressed = refereeOutfit(idle);

  it('swaps his lab coat and flannel for a striped shirt', () => {
    const shirt = dressed.join('');
    for (const coat of ['C', 'c', 'R', 'r']) expect(shirt).not.toContain(coat);
    for (const stripe of Object.keys(REFEREE_PALETTE))
      expect(shirt).toContain(stripe);
  });

  it('stripes it black and white, column by column', () => {
    for (const row of dressed)
      for (let x = 1; x < row.length; x++)
        if ('WX'.includes(row[x]) && 'WX'.includes(row[x - 1]))
          expect(row[x]).not.toBe(row[x - 1]);
  });

  it('leaves his face, hair and the rest of him as they are', () => {
    dressed.forEach((row, y) =>
      [...row].forEach((p, x) => {
        if (!'WX'.includes(p)) expect(p).toBe(idle[y][x]);
      }),
    );
    expect(dressed.slice(0, 16)).toEqual(idle.slice(0, 16));
  });
});
