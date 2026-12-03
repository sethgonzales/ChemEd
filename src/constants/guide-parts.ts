// The Guide's parts: everything a student can choose when they design it.
// Each part is rows of palette letters on a 20 × 30 grid ('.' is clear),
// laid over the ones below it. The letters are shared with the outfits (the
// quest's cloak, the referee's shirt, the flight jacket), so any Guide can
// wear them: K outline, S/s skin, H/h hair, B brows, b facial hair, w eye
// whites, E irises, M mouth, C/c lab coat, R/r shirt, P legs, F shoes, and
// G/g/L goggles. Colours are palette swaps, so they need no art of their own.

type Rows = Record<number, string>; // replacement rows, by row number

/** The head, bald, with a face: the same for every Guide */
export const HEAD = [
  '.....KKKKKKKKKK.....',
  '....KSSSSSSSSSSK....',
  '...KSSSSSSSSSSSSK...',
  '...KSSSSSSSSSSSSK...',
  '...KSSSSSSSSSSSSK...',
  '...KSSSSSSSSSSSSK...',
  '...KSBBBSSSSBBBSK...', // brows
  '...KSSSSSSSSSSSSK...',
  '...KSwEESSSSEEwSK...', // eyes: a white beside each iris
  '..KSSSSSSSSSSSSSSK..', // ears
  '..KSSSSSSssSSSSSSK..', // nose
  '...KSSSSSSSSSSSSK...',
  '....KSSSSMMSSSSK....', // mouth
  '....KSSSSSSSSSSK....',
  '.....KSSSSSSSSK.....',
  '......KKKKKKKK......',
  '........KSSK........', // neck
];

/** The mouth open, to talk: only the mouth, so every face shape keeps its jaw */
export const TALK: Rows = {
  12: '........MMMM........',
  13: '.........MM.........',
};

export interface Face {
  id: string;
  name: string;
  jaw: Rows; // swapped into the head from the cheeks down
}

// The brow, eyes and nose stay put on every face, so hair, goggles and
// outfits fit them all; only the cheeks and chin change.
export const FACES: Record<string, Face> = {
  classic: { id: 'classic', name: 'Classic', jaw: {} },
  round: {
    id: 'round',
    name: 'Round',
    jaw: {
      11: '..KSSSSSSSSSSSSSSK..', // full cheeks
      12: '...KSSSSSMMSSSSSK...',
      13: '...KSSSSSSSSSSSSK...',
      14: '....KSSSSSSSSSSK....',
      15: '.....KKKKKKKKKK.....',
    },
  },
  pointed: {
    id: 'pointed',
    name: 'Pointed',
    jaw: {
      11: '....KSSSSSSSSSSK....',
      12: '....KSSSSMMSSSSK....',
      13: '.....KSSSSSSSSK.....',
      14: '......KSSSSSSK......',
      15: '.......KKKKKK.......', // a narrow chin
    },
  },
};

export interface Build {
  id: string;
  name: string;
  body: string[]; // rows 17 to 29: lab coat over a shirt, legs and shoes
  hand: number; // the column the left hand hangs in (row 22), mirrored on the right
  walk1: Rows;
  walk2: Rows;
}

// the legs most builds share, and their steps
const LEGS = [
  '.....KPPK..KPPK.....',
  '.....KPPK..KPPK.....',
  '....KFFFK..KFFFK....',
  '....KKKKK..KKKKK....',
];
const STRIDE: Rows = {
  27: '....KPPK....KPPK....',
  28: '...KFFFK....KFFFK...',
  29: '...KKKKK....KKKKK...',
};
const TOGETHER: Rows = {
  27: '......KPPKKPPK......',
  28: '......KFFKKFFK......',
  29: '......KKKKKKKK......',
};

