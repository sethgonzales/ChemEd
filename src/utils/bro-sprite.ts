// A Tug of Bonds bro in pixel art: a round body and stick legs, with two arms
// holding the rope, one hand behind the other. The arms are drawn at four
// times the body's pixel density from rounded shapes (a shoulder, an upper
// arm with a bicep, a bent elbow, a forearm and a fist), as strong as the bro
// is electronegative. Drawn facing right; the left-hand bro is the mirror.

import type { Bro } from '~/constants/bros';
import { armStrength, armWidth } from '~/utils/tug-of-bonds';

const BODY = 13; // the body's diameter, art px
export const TILE = { x: 0, y: 0, width: BODY, height: BODY }; // the body's box
const LEG_LENGTH = 9;
const LEGS = [4, 8]; // columns
const KNEE = 3; // art px the knees come forward when pulling
const KNEE_AT = 4; // art px below the hips
const SHIN_BACK = 2; // art px the ankles sit behind the knees
const OUTLINE = '#1f2937';

export const SPRITE_WIDTH = 20; // art px
export const SPRITE_HEIGHT = BODY + LEG_LENGTH + 1;
// where the rope is held: the middle of the front fist, in art px
export const HAND = { x: 17.5, y: 8.5 };
// the back hand, behind it on the rope
export const BACK_HAND = { x: HAND.x - 3, y: HAND.y };

export const ARM_SCALE = 0.25; // art px per arm pixel: four times the density
const FINE = 1 / ARM_SCALE;
const ARM_OUTLINE = 2; // arm pixels

type Point = [number, number]; // art px
// the joints, in art px: the back arm mostly hidden behind the body
const FRONT = {
  shoulder: [11.5, 7.5] as Point, // at the body's side
  elbow: [14.5, 9.5] as Point, // a slight bend, arms held forward
  fist: [HAND.x, HAND.y] as Point,
};
const BACK = {
  shoulder: [10.5, 6.5] as Point,
  elbow: [12.5, 9.5] as Point,
  fist: [BACK_HAND.x, BACK_HAND.y] as Point,
};

/** A colour lightened (by > 0) or darkened (by < 0) by a fraction */
function shade(hex: string, by: number) {
  const n = parseInt(hex.slice(1), 16);
  const channel = (shift: number) => {
    const c = (n >> shift) & 255;
    const v = by > 0 ? c + (255 - c) * by : c * (1 + by);
    return Math.round(v).toString(16).padStart(2, '0');
  };
  return `#${channel(16)}${channel(8)}${channel(0)}`;
}

/** A pixel disc: inside if the pixel's centre is within the radius */
const inBody = (x: number, y: number) => {
  const r = BODY / 2;
  return (x + 0.5 - r) ** 2 + (y + 0.5 - r) ** 2 <= r * r;
};

const fine = ([x, y]: Point): Point => [x * FINE, y * FINE];
const lerp = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

/** Inside a limb from a to b, its radius tapering from ra to rb */
function inLimb(p: Point, a: Point, b: Point, ra: number, rb: number) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.min(
    1,
    Math.max(
      0,
      ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy),
    ),
  );
  const q = lerp(a, b, t);
  return Math.hypot(p[0] - q[0], p[1] - q[1]) <= ra + (rb - ra) * t;
}

/** Where p is in an oval centred on c, long along a to b: 1 at its edge */
function ovalAt(
  p: Point,
  c: Point,
  a: Point,
  b: Point,
  along: number,
  across: number,
) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uy] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const [px, py] = [p[0] - c[0], p[1] - c[1]];
  const u = px * ux + py * uy;
  const v = -px * uy + py * ux;
  return Math.sqrt((u / along) ** 2 + (v / across) ** 2);
}
const inOval = (...args: Parameters<typeof ovalAt>) => ovalAt(...args) <= 1;

