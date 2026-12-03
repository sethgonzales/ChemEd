import { composeGuide, DEFAULT_LOOK } from '~/utils/guide-look';
import { BUILDS } from './guide-parts';
import { FLAG_PAD, raiseFlag, refereeOutfit } from './referee-outfit';

describe.each(Object.values(BUILDS))(
  'the referee’s outfit on $name',
  (build) => {
    const idle = composeGuide({ ...DEFAULT_LOOK, build: build.id }).rows;
    const dressed = refereeOutfit(idle);

    it('swaps the lab coat and shirt for a striped shirt', () => {
      const shirt = dressed.join('');
      for (const coat of ['C', 'c', 'R', 'r'])
        expect(shirt).not.toContain(coat);
      for (const stripe of ['W', 'X']) expect(shirt).toContain(stripe);
    });

    it('stripes it black and white, column by column', () => {
      for (const row of dressed)
        for (let x = 1; x < row.length; x++)
          if ('WX'.includes(row[x]) && 'WX'.includes(row[x - 1]))
            expect(row[x]).not.toBe(row[x - 1]);
    });

    it('leaves the face, hair and the rest of the Guide as they are', () => {
      dressed.forEach((row, y) =>
        [...row].forEach((p, x) => {
          if (!'WX'.includes(p)) expect(p).toBe(idle[y][x]);
        }),
      );
      expect(dressed.slice(0, 16)).toEqual(idle.slice(0, 16));
    });

    describe.each(['left', 'right'] as const)(
      'raising the flag to the %s',
      (side) => {
        const raised = raiseFlag(dressed, side, build.hand);
        const width = dressed[0].length;
        const xs = (letter: string) =>
          raised.flatMap((row) =>
            [...row].flatMap((p, x) => (p === letter ? [x] : [])),
          );

        it('flies the flag out to that side', () => {
          const flag = xs('Y');
          expect(flag.length).toBeGreaterThan(0);
          for (const x of flag)
            if (side === 'left') expect(x).toBeLessThan(FLAG_PAD);
            else expect(x).toBeGreaterThanOrEqual(FLAG_PAD + width);
        });

        it('holds it up high, above the shoulders', () => {
          const top = raised.findIndex((row) => row.includes('Y'));
          expect(top).toBeLessThan(dressed.findIndex((r) => r.includes('W')));
        });

        it('takes that hand off the Guide’s side: it’s up with the flag', () => {
          const hands = (rows: string[]) =>
            rows.slice(20).join('').split('S').length - 1;
          expect(hands(raised)).toBe(hands(dressed) - 1);
        });
      },
    );
  },
);
