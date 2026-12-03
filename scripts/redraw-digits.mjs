// Redraws Pixelify Sans's 5, 7, T, C, H, 2 (and its subscript and
// superscript), a and i, turns off its f ligatures, and writes the font as
// WOFF.
// Usage: node scripts/redraw-digits.mjs <dir>/w600.woff src/fonts/pixelify-sans-600.woff
// The input is a static instance at 400, 500, 600 or 700, as TTF or WOFF
// (Google Fonts' TTFs, or our own copies), named w400 … w700 in one folder:
// the 400 maps the new digits onto the other weights' grids.
// Only the glyf/loca/hmtx entries for those glyphs change; every other table
// and glyph is copied as is.
import fs from 'fs';
import zlib from 'zlib';
import opentype from 'opentype.js';

const [, , input, output] = process.argv;

// the new glyphs, on the 400 weight's grid (y up): one contour, or a list of
// them (outer contours clockwise, holes counterclockwise)
const DIGITS_400 = {
  // a flat top running the full width, a straight left stem and the S's
  // lower bowl: Pixelify's own 5 is an S
  5: [
    [433, -12],
    [151, -12],
    [151, 78],
    [60, 78],
    [60, 179],
    [161, 179],
    [161, 88],
    [423, 88],
    [423, 260],
    [60, 260],
    [60, 631],
    [525, 631],
    [525, 530],
    [161, 530],
    [161, 359],
    [433, 359],
    [433, 270],
    [525, 270],
    [525, 78],
    [433, 78],
  ],
  // a flat top running the full width, then stepping down and left to a stem
  // in the middle: Pixelify's own 7 is a wide 1
  7: [
    [343, -12],
    [241, -12],
    [241, 270],
    [343, 270],
    [343, 440],
    [423, 440],
    [423, 530],
    [60, 530],
    [60, 631],
    [525, 631],
    [525, 359],
    [433, 359],
    [433, 179],
    [343, 179],
  ],
  // a flat bar running the full width over a stem in the middle: Pixelify's
  // own T steps its bar's ends down, so it looks rounded on top
  T: [
    [343, -12],
    [241, -12],
    [241, 530],
    [60, 530],
    [60, 631],
    [525, 631],
    [525, 530],
    [343, 530],
  ],
  // its arms end a row in from the top and bottom, leaving the right side
  // wide open: Pixelify's own C is barely open, so it reads as an O
  C: [
    [433, -12],
    [151, -12],
    [151, 78],
    [60, 78],
    [60, 540],
    [151, 540],
    [151, 631],
    [433, 631],
    [433, 540],
    [525, 540],
    [525, 440],
    [423, 440],
    [423, 530],
    [161, 530],
    [161, 88],
    [423, 88],
    [423, 179],
    [525, 179],
    [525, 78],
    [433, 78],
  ],
  // two stems and a straight bar: Pixelify's own H has a point on its bar
  H: [
    [161, -12],
    [60, -12],
    [60, 631],
    [161, 631],
    [161, 359],
    [423, 359],
    [423, 631],
    [525, 631],
    [525, -12],
    [423, -12],
    [423, 260],
    [161, 260],
  ],
  // the top arc, then a thin staircase down to a flat base across the full
  // width, each step just touching the next like the z's: Pixelify's own 2
  // curls back up on the left, a backwards S
  2: [
    [525, -12],
    [60, -12],
    [60, 88],
    [151, 88],
    [151, 179],
    [241, 179],
    [241, 270],
    [333, 270],
    [333, 359],
    [423, 359],
    [423, 530],
    [161, 530],
    [161, 440],
    [60, 440],
    [60, 540],
    [151, 540],
    [151, 631],
    [433, 631],
    [433, 540],
    [525, 540],
    [525, 350],
    [433, 350],
    [433, 260],
    [343, 260],
    [343, 169],
    [251, 169],
    [251, 88],
    [525, 88],
  ],
  // a flat top, a straight stem down the right and a small bowl at the
  // bottom, open on the left between bowl and top: Pixelify's own a is an o
  // with a tail
  a: [
    [
      [525, -12],
      [151, -12],
      [151, 78],
      [60, 78],
      [60, 179],
      [151, 179],
      [151, 260],
      [423, 260],
      [423, 359],
      [151, 359],
      [151, 450],
      [433, 450],
      [433, 359],
      [525, 359],
    ],
    [
      [161, 179],
      [161, 88],
      [423, 88],
      [423, 179],
    ],
  ],
};

