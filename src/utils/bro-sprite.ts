// A Tug of Bonds bro in pixel art: a round body and stick legs, with one arm
// reaching for the rope. The arm is drawn at twice the body's pixel density,
// so it can be shaped like a real arm (shoulder, bicep and tricep, elbow,
// tapering forearm, a fist round the rope), as strong as the bro is
// electronegative. Drawn facing right; the left-hand bro is the mirror image.

import type { Bro } from '~/constants/bros';
import { armWidth } from '~/utils/tug-of-bonds';

const BODY = 13; // the body's diameter, art px
export const TILE = { x: 0, y: 0, width: BODY, height: BODY }; // the body's box
const LEG_LENGTH = 9;
const LEGS = [4, 8]; // columns
const OUTLINE = '#1f2937';

export const ARM_SCALE = 0.5; // art px per arm pixel: twice the density
const FINE = 1 / ARM_SCALE;
const ARM_X = 11; // art px: the shoulder sits over the body's edge
const ARM_ROWS = BODY * FINE; // the arm's map is as tall as the body
const CENTRE = 15; // the arm's centre line, in arm pixels from the top
const REACH = 28; // arm pixels from shoulder to wrist
const FIST = 6; // arm pixels
const SHOULDER_RISE = 1; // arm pixels the shoulder sits above the fist
const ELBOW_DIP = 1; // arm pixels the elbow sags below it

