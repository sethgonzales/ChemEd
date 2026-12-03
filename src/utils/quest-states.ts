// States of Matter questions for the Dungeon Quest, from the substances the
// simulation heats and cools, each with its cited phase data.

import { SUBSTANCES, type Substance } from '~/constants/substances';
import {
  numberChoices,
  pick,
  shuffle,
  textChoices,
  type Course,
  type QuickQuestion,
  type Rng,
} from '~/utils/quest';
import {
  PARTICLE_MOTION,
  phaseOf,
  temperatureRange,
} from '~/utils/states-of-matter';
import type { Phase } from '~/utils/guide';

// how the particles move first; then what a heating curve's parts mean; and
// (AP) why, and the heat a change of state takes
export const STATES_LEVELS: Record<Course, [number, number]> = {
  general: [1, 2],
  ap: [2, 3],
};

const CLEAR_OF_CHANGE = 5; // °C at least between a question's temperature and a phase change
const SPREAD = 30; // °C, how far past a change a temperature can be
const MOLES = [0.5, 1, 2, 3];

const celsius = (t: number) => `${String(t).replace('-', '−')} °C`;

const PHASES: Phase[] = ['Solid', 'Liquid', 'Gas'];

/** A whole-degree temperature in a phase, well clear of its changes */
function temperatureIn(rng: Rng, s: Substance, phase: Phase) {
  const gap = CLEAR_OF_CHANGE;
  return Math.round(
    phase === 'Solid'
      ? s.meltC - gap - rng() * SPREAD
      : phase === 'Liquid'
        ? s.meltC + gap + rng() * (s.boilC - s.meltC - 2 * gap)
        : s.boilC + gap + rng() * SPREAD,
  );
}

// ---- The Wyrm's questions (the boss): the rooms' ideas, put in words, since
// a boss question has no picture. How the particles move in each state, what
// a heating curve's flat and sloped parts mean, and (AP) why. Never a
// melting or boiling point to recall.

const STATES = 'States of matter';
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);
const MOVES =
  'A solid’s particles are packed tightly, vibrating in place; a liquid’s stay close but slide past each other; a gas’s are spread out, flying around fast.';

/** A substance's particles move like this: which state is it in? */
function motionToState(rng: Rng): QuickQuestion {
  const s = pick(rng, SUBSTANCES);
  const phase = pick(rng, PHASES);
  return {
    prompt: `A sample of ${s.name.toLowerCase()}: its particles are ${PARTICLE_MOTION[phase]}. Which state of matter is it in?`,
    about: s.name,
    ...textChoices(rng, phase, PHASES),
    explain: MOVES,
  };
}

/** How do the particles move in a substance's solid, liquid or gas? */
function stateToMotion(rng: Rng): QuickQuestion {
  const s = pick(rng, SUBSTANCES);
  const phase = pick(rng, PHASES);
  return {
    prompt: `How do the particles of ${phase.toLowerCase()} ${s.name.toLowerCase()} move?`,
    about: s.name,
    ...textChoices(
      rng,
      capital(PARTICLE_MOTION[phase]),
      PHASES.map((p) => capital(PARTICLE_MOTION[p])),
    ),
    explain: MOVES,
  };
}

// the four changes of state between the three, and which way the heat goes:
// a change absorbs heat on the way up and releases it on the way back down
const CHANGES = [
  {
    name: 'Melting',
    verb: 'melts',
    from: 'Solid',
    to: 'Liquid',
    takesIn: true,
  },
  {
    name: 'Freezing',
    verb: 'freezes',
    from: 'Liquid',
    to: 'Solid',
    takesIn: false,
  },
  { name: 'Boiling', verb: 'boils', from: 'Liquid', to: 'Gas', takesIn: true },
  {
    name: 'Condensing',
    verb: 'condenses',
    from: 'Gas',
    to: 'Liquid',
    takesIn: false,
  },
] as const;

/** The particles go from moving like this to like that: what change is it? */
function changeFromMotion(rng: Rng): QuickQuestion {
  const s = pick(rng, SUBSTANCES);
  const c = pick(rng, CHANGES);
  return {
    prompt: `${s.name}’s particles go from ${PARTICLE_MOTION[c.from]} to ${PARTICLE_MOTION[c.to]}. What change of state is that?`,
    about: s.name,
    ...textChoices(
      rng,
      c.name,
      CHANGES.map((o) => o.name),
    ),
    explain: `${c.from} to ${c.to.toLowerCase()} is ${c.name.toLowerCase()}. ${MOVES}`,
  };
}