// Neutral names: any hair, face or clothes go on any build
export const BUILDS: Record<string, Build> = {
  b1: {
    id: 'b1',
    hand: 3,
    name: 'Build 1',
    body: [
      '...KCCCcRRRrcCCCK...',
      '..KCCCCcRRRrcCCCCK..',
      '..KCcCCcRRRrcCCcCK..',
      '..KCcCCcRRRrcCCcCK..',
      '..KCcCCcRRRrcCCcCK..',
      '..KScCCcRRRrcCCcSK..', // hands
      '..KKCCCcRRRrcCCCKK..',
      '...KCCCcRRRrcCCCK...',
      '...KcCCCK..KCCCcK...',
      ...LEGS,
    ],
    walk1: STRIDE,
    walk2: TOGETHER,
  },
  b2: {
    id: 'b2',
    hand: 4,
    name: 'Build 2',
    body: [
      '....KCCcRRRrcCCK....',
      '...KCCCcRRRrcCCCK...',
      '...KCcCcRRRrcCcCK...',
      '...KCcCcRRRrcCcCK...',
      '...KCcCcRRRrcCcCK...',
      '...KScCcRRRrcCcSK...', // hands
      '...KKCCcRRRrcCCKK...',
      '....KCCcRRRrcCCK....',
      '....KcCCK..KCCcK....',
      ...LEGS,
    ],
    walk1: STRIDE,
    walk2: TOGETHER,
  },
  b3: {
    id: 'b3',
    hand: 2,
    name: 'Build 3',
    body: [
      '..KCCCCcRRRrcCCCCK..',
      '.KCCCCCcRRRrcCCCCCK.',
      '.KCcCCCcRRRrcCCCcCK.',
      '.KCcCCCcRRRrcCCCcCK.',
      '.KCcCCCcRRRrcCCCcCK.',
      '.KScCCCcRRRrcCCCcSK.', // hands
      '.KKCCCCcRRRrcCCCCKK.',
      '..KCCCCcRRRrcCCCCK..',
      '..KcCCCCK..KCCCCcK..',
      '.....KPPPKKPPPK.....',
      '.....KPPPKKPPPK.....',
      '....KFFFFKKFFFFK....',
      '....KKKKKKKKKKKK....',
    ],
    walk1: {
      27: '....KPPPK..KPPPK....',
      28: '...KFFFFK..KFFFFK...',
      29: '...KKKKKK..KKKKKK...',
    },
    walk2: {
      27: '......KPPPPPPK......',
      28: '......KFFFFFFK......',
      29: '......KKKKKKKK......',
    },
  },
};

export interface HairStyle {
  id: string;
  name: string;
  front: Rows; // drawn over the head
  back?: Rows; // drawn only where nothing else is, behind the shoulders
}

