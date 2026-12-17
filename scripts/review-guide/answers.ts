// The answer keys, worked out by the app's own code from the app's own data.

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import LewisCanvas from '~/components/lewis-canvas';
import { BROS } from '~/constants/bros';
import { COUPLES } from '~/constants/electrochemistry';
import { ELEMENTS } from '~/constants/elements';
import { LEVELS as LEWIS_LEVELS, MOLECULES } from '~/constants/molecules';
import { REACTION_LEVELS, REACTIONS } from '~/constants/reactions';
import { SUBSTANCES } from '~/constants/substances';
import {
  ANALYTE_VOLUME,
  ANALYTES,
  INDICATORS,
  TITRANT_CONCENTRATION,
  titrantFor,
} from '~/constants/titrations';
import { planFlight } from '~/utils/balloon-flight';
import { gasLeg, LEVELS, startLevel } from '~/utils/balloon-game';
import {
  ask,
  briefing,
  hint,
  verdict,
  worked,
} from '~/utils/balloon-briefings';
import { rightAnswer as legAnswer, type GasLeg } from '~/utils/balloon-legs';
import {
  checkPrediction,
  ELECTROLYSIS,
  formatPotential,
  minimumVoltage,
  tableValue,
  type Cell as VoltaicCell,
  type ElectrolysisSetup,
} from '~/utils/electrochemistry';
import {
  formatConfiguration,
  groundState,
  ionConfiguration,
  isException,
} from '~/utils/electron-configurations';
import { fromSI } from '~/utils/gas-laws';
import {
  formalCharge,
  formatFormula,
  fromAnswer,
  type Answer,
  type LewisStructure,
  type Molecule,
} from '~/utils/lewis';
import { layoutSkeleton } from '~/utils/lewis-layout';
import { PREDICT_POOL, predict } from '~/utils/predict';
import { COURSES, createRng, type Course } from '~/utils/quest';
import { balancingRooms } from '~/utils/quest-balancing';
import { configurationRooms } from '~/utils/quest-electrons';
import { problemText, roomProblem } from '~/utils/quest-gases';
import { lewisRooms, type StructureChoice } from '~/utils/quest-lewis';
import { elementRiddle } from '~/utils/quest-periodic';
import { statesRooms } from '~/utils/quest-states';
import { titrationPool } from '~/utils/quest-titrations';
import { balancedEquation, examplesOf } from '~/utils/reaction-particles';
import {
  apTags,
  classify,
  explain,
  SORT_POOL,
  TYPES,
} from '~/utils/reaction-types';
import { parseEquation } from '~/utils/reactions';
import {
  equivalenceVolumes,
  indicatorColorName,
  phAfter,
} from '~/utils/titrations';
import {
  BOND_NAMES,
  bondType,
  cleanPair,
  deltaEN,
  outcome,
} from '~/utils/tug-of-bonds';
import {
  answers,
  esc,
  h,
  list,
  p,
  said,
  table,
  template,
  type Cell,
} from './html';
import { questionBank, rightAnswer, type Asked } from './questions';

const courseIds = Object.keys(COURSES) as Course[];
const SHORT: Record<Course, string> = { general: 'General', ap: 'AP' };
const coursesText = (courses: Course[]) =>
  courses.length === courseIds.length
    ? 'Both'
    : courses.map((c) => SHORT[c]).join();
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

// --- Reaction Balancing ---

export const balancingKey = () =>
  Object.entries(REACTION_LEVELS)
    .map(
      ([level, name]) =>
        h(5, `Level ${level}: ${name}`) +
        table(
          ['Reaction', 'Balanced equation', 'Coefficients'],
          REACTIONS.filter((r) => r.level === Number(level)).map((r) => [
            r.name,
            balancedEquation(parseEquation(r.equation), r.answer),
            r.answer.join(', '),
          ]),
          { widths: [30, 50, 20] },
        ),
    )
    .join('');

// --- Lewis Structures ---

// px, matching the app's drawing scale at its usual zoom
const BOND = 96;
const AROUND = 100; // for labels and lone pairs
const AROUND_BRACKETS = 170; // and for brackets, with their charge outside