const TAKES_IN = 'It takes in heat';
const GIVES_OUT = 'It gives out heat';

/** Does a change of state take in heat, or give it out? */
function heatDirection(rng: Rng): QuickQuestion {
  const s = pick(rng, SUBSTANCES);
  const c = pick(rng, CHANGES);
  return {
    prompt: `When ${s.name.toLowerCase()} ${c.verb}, does it take in heat or give it out?`,
    about: s.name,
    ...textChoices(rng, c.takesIn ? TAKES_IN : GIVES_OUT, [
      TAKES_IN,
      GIVES_OUT,
      'Neither: its temperature stays the same, so no heat moves',
    ]),
    explain: c.takesIn
      ? `${c.name} takes in heat, and the temperature holds steady while it does: the heat goes into changing the state.`
      : `${c.name} gives out heat, the reverse of ${c.name === 'Freezing' ? 'melting' : 'boiling'}, which takes it in. The temperature holds steady while it does.`,
  };
}

// a heating curve from a solid, in order: warming parts and flat parts
const SLOPES = ['Solid', 'Liquid', 'Gas'] as const;
const FLATS = ['Melting', 'Boiling'] as const;
const ORDINAL = ['first', 'second', 'third'];

/** Along the curve's nth sloped (or flat) part, what's going on? */
function curveStage(rng: Rng): QuickQuestion {
  const s = pick(rng, SUBSTANCES);
  const name = s.name.toLowerCase();
  const explain = `Heated from a solid, ${name} warms as a solid, melts (a flat part), warms as a liquid, boils (another flat part), then warms as a gas.`;
  if (rng() < 0.6) {
    const i = Math.floor(rng() * SLOPES.length);
    return {
      prompt: `Heating ${name} from a solid, which state is warming up along the curve’s ${ORDINAL[i]} sloped part?`,
      about: s.name,
      ...textChoices(rng, SLOPES[i], PHASES),
      explain,
    };
  }
  const i = Math.floor(rng() * FLATS.length);
  return {
    prompt: `Heating ${name} from a solid, which change of state happens along the curve’s ${ORDINAL[i]} flat part?`,
    about: s.name,
    ...textChoices(
      rng,
      FLATS[i],
      CHANGES.map((c) => c.name),
    ),
    explain,
  };
}

// heat added along a flat part changes the state, not the temperature (latent
// heat); along a sloped part it raises one state's temperature (sensible heat)
const FLAT = 'It’s changing state';
const SLOPED = 'One state is warming up';
const CURVE_WRONG = [
  'The particles have stopped moving',
  'Heat has stopped being added',
];

function flatPart(rng: Rng): QuickQuestion {
  return {
    prompt:
      'A heating curve goes flat for a while, even though heat is still being added. What’s happening to the substance there?',
    about: 'Heating curves',
    ...textChoices(rng, FLAT, [SLOPED, ...CURVE_WRONG]),
    explain:
      'Along a flat part it’s melting or boiling: the heat goes into changing its state, so the temperature holds steady until the change is done.',
  };
}

function slopedPart(rng: Rng): QuickQuestion {
  return {
    prompt:
      'Along a sloped part of a heating curve, the temperature climbs. What’s happening to the substance there?',
    about: 'Heating curves',
    ...textChoices(rng, SLOPED, [FLAT, ...CURVE_WRONG]),
    explain:
      'Along a sloped part the heat raises the temperature of one state: solid, liquid or gas. The flat parts between them are where it changes state.',
  };
}

/** Which change of state is the higher flat part? (from the substance's data) */
function higherFlat(rng: Rng): QuickQuestion {
  const s = pick(rng, SUBSTANCES);
  const name = s.name.toLowerCase();
  return {
    prompt: `${s.name}’s heating curve has two flat parts. Which change of state is the higher one?`,
    about: s.name,
    ...textChoices(rng, 'Boiling', ['Melting', 'Freezing', 'Condensing']),
    explain: `Heated from a solid, ${name} melts first, at the lower flat part (${celsius(s.meltC)}), then boils at the higher one (${celsius(s.boilC)}).`,
  };
}

// a change of state releases heat on the way back down (latent heat)
function coolingFlat(rng: Rng): QuickQuestion {
  return {
    prompt:
      'Cooling a liquid, the temperature holds steady while it freezes. What’s happening to the heat then?',
    about: 'Cooling curves',
    ...textChoices(rng, 'It’s being released as the liquid freezes', [
      'It’s being absorbed as the liquid freezes',
      'No heat moves in or out',
      'The particles have stopped moving',
    ]),
    explain:
      'Freezing releases heat, so the temperature holds steady until it’s all solid. It’s the reverse of melting, which absorbs heat.',
  };
}