export const HAIR_STYLES: Record<string, HairStyle> = {
  bald: { id: 'bald', name: 'Bald', front: {} },
  short: {
    id: 'short',
    name: 'Short',
    front: {
      1: '....KHHHhhHHHHHK....', // brushed over to one side
      2: '...KHHhhHHHHHHHHK...',
      3: '...KHHHHHHHHHhHHK...',
      4: '...KHHHHHHHHHHHHK...',
      5: '...KHHSSSSSSSSHHK...', // the hairline
      6: '....H..........H....', // sideburns
    },
  },
  medium: {
    id: 'medium',
    name: 'Medium',
    front: {
      1: '....KHHHHHHhhHHK....', // swept to one side
      2: '...KHHHHHHHHhHHHK...',
      3: '...KHHHHHHHHHHhHK...',
      4: '...KHHhHHHHHHHHHK...',
      5: '...KHHHHHSSSSSSHK...',
      6: '..KHHH.........HHK..',
      7: '..KHH..........HHK..',
      8: '..KHH..........HHK..',
      9: '..KHH..........HHK..',
      10: '..KHH..........HHK..',
      11: '..KHHh........hHHK..',
      12: '.KHHHh........hHHHK.', // flicking out at the jaw
      13: '.KKKK..........KKKK.',
    },
  },
  long: {
    id: 'long',
    name: 'Long',
    front: {
      1: '....KHHHHhhHHHHK....', // parted in the middle
      2: '...KHHHHHhhHHHHHK...',
      3: '...KHHHHhHHhHHHHK...',
      4: '...KHHHhHHHHhHHHK...',
      5: '...KHHhSSSSSShHHK...',
      6: '..KHH..........HHK..', // framing the face
      7: '..KHH..........HHK..',
      8: '..KHH..........HHK..',
      9: '.KHHH..........HHHK.',
      10: '.KHHH..........HHHK.',
      11: '.KHHH..........HHHK.',
      12: '.KHHHH........HHHHK.',
      13: '.KHHHH........HHHHK.',
      14: '.KHHhH........HhHHK.',
      15: '.KHHhH........HhHHK.',
      16: '.KHHHh........hHHHK.',
    },
    back: { 17: '.KKKK..........KKKK.' },
  },
  buzz: {
    id: 'buzz',
    name: 'Buzz cut',
    front: {
      1: '....KHhHhHhHhHhK....',
      2: '...KHhHhHhHhHhHhK...',
      3: '...KSHhHhHhHhHhSK...', // close to the scalp, the hairline high
    },
  },
  curly: {
    id: 'curly',
    name: 'Curly',
    front: {
      0: '....KKKKKKKKKKKK....',
      1: '...KHhHhHhHhHhHhK...',
      2: '..KHhHhHhHhHhHhHhK..',
      3: '..KhHhHhHhHhHhHhHK..',
      4: '..KHhHhHhHhHhHhHhK..',
      5: '..KhHSSSSSSSSSShHK..',
      6: '..KHh..........hHK..',
      7: '..KhH..........HhK..',
      8: '..KH............HK..',
    },
  },
  afro: {
    id: 'afro',
    name: 'Afro',
    front: {
      0: '...KKKKKKKKKKKKKK...',
      1: '..KHHHHhHHHHhHHHHK..',
      2: '.KHHhHHHHHhHHHHhHHK.',
      3: '.KHHHHHhHHHHHhHHHHK.',
      4: '.KHhHHHHHHhHHHHHhHK.',
      5: '.KHHHHSSSSSSSSHHHHK.',
      6: '.KHHH..........HHHK.',
      7: '.KHHH..........HHHK.',
      8: '.KHH............HHK.',
    },
  },
  ponytail: {
    id: 'ponytail',
    name: 'Ponytail',
    front: {
      1: '....KHHHHHHHHhHK....', // pulled back smooth
      2: '...KHHHHHHHHHHhHK...',
      3: '...KHhHHHHHHHHHHK...',
      4: '...KHHHHHHHHHHHHK...',
      5: '...KHHSSSSSSSSHHK...',
    },
    // the tail, hanging behind the head on one side
    back: {
      3: '.................KK.',
      4: '.................HK.',
      5: '.................HK.',
      6: '.................HHK',
      7: '.................HHK',
      8: '.................HhK',
      9: '..................HK',
      10: '..................HK',
      11: '.................KHK',
      12: '.................KK.',
    },
  },
  bun: {
    id: 'bun',
    name: 'Bun',
    front: {
      0: '......KKHHHHKK......', // the bun, on top
      1: '....KHHKhhhhKHHK....',
      2: '...KHHHHHHHHHHHHK...',
      3: '...KHhHHHHHHHHhHK...',
      4: '...KHHhHHHHHHhHHK...',
      5: '...KHHHSSSSSSHHHK...',
    },
  },
  spaceBuns: {
    id: 'spaceBuns',
    name: 'Space buns',
    front: {
      0: '.KKK.KKKKKKKKKK.KKK.', // a round bun high on each side,
      1: 'KHHhKHHHHhhHHHHKhHHK', // outlined apart from the hair, and
      2: 'KHhHKHHHHhhHHHHKHhHK', // out past the goggles
      3: 'KhHKHHHHhHHhHHHHKHhK', // parted down the middle
      4: '.KKKHHHhHHHHhHHHKKK.',
      5: '...KHHhSSSSSShHHK...',
    },
  },
  braids: {
    id: 'braids',
    name: 'Braids',
    front: {
      1: '....KHHHHhhHHHHK....', // parted in the middle
      2: '...KHHHHHhhHHHHHK...',
      3: '...KHHHHhHHhHHHHK...',
      4: '...KHHHhHHHHhHHHK...',
      5: '...KHHhSSSSSShHHK...',
      6: '..KHH..........HHK..',
      7: '..KHH..........HHK..',
      8: '..KHH..........HHK..',
      9: '..KHh..........hHK..', // two braids, plaited, over the shoulders
      10: '..KhH..........HhK..',
      11: '..KHh..........hHK..',
      12: '..KhH..........HhK..',
      13: '..KHh..........hHK..',
      14: '..KhH..........HhK..',
      15: '..KHh..........hHK..',
      16: '..KhH..........HhK..',
      17: '..KHh..........hHK..',
      18: '..KhH..........HhK..',
      19: '...KK..........KK...',
    },
  },
  spiky: {
    id: 'spiky',
    name: 'Spiky',
    front: {
      0: '.....H.H.H.H.H......', // spikes between the outline's pixels
      1: '....KHhHhHhHhHhK....',
      2: '...KHHhHHhHHhHHhK...',
      3: '...KHhHHhHHhHHhHK...',
      4: '...KHHHHHHHHHHHHK...',
      5: '...KHSSSSSSSSSSHK...',
      6: '....H..........H....',
    },
  },
};

