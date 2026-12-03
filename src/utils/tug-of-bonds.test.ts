import { BROS } from '~/constants/bros';
import {
  armWidth,
  bondType,
  canTug,
  cleanPair,
  deltaEN,
  exception,
  rightCalls,
  ionCharges,
  outcome,
  partnerFor,
  showsIon,
  tugScene,
  STEAL_AT,
} from './tug-of-bonds';

const T = Array.from({ length: 201 }, (_, i) => i / 200);

describe('bond type from the electronegativity difference', () => {
  it('works out ΔEN from the Pauling values, to two places', () => {
    expect(deltaEN('Na', 'F')).toBe(3.05);
    expect(deltaEN('F', 'Na')).toBe(3.05);
    expect(deltaEN('C', 'H')).toBe(0.35);
    expect(deltaEN('Cl', 'Cl')).toBe(0);
  });

  it('calls a small difference nonpolar, a middling one polar, a big one ionic', () => {
    expect(bondType('C', 'H')).toBe('nonpolar');
    expect(bondType('Cl', 'Cl')).toBe('nonpolar');
    expect(bondType('O', 'H')).toBe('polar');
    expect(bondType('F', 'O')).toBe('polar');
    expect(bondType('Na', 'F')).toBe('ionic');
    expect(bondType('K', 'Cl')).toBe('ionic');
  });

  it('keeps H–F polar: 1.78 is just under the ionic line', () => {
    expect(deltaEN('H', 'F')).toBe(1.78);
    expect(bondType('H', 'F')).toBe('polar');
  });
});

describe('where the ΔEN guide falls short', () => {
  it('has no tug between two metals', () => {
    expect(canTug('Na', 'K')).toBe(false);
    expect(canTug('Na', 'F')).toBe(true);
    expect(canTug('Cl', 'Cl')).toBe(true);
  });

  it('calls a metal with a nonmetal ionic, even under the ionic line', () => {
    expect(deltaEN('Na', 'C')).toBeLessThan(1.8);
    expect(bondType('Na', 'C')).toBe('ionic');
    expect(bondType('I', 'Mg')).toBe('ionic');
    expect(exception('Na', 'H')).toBe('metal and nonmetal');
    expect(rightCalls('Na', 'H')).toEqual(['ionic']);
    expect(tugScene('Na', 'C', 1).letGo).toBe(true); // carbon steals it
  });

  it('keeps aluminium chloride polar: it isn’t ionic', () => {
    expect(bondType('Al', 'Cl')).toBe('polar');
    expect(exception('Al', 'Cl')).toBe('not ionic');
    expect(rightCalls('Al', 'Cl')).toEqual(['polar']);
  });

  it('turns an ionic pair into ions: the thief an anion, the one robbed a cation', () => {
    expect(ionCharges('Na', 'F')).toEqual({ Na: 1, F: -1 });
    expect(ionCharges('O', 'Al')).toEqual({ O: -2, Al: 3 });
    expect(ionCharges('C', 'H')).toBeNull(); // covalent: no ions
    for (const a of BROS)
      for (const b of BROS)
        if (
          cleanPair(a.symbol, b.symbol) &&
          bondType(a.symbol, b.symbol) === 'ionic'
        )
          expect(ionCharges(a.symbol, b.symbol)).not.toBeNull();
  });

  it('blinks between atom and ion a few times, then stays an ion', () => {
    expect(showsIon(0)).toBe(false);
    expect(showsIon(1)).toBe(true);
    const frames = Array.from({ length: 101 }, (_, i) => showsIon(i / 100));
    const flips = frames.filter((f, i) => i && f !== frames[i - 1]).length;
    expect(flips).toBeGreaterThanOrEqual(4);
  });

  it('finds every bro a clean partner, keeping the one they have if it’s clean', () => {
    for (const b of BROS)
      expect(cleanPair(b.symbol, partnerFor(b.symbol, b.symbol))).toBe(true);
    expect(partnerFor('Na', 'Cl')).toBe('Cl'); // already clean: kept
    const forCarbon = partnerFor('C', 'Na'); // sodium isn't: swapped
    expect(forCarbon).not.toBe('Na');
    expect(cleanPair('C', forCarbon)).toBe(true);
  });

  it('calls a pair clean when the rules agree: no borderline metal pairs, no two metals', () => {
    expect(cleanPair('Na', 'F')).toBe(true); // metal and nonmetal, over 1.8
    expect(cleanPair('C', 'H')).toBe(true);
    expect(cleanPair('O', 'F')).toBe(true);
    expect(cleanPair('Cl', 'Cl')).toBe(true);
    expect(cleanPair('Na', 'C')).toBe(false); // metal and nonmetal, under 1.8
    expect(cleanPair('H', 'Na')).toBe(false);
    expect(cleanPair('Al', 'Cl')).toBe(false); // not ionic, by OpenStax
    expect(cleanPair('Na', 'K')).toBe(false); // two metals
  });

  it('has nothing to flag in a clear-cut bond', () => {
    for (const [a, b] of [
      ['Na', 'F'],
      ['O', 'H'],
      ['C', 'H'],
    ]) {
      expect(exception(a, b)).toBeNull();
      expect(rightCalls(a, b)).toEqual([bondType(a, b)]);
    }
  });
});