/** One arm as a map of arm pixels over the sprite's top, facing right */
function armMap(bro: Bro, joints: typeof FRONT) {
  const width = SPRITE_WIDTH * FINE;
  const height = BODY * FINE;
  const r = armWidth(bro.en) / 2;
  const strength = armStrength(bro.en);
  // extra bulk that only the very strongest get: the super chad stands out
  const peak = strength ** 3;
  const [s, e, f] = [joints.shoulder, joints.elbow, joints.fist].map(fine);

  // the bicep and the forearm's swell sit on the inside of the bend
  const inside = (a: Point, b: Point, by: number): Point => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const mid = lerp(a, b, 0.45);
    return [
      mid[0] + ((b[1] - a[1]) / len) * by,
      mid[1] - ((b[0] - a[0]) / len) * by,
    ];
  };
  const upperLength = Math.hypot(e[0] - s[0], e[1] - s[1]);
  const bicep = inside(s, e, r * 0.45);
  const tricep = inside(s, e, -r * 0.5); // on the underside
  const shoulder = r * (1.05 + 0.1 * peak);
  const swell = inside(e, f, -r * 0.2);
  const fist = Math.max(4, r * 0.7 + 2.5);

  const grid = Array.from({ length: height }, () =>
    Array<string>(width).fill('.'),
  );
  const isArm = (p: Point) =>
    Math.hypot(p[0] - s[0], p[1] - s[1]) <= shoulder ||
    inLimb(p, s, e, r * 1.05, r * (0.75 + 0.35 * peak)) ||
    inOval(
      p,
      bicep,
      s,
      e,
      upperLength * 0.3,
      r * (0.45 + 0.3 * strength + 0.15 * peak),
    ) ||
    inLimb(p, e, f, r * 0.75, r * 0.6) ||
    inOval(p, swell, e, f, upperLength * 0.25, r * (0.75 + 0.3 * peak));
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const p: Point = [x + 0.5, y + 0.5];
      const d = Math.hypot(p[0] - f[0], p[1] - f[1]);
      if (d <= fist) grid[y][x] = 'H';
      // a dark line round the fist, where it meets the wrist
      else if (d <= fist + 1.5 && isArm(p)) grid[y][x] = 'k';
      else if (isArm(p)) grid[y][x] = 'A';
    }

  // shaded round: lit along the top, in shadow underneath
  const skin = (x: number, y: number) => grid[y]?.[x] === 'A';
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      if (grid[y][x] !== 'A') continue;
      if (grid[y - 1]?.[x] === '.') grid[y][x] = 'h';
      else if (!skin(x, y + 1) || !skin(x, y + 2)) grid[y][x] = 'a';
    }
  // muscles drawn in shadow, not lines: the curve where the shoulder cap
  // meets the upper arm, and the top edge of the tricep underneath
  if (r >= 3) {
    const [ux, uy] = [(e[0] - s[0]) / upperLength, (e[1] - s[1]) / upperLength];
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        if (grid[y][x] !== 'A') continue;
        const [px, py] = [x + 0.5 - s[0], y + 0.5 - s[1]];
        const d = Math.hypot(px, py);
        // only the front of the cap, a short arc rather than its whole round
        const forward = px * ux + py * uy > shoulder * 0.85;
        const capEdge = forward && d <= shoulder && d > shoulder - 1;
        const p: Point = [x + 0.5, y + 0.5];
        const t = ovalAt(p, tricep, s, e, upperLength * 0.32, r * 0.5);
        // the half of its edge facing up into the arm
        const above = (p[0] - tricep[0]) * uy - (p[1] - tricep[1]) * ux > 0;
        const tricepEdge = above && t <= 1 && t > 0.72;
        if (tricepEdge) grid[y][x] = 'a';
        else if (capEdge) grid[y][x] = 's'; // softer still
      }
  }
  // fingers: creases across the fist below the rope
  const [fx, fy] = f.map(Math.floor);
  for (const dx of [-Math.round(fist / 3), Math.round(fist / 3)])
    for (let y = fy + 2; y < fy + fist - 1; y++) grid[y][fx + dx] = 'c';

  // outlined
  for (let pass = 0; pass < ARM_OUTLINE; pass++) {
    const edge: Point[] = [];
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++)
        if (
          grid[y][x] === '.' &&
          [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
          ].some(([dx, dy]) => (grid[y + dy]?.[x + dx] ?? '.') !== '.')
        )
          edge.push([x, y]);
    for (const [x, y] of edge) grid[y][x] = 'k';
  }
  return grid.map((row) => row.join(''));
}

const mirror = (rows: string[]) =>
  rows.map((row) => [...row].reverse().join(''));

/** The arm's colours: the back arm a shade darker, as it's further away */
const armPalette = (color: string, darker: number) => ({
  A: shade(color, -darker),
  a: shade(color, -darker - 0.22),
  h: shade(color, 0.35 - darker * 2),
  s: shade(color, -darker - 0.1),
  H: shade(color, -darker - 0.1),
  c: shade(color, -darker - 0.42),
  k: OUTLINE,
});

