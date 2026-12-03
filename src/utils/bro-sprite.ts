// A Tug of Bonds bro in pixel art: a round body and stick legs, with two arms
// holding the rope, one hand behind the other. The arms are drawn at four
// times the body's pixel density from rounded shapes (a shoulder, an upper
// arm with a bicep, a bent elbow, a forearm and a fist), as strong as the bro
// is electronegative, and a body as big as its atom (its covalent radius,
// scaled to fit, not to scale). Drawn facing right; the left-hand bro is the
// mirror.

import { BROS, type Bro } from '~/constants/bros';
import { COVALENT_RADIUS } from '~/constants/covalent-radius';
import { IONIC_RADIUS } from '~/constants/ionic-radius';
import { armStrength, armWidth } from '~/utils/tug-of-bonds';

// bodies from the smallest atom's diameter to the biggest's, art px
const SMALLEST = 9;
const BIGGEST = 17;
const RADII = BROS.map((b) => COVALENT_RADIUS[b.symbol]); // pm
const [R_MIN, R_MAX] = [Math.min(...RADII), Math.max(...RADII)];
const HIP = BIGGEST; // y where every body sits, on its legs
const SYMBOL_SIZE = 5.5; // art px, the symbol's font size on a bigger bro
const LEG_LENGTH = 9;
const LEG_SPREAD = 2; // art px each leg sits from the body's middle
const KNEE = 3; // art px the knees come forward when pulling
const KNEE_AT = 4; // art px below the hips
const SHIN_BACK = 2; // art px the ankles sit behind the knees
const OUTLINE = '#1f2937';

export const SPRITE_HEIGHT = HIP + LEG_LENGTH + 1;
// the rope's height, at every bro's hands, so it runs level
export const HAND_Y = HIP - 4.5; // art px
const REACH = 4; // art px the front fist reaches past the body
export const GRIP = 3; // art px from the front hand back to the back hand
const SPARE = 2.5; // art px past the front fist, for its outline

export const ARM_SCALE = 0.25; // art px per arm pixel: four times the density
const FINE = 1 / ARM_SCALE;
const ARM_OUTLINE = 2; // arm pixels

type Point = [number, number]; // art px
type Joints = { shoulder: Point; elbow: Point; fist: Point };

/**
 * A bro's body diameter, art px: bigger for a bigger atom. As an ion, its
 * ionic radius on the same scale, kept within the smallest and biggest bodies.
 */
export function bodySize(bro: Bro, ion = false) {
  const radius = ion ? IONIC_RADIUS[bro.symbol] : COVALENT_RADIUS[bro.symbol];
  const u = Math.min(1, Math.max(0, (radius - R_MIN) / (R_MAX - R_MIN)));
  return Math.round(SMALLEST + u * (BIGGEST - SMALLEST));
}

/**
 * Where a bro's arms join and grip, art px, for a body d across: the
 * shoulders on its side, the fists a reach past it at the rope's height
 */
function joints(d: number): { front: Joints; back: Joints } {
  const [cx, cy] = [d / 2, HIP - d / 2];
  return {
    front: {
      shoulder: [cx + 0.385 * d, cy + 0.077 * d],
      elbow: [d + 1.5, HAND_Y + 1], // a slight bend, arms held forward
      fist: [d + REACH, HAND_Y],
    },
    // mostly hidden behind the body
    back: {
      shoulder: [cx + 0.31 * d, cy],
      elbow: [d - 0.5, HAND_Y + 1],
      fist: [d + REACH - GRIP, HAND_Y],
    },
  };
}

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

/** In a body d across, sitting on the hips: a disc, by each pixel's centre */
const inBody = (d: number, x: number, y: number) => {
  const r = d / 2;
  return (x + 0.5 - r) ** 2 + (y + 0.5 - (HIP - r)) ** 2 <= r * r;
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

/** One arm as a map of arm pixels over the sprite down to the hips, facing right */
function armMap(bro: Bro, at: Joints, spriteWidth: number) {
  const width = spriteWidth * FINE;
  const height = HIP * FINE;
  const r = armWidth(bro.en) / 2;
  const strength = armStrength(bro.en);
  // extra bulk that only the very strongest get: fluorine stands out
  const peak = strength ** 3;
  const [s, e, f] = [at.shoulder, at.elbow, at.fist].map(fine);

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
  ion = false, // sized by its ionic radius, once an ionic tug is over
) {
  const d = bodySize(bro, ion);
  const width = Math.ceil(d + REACH + SPARE);
  const top = HIP - d;
  const grid = Array.from({ length: SPRITE_HEIGHT }, () =>
    Array<string>(width).fill('.'),
  );
  // the body: a disc outlined where it meets the outside
  for (let y = top; y < HIP; y++)
    for (let x = 0; x < d; x++) {
      if (!inBody(d, x, y)) continue;
      const edge = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ].some(([dx, dy]) => !inBody(d, x + dx, y + dy));
      grid[y][x] = edge ? 'k' : 'B';
    }
  // eyes looking at the rope
  for (const x of [Math.round(0.46 * d), Math.round(0.69 * d)]) {
    grid[top + Math.round(0.23 * d)][x] = 'e';
    grid[top + Math.round(0.23 * d)][x + 1] = 'p';
  }
  // stick legs and little feet: leg day was skipped. Pulling, the knees
  // bend forward and the feet brace toward the rope; one pixel per row.
  const ankle = SPRITE_HEIGHT - 2;
  const legX = (hip: number, y: number) => {
    if (pose === 'stand') return hip;
    const down = y - HIP;
    return down <= KNEE_AT
      ? hip + Math.round((KNEE * down) / KNEE_AT)
      : hip +
          KNEE -
          Math.round((SHIN_BACK * (down - KNEE_AT)) / (ankle - HIP - KNEE_AT));
  };
  const middle = Math.floor(d / 2);
  for (const hip of [middle - LEG_SPREAD, middle + LEG_SPREAD]) {
    for (let y = HIP; y <= ankle; y++) grid[y][legX(hip, y)] = 'L';
    const foot = legX(hip, ankle);
    grid[SPRITE_HEIGHT - 1][foot] = 'f';
    grid[SPRITE_HEIGHT - 1][foot + 1] = 'f';
  }

  const facingRows = (rows: string[]) =>
    facing === 'right' ? rows : mirror(rows);
  const at = joints(d);
  return {
    width, // art px
    // the symbol on their chest: no more than half the body across
    symbolSize: Math.min(SYMBOL_SIZE, d / 2), // art px
    // the body's box, and the front hand on the rope, facing right
    tile: { x: 0, y: top, width: d, height: d },
    hand: { x: at.front.fist[0], y: HAND_Y },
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
        rows: facingRows(armMap(bro, at.front, width)),
        palette: armPalette(bro.color, 0),
      },
      back: {
        rows: facingRows(armMap(bro, at.back, width)),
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
    for (let y = 0; y < HIP; y++)
      for (let x = 0; x < sprite.width; x++) {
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