export interface FacialHair {
  id: string;
  name: string;
  rows: Rows; // only ever drawn on skin, so it never covers the mouth or eyes
}

export const FACIAL_HAIR: Record<string, FacialHair> = {
  none: { id: 'none', name: 'None', rows: {} },
  stubble: {
    id: 'stubble',
    name: 'Stubble',
    rows: {
      11: '....b..........b....',
      12: '.....b.b....b.b.....',
      13: '.....bb......bb.....',
      14: '......bbbbbbbb......',
    },
  },
  mustache: {
    id: 'mustache',
    name: 'Mustache',
    rows: {
      11: '........bbbb........',
      12: '.......b....b.......',
    },
  },
  goatee: {
    id: 'goatee',
    name: 'Goatee',
    rows: {
      11: '........bbbb........',
      13: '........bbbb........',
      14: '........bbbb........',
    },
  },
  beard: {
    id: 'beard',
    name: 'Full beard',
    rows: {
      9: '...bb..........bb...',
      10: '..bbb..........bbb..',
      11: '..bbbb..bbbb..bbbb..',
      // from the mouth down it fills whatever skin each face shape has (facial
      // hair only lands on skin, so the mouth and outline stay)
      12: 'bbbbbbbbbbbbbbbbbbbb',
      13: 'bbbbbbbbbbbbbbbbbbbb',
      14: 'bbbbbbbbbbbbbbbbbbbb',
      15: 'bbbbbbbbbbbbbbbbbbbb',
    },
  },
};

export interface Goggles {
  id: string;
  name: string;
  up: Rows; // pushed up on the head
  down: Rows; // over the eyes, in a wet lab: the eyes show through
  frame: string;
  strap: string;
  lens: string;
}

export const GOGGLES: Record<string, Goggles> = {
  classic: {
    id: 'classic',
    name: 'Classic',
    up: {
      3: '....gGGGG..GGGGg....',
      4: '....gGLLGggGLLGg....',
    },
    down: {
      7: '....GGGGG..GGGGG....',
      8: '...gG...GggG...Gg...',
      9: '....GGGGG..GGGGG....',
    },
    frame: '#334155',
    strap: '#475569',
    lens: '#cbe8f7',
  },
  round: {
    id: 'round',
    name: 'Round',
    up: {
      3: '....gGGG....GGGg....',
      4: '....gGLLGggGLLGg....',
    },
    down: {
      7: '.....GGG....GGG.....',
      8: '...gG...GggG...Gg...',
      9: '.....GGG....GGG.....',
    },
    frame: '#92400e',
    strap: '#78350f',
    lens: '#bae6fd',
  },
  visor: {
    id: 'visor',
    name: 'Visor',
    up: {
      3: '....GGGGGGGGGGGG....',
      4: '....gLLLLLLLLLLg....',
    },
    down: {
      7: '....GGGGGGGGGGGG....',
      8: '...gL...LLLL...Lg...',
      9: '....GGGGGGGGGGGG....',
    },
    frame: '#1e293b',
    strap: '#334155',
    lens: '#67e8f9',
  },
};