export const SPRITE_WIDTH = ARM_X + (REACH + FIST) * ARM_SCALE;
export const SPRITE_HEIGHT = BODY + LEG_LENGTH + 1;
// where the rope is held: the middle of the fist, in art px
export const HAND = {
  x: ARM_X + (REACH + FIST / 2) * ARM_SCALE,
  y: CENTRE * ARM_SCALE,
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

const smooth = (u: number) => {
  const c = Math.min(1, Math.max(0, u));
  return c * c * (3 - 2 * c);
};
const bump = (t: number, at: number, width: number) =>
  Math.exp(-(((t - at) / width) ** 2));

/**
 * The arm's outline along its length, t from shoulder (0) to wrist (1), as
 * the top and bottom edges in arm pixels. A stronger arm (a more
 * electronegative bro) is thicker, with more of a bicep and tricep.
 */
function armProfile(t: number, thickness: number) {
  const strength = (thickness - 3) / 5; // 0 for the weakest, 1 for fluorine
  const upper = thickness / 2;
  const elbow = upper * 0.6; // pinched, so the elbow reads
  const forearm = upper * 0.85; // the forearm swells just past it
  const wrist = Math.max(1.2, upper * 0.45);
  const half =
    t < 0.5
      ? upper + (elbow - upper) * smooth(t / 0.5)
      : t < 0.62
        ? elbow + (forearm - elbow) * smooth((t - 0.5) / 0.12)
        : forearm + (wrist - forearm) * smooth((t - 0.62) / 0.38);
  // the bicep peaks midway along the upper arm, clear of the shoulder
  const bicep = (0.8 + 2.2 * strength) * bump(t, 0.33, 0.11);
  const tricep = (0.4 + 0.8 * strength) * bump(t, 0.3, 0.12);
  const deltoid = (0.4 + 0.6 * strength) * Math.max(0, 1 - t / 0.12);
  // a slight bend: down from a higher shoulder to the elbow, then level
  // out to the fist, rather than a straight tube
  const centre =
    CENTRE +
    (t < 0.5
      ? -SHOULDER_RISE + (SHOULDER_RISE + ELBOW_DIP) * smooth(t / 0.5)
      : ELBOW_DIP * (1 - smooth((t - 0.5) / 0.5)));
  return {
    top: centre - half - bicep - deltoid,
    bottom: centre + half + tricep,
    wrist,
  };
}

/** The arm as a map of arm pixels, facing right */
function armMap(bro: Bro, reach: number) {
  const width = reach + FIST;
  const grid = Array.from({ length: ARM_ROWS }, () =>
    Array<string>(width).fill('.'),
  );
  const thickness = armWidth(bro.en);

  for (let x = 0; x < reach; x++) {
    const t = (x + 0.5) / reach;
    const { top, bottom } = armProfile(t, thickness);
    const rows: number[] = [];
    for (let y = 0; y < ARM_ROWS; y++)
      if (y + 0.5 > top && y + 0.5 < bottom) rows.push(y);
    if (!rows.length) continue;
    // shadow on the lower third; a highlight along the top of the upper arm
    const shadowFrom = rows[rows.length - 1] - Math.floor(rows.length / 3);
    for (const y of rows) grid[y][x] = y >= shadowFrom ? 'a' : 'A';
    if (t < 0.48 && rows.length >= 3) grid[rows[0]][x] = 'h';
  }
  // a crease at the inside of the elbow on a strong arm
  if (thickness >= 6) {
    const x = Math.floor(reach * 0.5);
    const lowest = grid.map((r) => r[x]).lastIndexOf('a');
    if (lowest > 0) grid[lowest - 1][x] = 'c';
  }

  // the fist round the rope, about half as tall again as the wrist: rounded
  // corners, the thumb across its top, knuckle creases below the rope
  const fist = Math.max(2, Math.round(armProfile(1, thickness).wrist + 1));
  for (let x = reach; x < width; x++)
    for (let y = CENTRE - fist; y < CENTRE + fist; y++) {
      const corner =
        (x === reach || x === width - 1) &&
        (y === CENTRE - fist || y === CENTRE + fist - 1);
      if (!corner) grid[y][x] = y === CENTRE - fist ? 'c' : 'H';
    }
  for (const dx of [2, 4])
    for (let y = CENTRE + 1; y < CENTRE + fist - 1; y++)
      grid[y][reach + dx] = 'c';

  // outlined, thinly at this density
  const filled = (x: number, y: number) =>
    grid[y]?.[x] !== undefined && grid[y][x] !== '.' && grid[y][x] !== 'k';
  for (let y = 0; y < ARM_ROWS; y++)
    for (let x = 1; x < width; x++)
      if (
        grid[y][x] === '.' &&
        (filled(x - 1, y) ||
          filled(x + 1, y) ||
          filled(x, y - 1) ||
          filled(x, y + 1))
      )
        grid[y][x] = 'k';

  return grid.map((r) => r.join(''));
}

const mirror = (rows: string[]) =>
  rows.map((row) => [...row].reverse().join(''));

/**
 * A bro facing left or right: the body and legs in art pixels, and the arm
 * at twice that density, placed at (x, y) art px. `reach` (in arm pixels)
 * shortens the arm for drawings with less room, like the home page's door.
 */
export function broSprite(bro: Bro, facing: 'left' | 'right', reach = REACH) {
  const width = ARM_X + (reach + FIST) * ARM_SCALE;
  const grid = Array.from({ length: SPRITE_HEIGHT }, () =>
    Array<string>(width).fill('.'),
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
  // stick legs and little feet: leg day was skipped
  for (const x of LEGS) {
    for (let y = BODY; y < SPRITE_HEIGHT - 1; y++) grid[y][x] = 'L';
    grid[SPRITE_HEIGHT - 1][x] = 'f';
    grid[SPRITE_HEIGHT - 1][x + 1] = 'f';
  }

  const body = grid.map((r) => r.join(''));
  const arm = armMap(bro, reach);
  const armWidthArt = arm[0].length * ARM_SCALE;
  const right = facing === 'right';
  return {
    body: {
      rows: right ? body : mirror(body),
      palette: {
        B: bro.color,
        k: OUTLINE,
        e: '#ffffff',
        p: OUTLINE,
        L: OUTLINE,
        f: OUTLINE,
      },
    },
    arm: {
      rows: right ? arm : mirror(arm),
      x: right ? ARM_X : width - ARM_X - armWidthArt,
      y: 0,
      reach,
      palette: {
        A: bro.color, // the arm in the body's colour, so it's clearly theirs
        a: shade(bro.color, -0.22),
        h: shade(bro.color, 0.35),
        H: shade(bro.color, -0.12),
        c: shade(bro.color, -0.45),
        k: OUTLINE,
      },
    },
  };
}

// the arm's colours, collapsed to the body's few for a flat drawing
const FLAT: Record<string, string> = {
  A: 'A',
  a: 'A',
  h: 'A',
  H: 'H',
  c: 'H',
  k: 'k',
};

/**
 * The sprite as one map at the body's density, for small drawings like the
 * door: each art pixel takes the arm's commonest colour in its 2 × 2 block.
 */
export function flatSprite(sprite: ReturnType<typeof broSprite>) {
  const rows = sprite.body.rows.map((r) => [...r]);
  const { arm } = sprite;
  const x0 = arm.x;
  for (let y = 0; y < arm.rows.length * ARM_SCALE; y++)
    for (let x = 0; x < arm.rows[0].length * ARM_SCALE; x++) {
      const counts: Record<string, number> = {};
      for (const [dx, dy] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ]) {
        const p = arm.rows[y * FINE + dy]?.[x * FINE + dx];
        if (p && p !== '.') counts[FLAT[p]] = (counts[FLAT[p]] ?? 0) + 1;
      }
      const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      if (best && best[1] >= 2) rows[arm.y + y][x0 + x] = best[0];
    }
  return {
    rows: rows.map((r) => r.join('')),
    palette: {
      ...sprite.body.palette,
      A: sprite.arm.palette.A,
      H: sprite.arm.palette.H,
    },
  };
}