/** AP: why the temperature doesn't climb while it boils or melts */
function whyFlat(rng: Rng): QuickQuestion {
  const melting = rng() < 0.5;
  return {
    prompt: `Heat is still being added while a substance ${melting ? 'melts' : 'boils'}, yet its temperature doesn’t rise. Why?`,
    about: 'Heating curves',
    ...textChoices(
      rng,
      'The heat goes into changing the state, not into raising the temperature',
      [
        `The particles stop moving while it ${melting ? 'melts' : 'boils'}`,
        'The heat escapes as fast as it’s added',
        'The thermometer can’t read during a change of state',
      ],
    ),
    explain: `While it ${melting ? 'melts' : 'boils'}, the heat absorbed (latent heat) changes its state at a constant temperature.`,
  };
}

// evaporating takes energy for the particles to overcome their attractions
function whyBoilingTakesHeat(rng: Rng): QuickQuestion {
  return {
    prompt:
      'Why does a liquid take in heat as it boils, even though its temperature stays the same?',
    about: 'Heating curves',
    ...textChoices(
      rng,
      'Its particles need energy to overcome the attractions between them',
      [
        'Its particles need energy to get smaller',
        'Its particles need energy to stop moving',
        'The heat is stored as a higher temperature',
      ],
    ),
    explain:
      'To become a gas, the particles have to overcome the attractions holding them close together. That takes energy, though the temperature doesn’t change.',
  };
}

/** AP: the boiling flat part is longer: what does that show? */
function longerFlat(rng: Rng): QuickQuestion {
  // only where the data says boiling takes more heat
  const s = pick(
    rng,
    SUBSTANCES.filter((o) => o.vaporizationKJ > o.fusionKJ),
  );
  return {
    prompt: `On ${s.name.toLowerCase()}’s heating curve, heated at a steady rate, the boiling flat part is longer than the melting one. What does that show?`,
    about: s.name,
    ...textChoices(rng, 'Boiling takes more heat per mole than melting', [
      'Melting takes more heat per mole than boiling',
      'It boils at a lower temperature than it melts',
      'Its particles stop moving while it boils',
    ]),
    explain: `How long a flat part lasts is the heat its change takes: ${s.vaporizationKJ} kJ/mol to boil, ${s.fusionKJ} kJ/mol to melt.`,
  };
}

/** AP: the heat a flat part takes, n × ΔH, with both ΔH values given */
function heatSum(rng: Rng): QuickQuestion {
  const s = pick(rng, SUBSTANCES);
  const n = pick(rng, MOLES);
  const melt = rng() < 0.5;
  const perMole = melt ? s.fusionKJ : s.vaporizationKJ;
  const other = melt ? s.vaporizationKJ : s.fusionKJ;
  const kJ = (q: number) => `${q.toFixed(2)} kJ`;
  const name = s.name.toLowerCase();
  return {
    prompt: `${s.name}’s ΔH of fusion is ${s.fusionKJ} kJ/mol and its ΔH of vaporization is ${s.vaporizationKJ} kJ/mol. How much heat does it take to ${melt ? 'melt' : 'boil'} ${n} mol of ${name} at its ${melt ? 'melting' : 'boiling'} point?`,
    about: s.name,
    ...numberChoices(
      rng,
      n * perMole,
      [
        n * other, // the other change's ΔH
        perMole, // forgetting the moles
        perMole / n,
        2 * n * perMole,
      ],
      kJ,
    ),
    explain: `${melt ? 'Melting' : 'Boiling'} is the ${melt ? 'fusion' : 'vaporization'} flat part: heat = moles × ΔH = ${n} mol × ${perMole} kJ/mol = ${kJ(n * perMole)}.`,
  };
}

/** How the states differ, from the cited descriptions */
const factQuestion = (facts: () => Fact[]) => (rng: Rng) => {
  const fact = pick(rng, facts());
  return {
    prompt: fact.prompt,
    about: STATES,
    ...textChoices(rng, fact.right, fact.wrong ?? PHASES),
    explain: fact.explain,
  };
};

