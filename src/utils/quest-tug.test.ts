import { createRng } from './quest';
import { bondTypeQuestion, mostPolarQuestion, pullQuestion } from './quest-tug';
import { bondType, deltaEN } from './tug-of-bonds';

const SEEDS = Array.from({ length: 50 }, (_, i) => i + 1);

// the two symbols in a bond written X–Y
const atoms = (bond: string) => bond.split('–');

describe('Tug of Bonds questions', () => {
  it('ask for the bond type, answered by ΔEN', () => {
    for (const seed of SEEDS) {
      const q = bondTypeQuestion(createRng(seed));
      const [a, b] = atoms(q.shown!);
      const right = q.choices[q.answer].toLowerCase();
      expect(right).toContain(bondType(a, b));
      expect(q.explain).toContain(String(deltaEN(a, b)));
    }
  });

  it('ask which atom gets more of a polar bond’s pair', () => {
    for (const seed of SEEDS) {
      const q = pullQuestion(createRng(seed));
      const [a, b] = atoms(q.shown!);
      expect(bondType(a, b)).toBe('polar');
      expect(q.choices).toHaveLength(3);
      expect(q.choices[q.answer]).toContain(
        q.explain.match(/^(\w+) pulls harder/)![1],
      );
    }
  });

  it('ask which bond is the most polar, with no near ties', () => {
    for (const seed of SEEDS) {
      const q = mostPolarQuestion(createRng(seed));
      const ds = q.choices.map((c) =>
        deltaEN(...(atoms(c) as [string, string])),
      );
      expect(Math.max(...ds)).toBe(ds[q.answer]);
      const sorted = [...ds].sort((x, y) => y - x);
      expect(sorted[0] - sorted[1]).toBeGreaterThanOrEqual(0.1);
    }
  });
});
