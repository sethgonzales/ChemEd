// Tug of Bonds questions for the Dungeon Quest: bond type and polarity from
// the bros' Pauling electronegativities. Only clear-cut bonds are asked about,
// none where ΔEN and the kinds of atoms disagree.

import { BROS, type Bro } from '~/constants/bros';
import {
  pick,
  shuffle,
  textChoices,
  type Course,
  type QuickQuestion,
  type Rng,
} from '~/utils/quest';
import {
  BOND_NAMES,
  bondType,
  canTug,
  deltaEN,
  exception,
  IONIC_ABOVE,
  NONPOLAR_BELOW,
  type BondType,
} from '~/utils/tug-of-bonds';

export const TUG_LEVELS: Record<Course, [number, number]> = {
  general: [1, 2],
  ap: [2, 3],
};

const GAP = 0.1; // no two bonds this close in ΔEN, in "most polar"

// every pair of bros that's a fair question, each pair once
const PAIRS: [Bro, Bro][] = BROS.flatMap((a, i) =>
  BROS.slice(i + 1).map((b): [Bro, Bro] => [a, b]),
).filter(
  ([a, b]) => canTug(a.symbol, b.symbol) && !exception(a.symbol, b.symbol),
);

const bond = ([a, b]: [Bro, Bro]) => `${a.symbol}–${b.symbol}`;
const type = ([a, b]: [Bro, Bro]) => bondType(a.symbol, b.symbol);
const delta = ([a, b]: [Bro, Bro]) => deltaEN(a.symbol, b.symbol);
const working = ([a, b]: [Bro, Bro]) =>
  `ΔEN = |${a.en} − ${b.en}| = ${delta([a, b])}`;

const GUIDE = `As a guide, below ${NONPOLAR_BELOW} is nonpolar covalent, ${NONPOLAR_BELOW} to ${IONIC_ABOVE} polar covalent, and above ${IONIC_ABOVE} ionic.`;
const ABOUT = 'Electronegativity and bond type';

/** What kind of bond forms between X and Y? */
export function bondTypeQuestion(rng: Rng): QuickQuestion {
  // pick the type first, so the rare nonpolar bonds come up as often as the rest
  const kind = pick(rng, Object.keys(BOND_NAMES) as BondType[]);
  const pair = shuffle(
    rng,
    pick(
      rng,
      PAIRS.filter((p) => type(p) === kind),
    ),
  );
  const [a, b] = pair as [Bro, Bro];
  return {
    prompt: `What kind of bond forms between ${a.name} and ${b.name}?`,
    shown: bond([a, b]),
    about: ABOUT,
    ...textChoices(rng, BOND_NAMES[kind], Object.values(BOND_NAMES)),
    explain: `${working([a, b])}: ${BOND_NAMES[kind].toLowerCase()}. ${GUIDE}`,
  };
}

const SHARE_EQUALLY = 'Neither: they share it equally';

/** In a polar bond, which atom gets more of the shared pair? */
export function pullQuestion(rng: Rng): QuickQuestion {
  const [a, b] = shuffle(
    rng,
    pick(
      rng,
      PAIRS.filter((p) => type(p) === 'polar'),
    ),
  ) as [Bro, Bro];
  const strong = a.en > b.en ? a : b;
  return {
    prompt: `In the ${a.name}–${b.name} bond, which atom gets more of the shared pair?`,
    shown: bond([a, b]),
    about: ABOUT,
    ...textChoices(rng, strong.name, [a.name, b.name, SHARE_EQUALLY]),
    explain: `${strong.name} pulls harder: its electronegativity is ${strong.en}, against ${(strong === a ? b : a).en}. ${working([a, b])}, so the bond is polar and the pair leans toward ${strong.name}.`,
  };
}

/** Which of these bonds is the most polar? */
export function mostPolarQuestion(rng: Rng): QuickQuestion {
  const chosen: [Bro, Bro][] = [];
  for (const p of shuffle(
    rng,
    PAIRS.filter((q) => type(q) !== 'ionic'),
  )) {
    if (chosen.every((c) => Math.abs(delta(c) - delta(p)) >= GAP))
      chosen.push(p);
    if (chosen.length === 4) break;
  }
  const best = chosen.reduce((x, y) => (delta(y) > delta(x) ? y : x));
  return {
    prompt: 'Which of these bonds is the most polar?',
    about: ABOUT,
    ...textChoices(rng, bond(best), chosen.filter((c) => c !== best).map(bond)),
    explain: `${[...chosen]
      .sort((x, y) => delta(y) - delta(x))
      .map((c) => `${bond(c)} ${delta(c)}`)
      .join(
        ', ',
      )}: the bigger the electronegativity difference, the more polar the bond.`,
  };
}

/** A Tug of Bonds question: which way the pair leans from level 2, ranking bonds at 3 */
export function tugQuestion(rng: Rng, level: number): QuickQuestion {
  const kinds = [bondTypeQuestion];
  if (level >= 2) kinds.push(pullQuestion);
  if (level >= 3) kinds.push(mostPolarQuestion);
  return pick(rng, kinds)(rng);
}