const BOSS_ASKS: Record<number, ((rng: Rng) => QuickQuestion)[]> = {
  1: [
    motionToState,
    stateToMotion,
    changeFromMotion,
    heatDirection,
    factQuestion(() => GENERAL_FACTS),
  ],
  2: [
    motionToState,
    stateToMotion,
    changeFromMotion,
    heatDirection,
    factQuestion(() => GENERAL_FACTS),
    flatPart,
    slopedPart,
    curveStage,
    higherFlat,
    coolingFlat,
  ],
  3: [
    stateToMotion,
    changeFromMotion,
    heatDirection,
    flatPart,
    slopedPart,
    curveStage,
    coolingFlat,
    factQuestion(() => AP_FACTS),
    whyFlat,
    whyBoilingTakesHeat,
    longerFlat,
    heatSum,
  ],
};

/** A States of Matter question for the Wyrm (the boss) */
export function statesQuestion(rng: Rng, level: number): QuickQuestion {
  return pick(rng, BOSS_ASKS[level])(rng);
}

// ---- The Wyrm's rooms: what the particles show, reading the heating curve,
// and how the states differ

export type StatesRoom =
  | {
      kind: 'particles';
      substance: Substance;
      tempC: number;
      question: QuickQuestion;
    }
  | { kind: 'curve'; substance: Substance; question: QuickQuestion }
  | { kind: 'concept'; question: QuickQuestion };

/** Which state do these particles show? */
function particlesRoom(rng: Rng, substance: Substance): StatesRoom {
  const tempC = temperatureIn(rng, substance, pick(rng, PHASES));
  const right = phaseOf(substance, tempC);
  return {
    kind: 'particles',
    substance,
    tempC,
    question: {
      prompt: 'Which state of matter are these particles in?',
      about: substance.name,
      ...textChoices(rng, right, PHASES),
      explain: `The particles are ${PARTICLE_MOTION[right]}: a ${right.toLowerCase()}.`,
    },
  };
}

// a heating curve's five segments, as the room letters them
export const CURVE_SEGMENTS = [
  { letter: 'A', what: 'warming as a solid' },
  { letter: 'B', what: 'melting' },
  { letter: 'C', what: 'warming as a liquid' },
  { letter: 'D', what: 'boiling' },
  { letter: 'E', what: 'warming as a gas' },
] as const;
const LETTERS = CURVE_SEGMENTS.map((g) => g.letter);
const degrees = (t: number) => celsius(Math.round(t)); // as the axis shows it

type CurveAsk = (rng: Rng, s: Substance) => QuickQuestion;

const segmentAsk: CurveAsk = (rng, s) => {
  const { letter, what } = pick(rng, CURVE_SEGMENTS);
  const name = s.name.toLowerCase();
  return {
    prompt: `On ${name}’s heating curve, which segment shows it ${what}?`,
    about: s.name,
    // every letter, in order, as on the curve
    choices: [...LETTERS],
    answer: LETTERS.indexOf(letter),
    explain: `Sloped segments warm one state (A solid, C liquid, E gas); flat ones change state (B melting at ${degrees(s.meltC)}, D boiling at ${degrees(s.boilC)}).`,
  };
};

const readingAsk: CurveAsk = (rng, s) => {
  const boil = rng() < 0.5;
  const t = boil ? s.boilC : s.meltC;
  const { min, max } = temperatureRange(s);
  return {
    prompt: `Read the curve: at what temperature does it ${boil ? 'boil' : 'melt'}?`,
    about: s.name,
    ...textChoices(rng, degrees(t), [
      degrees(boil ? s.meltC : s.boilC), // the other flat segment
      degrees(min),
      degrees(max),
    ]),
    explain: `It ${boil ? 'boils' : 'melts'} along the flat segment ${boil ? 'D' : 'B'}, level with ${degrees(t)} on the temperature axis.`,
  };
};

// heat absorbed in a change of state leaves the temperature alone (latent heat)
const flatAsk: CurveAsk = (rng, s) => {
  const melting = rng() < 0.5;
  const right =
    'The heat goes into changing the state, not into raising the temperature';
  return {
    prompt: `Heat is still being added along segment ${melting ? 'B' : 'D'}. Why does the temperature stay the same?`,
    about: s.name,
    ...textChoices(rng, right, [
      'The particles stop moving while it ' + (melting ? 'melts' : 'boils'),
      'The heat escapes as fast as it’s added',
      'The thermometer can’t read during a change of state',
    ]),
    explain: `While it ${melting ? 'melts' : 'boils'}, the heat absorbed (latent heat) changes its state at a constant temperature.`,
  };
};