/** A colour choice with a shade for its shadows */
export interface Shaded {
  id: string;
  name: string;
  light: string;
  shade: string;
}

const shaded = (list: [string, string, string, string][]) =>
  Object.fromEntries(
    list.map(([id, name, light, shade]) => [id, { id, name, light, shade }]),
  ) as Record<string, Shaded>;

// prettier-ignore
export const SKIN_TONES = shaded([
  ['s1', 'Tone 1', '#fde3cf', '#ecc0a0'],
  ['s2', 'Tone 2', '#f3cba5', '#dca883'],
  ['s3', 'Tone 3', '#ecc6a4', '#d6a986'],
  ['s4', 'Tone 4', '#d9a77c', '#bf8a60'],
  ['s5', 'Tone 5', '#c68e5f', '#a87245'],
  ['s6', 'Tone 6', '#a86e45', '#8b5733'],
  ['s7', 'Tone 7', '#8a5634', '#6e4226'],
  ['s8', 'Tone 8', '#5e3a22', '#482b18'],
  ['purple', 'Purple', '#a78bfa', '#7c5cdb'],
  ['green', 'Green', '#5bb04f', '#438a3a'],
  ['blue', 'Blue', '#5a9fd8', '#3d7fba'],
]);

// prettier-ignore
export const HAIR_COLORS = shaded([
  ['black', 'Black', '#2b2622', '#17130f'],
  ['darkBrown', 'Dark brown', '#4f3524', '#3a2619'],
  ['brown', 'Brown', '#6b4a32', '#4f3524'],
  ['auburn', 'Auburn', '#8c3b22', '#6a2a17'],
  ['blonde', 'Blonde', '#d9b56a', '#b8934a'],
  ['grey', 'Grey', '#9ca3af', '#6b7280'],
  ['pink', 'Pink', '#f472b6', '#db2777'],
  ['blue', 'Blue', '#60a5fa', '#2563eb'],
]);

export interface EyeColor {
  id: string;
  name: string;
  color: string;
}

// prettier-ignore
export const EYE_COLORS: Record<string, EyeColor> = Object.fromEntries(
  ([
    ['brown', 'Brown', '#6b3e1f'],
    ['darkBrown', 'Dark brown', '#3b2414'],
    ['hazel', 'Hazel', '#7a5a22'],
    ['green', 'Green', '#276a36'],
    ['blue', 'Blue', '#2f68b0'],
    ['grey', 'Grey', '#5f6b78'],
    ['violet', 'Violet', '#7c3aed'],
    ['red', 'Red', '#c81e1e'],
    ['gold', 'Gold', '#8a6306'],
  ] as const).map(([id, name, color]) => [id, { id, name, color }]),
);

// prettier-ignore
export const SHIRTS = shaded([
  ['red', 'Red', '#b83227', '#8a241c'],
  ['teal', 'Teal', '#14b8a6', '#0f766e'],
  ['navy', 'Navy', '#1e3a8a', '#172554'],
  ['yellow', 'Yellow', '#facc15', '#ca8a04'],
  ['purple', 'Purple', '#7c3aed', '#5b21b6'],
  ['charcoal', 'Charcoal', '#3f3f46', '#27272a'],
  ['pink', 'Pink', '#ec4899', '#be185d'],
]);

// prettier-ignore
export const LAB_COATS = shaded([
  ['white', 'White', '#f1f5f9', '#cbd5e1'],
  ['lightBlue', 'Light blue', '#a9d6f5', '#7fbbe3'],
  ['mint', 'Mint', '#a7f3d0', '#6ee7b7'],
  ['lavender', 'Lavender', '#ddd6fe', '#c4b5fd'],
  ['pink', 'Pink', '#fbcfe8', '#f9a8d4'],
  ['grey', 'Grey', '#9ca3af', '#6b7280'],
]);

/** The colours every Guide shares */
export const FIXED_COLORS = {
  K: '#1f2937', // outline
  w: '#ffffff', // eye whites
  M: '#7f3b2a', // mouth
  P: '#374151', // trousers
  F: '#111827', // shoes
} as const;
