import type { SourceId } from './sources';

export const ION_CHARGE_SOURCE: SourceId = 'openstaxIons';

// OpenStax Chemistry 2e, Table 2.5
export const POLYATOMIC_CHARGES: Record<string, number> = {
  NO3: -1,
  SO4: -2,
  PO4: -3,
  OH: -1,
  ClO3: -1,
  CO3: -2,
};

// OpenStax Chemistry 2e, Figure 2.29: group 17 atoms gain one electron, group 16 two
export const GROUP_ANION_CHARGES: Record<number, number> = { 16: -2, 17: -1 };

// OpenStax Chemistry 2e, Figure 2.29 and Examples 2.8–2.10: the charges of
// Tug of Bonds' ions (groups 1, 2 and 13 lose electrons; 15, 16 and 17 gain)
export const MONATOMIC_CHARGE: Record<string, number> = {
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
};
