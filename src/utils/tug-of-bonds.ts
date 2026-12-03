// Tug of Bonds: two atoms tug on a shared pair of electrons, each pulling with
// its electronegativity. Pure functions, so a tug can be stepped and tested.

import { BROS, broBySymbol } from '~/constants/bros';
import { ELECTRONEGATIVITY } from '~/constants/electronegativity';
import { MONATOMIC_CHARGE } from '~/constants/ions';
import type { SourceId } from '~/constants/sources';

// OpenStax Chemistry 2e, Figure 7.8: a general guide, not a sharp line; and
// section 2.6 for the metal + nonmetal exceptions
export const BOND_TYPE_SOURCES: SourceId[] = ['openstaxBonds', 'openstaxIons'];
export const NONPOLAR_BELOW = 0.4; // ΔEN, Pauling
export const IONIC_ABOVE = 1.8; // ΔEN, Pauling

export type BondType = 'nonpolar' | 'polar' | 'ionic';

export const BOND_NAMES: Record<BondType, string> = {
  nonpolar: 'Nonpolar covalent',
  polar: 'Polar covalent',
  ionic: 'Ionic',
};

// The tug's timeline, as fractions of the whole tug
export const STEAL_AT = 0.6; // the struggle ends: a steal, or the rope holds
const TUGS = 2; // back-and-forth heaves in the struggle
const WOBBLE = 0.25; // how far a heave swings the pair (lean units)
const WALK_OFF = 2; // where a thief ends up with the pair (lean units)
const STUMBLE = 1.2; // how far the robbed bro staggers back (lean units)
const HAIR = 0.05; // the most a nonpolar pair leans (lean units)
const BREAK = 0.3; // of the steal, for the snapped rope to fall away

// Upper arms, in arm pixels thick: the weakest puller's to the strongest's
const ARM_MIN = 4;
const ARM_MAX = 9;
const EN_LOWEST = 0.79; // Cs, the least electronegative with a Pauling value
const EN_HIGHEST = 3.98; // F

/** The electronegativity difference, to the two places the values are given */
export const deltaEN = (a: string, b: string) =>
  Math.round(Math.abs(ELECTRONEGATIVITY[a] - ELECTRONEGATIVITY[b]) * 100) / 100;

/** The bond type ΔEN alone gives, by the guide's cutoffs */
function byDifference(a: string, b: string): BondType {
  const d = deltaEN(a, b);
  if (d < NONPOLAR_BELOW) return 'nonpolar';
  return d > IONIC_ABOVE ? 'ionic' : 'polar';
}

const isMetal = (s: string) => broBySymbol(s)?.metal ?? false;
const metalAndNonmetal = (a: string, b: string) => isMetal(a) !== isMetal(b);

// OpenStax 2.6: aluminum chloride, AlCl₃, is not ionic
const NOT_IONIC = ['Al-Cl', 'Cl-Al'];

/**
 * The bond type. A metal with a nonmetal is ionic, as OpenStax 2.6 has it
 * ("usually"), even under ΔEN's line, except aluminum chloride, which 2.6
 * says isn't; otherwise ΔEN decides.
 */
export function bondType(a: string, b: string): BondType {
  if (metalAndNonmetal(a, b) && !NOT_IONIC.includes(`${a}-${b}`))
    return 'ionic';
  return byDifference(a, b);
}

/** Who gets more of the pair: nobody, in a nonpolar bond */
export function outcome(a: string, b: string) {
  if (bondType(a, b) === 'nonpolar') return { winner: null, loser: null };
  const aWins = ELECTRONEGATIVITY[a] > ELECTRONEGATIVITY[b];
  return aWins ? { winner: a, loser: b } : { winner: b, loser: a };
}

/**
 * How far a shared pair leans (0 to 1) for a ΔEN. It grows with ΔEN all the
 * way, but the nonpolar range only twitches it a hair, so a bond the
 * convention calls nonpolar reads as the draw it's called.
 */
function shareLean(d: number) {
  if (d < NONPOLAR_BELOW) return (d / NONPOLAR_BELOW) * HAIR;
  return (
    HAIR + ((d - NONPOLAR_BELOW) / (IONIC_ABOVE - NONPOLAR_BELOW)) * (1 - HAIR)
  );
}