/** A structure drawn as the app draws it, formal charges and brackets too */
function drawing(s: LewisStructure) {
  // the canvas draws out from its center, so the structure is centered on it
  const [x, y] = (['x', 'y'] as const).map((k) => {
    const at = s.atoms.map((a) => a[k]);
    return {
      mid: (Math.min(...at) + Math.max(...at)) / 2,
      size: Math.max(...at) - Math.min(...at),
    };
  });
  const svg = renderToStaticMarkup(
    createElement(LewisCanvas, {
      structure: {
        ...s,
        atoms: s.atoms.map((a) => ({ ...a, x: a.x - x.mid, y: a.y - y.mid })),
      },
      onTap: () => {},
      onPress: () => {},
      hints: false,
    }),
  );
  const around = s.bracket ? AROUND_BRACKETS : AROUND;
  return `<span class="lewis" aria-hidden="true" style="width:${x.size * BOND + around}px;height:${y.size * BOND + around}px">${svg}</span>`;
}

function answerDrawing(m: Molecule, a: Answer) {
  const s = fromAnswer(layoutSkeleton(m.skeleton), a);
  return drawing({
    ...s,
    atoms: s.atoms.map((atom) => {
      const charge = formalCharge(s, atom.id);
      return charge ? { ...atom, marks: { charge } } : atom;
    }),
    ...(m.charge && m.skeleton.atoms.length > 1
      ? { bracket: { charge: m.charge } }
      : {}),
  });
}

const moleculeName = (m: Molecule) =>
  `${m.name} (${formatFormula(m.formula, m.charge)})`;

export const lewisKey = () =>
  Object.entries(LEWIS_LEVELS)
    .map(
      ([level, name]) =>
        h(5, `Level ${level}: ${name}`) +
        `<div class="molecules">${MOLECULES.filter(
          (m) => m.level === Number(level),
        )
          .map(
            (m) =>
              `<figure><figcaption><b>${esc(m.name)}</b> (${formatFormula(m.formula, m.charge)})${
                m.answers.length > 1
                  ? `: ${m.answers.length} resonance structures`
                  : ''
              }</figcaption><div>${m.answers
                .map((a) => answerDrawing(m, a))
                .join('')}</div>${
                m.alsoAccepted
                  ? `<p>Also accepted${m.alsoAccepted.length > 1 ? `, any of ${m.alsoAccepted.length}` : ''}:</p><div>${m.alsoAccepted
                      .map((a) => answerDrawing(m, a))
                      .join('')}</div>${p(m.note ?? '', 'note')}`
                  : ''
              }</figure>`,
          )
          .join('')}</div>`,
    )
    .join('');

// --- Electron Configurations ---

const ion = (z: number, charge: number) => {
  const occ = z > charge ? ionConfiguration(z, charge) : null;
  return occ?.length ? formatConfiguration(occ, { shorthand: true }) : '–';
};

export const configurationKey = () =>
  h(5, 'Neutral atoms') +
  p('Elements marked * are exceptions to the Aufbau order.') +
  table(
    ['Z', 'Element', 'Full', 'Shorthand'],
    ELEMENTS.map(({ atomicNumber: z, name, symbol }) => [
      String(z),
      `${name} (${symbol})${isException(z) ? ' *' : ''}`,
      formatConfiguration(groundState(z)),
      formatConfiguration(groundState(z), { shorthand: true }),
    ]),
    { widths: [5, 20, 47, 28] },
  ) +
  h(5, 'Ions') +
  p(
    'What Build marks as right for each charge it offers, in shorthand. A dash means no ion to draw. Build lets a student give any element any of these charges, so this follows the app’s rule for adding and removing electrons: it doesn’t mean the ion exists, and only the neutral atoms come from a cited source.',
  ) +
  table(
    ['Element', '3−', '2−', '1−', '1+', '2+', '3+'],
    ELEMENTS.map(({ atomicNumber: z, symbol }) => [
      symbol,
      ...[-3, -2, -1, 1, 2, 3].map((q) => ion(z, q)),
    ]),
    { widths: [10] },
  );

// --- States of Matter ---

