// Every question the Dungeon Quest's bosses can ask, collected by running the
// app's own question sources until they stop finding anything new, then sorted
// into kinds. A test fails when a question fits no kind, so a new one has to be
// given a place here.

import {
  COURSES,
  createRng,
  type Course,
  type QuickQuestion,
} from '~/utils/quest';
import { QUESTION_SOURCES } from '~/utils/quest-sources';

export interface Kind {
  title: string;
  match: RegExp; // the prompts that belong to it
  // why there's no full list: fresh numbers, or more line-ups than are worth
  // printing. A few examples are shown, and this says how to mark the rest.
  open?: string;
  // what makes two questions the same; by default the prompt, what it shows
  // and the answer
  same?: (q: QuickQuestion) => string;
  // the explanation is the same sentence each time, so one example will do
  oneExplanation?: boolean;
}

export interface Asked {
  question: QuickQuestion;
  courses: Course[];
}

export interface Bank extends Kind {
  items: Asked[];
}

const EXAMPLES = 4; // questions shown for an open kind
// questions in a row with nothing new before stopping. Enough: 25,000 finds no
// more, while 1,500 misses some.
const QUIET = 4000;

export const rightAnswer = (q: QuickQuestion) => q.choices[q.answer];

// a bond or cell is the same question whichever of its two is named first
const unordered = (text = '', between: string) =>
  text.split(between).sort().join(between);

const CHECK_WITHIN =
  'The numbers are new every time. Mark it by the working in the examples.';

export const KINDS: Record<string, Kind[]> = {
  '/periodic-table': [
    {
      title: 'Find it by group and period',
      match: /^Which element is in group/,
      oneExplanation: true,
    },
    {
      title: 'Atomic number',
      match: /^What is the atomic number of/,
      oneExplanation: true,
    },
    { title: 'Block', match: /^Which block is/, oneExplanation: true },
    {
      title: 'Most electronegative of four',
      match: /most electronegative\?$/,
      open: 'Any four elements up to radon, no two within 0.1 of each other. The answer is the one with the highest electronegativity in the element table.',
    },
  ],
  '/states-of-matter': [
    { title: 'Name the state from its particles', match: /^A sample of/ },
    { title: 'Describe the particles', match: /^How do the particles of/ },
    {
      title: 'Name the change from its particles',
      match: /particles go from/,
    },
    {
      title: 'Is heat taken in or given out?',
      match: /does it take in heat or give it out/,
    },
    {
      title: 'Stages of a heating curve',
      match: /^Heating .* from a solid/,
    },
    {
      title: 'What a heating or cooling curve means',
      match:
        /^(A heating curve goes flat|Along a sloped part|Cooling a liquid|Heat is still being added|Why does a liquid take in heat)|heating curve has two flat parts|boiling flat part is longer/,
    },
    { title: 'Heat to melt or boil (n × ΔH)', match: /ΔH of fusion is/ },
    {
      title: 'How the states differ',
      match:
        /^(Which state|In which state|Why can a gas be squeezed|What lets a liquid’s)/,
    },
  ],
  '/lewis-structures': [
    {
      title: 'Total valence electrons',
      match: /^How many valence electrons are there in total/,
    },
    {
      title: 'Lone pairs on the central atom',
      match: /^How many lone pairs are on the central/,
    },
    { title: 'Shared pairs', match: /^How many shared pairs/ },
    {
      title: 'Lone pairs in all',
      match: /^How many lone pairs are there in all/,
      oneExplanation: true,
    },
    { title: 'σ and π bonds', match: /^How many σ and π bonds/ },
    {
      title: 'Formal charge',
      match: /^What is the formal charge/,
      oneExplanation: true,
    },
  ],
  '/electron-configurations': [
    {
      title: 'Ground-state configuration',
      match: /^Which is the ground-state electron configuration/,
    },
    {
      title: 'Valence electrons',
      match: /^How many valence electrons does/,
      oneExplanation: true,
    },
    {
      title: 'Unpaired electrons',
      match: /^How many unpaired electrons/,
      oneExplanation: true,
    },
    {
      title: 'Configuration of an ion',
      match: /^Which is the electron configuration of/,
    },
  ],
  '/reaction-balancing': [
    { title: 'Fill the blank coefficient', match: /^Fill the blank/ },
    { title: 'Pick the balanced equation', match: /^Which equation is/ },
    {
      title: 'Count the atoms of an element',
      match: /atoms are on each side of the balanced equation/,
    },
  ],
  '/titrations': [
    {
      title: 'Strong or weak, acid or base',
      match: /a strong or weak acid or base\?$/,
    },
    {
      title: 'pH at the equivalence point',
      match: /where is the pH at the equivalence point/,
    },
    { title: 'Choose the indicator', match: /^Which indicator/ },
    {
      title: 'Concentration from a titration',
      match: /to reach the equivalence point. What is its concentration/,
      open: CHECK_WITHIN,
    },
    {
      title: 'pH halfway to equivalence',
      match: /^What is the pH halfway/,
    },
  ],
  '/electrochemistry': [
    {
      title: 'Which metal gives up electrons most easily',
      match: /gives up its electrons most easily/,
      open: 'Any four of the eight metals. The answer is the one with the lowest E° in the table of reduction potentials.',
    },
    {
      title: 'Which way electrons flow',
      match: /which way do electrons flow/,
      same: rightAnswer,
    },
    {
      title: 'Find E°cell',
      match: /^What is E°cell/,
      same: (q) => q.about,
    },
  ],
  '/chemical-reactions': [
    { title: 'Name the type of reaction', match: /^What type of reaction/ },
    {
      title: 'Find the precipitate',
      match: /Which product is the precipitate/,
    },
    {
      title: 'Choose the net ionic equation',
      match: /Which is the net ionic equation/,
    },
  ],
  '/balloon-riser': [
    { title: 'Which law?', match: /Which gas law describes it\?$/ },
    {
      title: 'Which way does it change?',
      match: /changes: .* What happens to its/,
      oneExplanation: true,
    },
    {
      title: 'Solve a gas law',
      match: /\. Find [PVTn]₂? in /,
      open: CHECK_WITHIN,
    },
  ],
  '/tug-of-bonds': [
    {
      title: 'What kind of bond',
      match: /^What kind of bond forms/,
      same: (q) => unordered(q.shown, '–'),
      oneExplanation: true,
    },
    {
      title: 'Who gets more of the pair',
      match: /gets more of the shared pair/,
      same: (q) => unordered(q.shown, '–'),
      oneExplanation: true,
    },
    {
      title: 'Most polar of four',
      match: /bonds is the most polar/,
      open: 'Any four bonds that aren’t ionic, no two within 0.1 of each other in ΔEN. The answer is the one with the biggest ΔEN.',
    },
  ],
};

