// What the bros say after a tug, by how it went. Plain data so the lines can
// be rewritten without touching the game. A line picked for a bro must be
// true of any bro in that spot (e.g. any metal that loses its electrons), and
// a line that states a fact needs a source, like any other fact in the app.

import type { SourceId } from '~/constants/sources';

export interface Draw {
  left: string;
  right: string;
}

export interface Win {
  winner: string;
  loser: string;
  after?: string; // the loser, a beat later
}

export const DRAW_LINES: Draw[] = [
  {
    left: 'Sharing is caring, bro.',
    right: 'Same pull, same share. That’s how it should be.',
  },
  {
    left: 'Bro… are we even pulling?',
    right: 'Nobody owns ’em, bro. We all do.',
  },
  { left: 'Equal reps, equal share.', right: 'Respect, bro.' },
];

export const POLAR_LINES: Win[] = [
  {
    winner: 'We share, bro… I just get a little more. I earned it.',
    loser: 'Fine, bro. Just don’t hog them.',
  },
  {
    winner: 'Little more for me, bro. Nothing personal.',
    loser: 'Still sharing. Still bros… I guess.',
  },
];

// The loser is always one of the roster's main-group metals. A main-group
// cation loses all its valence electrons, taking the electronic structure of
// the noble gas before it (OpenStax 7.1).
export const IONIC_LINES_SOURCE: SourceId = 'openstaxIonic';
export const IONIC_LINES: Win[] = [
  {
    winner: 'It’s not personal, bro. It’s just business.',
    loser: 'Bro, those were MY electrons. I’ve got a family.',
    after: '…honestly? Noble gas shell underneath. I feel kinda free.',
  },
  {
    winner: 'Should’ve hit the gym, bro.',
    loser: 'Bro. BRO. Give them back.',
    after: '…I didn’t even want them that much.',
  },
];

// fluorine winning: the most electronegative of them all (Pauling, paulingEN)
export const FLUORINE_WINS = [
  'Nobody out-pulls fluorine, bro.',
  'Most electronegative element on the table, bro. Look it up.',
];

/** One of a set of lines, picked by a seed so a tug keeps its lines */
export const lineFor = <T>(lines: readonly T[], seed: number) =>
  lines[seed % lines.length];