// The subscript and superscript 2 (H₂O, CO₂, m²) are Pixelify's backwards S
// too. Ours are the same drawing on their own smaller grid, where three
// steps fit with each sharing only an edge with the next (an overlap would be
// a whole extra pixel at this size)
const SMALL_2 = [
  [303, -13],
  [60, -13],
  [60, 43],
  [106, 43],
  [106, 90],
  [153, 90],
  [153, 136],
  [210, 136],
  [210, 183],
  [246, 183],
  [246, 266],
  [116, 266],
  [116, 219],
  [60, 219],
  [60, 275],
  [106, 275],
  [106, 322],
  [256, 322],
  [256, 275],
  [303, 275],
  [303, 173],
  [256, 173],
  [256, 126],
  [210, 126],
  [210, 90],
  [163, 90],
  [163, 43],
  [303, 43],
];
// the superscript sits higher on the same grid
const SUP_Y = {
  '-13': 294,
  43: 350,
  90: 397,
  126: 433,
  136: 443,
  173: 480,
  183: 490,
  219: 526,
  266: 573,
  275: 583,
  322: 629,
};
DIGITS_400['₂'] = SMALL_2;
DIGITS_400['²'] = SMALL_2.map(([x, y]) => [x, SUP_Y[y]]);

// the glyphs whose points give each redrawn glyph's grid in every weight
// (kept the same across the instances of one variable font). After the
// first, a glyph only adds lines the others lack: the small 1 gives the
// small 2s their middle stem, but its other lines sit apart from theirs in
// the heavier weights
const GRID_OF = {
  '₂': ['₂', '₁'],
  '²': ['²', '¹'],
  // the i's own stem, then the accent lines of í and É for the lifted dot
  i: ['i', 'í', 'É'],
};
// the S for the edges, the 1 for the middle stem, the o for the x-height and
// the z for its staircase. The small 2s read their own glyphs, so changing
// their drawing needs Pixelify's originals as input (see src/fonts/README.md)
const MAIN_GRID = ['S', '1', 'o', 'z'];

// the i: its stem as Pixelify draws it, and its dot a row tall, lifted so
// the gap is about two rows and its top stands above the l's. Pixelify's dot
// nearly touches the stem (less than half a row at 700), so i reads as l
DIGITS_400.i = [
  [
    [161, -12],
    [60, -12],
    [60, 450],
    [161, 450],
  ],
  [
    [161, 614],
    [60, 614],
    [60, 705],
    [161, 705],
  ],
];

// glyphs that take another's advance width: the a loses Pixelify's tail, so
// it takes the o's width rather than leave a gap after it
const ADVANCE_LIKE = { a: 'o' };

const contoursOf = (shape) => (Array.isArray(shape[0][0]) ? shape : [shape]);

/** The font file's tables, from a TTF or a WOFF 1.0 */
function readTables(buf) {
  const tables = {};
  if (buf.toString('latin1', 0, 4) === 'wOFF') {
    const n = buf.readUInt16BE(12);
    for (let i = 0; i < n; i++) {
      const r = 44 + i * 20;
      const offset = buf.readUInt32BE(r + 4);
      const comp = buf.readUInt32BE(r + 8);
      const orig = buf.readUInt32BE(r + 12);
      const data = buf.subarray(offset, offset + comp);
      tables[buf.toString('latin1', r, r + 4)] =
        comp < orig ? zlib.inflateSync(data) : data;
    }
  } else {
    const n = buf.readUInt16BE(4);
    for (let i = 0; i < n; i++) {
      const r = 12 + i * 16;
      const offset = buf.readUInt32BE(r + 8);
      tables[buf.toString('latin1', r, r + 4)] = buf.subarray(
        offset,
        offset + buf.readUInt32BE(r + 12),
      );
    }
  }
  return tables;
}

const load = (path) => {
  const b = fs.readFileSync(path);
  return opentype.parse(
    b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
  );
};
const buf = fs.readFileSync(input);
const font = load(input);

