// What the guide says about each part of the app. Answers and dialogue come
// from the app's own code and data; only the descriptions of what things do
// are written here, and a test checks that every control named still exists.

import { GAMES, INFO_PAGES, SIMULATIONS, SITE } from '~/constants';
import { GENERAL_TIPS, PAGE_TIPS } from '~/constants/guide-tips';
import { CHAMBERS } from '~/constants/quest-chambers';
import {
  DRAW_LINES,
  FLUORINE_WINS,
  IONIC_LINES,
  POLAR_LINES,
} from '~/constants/tug-lines';
import { THEME } from '~/styles/theme';
import { MAX_FORMS } from '~/utils/lewis-editor';
import {
  BUILDS,
  EYE_COLORS,
  FACES,
  FACIAL_HAIR,
  GOGGLES,
  HAIR_COLORS,
  HAIR_STYLES,
  LAB_COATS,
  SHIRTS,
  SKIN_TONES,
} from '~/constants/guide-parts';
import {
  analyteTable,
  balancingKey,
  balloonKey,
  bossKey,
  brosTable,
  cellKey,
  configurationKey,
  electrolysisTable,
  exploreTable,
  lewisKey,
  matchKey,
  potentialsTable,
  predictKey,
  ROOM_KEYS,
  sortKey,
  substancesTable,
  unknownKey,
} from './answers';
import { copyOf } from './files';
import { h, p, said, table } from './html';

export interface Control {
  name: string;
  does: string;
  find?: string; // its words in the source, where they differ from the name
}

export interface Section {
  title: string;
  part: 'The whole app' | 'Featured simulations' | 'Simulations';
  about: string[];
  controls: { title: string; items: Control[] }[];
  answers?: () => string;
  dialogue: () => string;
  files: { file: string; title: string }[]; // whose words it lists
}

type Line = [when: string, ...lines: string[]];

/** Lines from a source file by how they start, so a reworded one can't go stale */
const from = (file: string, ...starts: string[]) =>
  starts.map((start) => {
    const line = copyOf(file).find((c) => c.text.startsWith(start));
    if (!line) throw new Error(`“${start}” isn’t in ${file} any more`);
    return line.text;
  });

const tips = (path: string): Line => [
  'Tips: the first as a welcome, the rest by clicking the Guide',
  ...PAGE_TIPS[path],
];
const ENDPOINT = from(
  'components/titration-bench.tsx',
  'The indicator changed color',
);
const UNDER = 'Unprompted, at most one every two minutes';

const options = (o: Record<string, { name: string }>) =>
  Object.values(o)
    .map((x) => x.name)
    .join(', ');

const component = (name: string, title: string) => ({
  file: `components/${name}.tsx`,
  title,
});
const page = (name: string, title = 'The page') => ({
  file: `pages/${name}.tsx`,
  title,
});
const util = (name: string, title: string) => ({
  file: `utils/${name}.ts`,
  title,
});

