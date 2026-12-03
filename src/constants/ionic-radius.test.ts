import { COVALENT_RADIUS } from './covalent-radius';
import { IONIC_RADIUS } from './ionic-radius';
import { MONATOMIC_CHARGE } from './ions';

describe('IONIC_RADIUS', () => {
  it('uses Shannon’s (1976) effective ionic radii in pm', () => {
    expect(IONIC_RADIUS.Na).toBe(102);
    expect(IONIC_RADIUS.Al).toBe(53.5);
    expect(IONIC_RADIUS.F).toBe(133);
    expect(IONIC_RADIUS.N).toBe(146); // 4-coordinate, the only value listed
  });

  it('shrinks a metal that loses electrons and swells a nonmetal that gains them', () => {
    for (const [symbol, charge] of Object.entries(MONATOMIC_CHARGE))
      if (charge > 0)
        expect(IONIC_RADIUS[symbol]).toBeLessThan(COVALENT_RADIUS[symbol]);
      else
        expect(IONIC_RADIUS[symbol]).toBeGreaterThan(COVALENT_RADIUS[symbol]);
  });
});

describe('MONATOMIC_CHARGE', () => {
  it('follows the groups: 1+, 2+ and Al³⁺; N³⁻, O²⁻ and the halides 1−', () => {
    expect(MONATOMIC_CHARGE).toMatchObject({
      Li: 1,
      Na: 1,
      K: 1,
      Mg: 2,
      Ca: 2,
      Al: 3,
      N: -3,
      O: -2,
      F: -1,
      Cl: -1,
      Br: -1,
      I: -1,
    });
  });
});
