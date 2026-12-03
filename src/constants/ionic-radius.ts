import type { SourceId } from '~/constants/sources';

export const IONIC_RADIUS_SOURCE: SourceId = 'shannonRadii';

/**
 * Effective ionic radii in pm (Shannon 1976, as tabulated on Wikipedia), for
 * each ion in MONATOMIC_CHARGE (ions.ts): 6-coordinate, except N³⁻, which is
 * listed only 4-coordinate. Measured differently from covalent radii, so the
 * two compare only roughly.
 */
export const IONIC_RADIUS: Record<string, number> = {
  Li: 76,
  Na: 102,
  K: 138,
  Mg: 72,
  Ca: 100,
  Al: 53.5,
  N: 146,
  O: 140,
  F: 133,
  Cl: 181,
  Br: 196,
  I: 220,
};