const ease = (u: number) => u * u * (3 - 2 * u); // smoothstep
const snap = (u: number) => 1 - (1 - u) ** 3; // fast, then settling
const clamp01 = (u: number) => Math.min(1, Math.max(0, u));

/**
 * The tug at time t (0 to 1). Positions are in lean units from the middle,
 * positive toward the right-hand bro (b): a shared pair leans at most 1,
 * where a bond's ΔEN reaches the ionic line, and only a stolen pair goes past.
 */
export function tugScene(a: string, b: string, t: number) {
  const toward = Math.sign(ELECTRONEGATIVITY[b] - ELECTRONEGATIVITY[a]);
  const ionic = bondType(a, b) === 'ionic';
  const lean = ionic ? toward : toward * shareLean(deltaEN(a, b));

  const u = clamp01(t / STEAL_AT);
  const heave = WOBBLE * Math.sin(2 * Math.PI * TUGS * u) * (1 - u);
  const struggle = lean * ease(u) + heave;
  if (t < STEAL_AT || !ionic)
    return {
      pair: struggle,
      left: struggle,
      right: struggle,
      letGo: false,
      ropeGone: 0,
      held: 0,
    };

  // the rope snaps: its pieces fall away and vanish (ropeGone 0 to 1), the
  // winner yanks back with the pair now wholly in their hands (held 0 to 1),
  // and the loser stumbles back
  const v = clamp01((t - STEAL_AT) / (1 - STEAL_AT));
  const pair = toward * (1 + (WALK_OFF - 1) * snap(v));
  const robbed = toward * (1 - STUMBLE * snap(v));
  const after = { letGo: true, ropeGone: clamp01(v / BREAK), held: snap(v) };
  return toward > 0
    ? { pair, left: robbed, right: pair, ...after }
    : { pair, left: pair, right: robbed, ...after };
}

/** How strong a bro is, 0 (the least electronegative) to 1 (fluorine) */
export const armStrength = (en: number) =>
  clamp01((en - EN_LOWEST) / (EN_HIGHEST - EN_LOWEST));

/** How thick a bro's upper arm is, in arm pixels: electronegativity is muscle */
export const armWidth = (en: number) =>
  ARM_MIN + Math.round(armStrength(en) * (ARM_MAX - ARM_MIN));

/** Two metals don't tug over one pair: they bond metallically */
export const canTug = (a: string, b: string) => !(isMetal(a) && isMetal(b));

/**
 * Where ΔEN alone would mislead: a metal and a nonmetal under the line,
 * ionic all the same (OpenStax 7.2: MnI₂, ΔEN 1.0, is ionic), or aluminum
 * chloride, which isn't (2.6)
 */
export function exception(a: string, b: string) {
  if (!metalAndNonmetal(a, b) || byDifference(a, b) === 'ionic') return null;
  return bondType(a, b) === 'ionic' ? 'metal and nonmetal' : 'not ionic';
}

/** The call that counts as right */
export const rightCalls = (a: string, b: string): BondType[] => [
  bondType(a, b),
];

/**
 * A clean example, where the rules of thumb agree: not two metals, and no
 * metal with a nonmetal that ΔEN alone would call covalent
 */
export const cleanPair = (a: string, b: string) =>
  canTug(a, b) && !exception(a, b);

/** Who `a` tugs against: `b` if that's a clean match, or else the first bro who is */
export const partnerFor = (a: string, b: string) =>
  cleanPair(a, b) ? b : BROS.find((bro) => cleanPair(a, bro.symbol))!.symbol;

/** Each bro's charge once an ionic tug is over, or null when no ions form */
export function ionCharges(a: string, b: string) {
  if (bondType(a, b) !== 'ionic') return null;
  const [qa, qb] = [MONATOMIC_CHARGE[a], MONATOMIC_CHARGE[b]];
  if (qa === undefined || qb === undefined) return null;
  return { [a]: qa, [b]: qb };
}

const BLINKS = 3; // times a new ion flicks back to its old size before settling

/** Whether a bro shows its ion size yet, u (0 to 1) through the change */
export const showsIon = (u: number) =>
  u >= 1 || (u > 0 && Math.floor(u * BLINKS * 2) % 2 === 0);
