import type { DoorArtName } from '~/constants/door-art';

type Simulation = {
  title: string;
  path: string;
  art: DoorArtName; // the picture inside its door on the home page
  color: string; // its own colour, like potions on a shelf
  ready: boolean; // unbuilt ones get a sealed door
};

export const SIMULATIONS: Simulation[] = [
  {
    title: 'Periodic Table',
    path: '/periodic-table',
    art: 'periodic',
    color: '#14b8a6', // teal
    ready: true,
  },
  {
    title: 'States of Matter',
    path: '/states-of-matter',
    art: 'states',
    color: '#22c55e', // green
    ready: true,
  },
  {
    title: 'Lewis Structures',
    path: '/lewis-structures',
    art: 'lewis',
    color: '#3b82f6', // blue
    ready: true,
  },
  {
    title: 'Electron Configurations',
    path: '/electron-configurations',
    art: 'electrons',
    color: '#a855f7', // purple
    ready: true,
  },
  {
    title: 'Reaction Balancing',
    path: '/reaction-balancing',
    art: 'balancing',
    color: '#ec4899', // pink
    ready: true,
  },
  {
    title: 'Titrations',
    path: '/titrations',
    art: 'titrations',
    color: '#ef4444', // red
    ready: true,
  },
  {
    title: 'Electrochemistry',
    path: '/electrochemistry',
    art: 'electrochemistry',
    color: '#6366f1', // indigo
    ready: true,
  },
  {
    title: 'Chemical Reactions',
    path: '/chemical-reactions',
    art: 'reactions',
    color: '#f59e0b', // amber
    ready: true,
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
  },
  {
    title: 'Balloon Riser',
    path: '/balloon-riser',
    art: 'balloon',
    color: '#0ea5e9', // sky
    ready: true,
  },
  {
    title: 'Tug of Bonds',
    path: '/tug-of-bonds',
    art: 'tug',
    color: '#84cc16', // lime, like fluorine
    ready: true,
  },
];