export const substancesTable = () =>
  table(
    ['Substance', 'Melts', 'Boils', 'ΔH of fusion', 'ΔH of vaporization'],
    SUBSTANCES.map((s) => [
      `${s.name} (${s.formula})`,
      `${s.meltC} °C`,
      `${s.boilC} °C`,
      `${s.fusionKJ} kJ/mol`,
      `${s.vaporizationKJ} kJ/mol`,
    ]),
  );

// --- Titrations ---

export const analyteTable = () =>
  table(
    ['Analyte', 'Lab flask', 'Titrant', 'pKa', 'Equivalence', 'pH there'],
    ANALYTES.map((a) => {
      const points = equivalenceVolumes(a, a.labConcentration).filter(
        (e) => e.visible,
      );
      return [
        `${a.name} (${a.formula})`,
        `${ANALYTE_VOLUME} mL, ${a.labConcentration} M`,
        `${TITRANT_CONCENTRATION} M ${titrantFor(a)}`,
        a.pKas.join(', ') ||
          (a.kind === 'acid' ? 'strong acid' : 'strong base'),
        points.map((e) => `${e.volume.toFixed(2)} mL`).join(', '),
        points
          .map((e) => phAfter(a, a.labConcentration, e.volume).toFixed(2))
          .join(', '),
      ];
    }),
    { widths: [24, 17, 14, 16, 16, 13] },
  ) +
  table(
    ['Indicator', 'Changes from pH', 'Colors, low to high'],
    INDICATORS.map((i) => [
      i.name,
      `${i.low} to ${i.high}`,
      [i.low - 1, (i.low + i.high) / 2, i.high + 1]
        .map((pH) => indicatorColorName(i, pH))
        .join(', '),
    ]),
  );

export const unknownKey = () => {
  const c = (v: number) =>
    ((v * TITRANT_CONCENTRATION) / ANALYTE_VOLUME).toFixed(4);
  const volumes = Array.from({ length: 26 }, (_, i) => 12.5 + i);
  const column = (from: number) => volumes.slice(from, from + 9);
  return (
    p(
      `Every flask holds ${ANALYTE_VOLUME.toFixed(2)} mL and every titrant is ${TITRANT_CONCENTRATION.toFixed(3)} M, reacting 1:1, so the concentration is the volume at the equivalence point × ${TITRANT_CONCENTRATION} ÷ ${ANALYTE_VOLUME}. The unknown is between 0.050 and 0.150 M, and an answer within 2% is right.`,
    ) +
    table(
      ['Volume', 'Answer', 'Volume', 'Answer', 'Volume', 'Answer'],
      column(0).map((_, row) =>
        [0, 9, 18].flatMap((from): Cell[] => {
          const v = column(from)[row];
          return v ? [`${v.toFixed(2)} mL`, `${c(v)} M`] : ['', ''];
        }),
      ),
    )
  );
};

// --- Electrochemistry ---

export const potentialsTable = () =>
  table(
    ['Metal', 'Half-reaction', 'E° in the table', 'Solution'],
    COUPLES.map((c) => [
      c.metal,
      `${c.ion} + ${c.charge === 1 ? '' : c.charge}e⁻ → ${c.id}`,
      `${formatPotential(tableValue(c.eStandard))} V`,
      c.solution,
    ]),
  );

export const cellKey = () =>
  table(
    ['Metals', 'Anode (oxidized)', 'Cathode', 'Cell voltage'],
    COUPLES.flatMap((a, i) =>
      COUPLES.slice(i + 1).map((b) => {
        const half = (id: string) => ({
          electrode: id,
          solution: id,
          concentration: 1,
        });
        const cell: VoltaicCell = {
          left: half(a.id),
          right: half(b.id),
          saltBridge: true,
        };
        // the lower E° is the anode; the app's own marking gives the working
        const [anode, cathode] = a.eStandard < b.eStandard ? [a, b] : [b, a];
        const volts =
          tableValue(cathode.eStandard) - tableValue(anode.eStandard);
        const { verdict } = checkPrediction(cell, {
          anode: anode === a ? 'left' : 'right',
          volts,
        });
        if (verdict !== 'correct')
          throw new Error(`The app disagrees about ${a.id} and ${b.id}`);
        return [
          `${a.metal} and ${b.metal.toLowerCase()}`,
          anode.metal,
          cathode.metal,
          `${formatPotential(tableValue(cathode.eStandard))} − (${formatPotential(tableValue(anode.eStandard))}) = ${volts.toFixed(2)} V`,
        ];
      }),
    ),
    { widths: [30, 20, 18, 32] },
  );

