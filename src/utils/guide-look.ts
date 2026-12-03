// Puts a Guide together from a student's choices: a few short ids, mapped
// onto the art in guide-parts.ts. Pure, so every combination can be tested.

import {
  BUILDS,
  EYE_COLORS,
  FACES,
  FACIAL_HAIR,
  FIXED_COLORS,
  GOGGLES,
  HAIR_COLORS,
  HAIR_STYLES,
  HEAD,
  LAB_COATS,
  SHIRTS,
  SKIN_TONES,
  TALK,
} from '~/constants/guide-parts';

export const GUIDE_WIDTH = 20;
export const GUIDE_HEIGHT = 30;
export const GUIDE_FRAMES = [
  'idle',
  'blink',
  'talk',
  'walk1',
  'walk2',
] as const;
export type GuideFrame = (typeof GUIDE_FRAMES)[number];

/** What a student chose: an id for each part */
export interface GuideLook {
  build: string;
  face: string;
  skin: string;
  hair: string;
  hairColor: string;
  eyes: string;
  facialHair: string;
  shirt: string;
  coat: string;
  goggles: string;
}

export const DEFAULT_LOOK: GuideLook = {
  build: 'b1',
  face: 'classic',
  skin: 's3',
  hair: 'short',
  hairColor: 'brown',
  eyes: 'blue',
  facialHair: 'none',
  shirt: 'red',
  coat: 'lightBlue',
  goggles: 'classic',
};

const CHOICES: Record<keyof GuideLook, Record<string, unknown>> = {
  build: BUILDS,
  face: FACES,
  skin: SKIN_TONES,
  hair: HAIR_STYLES,
  hairColor: HAIR_COLORS,
  eyes: EYE_COLORS,
  facialHair: FACIAL_HAIR,
  shirt: SHIRTS,
  coat: LAB_COATS,
  goggles: GOGGLES,
};

/** The look with anything the app doesn't have (a removed part) set back to its default */
export function knownLook(look: Partial<GuideLook>): GuideLook {
  const keys = Object.keys(DEFAULT_LOOK) as (keyof GuideLook)[];
  return Object.fromEntries(
    keys.map((k) => {
      const id = look[k];
      return [
        k,
        typeof id === 'string' && id in CHOICES[k] ? id : DEFAULT_LOOK[k],
      ];
    }),
  ) as unknown as GuideLook;
}

// Facial hair reads most strongly as male, so random Guides should come out
// about half and half without the app ever naming it: a quarter get facial
// hair (half the "male" half), the rest are clean-shaven.
const FACIAL_HAIR_ODDS: Record<string, number> = {
  none: 0.75,
  stubble: 0.0625,
  mustache: 0.0625,
  goatee: 0.0625,
  beard: 0.0625,
};

// an id from weights that sum to 1 (in their listed order)
function weighted(odds: Record<string, number>, r: number) {
  const ids = Object.keys(odds);
  for (const id of ids) {
    if (r < odds[id]) return id;
    r -= odds[id];
  }
  return ids[ids.length - 1];
}

/** A Guide picked at random: each visit's, and the design screen's Randomize */
export function randomLook(random = Math.random): GuideLook {
  const keys = Object.keys(DEFAULT_LOOK) as (keyof GuideLook)[];
  return Object.fromEntries(
    keys.map((k) => {
      if (k === 'facialHair') return [k, weighted(FACIAL_HAIR_ODDS, random())];
      const ids = Object.keys(CHOICES[k]);
      return [k, ids[Math.floor(random() * ids.length)]];
    }),
  ) as unknown as GuideLook;
}

/** What the app calls the Guide: one place to change when students can name it */
export const guideName = () => 'Guide';

type Grid = string[][];
type Rows = Record<number, string>;

// lays rows over the grid: 'replace' paints every letter, 'skin' only paints
// over skin (facial hair), 'behind' only fills what's still clear
function lay(grid: Grid, rows: Rows, mode: 'replace' | 'skin' | 'behind') {
  for (const [y, row] of Object.entries(rows))
    [...row].forEach((p, x) => {
      if (p === '.') return;
      const under = grid[+y][x];
      if (mode === 'skin' && under !== 'S' && under !== 's') return;
      if (mode === 'behind' && under !== '.') return;
      grid[+y][x] = p;
    });
}

/**
 * A Guide in one frame, as rows of palette letters and the palette to draw
 * them with. Goggles sit up on the head, or down over the eyes in a wet lab.
 */
export function composeGuide(
  choices: Partial<GuideLook>,
  frame: GuideFrame = 'idle',
  goggles: 'up' | 'down' = 'up',
) {
  const look = knownLook(choices);
  const build = BUILDS[look.build];
  const grid: Grid = [...HEAD, ...build.body].map((r) => [...r]);
  // a whole-row swap: the jaw's clear cells must clear the classic jaw
  for (const [y, row] of Object.entries(FACES[look.face].jaw))
    grid[+y] = [...row];

  if (frame === 'talk') lay(grid, TALK, 'replace');
  if (frame === 'walk1') lay(grid, build.walk1, 'replace');
  if (frame === 'walk2') lay(grid, build.walk2, 'replace');
  lay(grid, FACIAL_HAIR[look.facialHair].rows, 'skin');
  const hair = HAIR_STYLES[look.hair];
  lay(grid, hair.front, 'replace');
  if (hair.back) lay(grid, hair.back, 'behind');
  const kind = GOGGLES[look.goggles];
  lay(grid, goggles === 'up' ? kind.up : kind.down, 'replace');
  // eyes closed: the whites and irises go dark
  if (frame === 'blink')
    for (const row of grid)
      row.forEach((p, x) => {
        if (p === 'w' || p === 'E') row[x] = 'K';
      });

  const skin = SKIN_TONES[look.skin];
  const hairColor = HAIR_COLORS[look.hairColor];
  const shirt = SHIRTS[look.shirt];
  const coat = LAB_COATS[look.coat];
  const palette: Record<string, string> = {
    ...FIXED_COLORS,
    S: skin.light,
    s: skin.shade,
    H: hairColor.light,
    h: hairColor.shade,
    B: hairColor.shade, // brows
    b: hairColor.light, // facial hair
    E: EYE_COLORS[look.eyes].color,
    R: shirt.light,
    r: shirt.shade,
    C: coat.light,
    c: coat.shade,
    G: kind.frame,
    g: kind.strap,
    L: kind.lens,
  };
  return { rows: grid.map((r) => r.join('')), palette };
}