const sameByDefault = (q: QuickQuestion) =>
  [q.prompt, q.shown, rightAnswer(q)].join('|');

const courseIds = Object.keys(COURSES) as Course[];

const banks = new Map<string, Bank[]>();

/** Every question a page's source can ask, by kind, with the courses that meet it */
export function questionBank(page: string): Bank[] {
  if (!banks.has(page)) banks.set(page, collect(page));
  return banks.get(page)!;
}

function collect(page: string): Bank[] {
  const { levels, question } = QUESTION_SOURCES[page];
  const found = KINDS[page].map((kind) => ({
    kind,
    items: new Map<string, Asked>(),
  }));
  const lowest = Math.min(...courseIds.map((c) => levels[c][0]));
  const highest = Math.max(...courseIds.map((c) => levels[c][1]));

  for (let level = lowest; level <= highest; level++) {
    const here = courseIds.filter(
      (c) => levels[c][0] <= level && level <= levels[c][1],
    );
    let quiet = 0;
    for (let seed = 0; quiet < QUIET; seed++) {
      quiet++;
      const q = question(createRng(seed), level);
      const into = found.find(({ kind }) => kind.match.test(q.prompt));
      if (!into) throw new Error(`No kind for this question: ${q.prompt}`);
      const { kind, items } = into;
      const key = (kind.same ?? sameByDefault)(q);
      const known = items.get(key);
      if (known) {
        const courses = courseIds.filter(
          (c) => known.courses.includes(c) || here.includes(c),
        );
        if (courses.length > known.courses.length) quiet = 0;
        known.courses = courses;
        continue;
      }
      if (kind.open) {
        // a few from each level, so both courses' are seen
        const fromHere = [...items.values()].filter(
          (i) => i.courses.join() === here.join(),
        );
        const room = Math.ceil(EXAMPLES / 2);
        if (items.size >= EXAMPLES || fromHere.length >= room) continue;
      }
      items.set(key, { question: q, courses: here });
      quiet = 0;
    }
  }
  return found.map(({ kind, items }) => ({
    ...kind,
    items: [...items.values()],
  }));
}