describe('the outcome', () => {
  it('crowns the stronger puller in a steal', () => {
    expect(outcome('Na', 'F')).toEqual({ winner: 'F', loser: 'Na' });
    expect(outcome('F', 'Na')).toEqual({ winner: 'F', loser: 'Na' });
  });

  it('crowns the stronger puller of a polar bond too', () => {
    expect(outcome('O', 'F')).toEqual({ winner: 'F', loser: 'O' });
  });

  it('calls a nonpolar bond a draw', () => {
    expect(outcome('C', 'H')).toEqual({ winner: null, loser: null });
  });
});

describe('the tug', () => {
  const final = (a: string, b: string) => tugScene(a, b, 1).pair;

  it('starts with the pair in the middle', () => {
    expect(tugScene('Na', 'F', 0).pair).toBeCloseTo(0);
  });

  it('pulls back and forth before it settles', () => {
    const pairs = T.filter((t) => t < STEAL_AT).map(
      (t) => tugScene('O', 'F', t).pair,
    );
    let turns = 0;
    for (let i = 2; i < pairs.length; i++)
      if (
        Math.sign(pairs[i] - pairs[i - 1]) !==
        Math.sign(pairs[i - 1] - pairs[i - 2])
      )
        turns++;
    expect(turns).toBeGreaterThanOrEqual(3);
  });

  it('leaves a nonpolar pair almost in the middle', () => {
    expect(Math.abs(final('C', 'H'))).toBeLessThan(0.05);
    expect(final('Cl', 'Cl')).toBeCloseTo(0);
  });

  it('leans a polar pair toward the more electronegative atom, more for a bigger difference', () => {
    expect(final('O', 'F')).toBeGreaterThan(0); // toward F, on the right
    expect(final('F', 'O')).toBeLessThan(0);
    expect(final('H', 'F')).toBeGreaterThan(final('O', 'F'));
    expect(final('H', 'F')).toBeLessThan(1);
  });

  it('keeps both bros on a covalent rope', () => {
    for (const t of T) expect(tugScene('H', 'F', t).letGo).toBe(false);
  });

  it('has the loser let go in a steal, and the winner walk off with the pair', () => {
    expect(tugScene('Na', 'F', STEAL_AT / 2).letGo).toBe(false);
    const end = tugScene('Na', 'F', 1);
    expect(end.letGo).toBe(true);
    expect(end.pair).toBeGreaterThan(1); // past where any shared pair sits
    expect(end.right).toBeGreaterThan(1); // F walks off right
    expect(tugScene('F', 'Na', 1).pair).toBeLessThan(-1); // or left
  });

  // a moment into the steal, as a fraction of what's left of the tug
  const intoSteal = (v: number) => STEAL_AT + v * (1 - STEAL_AT);

  it('snaps the steal: the winner yanks the pair most of the way at once', () => {
    const start = tugScene('Na', 'F', intoSteal(0)).pair;
    const end = tugScene('Na', 'F', 1).pair;
    const early = tugScene('Na', 'F', intoSteal(0.25)).pair;
    expect(early - start).toBeGreaterThan((end - start) * 0.5);
  });

  it('sends the robbed bro stumbling back fast and far, not sliding', () => {
    const robbed = (t: number) => tugScene('Na', 'F', t).left;
    const back = robbed(intoSteal(0)) - robbed(1);
    expect(back).toBeGreaterThanOrEqual(1); // a whole lean unit or more
    expect(robbed(intoSteal(0)) - robbed(intoSteal(0.25))).toBeGreaterThan(
      back * 0.5,
    );
  });

  it('snaps the rope in a steal: it breaks, then vanishes', () => {
    expect(tugScene('Na', 'F', STEAL_AT / 2).ropeGone).toBe(0);
    expect(tugScene('O', 'F', 1).ropeGone).toBe(0); // a shared rope holds
    const breaking = tugScene('Na', 'F', intoSteal(0.1)).ropeGone;
    expect(breaking).toBeGreaterThan(0);
    expect(breaking).toBeLessThan(1);
    expect(tugScene('Na', 'F', 1).ropeGone).toBe(1);
  });

  it('hands the pair over to the winner: fully transferred, in their hands', () => {
    expect(tugScene('Na', 'F', STEAL_AT / 2).held).toBe(0);
    expect(tugScene('O', 'F', 1).held).toBe(0); // a shared pair stays shared
    expect(tugScene('Na', 'F', 1).held).toBe(1);
  });

  it('moves the bros with the rope until a steal', () => {
    const s = tugScene('O', 'F', 1);
    expect(s.left).toBeCloseTo(s.pair);
    expect(s.right).toBeCloseTo(s.pair);
  });
});

describe('arms', () => {
  it('grow with electronegativity, from skinny sodium to fluorine’s biggest', () => {
    const widths = [...BROS]
      .sort((a, b) => a.en - b.en)
      .map((b) => armWidth(b.en));
    for (let i = 1; i < widths.length; i++)
      expect(widths[i]).toBeGreaterThanOrEqual(widths[i - 1]);
    expect(armWidth(0.93)).toBeLessThan(armWidth(3.98));
    const fluorine = armWidth(3.98);
    expect(BROS.every((b) => armWidth(b.en) <= fluorine)).toBe(true);
    expect(BROS.filter((b) => armWidth(b.en) === fluorine)).toHaveLength(1);
  });
});
