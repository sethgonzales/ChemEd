import { COUPLES } from '~/constants/electrochemistry';
import { REACTIONS } from '~/constants/reactions';
import { createRng } from '~/utils/quest';
import { periodicPool } from '~/utils/quest-periodic';
import { QUESTION_SOURCES } from '~/utils/quest-sources';
import { SORT_POOL } from '~/utils/reaction-types';
import { KINDS, questionBank } from './questions';

const kind = (page: string, title: string) =>
  questionBank(page).find((k) => k.title === title)!;

describe('the question bank', () => {
  it.each(Object.keys(QUESTION_SOURCES))(
    'sorts every question %s asks into exactly one kind',
    (page) => {
      const { levels, question } = QUESTION_SOURCES[page];
      for (let level = levels.general[0]; level <= levels.ap[1]; level++)
        for (let seed = 0; seed < 1500; seed++) {
          const { prompt } = question(createRng(seed), level);
          const fits = KINDS[page].filter((k) => k.match.test(prompt));
          expect({ prompt, kinds: fits.length }).toEqual({ prompt, kinds: 1 });
        }
    },
  );

  it('finds at least one question of every kind', () => {
    for (const page of Object.keys(KINDS))
      for (const k of questionBank(page))
        expect({ kind: k.title, found: k.items.length > 0 }).toEqual({
          kind: k.title,
          found: true,
        });
  });

  it('lists every element, reaction and equation in a finite pool', () => {
    expect(
      kind('/periodic-table', 'Find it by group and period').items,
    ).toHaveLength(periodicPool(4).length);
    expect(
      kind('/reaction-balancing', 'Pick the balanced equation').items,
    ).toHaveLength(REACTIONS.length);
    expect(
      kind('/chemical-reactions', 'Name the type of reaction').items,
    ).toHaveLength(SORT_POOL.length);
  });

  it('lists a pair of metals once, whichever is named first', () => {
    const pairs = (COUPLES.length * (COUPLES.length - 1)) / 2;
    for (const title of ['Which way electrons flow', 'Find E°cell'])
      expect(kind('/electrochemistry', title).items).toHaveLength(pairs);
  });

  it('says which course can be asked each question', () => {
    const halfway = kind('/titrations', 'pH halfway to equivalence');
    expect(halfway.items.every((i) => i.courses.join() === 'ap')).toBe(true);
    const numbers = kind('/periodic-table', 'Atomic number').items;
    const courses = (name: string) =>
      numbers.find((i) => i.question.prompt.includes(`of ${name}?`))!.courses;
    expect(courses('Carbon')).toEqual(['general', 'ap']);
    expect(courses('Gold')).toEqual(['ap']);
  });

  it('shows only a few examples where the numbers are made up fresh', () => {
    const solve = kind('/titrations', 'Concentration from a titration');
    expect(solve.open).toBeTruthy();
    expect(solve.items.length).toBeLessThanOrEqual(6);
  });

  it('looks long enough to find a question at every level it’s asked', () => {
    const ways = kind('/balloon-riser', 'Which way does it change?').items;
    expect(ways.filter((i) => i.courses.length < 2)).toEqual([]);
  });
});