export const electrolysisTable = () =>
  table(
    ['Setup', 'At the cathode (−)', 'At the anode (+)', 'Minimum voltage'],
    (
      [
        ['Electrolysis of water', 'water'],
        ['Copper plating', 'copper-plating'],
        ['Molten sodium chloride', 'molten-nacl'],
      ] as [string, ElectrolysisSetup][]
    ).map(([name, id]) => [
      name,
      ELECTROLYSIS[id].cathode.equation,
      ELECTROLYSIS[id].anode.equation,
      `${minimumVoltage(id).toFixed(2)} V`,
    ]),
  );

// --- Chemical Reactions ---

const equationOf = (r: (typeof REACTIONS)[number]) =>
  balancedEquation(parseEquation(r.equation), r.answer);

export const exploreTable = () =>
  (Object.keys(TYPES) as (keyof typeof TYPES)[])
    .map(
      (type) =>
        h(5, `${capital(type)}: ${TYPES[type].pattern}`) +
        p(TYPES[type].meaning) +
        table(
          ['Reaction', 'Equation', 'AP tags'],
          examplesOf(type).map((r) => [
            r.name,
            equationOf(r),
            apTags(parseEquation(r.equation)).map(capital).join(', ') || '–',
          ]),
          { widths: [30, 48, 22] },
        ),
    )
    .join('');

export const sortKey = () =>
  table(
    ['Equation', 'Type', 'Why'],
    SORT_POOL.map((r) => {
      const reaction = parseEquation(r.equation);
      return [equationOf(r), capital(classify(reaction)), explain(reaction)];
    }),
    { widths: [36, 20, 44] },
  );

export function predictKey() {
  const all = PREDICT_POOL.map(predict);
  const names = (x: (typeof all)[number]) =>
    x.reactants
      .map((r) => `${formatFormula(r.formula)}(${r.state})`)
      .join(' + ');
  const part = (title: string, kind: 'single' | 'double') => {
    const here = all.filter((x) => x.kind === kind);
    return (
      h(5, `${title}: it reacts`) +
      table(
        ['Balanced equation', 'Net ionic equation', 'Spectators', 'Why'],
        here
          .filter((x) => x.products)
          .map((x) => [
            x.equation,
            x.netIonic,
            x.spectators.join(', ') || 'none',
            x.reason,
          ]),
        { widths: [34, 24, 12, 30] },
      ) +
      h(5, `${title}: no reaction`) +
      table(
        ['Reactants', 'Why nothing happens'],
        here.filter((x) => !x.products).map((x) => [names(x), x.reason]),
        { widths: [30, 70] },
      )
    );
  };
  return (
    part('A metal in a solution', 'single') + part('Two solutions', 'double')
  );
}

// --- Dungeon Quest: the bosses ---

const askedRow = (a: Asked): Cell => ({
  html: `${esc(a.question.prompt)}${
    a.question.shown && !a.question.prompt.includes(a.question.shown)
      ? `<div class="shown">${esc(a.question.shown)}</div>`
      : ''
  }`,
});

const inOrder = (items: Asked[]) => {
  const words = ({ question: q }: Asked) => `${q.prompt} ${q.shown ?? ''}`;
  return [...items].sort((a, b) =>
    words(a).localeCompare(words(b), 'en', { numeric: true }),
  );
};

// the same sentence about one thing after another
function compactKey(items: Asked[]) {
  const { shared, parts } = template(items.map((a) => a.question.prompt));
  return (
    p(`“${shared}”`) +
    p(`After a miss, for example: “${items[0].question.explain}”`) +
    answers(
      items.map((a, i) => {
        const { shown = '', prompt } = a.question;
        const asked = [parts[i], prompt.includes(shown) ? '' : shown];
        return [
          asked.filter(Boolean).join(', '),
          rightAnswer(a.question),
          a.courses.length < courseIds.length
            ? `${coursesText(a.courses)} only`
            : undefined,
        ];
      }),
    )
  );
}

