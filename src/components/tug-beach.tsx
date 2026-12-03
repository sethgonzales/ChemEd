// Tug of Bonds' beach: sky, sun, sea and sand behind the tug, in art pixels,
// so the game feels like a place of its own rather than the app.

const SKY = ['#4fa3dc', '#62afe1', '#77bce6', '#8cc8eb', '#a3d4f0', '#bbe0f4'];
const SEA = ['#1d6fa5', '#2380bb', '#2b92cd'];
const SAND = '#eed6a0';
const WET_SAND = '#d8bc84';
const SPECK = '#d3b57a';

const HORIZON = 30; // y where the sea meets the sky
const SHORE = 42; // y where the sand starts

// a fixed scatter of sand specks and wave glints, so every visit looks the same
const SPECKS = [
  [6, 50],
  [19, 61],
  [31, 47],
  [44, 63],
  [58, 53],
  [71, 62],
  [86, 48],
  [97, 60],
  [109, 51],
  [122, 63],
  [134, 49],
  [145, 58],
  [27, 56],
  [116, 57],
  [12, 69],
  [52, 67],
  [80, 70],
  [104, 68],
  [139, 70],
];
const TILE = 150; // art px the specks and glints repeat every, on a wider beach
const GLINTS = [
  [12, 33, 4],
  [38, 36, 3],
  [63, 32, 5],
  [92, 37, 3],
  [118, 34, 4],
  [140, 39, 3],
];

/** Half the width of each row of a pixel disc, top to bottom */
export const discHalfWidths = (r: number) =>
  Array.from({ length: 2 * r }, (_, i) =>
    Math.round(Math.sqrt(r * r - (i - r + 0.5) ** 2)),
  );

/** A pixel disc */
function Disc({
  cx,
  cy,
  r,
  fill,
}: {
  cx: number;
  cy: number;
  r: number;
  fill: string;
}) {
  return (
    <>
      {discHalfWidths(r).map((half, i) => (
        <rect
          key={i}
          x={cx - half}
          y={cy - r + i}
          width={2 * half}
          height={1}
          fill={fill}
        />
      ))}
    </>
  );
}

function Cloud({ x, y }: { x: number; y: number }) {
  return (
    <g fill="#ffffff" opacity={0.9}>
      <rect x={x + 3} y={y} width={6} height={2} />
      <rect x={x} y={y + 2} width={14} height={3} />
      <rect x={x + 2} y={y + 5} width={10} height={1} fill="#dbe7ef" />
    </g>
  );
}

/** A palm leaning in from the left, its fronds over the sea */
function Palm({ x }: { x: number }) {
  const trunk = [
    [0, 56],
    [0, 53],
    [1, 50],
    [1, 47],
    [2, 44],
    [3, 41],
    [4, 38],
    [5, 35],
    [6, 32],
    [7, 29],
    [8, 26],
    [9, 23],
  ];
  return (
    <g>
      {trunk.map(([dx, y], i) => (
        <rect
          key={y}
          x={x + dx}
          y={y}
          width={3}
          height={3}
          fill={i % 2 ? '#8b5a2b' : '#7a4c22'}
        />
      ))}
      <g fill="#2f7d32">
        <rect x={x + 1} y={20} width={9} height={2} />
        <rect x={x - 3} y={22} width={5} height={2} />
        <rect x={x + 11} y={19} width={10} height={2} />
        <rect x={x + 19} y={21} width={4} height={2} />
        <rect x={x + 6} y={16} width={6} height={2} />
      </g>
      <g fill="#3f9a3f">
        <rect x={x + 2} y={19} width={7} height={1} />
        <rect x={x + 12} y={18} width={8} height={1} />
        <rect x={x + 7} y={15} width={4} height={1} />
      </g>
      <rect x={x + 9} y={22} width={2} height={2} fill="#5b3a1e" />
      <rect x={x + 12} y={22} width={2} height={2} fill="#5b3a1e" />
    </g>
  );
}

/** A striped beach umbrella stuck in the sand */
function Umbrella({ x }: { x: number }) {
  const canopy = [
    [-1, 0, 2],
    [-4, 1, 8],
    [-7, 2, 14],
    [-9, 3, 18],
  ];
  return (
    <g>
      <rect x={x} y={25} width={1} height={26} fill="#64748b" />
      {canopy.map(([dx, dy, w]) =>
        Array.from({ length: w }, (_, i) => (
          <rect
            key={`${dy}-${i}`}
            x={x + dx + i}
            y={22 + dy}
            width={1}
            height={1}
            fill={Math.floor((dx + i + 20) / 3) % 2 ? '#ef4444' : '#f8fafc'}
          />
        )),
      )}
    </g>
  );
}

export default function TugBeach({
  width,
  top = 0,
  height,
}: {
  width: number;
  top?: number; // art px, above 0, the highest band of sky reaches up to
  height: number;
}) {
  const band = HORIZON / SKY.length;
  const seaBand = (SHORE - HORIZON) / SEA.length;
  const tiles = Array.from(
    { length: Math.ceil(width / TILE) },
    (_, i) => i * TILE,
  );
  return (
    <g aria-hidden>
      {SKY.map((fill, i) => (
        <rect
          key={fill}
          x={0}
          y={i ? i * band : top}
          width={width}
          height={i ? band : band - top}
          fill={fill}
        />
      ))}
      <Disc cx={width - 18} cy={9} r={6} fill="#fde68a" />
      <Disc cx={width - 18} cy={9} r={4} fill="#fef3c7" />
      <Cloud x={18} y={5} />
      <Cloud x={78} y={9} />
      {SEA.map((fill, i) => (
        <rect
          key={fill}
          x={0}
          y={HORIZON + i * seaBand}
          width={width}
          height={seaBand}
          fill={fill}
        />
      ))}
      {tiles.flatMap((dx) =>
        GLINTS.map(([x, y, w]) => (
          <rect
            key={dx + x}
            x={dx + x}
            y={y}
            width={w}
            height={1}
            fill="#cfe9f7"
          />
        )),
      )}
      <rect x={0} y={SHORE} width={width} height={height - SHORE} fill={SAND} />
      <rect x={0} y={SHORE} width={width} height={2} fill={WET_SAND} />
      {tiles.flatMap((dx) =>
        SPECKS.map(([x, y]) => (
          <rect
            key={`${dx + x}-${y}`}
            x={dx + x}
            y={y}
            width={1}
            height={1}
            fill={SPECK}
          />
        )),
      )}
      <Palm x={4} />
      <Umbrella x={width - 12} />
    </g>
  );
}