/**
 * A bro facing left or right: the body and legs in art pixels, and the two
 * arms at four times that density, each covering the body's rows across the
 * whole sprite. Draw the back arm, then the body, then the front arm.
 */
export function broSprite(
  bro: Bro,
  facing: 'left' | 'right',
  pose: 'stand' | 'pull' = 'stand',
) {
  const grid = Array.from({ length: SPRITE_HEIGHT }, () =>
    Array<string>(SPRITE_WIDTH).fill('.'),
  );
  // the body: a disc outlined where it meets the outside
  for (let y = 0; y < BODY; y++)
    for (let x = 0; x < BODY; x++) {
      if (!inBody(x, y)) continue;
      const edge = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx, dy]) => !inBody(x + dx, y + dy));
      grid[y][x] = edge ? 'k' : 'B';
    }
  // eyes looking at the rope
  for (const x of [6, 9]) {
    grid[3][x] = 'e';
    grid[3][x + 1] = 'p';
  }
  // stick legs and little feet: leg day was skipped. Pulling, the knees
  // bend forward and the feet brace toward the rope; one pixel per row.
  const ankle = SPRITE_HEIGHT - 2;
  const legX = (hip: number, y: number) => {
    if (pose === 'stand') return hip;
    const down = y - BODY;
    return down <= KNEE_AT
      ? hip + Math.round((KNEE * down) / KNEE_AT)
      : hip +
          KNEE -
          Math.round((SHIN_BACK * (down - KNEE_AT)) / (ankle - BODY - KNEE_AT));
  };
  for (const hip of LEGS) {
    for (let y = BODY; y <= ankle; y++) grid[y][legX(hip, y)] = 'L';
    const foot = legX(hip, ankle);
    grid[SPRITE_HEIGHT - 1][foot] = 'f';
    grid[SPRITE_HEIGHT - 1][foot + 1] = 'f';
  }

  const facingRows = (rows: string[]) =>
    facing === 'right' ? rows : mirror(rows);
  return {
    body: {
      rows: facingRows(grid.map((r) => r.join(''))),
      palette: {
        B: bro.color,
        k: OUTLINE,
        e: '#ffffff',
        p: OUTLINE,
        L: OUTLINE,
        f: OUTLINE,
      },
    },
    arms: {
      front: {
        rows: facingRows(armMap(bro, FRONT)),
        palette: armPalette(bro.color, 0),
      },
      back: {
        rows: facingRows(armMap(bro, BACK)),
        palette: armPalette(bro.color, 0.18),
      },
    },
  };
}

// the arms' colours, collapsed to the body's few for a flat drawing
const FLAT: Record<string, string> = {
  A: 'A',
  a: 'A',
  h: 'A',
  s: 'A',
  H: 'H',
  c: 'H',
  k: 'k',
};

/**
 * The sprite as one map at the body's density, for small drawings like the
 * door: an art pixel takes an arm's colour if the arm covers half of it, the
 * back arm only where the body leaves room.
 */
export function flatSprite(sprite: ReturnType<typeof broSprite>) {
  const rows = sprite.body.rows.map((r) => [...r]);
  const layers = [
    { rows: sprite.arms.back.rows, behind: true },
    { rows: sprite.arms.front.rows, behind: false },
  ];
  for (const layer of layers)
    for (let y = 0; y < BODY; y++)
      for (let x = 0; x < SPRITE_WIDTH; x++) {
        if (layer.behind && rows[y][x] !== '.') continue;
        const counts: Record<string, number> = {};
        for (let dy = 0; dy < FINE; dy++)
          for (let dx = 0; dx < FINE; dx++) {
            const p = layer.rows[y * FINE + dy][x * FINE + dx];
            if (p !== '.') counts[FLAT[p]] = (counts[FLAT[p]] ?? 0) + 1;
          }
        const fill = (counts.A ?? 0) + (counts.H ?? 0);
        if (fill >= 8)
          rows[y][x] = (counts.H ?? 0) > (counts.A ?? 0) ? 'H' : 'A';
        else if (fill + (counts.k ?? 0) >= 10) rows[y][x] = 'k';
      }
  return {
    rows: rows.map((r) => r.join('')),
    palette: {
      ...sprite.body.palette,
      A: sprite.arms.front.palette.A,
      H: sprite.arms.front.palette.H,
    },
  };
}