/** Every question a page's boss can ask, by kind, with answers */
export const bossKey = (page: string) =>
  questionBank(page)
    .map((k) => {
      const items = inOrder(k.items);
      const title = h(5, `${k.title} (${k.open ? 'examples' : items.length})`);
      if (k.oneExplanation) return title + compactKey(items);
      return (
        title +
        (k.open ? p(k.open) : '') +
        table(
          ['Question', 'Answer', 'After a miss', 'Course'],
          items.map((a) => [
            askedRow(a),
            {
              html: `<b>${esc(rightAnswer(a.question))}</b>${
                k.open
                  ? `<div class="shown">from ${esc(a.question.choices.join(' · '))}</div>`
                  : ''
              }`,
            },
            a.question.explain,
            coursesText(a.courses),
          ]),
          { widths: [38, 22, 31, 9] },
        )
      );
    })
    .join('');

// --- Dungeon Quest: the rooms ---

const QUIET = 600; // plays in a row with nothing new before stopping

/** Everything a room can set, found by playing it over and over */
function roomPool<T>(deal: (seed: number) => T, key: (t: T) => string): T[] {
  const found = new Map<string, T>();
  for (let seed = 0, quiet = 0; quiet < QUIET; seed++, quiet++) {
    const t = deal(seed);
    if (found.has(key(t))) continue;
    found.set(key(t), t);
    quiet = 0;
  }
  return [...found.entries()]
    .sort(([a], [b]) => a.localeCompare(b, 'en', { numeric: true }))
    .map(([, t]) => t);
}

const byCourse = (room: (course: Course) => string) =>
  courseIds
    .map((c) => p({ html: `<b>${COURSES[c]}:</b> ${room(c)}` }))
    .join('');

const riddles = (room: number) =>
  courseIds
    .map((course) => {
      const pool = roomPool(
        (s) => elementRiddle(createRng(s), course, room),
        (r) => `${String(r.answer.atomicNumber).padStart(3, '0')} ${r.prompt}`,
      );
      const { shared, parts } = template(pool.map((r) => r.prompt));
      return (
        h(5, `Room ${room + 1}, ${COURSES[course]}`) +
        p(`“${shared}”`) +
        answers(
          pool.map((r, i) => [
            parts[i],
            `${r.answer.name} (${r.answer.symbol})`,
          ]),
        )
      );
    })
    .join('');

const choiceRow = ({ molecule, options, best }: StructureChoice) =>
  `<figure><figcaption><b>${esc(molecule.name)}</b> (${formatFormula(molecule.formula, molecule.charge)}): an example, best first</figcaption><div>${[
    options[best],
    ...options.filter((_, i) => i !== best),
  ]
    .map((s) =>
      drawing({
        ...s,
        atoms: s.atoms.map((a) => {
          const charge = formalCharge(s, a.id);
          return charge ? { ...a, marks: { charge } } : a;
        }),
      }),
    )
    .join('')}</div></figure>`;

function lewisRoomKey() {
  const rooms = (course: Course, room: number) =>
    roomPool(
      (s) => lewisRooms(createRng(s), course)[room],
      (r) => r.molecule.name,
    );
  const names = (course: Course, room: number) =>
    esc(
      rooms(course, room)
        .map((r) => moleculeName(r.molecule))
        .join(', '),
    );
  return (
    p(
      'Draw rooms are marked against the Lewis Structures key, except that formal charges needn’t be marked. The best structure opens the door, and so does one listed there as also accepted.',
    ) +
    p({
      html: `<b>General Chemistry, room 1:</b> draw ${names('general', 0)}`,
    }) +
    p({
      html: `<b>General Chemistry, room 2:</b> draw ${names('general', 1)}`,
    }) +
    p({ html: `<b>AP Chemistry, room 1:</b> draw ${names('ap', 0)}` }) +
    p({
      html: '<b>AP Chemistry, room 2:</b> choose the best structure by formal charge. The smallest formal charges win.',
    }) +
    `<div class="molecules">${rooms('ap', 1)
      .flatMap((r) => (r.kind === 'choose' ? [choiceRow(r)] : []))
      .join('')}</div>`
  );
}

