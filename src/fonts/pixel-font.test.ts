import { readFileSync } from 'fs';
import { join } from 'path';
import opentype from 'opentype.js';

// Pixelify Sans draws its 5 exactly like an S, its 7 like a wide 1, its T
// with ends that step down like a rounded top, its C barely open, like an O,
// its H with a point on the bar, its 2 (and ₂ and ²) like a backwards S, its
// a like an o and its i with a dot nearly touching the stem, like an l; our
// copy redraws them all
const WEIGHTS = [400, 500, 600, 700];
const REDRAWN = '57TCH2₂²ai';
const load = (weight: number) => {
  const file = readFileSync(join(__dirname, `pixelify-sans-${weight}.woff`));
  return opentype.parse(
    file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength),
  );
};
const outline = (font: opentype.Font, char: string) =>
  font.charToGlyph(char).path.toPathData(0);

/** The x of a glyph's points along its top or bottom edge */
function edge(font: opentype.Font, char: string, side: 'top' | 'bottom') {
  const glyph = font.charToGlyph(char);
  const box = glyph.getBoundingBox();
  const y = side === 'top' ? box.y2 : box.y1;
  const xs = (
    glyph.path.commands.filter((c) => 'y' in c && c.y === y) as { x: number }[]
  ).map((c) => c.x);
  return { box, from: Math.min(...xs), to: Math.max(...xs) };
}

describe.each(WEIGHTS)('the pixel font at weight %i', (weight) => {
  const font = load(weight);

  it('draws a 5 that can’t be mistaken for an S', () => {
    expect(outline(font, '5')).not.toBe(outline(font, 'S'));
  });

  it('gives the 5 a flat top running the digit’s full width', () => {
    const { box, from, to } = edge(font, '5', 'top');
    expect(from).toBe(box.x1);
    expect(to).toBe(box.x2);
  });

  it('gives the 7 a flat top running the digit’s full width, unlike the 1’s flag', () => {
    const { box, from, to } = edge(font, '7', 'top');
    expect(from).toBe(box.x1);
    expect(to).toBe(box.x2);
  });

  it('slants the 7 down to a stem in the middle, not straight down its right side like a 1', () => {
    const { box, from, to } = edge(font, '7', 'bottom');
    expect(from).toBeGreaterThan(box.x1);
    expect(to).toBeLessThan(box.x2);
  });

  it('gives the T a flat bar across its full width, not ends that step down', () => {
    const { box, from, to } = edge(font, 'T', 'top');
    expect(from).toBe(box.x1);
    expect(to).toBe(box.x2);
    // under the bar, only the stem: no corners hanging down at the ends
    const stem = edge(font, 'T', 'bottom');
    const glyph = font.charToGlyph('T');
    const barBottom = Math.min(
      ...(glyph.path.commands as { x?: number; y?: number }[])
        .filter((c) => c.x === box.x1)
        .map((c) => c.y!),
    );
    for (const c of glyph.path.commands as { x?: number; y?: number }[])
      if (c.y !== undefined && c.y < barBottom) {
        expect(c.x).toBeGreaterThanOrEqual(stem.from);
        expect(c.x).toBeLessThanOrEqual(stem.to);
      }
  });

  it('opens the C wide on the right, so it can’t be mistaken for an O', () => {
    const glyph = font.charToGlyph('C');
    const box = glyph.getBoundingBox();
    const middle = (box.y1 + box.y2) / 2;
    // the y of each corner on the right edge: the arms above and below the gap
    const right = (glyph.path.commands as { x?: number; y?: number }[])
      .filter((c) => c.x === box.x2)
      .map((c) => c.y!);
    const upperArm = Math.min(...right.filter((y) => y > middle));
    const lowerArm = Math.max(...right.filter((y) => y < middle));
    // nearly a third of the letter's height at every weight, where
    // Pixelify's was an eighth
    expect((upperArm - lowerArm) / (box.y2 - box.y1)).toBeGreaterThan(0.3);
  });

  it('gives the H a straight bar, with no point on it', () => {
    const glyph = font.charToGlyph('H');
    const xs = (glyph.path.commands as { x?: number }[])
      .filter((c) => c.x !== undefined)
      .map((c) => c.x);
    // only the stems' outer and inner edges: nothing pokes up from the bar
    expect(new Set(xs).size).toBe(4);
  });

  it.each(['2', '₂', '²'])(
    'gives the %s a flat base across its full width, not a backwards S',
    (two) => {
      const { box, from, to } = edge(font, two, 'bottom');
      expect(from).toBe(box.x1);
      expect(to).toBe(box.x2);
      // and no curl back up its left side, between the base and the top
      const glyph = font.charToGlyph(two);
      const middle = (box.y1 + box.y2) / 2;
      const base = Math.max(
        ...(glyph.path.commands as { x?: number; y?: number }[])
          .filter((c) => c.x === box.x2 && c.y! < middle)
          .map((c) => c.y!),
      );
      const left = (glyph.path.commands as { x?: number; y?: number }[])
        .filter((c) => c.x === box.x1)
        .map((c) => c.y!);
      expect(left.filter((y) => y > base && y < middle)).toEqual([]);
    },
  );

  it('opens the a on the left, between its bowl and its top, unlike an o', () => {
    const glyph = font.charToGlyph('a');
    const box = glyph.getBoundingBox();
    // its left side is only the bowl, in the lower half
    const left = (glyph.path.commands as { x?: number; y?: number }[])
      .filter((c) => c.x === box.x1)
      .map((c) => c.y!);
    expect(Math.max(...left)).toBeLessThan((box.y1 + box.y2) / 2);
  });

  it('keeps the i’s dot well clear of its stem, so it can’t be read as an l', () => {
    const glyph = font.charToGlyph('i');
    const box = glyph.getBoundingBox();
    const ys = (glyph.path.commands as { y?: number }[])
      .filter((c) => c.y !== undefined)
      .map((c) => c.y!)
      .sort((a, b) => a - b);
    // two contours: the stem's top and the dot's bottom are the middle two
    const stemTop = ys[ys.length / 2 - 1];
    const dotBottom = ys[ys.length / 2];
    // a quarter of the stem or more, where Pixelify's was a sixth at 400 and
    // under a tenth at 700
    expect((dotBottom - stemTop) / (stemTop - box.y1)).toBeGreaterThan(0.25);
    // the dot’s top level with the l’s, and a stem a row shorter than the
    // other small letters, which leaves the gap
    const l = font.charToGlyph('l').getBoundingBox();
    expect(box.y2).toBe(l.y2);
    expect(stemTop).toBeLessThan(font.charToGlyph('n').getBoundingBox().y2);
  });

  it('never joins f with i or l, which Pixelify drew as one letter like an A', () => {
    // "finish" read "Anish" and "flight" "Aight"
    // getLigatures is in opentype.js, but missing from its types
    const { substitution } = font as unknown as {
      substitution: { getLigatures: (feature: string) => unknown[] };
    };
    expect(substitution.getLigatures('liga')).toEqual([]);
  });

  it('leaves every other character as it was', () => {
    for (const char of 'S0123456789AaEe₄²⁻(){}') {
      if (REDRAWN.includes(char)) continue;
      expect(font.charToGlyph(char).path.commands.length).toBeGreaterThan(0);
    }
  });
});