// plateau lengths are the heats of fusion and vaporization, per mole
const longerAsk: CurveAsk = (rng, s) => ({
  prompt: `On ${s.name.toLowerCase()}’s curve, segment D is longer than segment B. What does that show?`,
  about: s.name,
  ...textChoices(rng, 'Boiling takes more heat per mole than melting', [
    'Melting takes more heat per mole than boiling',
    'It boils at a lower temperature than it melts',
    'The liquid warms faster than the solid',
  ]),
  explain: `The flat segments’ lengths are the heat each change takes: ${s.vaporizationKJ} kJ/mol to boil, ${s.fusionKJ} kJ/mol to melt.`,
});

const CURVE_ASKS: Record<Course, CurveAsk[]> = {
  general: [segmentAsk, readingAsk],
  ap: [segmentAsk, readingAsk, flatAsk, longerAsk],
};

// How the states differ, from Wikipedia's State of matter (stateOfMatter)
interface Fact {
  prompt: string;
  right: string;
  wrong?: string[]; // defaults to the other two states
  explain: string;
}
const GENERAL_FACTS: Fact[] = [
  {
    prompt: 'Which state of matter has a definite shape and a definite volume?',
    right: 'Solid',
    explain:
      'A solid’s particles are held in fixed positions, so it keeps its shape and its volume.',
  },
  {
    prompt:
      'Which state keeps its volume but takes the shape of its container?',
    right: 'Liquid',
    explain:
      'A liquid’s particles stay close but move past one another: its volume stays the same, its shape follows the container.',
  },
  {
    prompt: 'Which state expands to fill its whole container?',
    right: 'Gas',
    explain:
      'A gas has no definite shape or volume; it fills whatever container holds it.',
  },
  {
    prompt: 'In which state are the particles farthest apart?',
    right: 'Gas',
    explain:
      'In a gas the particles are, on average, much farther apart than their own size.',
  },
  {
    prompt: 'In which state can the particles only vibrate in fixed positions?',
    right: 'Solid',
    explain:
      'In a solid the forces between particles are so strong that they can only vibrate in place.',
  },
  {
    prompt:
      'In which state are the particles close together but able to move past one another?',
    right: 'Liquid',
    explain:
      'A liquid’s particles stay close together but have enough energy to slide past one another.',
  },
  {
    prompt: 'Which state is easily compressed?',
    right: 'Gas',
    explain:
      'A gas is compressible, since its particles are far apart; liquids and solids barely compress.',
  },
];
const AP_FACTS: Fact[] = [
  {
    prompt:
      'In which state do intermolecular forces have the least effect on the particles?',
    right: 'Gas',
    explain:
      'Gas particles have enough kinetic energy, and are far enough apart, that the forces between them have little effect.',
  },
  {
    prompt:
      'Why can a gas be squeezed into a smaller volume, but a liquid hardly at all?',
    right: 'Gas particles are far apart, with mostly empty space between them',
    wrong: [
      'Gas particles are smaller than liquid particles',
      'Gas particles have no mass',
      'Liquid particles are held in fixed positions',
    ],
    explain:
      'The distance between gas particles is much greater than their size, so there’s room to push them together; a liquid’s particles are already close.',
  },
  {
    prompt:
      'What lets a liquid’s particles move past one another, when a solid’s can only vibrate?',
    right:
      'They have enough energy to move, though the forces between them still matter',
    wrong: [
      'The forces between them disappear',
      'They are much farther apart than in a solid',
      'They have no kinetic energy',
    ],
    explain:
      'In a liquid the intermolecular forces still hold the particles close, but they have enough energy to move relative to one another.',
  },
];
const FACTS: Record<Course, Fact[]> = {
  general: GENERAL_FACTS,
  ap: [...GENERAL_FACTS, ...AP_FACTS, ...AP_FACTS], // the deeper ones, often
};

function conceptRoom(rng: Rng, course: Course): StatesRoom {
  const fact = pick(rng, FACTS[course]);
  return {
    kind: 'concept',
    question: {
      prompt: fact.prompt,
      about: 'States of matter',
      ...textChoices(rng, fact.right, fact.wrong ?? PHASES),
      explain: fact.explain,
    },
  };
}

/** The Wyrm's three rooms, each on a different substance where there's one */
export function statesRooms(rng: Rng, course: Course): StatesRoom[] {
  const [first, second] = shuffle(rng, SUBSTANCES);
  return [
    particlesRoom(rng, first),
    {
      kind: 'curve',
      substance: second,
      question: pick(rng, CURVE_ASKS[course])(rng, second),
    },
    conceptRoom(rng, course),
  ];
}