const statesRoomKey = () =>
  [0, 1, 2]
    .map((room) => {
      const asked = courseIds.map((course) =>
        roomPool(
          (s) => statesRooms(createRng(s), course)[room],
          (r) =>
            `${r.question.about} ${r.question.prompt} ${rightAnswer(r.question)}`,
        ),
      );
      const key = (q: (typeof asked)[0][0]) =>
        `${q.question.about}|${q.question.prompt}|${rightAnswer(q.question)}`;
      const general = new Set(asked[0].map(key));
      const ap = new Set(asked[1].map(key));
      const all = [
        ...asked[0],
        ...asked[1].filter((r) => !general.has(key(r))),
      ];
      return (
        h(5, `Room ${room + 1}`) +
        table(
          ['Question', 'About', 'Answer', 'After answering', 'Course'],
          all.map((r) => [
            {
              html: `${esc(r.question.prompt)}<div class="shown">from ${esc(
                (r.kind === 'concept' || r.kind === 'curve'
                  ? r.question.choices.slice()
                  : ['Solid', 'Liquid', 'Gas']
                ).join(' · '),
              )}</div>`,
            },
            r.question.about,
            { html: `<b>${esc(rightAnswer(r.question))}</b>` },
            r.question.explain,
            coursesText(
              courseIds.filter((c) =>
                (c === 'general' ? general : ap).has(key(r)),
              ),
            ),
          ]),
          { widths: [33, 12, 17, 29, 9] },
        )
      );
    })
    .join('');

const gasRoomKey = () =>
  p(
    'The numbers are new every time, and after each miss. An answer within 2% is right, in any unit offered. Two examples for each room:',
  ) +
  courseIds
    .flatMap((course) =>
      [0, 1].flatMap((room) =>
        [1, 2].map((seed) => {
          const x = roomProblem(createRng(seed * 7 + room), course, room);
          return `<div class="worked">${p({
            html: `<b>${COURSES[course]}, room ${room + 1}:</b> ${esc(problemText(x))}`,
          })}${list(x.worked)}</div>`;
        }),
      ),
    )
    .join('');

/** What opens each of a chamber's rooms */
export const ROOM_KEYS: Record<string, () => string> = {
  periodic: () => riddles(0) + riddles(1),
  electrons: () =>
    p(
      'Draw the orbital diagram and type the notation. The configurations are in the Electron Configurations key.',
    ) +
    [0, 1]
      .map(
        (room) =>
          h(5, `Room ${room + 1}`) +
          byCourse((course) =>
            esc(
              roomPool(
                (s) => configurationRooms(createRng(s), course)[room],
                (t) =>
                  `${String(t.element.atomicNumber).padStart(3, '0')} ${t.charge}`,
              )
                .map((t) =>
                  t.charge
                    ? `${formatFormula(t.element.symbol, t.charge)}: ${ion(t.element.atomicNumber, t.charge)}`
                    : t.element.name,
                )
                .join(', '),
            ),
          ),
      )
      .join(''),
  lewis: lewisRoomKey,
  states: statesRoomKey,
  balancing: () =>
    p(
      'Balance the equation in its smallest whole numbers. The coefficients are in the Reaction Balancing key.',
    ) +
    [0, 1]
      .map(
        (room) =>
          h(5, `Room ${room + 1}`) +
          byCourse((course) =>
            esc(
              roomPool(
                (s) => balancingRooms(createRng(s), course, 2)[room],
                (r) => r.name,
              )
                .map((r) => r.name)
                .join(', '),
            ),
          ),
      )
      .join(''),
  reactions: () =>
    p(
      'The same pairs as Predict in Chemical Reactions, whose key has every answer. The first room starts with a pair that reacts; the second may not. After a miss, Next reactants deals another pair. AP students also balance the equation.',
    ),
  titrations: () =>
    p(
      'The flask has already been titrated: the equivalence point is given, and the student works out the concentration. The Titrations key for Unknown gives every answer.',
    ) +
    byCourse((c) =>
      esc(
        titrationPool(c)
          .map((a) => a.name)
          .join(', '),
      ),
    ),
  electrochemistry: () =>
    p(
      'Name the anode and predict the voltage for two metals. Every pair is in the Electrochemistry key for Predict. A voltage within 0.02 V is right.',
    ),
  gases: gasRoomKey,
};