// map the 400 grid onto this weight's, through glyphs that keep the same
// points in every weight (instances of one variable font)
const base = load(input.replace(/w\d+\.(ttf|woff)$/, 'w400.$1'));
/** How the 400 weight's x and y lines land in this weight, read off glyphs */
function gridFrom(chars) {
  const xs = new Map(),
    ys = new Map();
  let filling = false; // only the first glyph's lines are checked for clashes
  const add = (m, a, b) => {
    if (m.has(a) && m.get(a) !== b) {
      if (filling) return;
      throw new Error(`grid clash ${a}: ${m.get(a)} / ${b}`);
    }
    m.set(a, b);
  };
  for (const char of chars) {
    const pts = (f) =>
      f.charToGlyph(char).path.commands.filter((c) => c.type !== 'Z');
    const from = pts(base);
    const to = pts(font);
    if (from.length !== to.length)
      throw new Error(`${char} differs in structure`);
    from.forEach((c, i) => {
      add(xs, c.x, to[i].x);
      add(ys, c.y, to[i].y);
    });
    filling = chars !== MAIN_GRID;
  }
  return { xs, ys };
}
const redrawn = new Map(
  Object.entries(DIGITS_400).map(([char, shape]) => {
    const { xs, ys } = gridFrom(GRID_OF[char] ?? MAIN_GRID);
    return [
      font.charToGlyphIndex(char),
      contoursOf(shape).map((points) =>
        points.map(([x, y]) => {
          if (!xs.has(x) || !ys.has(y))
            throw new Error(`no grid line for ${char}: ${x},${y}`);
          return [xs.get(x), ys.get(y)];
        }),
      ),
    ];
  }),
);

// ---- tables
const tables = readTables(buf);
const table = (tag) => tables[tag];
const head = Buffer.from(table('head'));
const longLoca = head.readInt16BE(50) === 1;
const numGlyphs = table('maxp').readUInt16BE(4);
const loca = table('loca');
const glyf = table('glyf');
const offsets = [];
for (let i = 0; i <= numGlyphs; i++) {
  offsets.push(
    longLoca ? loca.readUInt32BE(i * 4) : loca.readUInt16BE(i * 2) * 2,
  );
}

// a simple glyph: its contours, no instructions, every point on the curve
function simpleGlyph(contours) {
  const points = contours.flat();
  const n = points.length;
  const xsArr = points.map((p) => p[0]),
    ysArr = points.map((p) => p[1]);
  const b = Buffer.alloc(10 + 2 * contours.length + 2 + n + n * 4);
  let o = 0;
  b.writeInt16BE(contours.length, o);
  o += 2;
  b.writeInt16BE(Math.min(...xsArr), o);
  o += 2;
  b.writeInt16BE(Math.min(...ysArr), o);
  o += 2;
  b.writeInt16BE(Math.max(...xsArr), o);
  o += 2;
  b.writeInt16BE(Math.max(...ysArr), o);
  o += 2;
  let end = -1;
  for (const c of contours) {
    end += c.length;
    b.writeUInt16BE(end, o);
    o += 2;
  }
  b.writeUInt16BE(0, o);
  o += 2; // no hinting instructions
  for (let i = 0; i < n; i++) b[o++] = 0x01; // on-curve, 16-bit deltas
  let px = 0,
    py = 0;
  for (const [x] of points) {
    b.writeInt16BE(x - px, o);
    o += 2;
    px = x;
  }
  for (const [, y] of points) {
    b.writeInt16BE(y - py, o);
    o += 2;
    py = y;
  }
  return b;
}

const pad4 = (b) =>
  b.length % 4 ? Buffer.concat([b, Buffer.alloc(4 - (b.length % 4))]) : b;
const pieces = [];
const newOffsets = [0];
for (let i = 0; i < numGlyphs; i++) {
  let g = glyf.subarray(offsets[i], offsets[i + 1]);
  if (redrawn.has(i)) g = simpleGlyph(redrawn.get(i));
  g = pad4(g);
  pieces.push(g);
  newOffsets.push(newOffsets[i] + g.length);
}
const newGlyf = Buffer.concat(pieces);
const newLoca = Buffer.alloc((numGlyphs + 1) * (longLoca ? 4 : 2));
newOffsets.forEach((v, i) =>
  longLoca
    ? newLoca.writeUInt32BE(v, i * 4)
    : newLoca.writeUInt16BE(v / 2, i * 2),
);

// each redrawn glyph's lsb in hmtx must match its new xMin
const hmtx = Buffer.from(table('hmtx'));
const numH = table('hhea').readUInt16BE(34);
for (const [target, contours] of redrawn) {
  const xMin = Math.min(...contours.flat().map((p) => p[0]));
  if (target < numH) hmtx.writeInt16BE(xMin, target * 4 + 2);
  else hmtx.writeInt16BE(xMin, numH * 4 + (target - numH) * 2);
}
for (const [char, like] of Object.entries(ADVANCE_LIKE)) {
  const target = font.charToGlyphIndex(char);
  const source = font.charToGlyphIndex(like);
  if (target >= numH || source >= numH)
    throw new Error(`no advance width of its own for ${char} or ${like}`);
  hmtx.writeUInt16BE(hmtx.readUInt16BE(source * 4), target * 4);
}