export const SECTIONS: Section[] = [
  {
    title: 'Around the app',
    part: 'The whole app',
    about: [
      `The home page is a map of doors: the featured simulations first (Dungeon Quest, Balloon Riser and Tug of Bonds), then the rest. Each door is a link to its page. The header stays at the top of every page, and the Guide, the character each student designs, stands in the bottom-right corner on screens at least 768 px wide.`,
      'Every simulation has a title, one line about it, tabs or pickers, a main picture with its readouts, a row of buttons, and settings last. Its sources are at the bottom of the page.',
      `Every page has its own title, for the browser tab and search results, and its own summary for search results (both in the table of doors below). Shared links use them too. The home page’s are “${SITE.title}” and “${SITE.summary}”, which aren’t shown on the page itself. The site is at ${SITE.url}; a sitemap lists every built page for search engines. The tab’s icon is an 8-bit atom: three crossing orbits around a nucleus, each with an electron.`,
      'The browser remembers the theme, the font, the volume and mute, the Guide’s look and whether it’s hidden, the Dungeon Quest’s setup and stars, and Balloon Riser’s stars. There are no accounts.',
      `At the bottom of every page, links open About (what ChemEd is, a link to every simulation, and the contact email, ${SITE.contact}) and the Privacy Policy (no accounts, what stays in the browser, and what Google Analytics counts, with its sources). Their search titles are “${INFO_PAGES.map((p) => `${p.searchTitle} | ${SITE.name}`).join('” and “')}”.`,
    ],
    controls: [
      {
        title: 'Footer',
        items: [
          { name: 'About', does: 'Opens the About page.' },
          { name: 'Privacy Policy', does: 'Opens the privacy policy.' },
        ],
      },
      {
        title: 'Header',
        items: [
          {
            name: 'ChemEd home',
            does: 'The element tiles that spell ChemEd go back to the home page.',
          },
          {
            name: 'Theme picker',
            find: 'Select theme',
            does: `Changes the app’s colors: ${Object.values(THEME)
              .map((t) => t.label)
              .join(', ')}. On a phone it’s only at the top of the home page.`,
          },
          {
            name: 'Readable font',
            does: 'Swaps the pixel font for a plain one everywhere.',
          },
          {
            name: 'Sound',
            does: 'Opens the volume slider and Mute. Moving the slider also unmutes.',
          },
          { name: 'Change your Guide', does: 'Opens the design screen.' },
        ],
      },
      {
        title: 'The Guide',
        items: [
          {
            name: 'Click the Guide',
            find: 'Your Guide: click for a tip',
            does: 'Shows the page’s next tip, then starts over.',
          },
          {
            name: 'Close message',
            does: 'Closes the speech bubble. Escape does too, and it closes by itself after 4 to 10 seconds.',
          },
          {
            name: 'Hide your Guide',
            does: 'The small ✕ by the Guide. A Show your Guide button takes its place.',
          },
          { name: 'Show your Guide', does: 'Brings the Guide back.' },
        ],
      },
      {
        title: 'Design your Guide',
        items: [
          {
            name: 'Body',
            does: `Body type (${options(BUILDS)}) and skin tone (${options(SKIN_TONES)}).`,
          },
          {
            name: 'Face',
            does: `Face shape (${options(FACES)}), eye color (${options(EYE_COLORS)}) and facial hair (${options(FACIAL_HAIR)}).`,
          },
          {
            name: 'Hair',
            does: `Hair style (${options(HAIR_STYLES)}) and hair color (${options(HAIR_COLORS)}).`,
          },
          {
            name: 'Clothes',
            does: `Shirt (${options(SHIRTS)}), lab coat (${options(LAB_COATS)}) and goggles (${options(GOGGLES)}).`,
          },
          { name: 'Randomize', does: 'Picks every part at random.' },
          {
            name: 'Let’s go!',
            does: 'Saves the look. Close, or Escape, leaves it as it was.',
          },
        ],
      },
      {
        title: 'Keyboard and touch, on every page',
        items: [
          {
            name: 'Tabs',
            find: 'Parts of your Guide',
            does: 'Left and right arrows move between tabs. Tab goes on to what’s inside.',
          },
          {
            name: 'Escape',
            find: 'Close',
            does: 'Closes whatever is open: a menu, the volume panel, a close-up, a message or the design screen.',
          },
          {
            name: 'Back arrow',
            find: 'Back to simulations',
            does: 'Goes back to the home page. In a featured simulation it goes back one step.',
          },
        ],
      },
    ],
    dialogue: () =>
      said([
        [
          'The first thing it says on a visit',
          ...from('utils/guide.ts', 'Hi, I'),
        ],
        tips('/'),
        ['On a page without tips of its own', ...GENERAL_TIPS],
      ]) +
      h(5, 'The doors') +
      table(
        [
          'Door',
          'Kind',
          'Title on its tab and in search results',
          'Search summary',
        ],
        [
          ...GAMES.map((g) => [
            g.title,
            'Featured simulation',
            `${g.searchTitle} | ${SITE.name}`,
            g.summary,
          ]),
          ...SIMULATIONS.map((s) => [
            s.title,
            'Simulation',
            `${s.searchTitle} | ${SITE.name}`,
            s.summary,
          ]),
        ],
      ),
    files: [
      page('index', 'Home page'),
      component('header', 'Header'),
      component('theme-select', 'Theme picker'),
      component('font-button', 'Font button'),
      component('volume-button', 'Sound panel'),
      component('guide-button', 'Guide button'),
      component('guide-designer', 'Design screen'),
      component('guide', 'The Guide'),
      component('your-guide', 'The Guide’s picture, for screen readers'),
      component('card', 'Doors'),
      component('container', 'Page header'),
      component('sources', 'Sources footer'),
      component('site-footer', 'Footer'),
      page('about', 'About page'),
      page('privacy', 'Privacy page'),
      util('guide', 'Everything the Guide says about a student’s work'),
    ],
  },
  {
    title: 'Periodic Table',
    part: 'Simulations',
    about: [
      'All 118 elements. Click one for its atomic number, mass, period, group, block, type, electronegativity, covalent radius and electron configuration. It sets no questions of its own.',
    ],
    controls: [
      {
        title: 'Controls',
        items: [
          {
            name: 'Color',
            find: 'Color: ',
            does: 'Colors the table by block, metals and nonmetals, electronegativity or atomic radius.',
          },
          {
            name: 'Search elements',
            does: 'Dims everything that doesn’t match a name, symbol or number, and counts the matches. Enter picks the first.',
          },
          {
            name: 'The table',
            find: 'Periodic table',
            does: 'Click an element, or move with the arrow keys. On a narrow screen the table scrolls sideways.',
          },
        ],
      },
    ],
    dialogue: () => said([tips('/periodic-table')]),
    files: [page('periodic-table'), component('periodic-grid', 'The table')],
  },
  {
    title: 'States of Matter',
    part: 'Simulations',
    about: [
      'Heat or cool a substance and watch its particles, with its state, its temperature in °C and K, and a heating curve with a dot for where it is. It sets no questions of its own.',
    ],
    controls: [
      {
        title: 'Controls',
        items: [
          {
            name: 'Substance',
            find: 'Substance: ',
            does: 'Water, benzene or mercury. The temperature stays, moved into the new substance’s range if it has to be.',
          },
          {
            name: 'Temperature',
            does: 'The slider. Drag it, or use the arrow keys.',
          },
          {
            name: 'Show heating curve',
            does: 'Shows or hides the curve. On to start with.',
          },
        ],
      },
    ],
    answers: () => h(5, 'The substances') + substancesTable(),
    dialogue: () =>
      said([
        tips('/states-of-matter'),
        [
          `When the state changes. ${UNDER}`,
          ...from(
            'utils/guide.ts',
            'It’s melting',
            'It’s boiling',
            'It’s condensing',
            'It’s freezing',
            'You heated it',
            'You cooled it',
          ),
        ],
      ]),
    files: [
      page('states-of-matter'),
      component('heating-curve', 'Heating curve'),
      util('states-of-matter', 'Particles and phase hints'),
    ],
  },
  {
    title: 'Lewis Structures',
    part: 'Simulations',
    about: [
      'Draw is a free drawing board that checks any structure. Quiz sets a molecule or ion from five levels and marks the drawing against its best structure, resonance included. Formal charges aren’t marked: Hints shows them, and an ion needs only its overall charge, on its brackets. Any δ marks a student adds must be on the right ends.',
    ],
    controls: [
      {
        title: 'Choosing',
        items: [
          {
            name: 'Draw',
            does: 'Free drawing. More… adds any main-group element to the toolbar.',
          },
          { name: 'Quiz', does: 'A set molecule to draw.' },
          {
            name: 'Level',
            does: 'Quiz: single bonds, multiple bonds, ions and formal charge, resonance, octet exceptions.',
          },
          { name: 'Molecule', does: 'Quiz: the molecule or ion to draw.' },
          {
            name: 'Given skeleton',
            does: 'Quiz: starts with the atoms joined by single bonds.',
          },
          { name: 'Empty canvas', does: 'Quiz: starts with nothing.' },
        ],
      },
      {
        title: 'Tools',
        items: [
          {
            name: 'Select',
            does: 'Drag atoms to move them. Drag a lone pair to another atom, or off the drawing to remove it.',
          },
          {
            name: 'Single bond',
            does: 'Click a bond to set it, an atom or empty space to add one, or drag from atom to atom. Open ends take an element.',
          },
          { name: 'Double bond', does: 'The same, as a double bond.' },
          { name: 'Triple bond', does: 'The same, as a triple bond.' },
          { name: 'Lone pair', does: 'Adds a lone pair to an atom.' },
          {
            name: 'Unpaired electron',
            does: 'Adds or removes a single electron.',
          },
          {
            name: 'Curved arrow',
            does: 'Tap a lone pair or bond, then where its electrons go, or drag between them.',
          },
          {
            name: 'Eraser',
            does: 'Removes an atom, bond, lone pair, mark, arrow or brackets.',
          },
          {
            name: 'Positive charge',
            does: 'Raises an atom’s charge mark, or the brackets’, by one.',
          },
          { name: 'Negative charge', does: 'Lowers it by one.' },
          {
            name: 'Partial charge (δ+/δ−)',
            does: 'Steps an atom through δ+, δ− and no mark.',
          },
          {
            name: 'Ion brackets',
            does: 'Puts brackets around the whole structure, or takes them off.',
          },
        ],
      },
      {
        title: 'Buttons and settings',
        items: [
          {
            name: 'Add resonance form',
            does: `Adds another form, with its own tab, up to ${MAX_FORMS} (enough for sulfate, which has the most). At ${MAX_FORMS} it’s disabled.`,
          },
          { name: 'Remove form', does: 'Removes the form on show.' },
          {
            name: 'Check your work',
            does: 'Marks the drawing and rings each atom with a problem in red. Hover over one to see why.',
          },
          { name: 'Undo', does: 'Also Ctrl/⌘+Z.' },
          { name: 'Redo', does: 'Also Ctrl/⌘+Shift+Z or Ctrl+Y.' },
          { name: 'Reset', does: 'Back to the start.' },
          { name: 'Clean Up', does: 'Tidies the layout.' },
          {
            name: 'Snap to bond angles',
            does: 'Lines atoms up as they’re placed. On to start with.',
          },
          {
            name: 'Lone pairs as bars',
            does: 'Draws lone pairs as lines rather than dots.',
          },
          {
            name: 'Show hints',
            does: 'Shows help on the atoms while drawing.',
          },
        ],
      },
      {
        title: 'Keyboard',
        items: [
          {
            name: 'Enter or Space',
            find: 'Lewis structure',
            does: 'Uses the chosen tool on the atom, bond or mark in focus.',
          },
        ],
      },
    ],
    answers: () =>
      h(4, 'Quiz') +
      p(
        'The best structure for each molecule, with its formal charges (for reference: students don’t have to mark them) and the brackets a student has to draw. For resonance, every form is shown.',
      ) +
      lewisKey(),
    dialogue: () =>
      said([
        tips('/lewis-structures'),
        [
          'Checked: the best structure',
          ...from('utils/guide.ts', 'Textbook Lewis'),
        ],
        [
          'Checked: another that’s accepted',
          ...from('utils/guide.ts', 'That works!'),
        ],
        [
          'Checked: valid, but there’s a better one',
          ...from('utils/guide.ts', 'So close!'),
        ],
        [
          'Checked: not right',
          ...from('utils/guide.ts', 'Not quite yet. {first}'),
        ],
        [
          'A minute of drawing without a check',
          ...from('utils/guide.ts', 'Looking good so far'),
        ],
      ]) + p('{first} is the first message from the lists below.'),
    files: [
      page('lewis-structures'),
      component('lewis-challenge', 'Quiz and How to draw'),
      component('lewis-builder', 'Drawing board'),
      component('lewis-toolbar', 'Tools'),
      component('lewis-canvas', 'The drawing, for screen readers'),
      component('element-picker', 'More elements'),
      util('lewis', 'Feedback on a drawing'),
      util('lewis-arrows', 'Feedback on resonance and arrows'),
    ],
  },
  {
    title: 'Electron Configurations',
    part: 'Simulations',
    about: [
      'Explore shows any element’s orbital diagram, Bohr shells and notation, and explains the exceptions. In Build, students draw the diagram and type the notation for an atom or ion they pick, and check it.',
    ],
    controls: [
      {
        title: 'Explore',
        items: [
          {
            name: 'Explore',
            does: 'Pick an element on the table to see its configuration.',
          },
          { name: 'Previous element', does: 'One element back.' },
          {
            name: 'Next element',
            does: 'One element on, with its new electron dropping in.',
          },
          { name: 'Orbitals', does: 'The boxes and arrows.' },
          { name: 'Shells', does: 'The Bohr model.' },
        ],
      },
      {
        title: 'Build',
        items: [
          {
            name: 'Build',
            does: 'Pick an element before or after drawing. Click it again to unpick it.',
          },
          { name: 'Lower the charge', does: 'Down to 3−.' },
          {
            name: 'Raise the charge',
            does: 'Up to 3+, always leaving at least one electron.',
          },
          {
            name: 'Orbital boxes',
            find: 'Tap a box once',
            does: 'Once for ↑, twice for ↑↓, a third time to empty.',
          },
          {
            name: 'Notation',
            does: 'Typed plainly, like 1s2 2s2 2p4, or with a noble gas in brackets.',
          },
          {
            name: 'Check',
            does: 'Marks the diagram and the notation, with wrong rows in red.',
          },
          { name: 'Show answer', does: 'Fills in both.' },
          { name: 'Clear', does: 'Empties both.' },
        ],
      },
    ],
    answers: () => h(4, 'Build') + configurationKey(),
    dialogue: () =>
      said([
        tips('/electron-configurations'),
        ['Checked: right', ...from('utils/guide.ts', 'That’s {name}')],
        [
          'Checked: wrong',
          ...from('utils/guide.ts', 'Not quite yet. {message}'),
        ],
        [
          'Checked: no element picked',
          ...from('utils/guide.ts', 'Which element'),
        ],
        [
          'A minute of drawing without a check',
          ...from('utils/guide.ts', 'Stuck? Fill'),
        ],
      ]) +
      p('{message} is the first problem from “Feedback on a diagram” below.'),
    files: [
      page('electron-configurations'),
      component('configuration-builder', 'Build'),
      component('orbital-diagram', 'Orbital diagram'),
      component('shell-diagram', 'Shell diagram'),
      util('electron-configurations', 'Feedback on a diagram'),
    ],
  },
  {
    title: 'Reaction Balancing',
    part: 'Simulations',
    about: [
      'Change the coefficients until a seesaw of atoms levels out. Practice has four levels; Your own equation takes anything a student types, if it can be balanced one way.',
    ],
    controls: [
      {
        title: 'Controls',
        items: [
          { name: 'Practice', does: 'Reactions from four levels.' },
          {
            name: 'Your own equation',
            does: 'Type an equation with -> between the sides.',
          },
          { name: 'Balance this', does: 'Sets up the typed equation.' },
          { name: 'Level', does: 'Practice: the level.' },
          { name: 'Reaction', does: 'Practice: the reaction.' },
          {
            name: '− and +',
            find: 'Fewer ',
            does: 'Change a coefficient by one. It can also be typed, up to two digits.',
          },
          { name: 'Show answer', does: 'Fills in the smallest whole numbers.' },
          { name: 'Reset', does: 'Every coefficient back to 1.' },
        ],
      },
    ],
    answers: () => h(4, 'Practice') + balancingKey(),
    dialogue: () =>
      said([
        tips('/reaction-balancing'),
        ['Balanced', ...from('utils/guide.ts', 'Balanced! Every')],
        [
          'Balanced, but not in the smallest numbers',
          ...from('utils/guide.ts', 'Balanced, but'),
        ],
        [
          'Three seconds after a change that isn’t balanced',
          ...from('utils/guide.ts', '{element} is off'),
        ],
        [
          'A minute without balancing it',
          ...from('utils/guide.ts', 'Stuck? Balance'),
        ],
      ]),
    files: [
      page('reaction-balancing'),
      component('reaction-balancer', 'Balancer'),
      component('seesaw', 'The seesaw, for screen readers'),
      util('reactions', 'Problems with a typed equation'),
    ],
  },
  {
    title: 'Titrations',
    part: 'Simulations',
    about: [
      'Lab titrates a known acid or base, with a pH meter and a curve. Unknown hides the meter and the volume: students titrate to the color change, read the burette, and work out the concentration.',
    ],
    controls: [
      {
        title: 'Controls',
        items: [
          { name: 'Lab', does: 'A known flask.' },
          {
            name: 'Unknown',
            does: 'A flask to find the concentration of. The indicator chosen in Lab comes too.',
          },
          {
            name: 'Analyte',
            find: 'Analyte: ',
            does: 'Lab: what’s in the flask. Changing it starts over.',
          },
          {
            name: 'Indicator',
            find: 'Indicator: ',
            does: 'Methyl orange, bromothymol blue or phenolphthalein, each with its pH range.',
          },
          { name: 'Add drop', does: '0.05 mL.' },
          { name: 'Add 1 mL', does: '1 mL.' },
          {
            name: 'Pour',
            does: 'Hold it, or hold Space or Enter, to pour at 1.5 mL a second.',
          },
          { name: 'Reset', does: 'A fresh flask and a full 50 mL burette.' },
          {
            name: 'Zoom in on the burette',
            does: 'Click the burette for a close-up of the meniscus.',
          },
          {
            name: 'Check',
            does: 'Unknown: marks the concentration and shows the meter, volume and curve.',
          },
          { name: 'New unknown', does: 'Unknown: another flask.' },
          { name: 'Show pH curve', does: 'Lab: on to start with.' },
          {
            name: 'Mark equivalence points',
            does: 'Lab: marks them, and the halfway points where pH = pKa.',
          },
        ],
      },
    ],
    answers: () =>
      h(4, 'Lab') + analyteTable() + h(4, 'Unknown') + unknownKey(),
    dialogue: () =>
      said([
        tips('/titrations'),
        [`The first color change. ${UNDER}`, ...ENDPOINT],
        ['Unknown: right', 'The same as the answer on the page, as a cheer.'],
        [
          'Unknown: the math’s right, but stopped too early',
          ...from(
            'components/titration-unknown.tsx',
            'Your maths fits your reading, so',
          ),
        ],
        [
          'Unknown: the math’s right, but went too far',
          ...from(
            'components/titration-unknown.tsx',
            'Your maths fits your reading, but',
          ),
        ],
        [
          'Unknown: the math’s wrong',
          ...from('components/titration-unknown.tsx', 'Moles of titrant'),
        ],
      ]),
    files: [
      page('titrations'),
      component('titration-bench', 'The bench'),
      component('titration-unknown', 'Unknown'),
      component('titration-apparatus', 'Burette and flask'),
      component('burette-close-up', 'Burette close-up'),
      component('ph-curve', 'pH curve'),
    ],
  },
  {
    title: 'Electrochemistry',
    part: 'Simulations',
    about: [
      'Voltaic builds a cell from two half-cells and runs it until it’s flat, with a voltmeter, a bulb, the Nernst equation worked out, and close-ups of the particles. Electrolytic drives one of three reactions with a power supply, with Faraday’s law worked out.',
    ],
    controls: [
      {
        title: 'Voltaic',
        items: [
          { name: 'Voltaic', does: 'A cell that makes a voltage.' },
          {
            name: 'Left and right electrode',
            find: ' electrode: ',
            does: 'One of eight metals.',
          },
          {
            name: 'Left and right solution',
            find: ' solution: ',
            does: 'A nitrate of any of the eight.',
          },
          {
            name: 'Left and right concentration',
            find: ' concentration: ',
            does: '0.001, 0.01, 0.1 or 1 M.',
          },
          { name: 'Connect', does: 'Closes or opens the circuit.' },
          { name: 'Reset', does: 'Back to the solutions as filled.' },
          {
            name: 'Zoom in on the salt bridge',
            does: 'Click the bridge or an electrode for a close-up.',
          },
          {
            name: 'Salt bridge',
            does: 'Takes it out or puts it back. On to start with.',
          },
          {
            name: 'Show half-equations',
            does: 'The half-equations, overall equation and Nernst equation. On to start with.',
          },
          { name: 'Show E° table', does: 'The table of reduction potentials.' },
          { name: 'Run faster', does: 'Ten times as fast.' },
          {
            name: 'Predict before connecting',
            does: 'Sets two metals at 1 M: call the anode and the voltage, then Check connects the cell.',
          },
          { name: 'New challenge', does: 'Predict: two new metals.' },
        ],
      },
      {
        title: 'Electrolytic',
        items: [
          { name: 'Electrolytic', does: 'A cell driven by a power supply.' },
          {
            name: 'Setup',
            find: 'Setup: ',
            does: 'Water, copper plating or molten sodium chloride.',
          },
          {
            name: 'Supply voltage',
            find: 'Supply voltage: ',
            does: '0 to 6 V in steps of 0.1 V. Changing it starts the run over.',
          },
          { name: 'Power on', does: 'Switches the supply on or off.' },
        ],
      },
    ],
    answers: () =>
      h(4, 'Reduction potentials') +
      potentialsTable() +
      h(4, 'Predict before connecting') +
      p('Every pair of metals, at 1 M. A voltage within 0.02 V is right.') +
      cellKey() +
      h(4, 'Electrolysis') +
      electrolysisTable(),
    dialogue: () =>
      said([
        tips('/electrochemistry'),
        [
          'Predict: a new challenge',
          ...from('pages/electrochemistry.tsx', '{left} on the left'),
        ],
        ['Predict: right', ...from('utils/electrochemistry.ts', 'Right: ')],
        [
          'Predict: right anode, wrong voltage',
          ...from('pages/electrochemistry.tsx', 'E°cell = '),
        ],
        [
          'Predict: wrong anode',
          ...from('pages/electrochemistry.tsx', 'An Ox'),
        ],
      ]),
    files: [
      page('electrochemistry', 'Voltaic'),
      component('galvanic-prediction', 'Predict'),
      util('electrochemistry', 'Feedback on a prediction'),
      component('galvanic-equations', 'Equations'),
      component('potential-table', 'E° table'),
      component('galvanic-cell', 'The voltaic cell'),
      component('cell-lens', 'Close-ups, for screen readers'),
      component('electrolysis-lab', 'Electrolytic'),
      component('electrolysis-cell', 'The electrolytic cell'),
    ],
  },
  {
    title: 'Chemical Reactions',
    part: 'Simulations',
    about: [
      'Explore plays out examples of the five types of reaction as particles. Sort deals equations to name the type of. Predict deals two reactants: type what they make, with states and coefficients, or call No reaction.',
    ],
    controls: [
      {
        title: 'Controls',
        items: [
          { name: 'Explore', does: 'Pick a type and a reaction.' },
          { name: 'React', does: 'Plays the reaction.' },
          { name: 'Reset', does: 'Back to the reactants.' },
          { name: 'Sort', does: 'Name the type. Next equation deals another.' },
          {
            name: 'Predict',
            does: 'Type each product, pick its state (s, l, g or aq) and balance the equation.',
          },
          {
            name: 'Check',
            does: 'Predict: ready once both products have a formula and a state.',
          },
          {
            name: 'No reaction',
            does: 'Predict: the answer when nothing happens.',
          },
          { name: 'Next reactants', does: 'Predict: another pair.' },
          {
            name: 'Balance the equation too',
            does: 'Predict: off, only products and states count. On to start with.',
          },
        ],
      },
    ],
    answers: () =>
      h(4, 'Explore') +
      exploreTable() +
      h(4, 'Sort') +
      sortKey() +
      h(4, 'Predict') +
      predictKey(),
    dialogue: () =>
      said([
        tips('/chemical-reactions'),
        [
          'Sort: a run of right answers',
          ...from('components/reaction-sort.tsx', '{streak} in a row'),
        ],
        [
          'Predict: a run of right answers',
          ...from('components/reaction-predict.tsx', '{streak} in a row'),
        ],
      ]),
    files: [
      page('chemical-reactions', 'Explore'),
      component(
        'reaction-particles',
        'Explore’s particles, for screen readers',
      ),
      component('reaction-sort', 'Sort'),
      util('reaction-types', 'Why an equation is its type'),
      component('reaction-predict', 'Predict'),
      util('predict', 'Why a pair reacts or doesn’t'),
      util('predict-input', 'Hints on a typed product'),
      component('beaker-particles', 'Predict’s beaker, for screen readers'),
    ],
  },
  {
    title: 'Dungeon Quest',
    part: 'Featured simulations',
    about: [
      'A dungeon of chambers, one for each topic. Pick topics and a course at the gate, then a chamber on the map. Each has a story, two or three rooms to solve, and a boss with 5 HP.',
      'Rooms cost nothing to get wrong. At the boss, each right answer takes 1 HP and each wrong one costs a heart, of three. Win for one star per heart left. Lose, and the boss starts over with new questions while the rooms stay solved.',
      'Clearing every chosen chamber opens the last one: the Alchemist, with 8 HP, two rooms borrowed from other chambers, and questions from every chosen topic.',
    ],
    controls: [
      {
        title: 'The gate and map',
        items: [
          {
            name: 'Topics',
            does: 'Tick the topics to include, or press All or None.',
          },
          {
            name: 'Course',
            does: 'General Chemistry or AP Chemistry, which sets how hard the rooms and questions are.',
          },
          {
            name: 'Link for your class',
            does: 'A link that opens the gate with the same topics and course.',
          },
          { name: 'Enter the dungeon', does: 'Goes to the map.' },
          { name: 'Change', does: 'On the map: back to the gate.' },
          {
            name: 'Restart the chamber',
            does: 'Asked when opening a chamber already beaten. Best stars are kept.',
          },
        ],
      },
      {
        title: 'In a chamber',
        items: [
          {
            name: 'Show the whole story',
            does: 'Tap the story to skip the typing.',
          },
          { name: 'Begin', does: 'From the story to the first room.' },
          {
            name: 'The door',
            does: 'Holds the room’s check button until it’s solved, then Next door or Face the boss.',
          },
          {
            name: 'Restart',
            does: 'After a defeat: the boss again, with new questions.',
          },
          { name: 'Back to the map', does: 'After a win or a defeat.' },
          {
            name: 'Play again',
            does: 'After a win: the chamber again, with new puzzles.',
          },
          {
            name: 'Leave the chamber',
            does: 'The back arrow. The chamber isn’t saved partway.',
          },
        ],
      },
      {
        title:
          'Dev tools (only while developing, or in a build made with them on)',
        items: [
          { name: 'Solve', does: 'Opens the door.' },
          { name: 'Hit', does: 'Answers the boss right.' },
          { name: 'Miss', does: 'Answers the boss wrong.' },
        ],
      },
    ],
    answers: () =>
      p(
        'For each chamber: its story, what opens its rooms, and every question its boss can ask. The boss shows the answer among four or fewer choices, in a new order each time. Course says who can be asked it.',
      ) +
      CHAMBERS.map(
        (c) =>
          h(4, `${c.topic}: ${c.villain.name}`) +
          said([
            ['The story wall', ...c.story],
            ...c.doors.map(
              (d, i): Line => [`Room ${i + 1}: ${d.name}`, d.story],
            ),
          ]) +
          p({ html: '<b class="sub">Opening the doors</b>' }) +
          ROOM_KEYS[c.id]() +
          p({
            html: `<b class="sub">What ${c.villain.name.replace(/^The/, 'the')} asks</b>`,
          }) +
          bossKey(c.page),
      ).join('') +
      h(4, 'Tug of Bonds questions (no chamber yet)') +
      p(
        'Written and tested, but no boss asks them: Tug of Bonds doesn’t have a chamber.',
      ) +
      bossKey('/tug-of-bonds'),
    dialogue: () =>
      said([
        tips('/dungeon-quest'),
        [
          'The Alchemist’s story and trials',
          ...copyOf('constants/quest-final.ts').map((c) => c.text),
        ],
        [
          'Hitting the boss',
          ...from(
            'components/quest-chamber.tsx',
            'Hit! {villain name} has',
            'Hit! {villain name} is',
          ),
        ],
        [
          'Missing',
          ...from(
            'components/quest-chamber.tsx',
            'Missed!',
            '{villain name} knocked you down!',
          ),
        ],
        [
          'The Guide, after a miss',
          'The question’s explanation, from the tables above.',
        ],
        [
          'Defeat',
          ...from(
            'components/quest-chamber.tsx',
            '{villain name} knocked you down. ',
          ),
        ],
        [
          'Victory',
          ...from(
            'components/quest-chamber.tsx',
            'Chamber cleared!',
            '{villain name} crumbles',
          ),
        ],
      ]),
    files: [
      page('dungeon-quest'),
      component('quest-gate', 'The gate'),
      component('quest-map', 'The map'),
      component('quest-chamber', 'Chambers'),
      component('quest-rooms', 'Rooms'),
      component('room-verdict', 'A wrong answer in a room'),
      component('typed-story', 'Story text'),
      { file: 'constants/quest-final.ts', title: 'The Alchemist' },
      util('quest', 'Courses'),
      util('quest-periodic', 'Periodic Table: wording'),
      util('quest-electrons', 'Electron Configurations: wording'),
      util('quest-lewis', 'Lewis Structures: wording'),
      util('quest-states', 'States of Matter: wording'),
      util('quest-balancing', 'Reaction Balancing: wording'),
      util('quest-reactions', 'Chemical Reactions: wording'),
      util('quest-gases', 'Gas laws: wording'),
      util('quest-titrations', 'Titrations: wording'),
      util('quest-electrochemistry', 'Electrochemistry: wording'),
      util('quest-tug', 'Tug of Bonds: wording'),
    ],
  },
  {
    title: 'Balloon Riser',
    part: 'Featured simulations',
    about: [
      'The Guide flies a helium balloon from platform to platform, and the student works out the one number it needs. The values aren’t in the question: they’re read off the instruments. The balloon then flies on the answer, right or wrong.',
      'Each level is one gas law and three legs, except Free flight, which mixes laws over five. No misses earns three stars, one or two earns two, and more earns one. Free flight also scores a point a coin and five for each leg landed first time.',
    ],
    controls: [
      {
        title: 'Controls',
        items: [
          {
            name: 'Course',
            find: 'which course are you taking',
            does: 'General Chemistry has seven levels. AP adds Dalton’s law and real gases.',
          },
          { name: 'Change course', does: 'Back to that choice.' },
          {
            name: 'Instruments',
            find: 'Helium thermometer',
            does: 'Always show their reading. Hover, tap or Tab to one to see it up close and what it measures. A climbing leg also has the next stop’s weather station.',
          },
          {
            name: 'Your answer',
            does: 'Type a number (540,000 and 5.4e5 both work), pick its unit, and press the button to fly.',
          },
          {
            name: 'Hint',
            does: 'The law, and which instrument gives each value.',
          },
          { name: 'Working', does: 'A space for notes. It isn’t marked.' },
          { name: 'Next leg', does: 'After landing. Finish, on the last.' },
          {
            name: 'Try again',
            does: 'After a miss: the same leg with new numbers.',
          },
          { name: 'Back to levels', does: 'The back arrow.' },
        ],
      },
      {
        title:
          'Dev tools (only while developing, or in a build made with them on)',
        items: [
          { name: 'Fly the right answer', does: 'Flies it.' },
          { name: 'Fly 10% too high', does: 'A miss.' },
          { name: 'Fly 10% too low', does: 'A miss.' },
        ],
      },
    ],
    answers: () =>
      p(
        'The numbers are new on every flight, so each level shows an example for each leg, worked as the Guide works it after a miss. The working uses the rounded readings on the instruments, so its last digit can differ from the exact answer beside it.',
      ) + balloonKey(),
    dialogue: () =>
      said([
        ['Arriving', ...from('pages/balloon-riser.tsx', 'Morning!')],
        [
          'Choosing a level',
          ...from('pages/balloon-riser.tsx', 'Pick a flight'),
        ],
        [
          'When the balloon bursts',
          ...from('utils/balloon-briefings.ts', 'Pop!'),
        ],
        [
          'After a miss, before the working',
          ...from('pages/balloon-riser.tsx', 'Here’s the working'),
        ],
        [
          'The end of a level',
          ...from(
            'pages/balloon-riser.tsx',
            'Flight complete!',
            'Every landing',
            '{misses} missed',
            'Score {game}',
          ),
        ],
      ]) + p('What’s said on each leg is with its level, above.'),
    files: [
      page('balloon-riser'),
      component('balloon-devices', 'Instruments, and what each measures'),
      component('balloon-radio', 'The Guide on the radio'),
      component('balloon-scene', 'The scene, for screen readers'),
      component('calc-pad', 'Answer pad'),
      util('balloon-briefings', 'Everything said on a leg'),
      util('balloon-game', 'Levels'),
      util('balloon-free', 'Free flight’s platforms'),
      { file: 'constants/riders.ts', title: 'The rider' },
    ],
  },
  {
    title: 'Tug of Bonds',
    part: 'Featured simulations',
    about: [
      'Two element bros pull on a rope with a shared pair of electrons in the middle. The student calls the bond first, then watches where the pair goes: it stays in the middle (nonpolar), leans (polar) or is taken (ionic).',
      'Under 0.4 in ΔEN is nonpolar and over 1.8 is ionic. Only clean matches are offered: never two metals, and never a metal and nonmetal that ΔEN alone would call covalent.',
    ],
    controls: [
      {
        title: 'Controls',
        items: [
          {
            name: 'Left bro',
            find: '{side} bro: ',
            does: 'Any of the 16. If the match isn’t clean, the right bro changes too.',
          },
          {
            name: 'Right bro',
            find: '{side} bro: ',
            does: 'Only the bros who make a clean match.',
          },
          {
            name: 'Your call',
            does: 'Nonpolar covalent, polar covalent or ionic.',
          },
          { name: 'Go!', does: 'Starts the tug, once there’s a call.' },
          { name: 'Rematch', does: 'The same bros, with a new call.' },
        ],
      },
    ],
    answers: () =>
      h(4, 'The bros') + brosTable() + h(4, 'Every match') + matchKey(),
    dialogue: () =>
      h(5, 'The Guide, as referee') +
      said([
        ['Before the call', ...from('utils/tug-referee.ts', 'Pick your bros')],
        ['During the tug', ...from('utils/tug-referee.ts', 'Heave!')],
        [
          'The call was right',
          ...from('utils/tug-referee.ts', 'You called it!'),
        ],
        [
          'The call was wrong',
          ...from('utils/tug-referee.ts', 'Not quite: you called'),
        ],
        [
          'Then, either way',
          ...from('utils/tug-referee.ts', '{bond names}: ΔEN'),
        ],
        [
          '{what}, by the bond',
          ...from(
            'utils/tug-referee.ts',
            'Neither bro',
            '{w} gets more',
            '{w} walks off',
          ),
        ],
        [
          'Written, but the pickers never offer a match that needs them',
          ...from(
            'utils/tug-referee.ts',
            'Two metals?',
            'My ruling: ΔEN is under',
            'My ruling: a metal',
          ),
        ],
      ]) +
      h(5, 'The bros') +
      said([
        ...DRAW_LINES.map(
          (l): Line => ['A draw: left, then right', l.left, l.right],
        ),
        ...POLAR_LINES.map(
          (l): Line => ['Polar: winner, then loser', l.winner, l.loser],
        ),
        ...IONIC_LINES.map(
          (l): Line => [
            'Ionic: winner, then loser',
            l.winner,
            l.loser,
            ...(l.after ? [l.after] : []),
          ],
        ),
        ['Fluorine wins (in place of the winner’s line)', ...FLUORINE_WINS],
      ]),
    files: [
      page('tug-of-bonds'),
      component('tug-scene', 'The scene, for screen readers'),
      util('tug-referee', 'The referee'),
      util('tug-of-bonds', 'Names of the bonds'),
    ],
  },
];
