// What Mr. G says as Tug of Bonds' referee, at each point of a tug.

import { broBySymbol, type Bro } from '~/constants/bros';
import {
  BOND_NAMES,
  bondType,
  canTug,
  deltaEN,
  exception,
  outcome,
  rightCalls,
  type BondType,
} from '~/utils/tug-of-bonds';

export type TugPhase = 'ready' | 'tugging' | 'done';

export interface Call {
  text: string;
  right?: boolean; // the line telling them they called it
}

export function refereeSays(
  left: Bro,
  right: Bro,
  phase: TugPhase,
  call: BondType | null,
): Call[] {
  const [a, b] = [left.symbol, right.symbol];
  if (!canTug(a, b))
    return [
      {
        text: 'Two metals? They don’t tug over one shared pair like this. Pick a nonmetal for one side.',
      },
    ];
  if (phase === 'ready')
    return [
      { text: 'Pick your bros, then call it: nonpolar, polar or ionic?' },
    ];
  if (phase === 'tugging' || !call)
    return [{ text: 'Heave! Watch where the pair goes…' }];

  const type = bondType(a, b);
  const { winner, loser } = outcome(a, b);
  const w = winner && broBySymbol(winner).name;
  const l = loser && broBySymbol(loser).name;
  const called = rightCalls(a, b).includes(call);
  const what = {
    nonpolar:
      'Neither bro gets more of the pair: it stays in the middle. A draw.',
    polar: `${w} gets more of the pair, so it leans toward ${w}.`,
    ionic: `${w} walks off with the pair, and ${l} is left behind as a positive ion.`,
  }[type];
  const flag = exception(a, b);
  return [
    called
      ? { text: 'You called it!', right: true }
      : { text: `Not quite: you called ${BOND_NAMES[call].toLowerCase()}.` },
    {
      // larger minus smaller: the pixel font draws |…| bars like an I
      text: `${BOND_NAMES[type]}: ΔEN = ${Math.max(left.en, right.en)} − ${Math.min(left.en, right.en)} = ${deltaEN(a, b)}. ${what}`,
    },
    ...(flag === 'usually ionic'
      ? [
          {
            text: 'My flag: by ΔEN this bond is polar, but a metal and a nonmetal are often ionic anyway, so ionic counts too.',
          },
        ]
      : flag === 'not ionic'
        ? [
            {
              text: 'My flag: a metal and a nonmetal, but aluminum chloride isn’t ionic. ΔEN gets this one right.',
            },
          ]
        : []),
  ];
}