// --- Balloon Riser ---

const show = (g: GasLeg) => {
  const unit = ask(g).units[0];
  const value = fromSI(legAnswer(g), unit);
  return `${value.toLocaleString('en-US', { maximumFractionDigits: unit === '°C' || unit === 'K' || unit === 'kPa' || unit === 'bar' ? 1 : 0 })} ${unit}`;
};

const SAMPLE_SEED = 1;
// answers this many times the right one, to hear every way of missing
const MISSES_BY = Array.from({ length: 56 }, (_, i) => 0.5 + i * 0.02);

/** One level: what's said on each leg, and an example worked through */
function flightKey(level: (typeof LEVELS)[number]) {
  const start = startLevel('ap', level.id, SAMPLE_SEED);
  const legs = Array.from({ length: start.legs }, (_, leg) =>
    gasLeg({ ...start, leg }),
  );
  const free = level.id === 'free';
  const [g] = legs;
  const route = [g.leg.from, ...legs.map((l) => l.leg.to)].map((x) => x.name);
  const head =
    h(4, `${level.title}${level.ap ? ' (AP only)' : ''}`) +
    p(
      free
        ? 'Five legs, each on a law drawn at random, with three coins on the way. The briefings, hints and verdicts are the ones for each law above and below.'
        : `Route: ${route.join(' → ')}`,
    );
  const examples =
    h(5, free ? 'An example route' : 'Example numbers, worked') +
    table(
      ['Leg', 'Working the Guide shows after a miss', 'Answer'],
      legs.map((l) => [
        `${l.leg.from.name} → ${l.leg.to.name}`,
        {
          html: worked(l)
            .map((w) => `<div>${esc(w)}</div>`)
            .join(''),
        },
        {
          html: `<b>${esc(show(l))}</b><div class="shown">${esc(ask(l).label)}</div>`,
        },
      ]),
      { widths: [22, 58, 20] },
    );
  if (free) return head + examples;

  // briefings can differ from leg to leg (cargo on or off), so try many
  const briefings = new Set<string>();
  for (let seed = 1; seed < 12; seed++) {
    const lines = briefing(gasLeg({ ...start, seed }));
    lines.forEach((l) => briefings.add(l.replace(/\d[\d,.]*/g, '…')));
  }
  const misses = new Set(
    MISSES_BY.flatMap((by) =>
      legs
        .map((l) => ({ l, plan: planFlight(l, legAnswer(l) * by) }))
        .filter(({ plan }) => plan.outcome !== 'landed')
        .map(({ l, plan }) =>
          verdict(plan, l)
            .replace(l.leg.to.name, '{next stop}')
            .replace(l.leg.from.name, '{this stop}'),
        ),
    ),
  );
  const a = ask(g);
  return (
    head +
    said([
      ['Briefing (numbers shown as …)', ...briefings],
      ['Hint, if asked for', hint(g)],
      [`Taking off, after “${a.action}”`, a.flying],
      ['Landing', verdict(planFlight(g, legAnswer(g)), g)],
      ['Missing, depending on how', ...misses],
    ]) +
    examples
  );
}

export const balloonKey = () => LEVELS.map(flightKey).join('');

// --- Tug of Bonds ---

export const brosTable = () =>
  table(
    ['Bro', 'Electronegativity', 'Kind'],
    BROS.map((b) => [
      `${b.name} (${b.symbol})`,
      String(b.en),
      b.metal ? 'Metal' : 'Not a metal',
    ]),
  );

export const matchKey = () =>
  table(
    ['Match', 'ΔEN', 'Right call', 'Who gets the pair'],
    BROS.flatMap((a, i) =>
      BROS.slice(i)
        .filter((b) => cleanPair(a.symbol, b.symbol))
        .map((b): Cell[] => {
          const { winner } = outcome(a.symbol, b.symbol);
          return [
            `${a.name} and ${b.name.toLowerCase()}`,
            String(deltaEN(a.symbol, b.symbol)),
            BOND_NAMES[bondType(a.symbol, b.symbol)],
            winner ? BROS.find((x) => x.symbol === winner)!.name : 'A draw',
          ];
        }),
    ),
    { attr: 'data-match', widths: [36, 12, 28, 24] },
  );
