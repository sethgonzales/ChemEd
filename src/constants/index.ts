import type { DoorArtName } from '~/constants/door-art';

type Page = {
  title: string;
  path: string;
  // what search results show: the heading (before " | ChemEd") and summary
  searchTitle: string;
  summary: string;
};

type Simulation = Page & {
  art: DoorArtName; // the picture inside its door on the home page
  color: string; // its own color, like potions on a shelf
  ready: boolean; // unbuilt ones get a sealed door
};

// The whole site, as search results show its home page
export const SITE = {
  name: 'ChemEd',
  url: 'https://chem-ed.com',
  title: 'ChemEd: Interactive Chemistry Simulations',
  summary:
    'Free, interactive chemistry simulations for General Chemistry and AP Chemistry: titrations and pH curves, Lewis structures, electron configurations, balancing equations, gas laws, electrochemistry, the periodic table and more.',
  contact: 'sethgonzales157@gmail.com',
};

// About and Privacy, linked from the bottom of every page
export const INFO_PAGES: Page[] = [
  {
    title: 'About',
    path: '/about',
    searchTitle: 'About ChemEd',
    summary:
      'What ChemEd is, who it’s for, where its facts come from, and how to get in touch.',
  },
  {
    title: 'Privacy',
    path: '/privacy',
    searchTitle: 'Privacy Policy',
    summary:
      'ChemEd has no accounts and asks for no personal information. What it keeps in your browser, and what Google Analytics counts.',
  },
];

export const SIMULATIONS: Simulation[] = [
  {
    title: 'Periodic Table',
    path: '/periodic-table',
    art: 'periodic',
    color: '#14b8a6', // teal
    ready: true,
    searchTitle: 'Interactive Periodic Table',
    summary:
      'All 118 elements in an interactive periodic table: atomic number, atomic mass, electron configuration, electronegativity and covalent radius, with the table colored to show its patterns.',
  },
  {
    title: 'States of Matter',
    path: '/states-of-matter',
    art: 'states',
    color: '#22c55e', // green
    ready: true,
    searchTitle: 'States of Matter Simulation: Particles and Heating Curves',
    summary:
      'Heat or cool a substance and watch its particles move as a solid, liquid and gas, with its temperature in °C and K and a heating curve.',
  },
  {
    title: 'Lewis Structures',
    path: '/lewis-structures',
    art: 'lewis',
    color: '#3b82f6', // blue
    ready: true,
    searchTitle: 'Lewis Structure Drawing Tool and Practice',
    summary:
      'Draw Lewis structures with atoms, bonds and lone pairs and check them, or practice with a quiz on ions, resonance and formal charge.',
  },
  {
    title: 'Electron Configurations',
    path: '/electron-configurations',
    art: 'electrons',
    color: '#a855f7', // purple
    ready: true,
    searchTitle: 'Electron Configuration Simulation: Orbital Diagrams',
    summary:
      'See any element’s orbital diagram, Bohr shells and electron configuration notation, with the exceptions explained, then build configurations for atoms and ions yourself.',
  },
  {
    title: 'Reaction Balancing',
    path: '/reaction-balancing',
    art: 'balancing',
    color: '#ec4899', // pink
    ready: true,
    searchTitle: 'Balancing Chemical Equations Practice',
    summary:
      'Balance chemical equations by changing the coefficients until a seesaw of atoms levels out: four levels of practice, or any equation you type.',
  },
  {
    title: 'Titrations',
    path: '/titrations',
    art: 'titrations',
    color: '#ef4444', // red
    ready: true,
    searchTitle: 'Titration Simulation: pH Curves and Indicators',
    summary:
      'An acid-base titration simulation with a burette, pH meter, indicators and a titration curve that marks equivalence points, or an unknown to solve for its concentration.',
  },
  {
    title: 'Electrochemistry',
    path: '/electrochemistry',
    art: 'electrochemistry',
    color: '#6366f1', // indigo
    ready: true,
    searchTitle: 'Electrochemistry Simulation: Voltaic and Electrolytic Cells',
    summary:
      'Build a voltaic cell from two half-cells and watch the electrons flow, with the Nernst equation worked out, or drive electrolysis with a power supply and Faraday’s law.',
  },
  {
    title: 'Chemical Reactions',
    path: '/chemical-reactions',
    art: 'reactions',
    color: '#f59e0b', // amber
    ready: true,
    searchTitle: 'Types of Chemical Reactions: Simulation and Practice',
    summary:
      'Watch synthesis, decomposition, single replacement, double replacement and combustion reactions play out as particles, sort equations by type, and predict the products.',
  },
];

// Games: a different format from the simulations, with their own wide doors
// at the top of the home page
export const GAMES: Simulation[] = [
  {
    title: 'Dungeon Quest',
    path: '/dungeon-quest',
    art: 'dungeon',
    color: '#64748b', // slate, like the dungeon's stone
    ready: true,
    searchTitle: 'Dungeon Quest: Chemistry Dungeon Simulation',
    summary:
      'A chemistry dungeon simulation: solve rooms and beat bosses with questions on the periodic table, Lewis structures, gas laws, titrations, electrochemistry and more, for General Chemistry or AP.',
  },
  {
    title: 'Balloon Riser',
    path: '/balloon-riser',
    art: 'balloon',
    color: '#0ea5e9', // sky
    ready: true,
    searchTitle: 'Balloon Riser: Gas Laws Simulation',
    summary:
      'A gas laws simulation: read a balloon’s instruments and work out Boyle’s, Charles’s, Gay-Lussac’s, Avogadro’s, combined, ideal gas or Dalton’s law to fly it from platform to platform.',
  },
  {
    title: 'Tug of Bonds',
    path: '/tug-of-bonds',
    art: 'tug',
    color: '#84cc16', // lime, like fluorine
    ready: true,
    searchTitle: 'Tug of Bonds: Electronegativity and Bond Polarity Simulation',
    summary:
      'A bond polarity simulation: call the bond between two atoms (nonpolar covalent, polar covalent or ionic) from their electronegativity difference, then watch where the shared electrons go.',
  },
];