const out = {};
for (const tag of Object.keys(tables)) out[tag] = Buffer.from(table(tag));
out.glyf = newGlyf;
out.loca = newLoca;
out.hmtx = hmtx;

// Pixelify's standard ligatures join f with i or l into one glyph that reads
// as an A ("finish" as "Anish"), and they'd skip our i. Browsers turn 'liga'
// on by default, so it's renamed to a private tag none of them use: 'ligz'
// still sorts between the font's 'frac' and 'locl', as the feature list must
if (out.GSUB) {
  const gsub = out.GSUB;
  const list = gsub.readUInt16BE(6); // FeatureList offset
  const count = gsub.readUInt16BE(list);
  for (let i = 0; i < count; i++) {
    const r = list + 2 + i * 6;
    if (gsub.toString('latin1', r, r + 4) === 'liga')
      gsub.write('ligz', r, 'latin1');
  }
}
head.writeUInt32BE(0, 8); // checkSumAdjustment: recomputed below
out.head = head;
delete out.DSIG; // any signature no longer matches
delete out.hdmx; // hinted device widths, stale for the new glyph
delete out.LTSH;

// ---- check nothing else moved
for (let i = 0; i < numGlyphs; i++) {
  if (redrawn.has(i)) continue;
  const a = glyf.subarray(offsets[i], offsets[i + 1]);
  const b = newGlyf.subarray(newOffsets[i], newOffsets[i] + a.length);
  if (!a.equals(b)) throw new Error(`glyph ${i} changed`);
}

// ---- checksums
const checksum = (b) => {
  const p = pad4(b);
  let s = 0;
  for (let i = 0; i < p.length; i += 4) s = (s + p.readUInt32BE(i)) >>> 0;
  return s;
};
const tags = Object.keys(out).sort();
// the whole-font sum, as a TTF would lay it out
{
  const n = tags.length;
  let offset = 12 + n * 16;
  const dir = Buffer.alloc(12 + n * 16);
  dir.writeUInt32BE(0x00010000, 0);
  dir.writeUInt16BE(n, 4);
  let es = Math.floor(Math.log2(n));
  dir.writeUInt16BE(2 ** es * 16, 6);
  dir.writeUInt16BE(es, 8);
  dir.writeUInt16BE(n * 16 - 2 ** es * 16, 10);
  const bodies = [];
  tags.forEach((tag, i) => {
    const r = 12 + i * 16;
    dir.write(tag, r, 'latin1');
    dir.writeUInt32BE(checksum(out[tag]), r + 4);
    dir.writeUInt32BE(offset, r + 8);
    dir.writeUInt32BE(out[tag].length, r + 12);
    bodies.push(pad4(out[tag]));
    offset += pad4(out[tag]).length;
  });
  const ttf = Buffer.concat([dir, ...bodies]);
  const adjust = (0xb1b0afba - checksum(ttf)) >>> 0;
  out.head.writeUInt32BE(adjust, 8);
  var sfntSize = ttf.length;
}

// ---- WOFF 1.0: each table zlib-compressed where that saves space
const entries = tags.map((tag) => {
  const orig = out[tag];
  const z = zlib.deflateSync(orig, { level: 9 });
  return {
    tag,
    orig,
    data: z.length < orig.length ? z : orig,
    sum: checksum(orig),
  };
});
const headerSize = 44,
  dirSize = entries.length * 20;
let offset = headerSize + dirSize;
const woffDir = Buffer.alloc(dirSize);
const bodies = [];
entries.forEach((e, i) => {
  const r = i * 20;
  woffDir.write(e.tag, r, 'latin1');
  woffDir.writeUInt32BE(offset, r + 4);
  woffDir.writeUInt32BE(e.data.length, r + 8);
  woffDir.writeUInt32BE(e.orig.length, r + 12);
  woffDir.writeUInt32BE(e.sum, r + 16);
  bodies.push(pad4(e.data));
  offset += pad4(e.data).length;
});
const header = Buffer.alloc(headerSize);
header.write('wOFF', 0, 'latin1');
header.writeUInt32BE(0x00010000, 4);
header.writeUInt32BE(offset, 8);
header.writeUInt16BE(entries.length, 12);
header.writeUInt32BE(sfntSize, 16);
header.writeUInt16BE(1, 20);
fs.writeFileSync(output, Buffer.concat([header, woffDir, ...bodies]));
console.log(
  output,
  offset,
  'bytes; redrew',
  Object.keys(DIGITS_400).join(', '),
);
