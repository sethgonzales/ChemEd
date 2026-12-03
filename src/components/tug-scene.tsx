import { Fragment, type ReactNode } from 'react';
import { PixelRuns } from '~/components/pixel-art';
import type { Bro } from '~/constants/bros';
import { useGuideLook } from '~/components/guide-context';
import { BUILDS } from '~/constants/guide-parts';
import {
  composeGuide,
  GUIDE_HEIGHT,
  GUIDE_WIDTH,
  type GuideFrame,
} from '~/utils/guide-look';
import {
  FLAG_PAD,
  raiseFlag,
  REFEREE_PALETTE,
  refereeOutfit,
} from '~/constants/referee-outfit';
import {
  ARM_SCALE,
  broSprite,
  GRIP,
  HAND_Y,
  SPRITE_HEIGHT,
} from '~/utils/bro-sprite';
import TugBeach from '~/components/tug-beach';
import { cn } from '~/utils/cn';
import { ionCharge } from '~/utils/lewis';
import type { Quip } from '~/utils/tug-quips';
import { ON_SKY } from '~/utils/on-sky';
import { PIXEL } from '~/utils/pixel';
import type { tugScene } from '~/utils/tug-of-bonds';

// The scene is drawn in art pixels and scaled to fit, so it's the same picture
// on a phone as on a desktop and nobody walks out of it.
const WIDTH = 150; // art px
const HEIGHT = 72; // art px, from the top of the beach's sky to its bottom
const SKY_ROOM = 6; // art px more sky above that, for the controls and bubbles
const MIDDLE = WIDTH / 2;
const MAX_SCALE = PIXEL * 1.5; // CSS px per art px, at most
// art px more beach to the right, when the Guide's words play on it (and as much
// on the left, to keep the tug centerd)
const WORDS_ROOM = 50;
const BUBBLE_GAP = 2; // art px from the top of a bro's head (or crown) to their bubble's tail
const CROWN_HEIGHT = 5; // art px the crown sits above the head
const BUBBLE_WIDTH = 14; // rem
const TAIL = 6; // CSS px, the bubble's tail
const GROUND = 58; // y where the bros stand, on the sand
const LEAN = 13; // art px per lean unit
const ROPE_HALF = 18; // art px from the pair to each fist
const ROPE_END = ROPE_HALF + GRIP + 1; // art px, past the back hand
const PULL_TILT = 8; // degrees a bro leans back while pulling
const FALL_TILT = 22; // degrees the robbed bro staggers back
const BRO_TOP = GROUND - SPRITE_HEIGHT;
const ROPE_Y = BRO_TOP + HAND_Y; // through the middle of the fists
const SNAP_GAP = 6; // art px a snapped rope's ends spring apart
const SNAP_DROP = 6; // art px its pieces fall as they fade

// the Guide on a referee's stand, high enough that the rope passes under it
const GUIDE_SCALE = 0.8;
const STAND_TOP = ROPE_Y - 5;
const STAND_HALF = 9;

/**
 * The view, art px: how wide, where its top is (above the beach's sky) and
 * where the tug sits. With the Guide's words beside it, the same stretch of beach
 * goes on the left too, so the tug stays in the middle.
 */
export function sceneLayout(onSky: boolean) {
  const room = onSky ? WORDS_ROOM : 0;
  const top = -SKY_ROOM;
  const headTop = STAND_TOP - GUIDE_HEIGHT * GUIDE_SCALE;
  return {
    width: WIDTH + 2 * room,
    top,
    height: HEIGHT - top,
    offset: room,
    tugAt: room + MIDDLE,
    wordsFrom: room + WIDTH,
    headroom: headTop - top, // above the Guide's head
    footroom: HEIGHT - GROUND, // below the bros' feet
  };
}

const INK = '#1f2937'; // outlines, so labels and electrons read on sky or sand
const CHARGE_SIZE = 4.5; // art px, an ion's charge

const CROWN = {
  rows: ['Y..Y..Y', 'YY.Y.YY', 'YYYYYYY', 'YyYyYyY'],
  palette: { Y: '#facc15', y: '#ca8a04' },
};

/** Where a bro stands, art px, pulled to `at` (lean units) */
function placeBro(
  bro: Bro,
  side: 'left' | 'right',
  at: number,
  pose: 'stand' | 'pull' = 'stand',
  ion = false,
) {
  const sprite = broSprite(bro, side === 'left' ? 'right' : 'left', pose, ion);
  // each bro's fist sits a rope's half-length out from where they're pulled to
  const fist = MIDDLE + at * LEAN + (side === 'left' ? -ROPE_HALF : ROPE_HALF);
  const { width, hand, tile } = sprite; // each bro's size is its own
  const x = side === 'left' ? fist - hand.x : fist - (width - hand.x);
  const tileX = x + (side === 'left' ? tile.x : width - tile.x - tile.width);
  return { sprite, x, tileX, tileTop: BRO_TOP + tile.y };
}

function TuggingBro({
  bro,
  side,
  at,
  tilt,
  crowned,
  pose,
  charge,
}: {
  bro: Bro;
  side: 'left' | 'right';
  pose: 'stand' | 'pull';
  at: number; // lean units
  tilt: number; // degrees, leaning back away from the rope
  crowned: boolean; // the winner
  charge?: number; // as an ion: sized by its ionic radius, its charge shown
}) {
  const ion = charge !== undefined;
  const { sprite, x, tileX, tileTop } = placeBro(bro, side, at, pose, ion);
  const { width, tile } = sprite;
  const rotate = side === 'left' ? -tilt : tilt;
  return (
    <g transform={`rotate(${rotate} ${x + width / 2} ${GROUND})`}>
      {/* the back arm behind the body, the front one over it, both at four
          times the body's pixel density */}
      <g transform={`translate(${x} ${BRO_TOP}) scale(${ARM_SCALE})`}>
        <PixelRuns {...sprite.arms.back} />
      </g>
      <g transform={`translate(${x} ${BRO_TOP})`}>
        <PixelRuns {...sprite.body} />
      </g>
      <g transform={`translate(${x} ${BRO_TOP}) scale(${ARM_SCALE})`}>
        <PixelRuns {...sprite.arms.front} />
      </g>
      <text
        x={tileX + tile.width / 2}
        y={tileTop + tile.height - 2.5}
        textAnchor="middle"
        fontSize={sprite.symbolSize}
        className="font-pixel"
        fill="#111827"
      >
        {bro.symbol}
      </text>
      {ion && (
        // the charge at the top right of the body, as it's written on an ion,
        // low enough to keep clear of a speech bubble
        <text
          x={tileX + tile.width - 0.5}
          y={tileTop + 3.5}
          fontSize={CHARGE_SIZE}
          className="font-pixel"
          fill={INK}
          stroke="#ffffff"
          strokeWidth={0.8}
          paintOrder="stroke"
        >
          {ionCharge(charge)}
        </text>
      )}
      {crowned && (
        <g
          transform={`translate(${tileX + tile.width / 2 - 3.5} ${tileTop - 5})`}
        >
          <PixelRuns {...CROWN} />
        </g>
      )}
    </g>
  );
}

/** The student's Guide on a stand above the middle line */
function Referee({ frame, flag }: { frame: GuideFrame; flag: Flag }) {
  const look = useGuideLook(); // once mounted, so hydration stays clean
  const guide = look && composeGuide(look, frame);
  const dressed = guide && refereeOutfit(guide.rows);
  const rows =
    dressed && look && flag
      ? raiseFlag(dressed, flag.side, BUILDS[look.build].hand)
      : dressed;
  const pad = flag ? FLAG_PAD : 0;
  const w = (GUIDE_WIDTH + 2 * pad) * GUIDE_SCALE;
  const h = GUIDE_HEIGHT * GUIDE_SCALE;
  return (
    <>
      {/* a lifeguard's chair: white legs and rungs, a red platform */}
      <g fill="#f8fafc">
        {[-STAND_HALF + 1, STAND_HALF - 2].map((dx) => (
          <rect
            key={dx}
            x={MIDDLE + dx}
            y={STAND_TOP + 2}
            width={1}
            height={GROUND - STAND_TOP - 2}
          />
        ))}
        {[STAND_TOP + 8, STAND_TOP + 14].map((y) => (
          <rect
            key={y}
            x={MIDDLE - STAND_HALF + 1}
            y={y}
            width={2 * STAND_HALF - 2}
            height={1}
          />
        ))}
      </g>
      <rect
        x={MIDDLE - STAND_HALF}
        y={STAND_TOP}
        width={2 * STAND_HALF}
        height={2}
        fill="#dc2626"
      />
      <g
        role="img"
        aria-label={
          flag
            ? `Your Guide, in a referee’s shirt, raising the flag for ${flag.winner}`
            : 'Your Guide, in a referee’s shirt'
        }
      >
        <svg
          x={MIDDLE - w / 2}
          y={STAND_TOP - h}
          width={w}
          height={h}
          viewBox={`0 0 ${GUIDE_WIDTH + 2 * pad} ${GUIDE_HEIGHT}`}
        >
          {rows && guide && (
            <PixelRuns
              rows={rows}
              palette={{ ...guide.palette, ...REFEREE_PALETTE }}
            />
          )}
        </svg>
      </g>
    </>
  );
}

// the winner the Guide raises the flag for, on their side of the ring
type Flag = { side: 'left' | 'right'; winner: string } | null;

interface Props {
  left: Bro;
  right: Bro;
  scene: ReturnType<typeof tugScene>;
  pulling: boolean; // the bros lean back into it
  crowned: [boolean, boolean]; // the winner wears a crown
  quips?: Quip[]; // the bros' lines, in bubbles by them
  label: string; // what's happening, for screen readers
  refereeFrame: GuideFrame; // the Guide, talking or not
  flag: Flag;
  words?: ReactNode; // the Guide's, on the sky to the left of it
  controls?: ReactNode; // the student's, on the sky to the right of it
  charges?: Record<string, number> | null; // by symbol, once they're ions
}

const ROPE_COLOR = '#7c3f12';

/**
 * The rope: taut between both bros, or once it's stolen, snapped in two at
 * the pair, its pieces dropping away as they fade (gone 0 to 1)
 */
function Rope({ pairAt, gone }: { pairAt: number; gone: number }) {
  if (gone >= 1) return null;
  const gap = gone * SNAP_GAP;
  return (
    <g
      fill={ROPE_COLOR}
      opacity={1 - gone}
      transform={`translate(0 ${Math.round(gone * SNAP_DROP)})`}
    >
      {[-1, 1].map((side) => (
        <rect
          key={side}
          x={side < 0 ? pairAt - ROPE_END - gap : pairAt + gap}
          y={ROPE_Y - 0.5}
          width={ROPE_END}
          height={1}
        />
      ))}
    </g>
  );
}

/** Two bros, a rope and the pair of electrons they tug on, the Guide refereeing */
export default function TugScene({
  left,
  right,
  scene,
  pulling,
  crowned,
  label,
  refereeFrame,
  flag,
  words,
  controls,
  quips = [],
  charges = null,
}: Props) {
  const chargeOf = (bro: Bro) => charges?.[bro.symbol];
  const onSky = words != null || controls != null;
  const { width, top, height, offset, wordsFrom } = sceneLayout(onSky); // art px
  const maxWidth = width * MAX_SCALE;
  const lostIt = (side: 'left' | 'right') =>
    scene.letGo && (side === 'left' ? scene.pair > 0 : scene.pair < 0);
  const tiltOf = (side: 'left' | 'right') => {
    if (lostIt(side)) return FALL_TILT;
    return pulling || scene.letGo ? PULL_TILT : 0;
  };
  // knees bent while pulling; straight again once it's over, or let go
  const poseOf = (side: 'left' | 'right') =>
    pulling && !lostIt(side) ? 'pull' : 'stand';
  const pairAt = MIDDLE + scene.pair * LEAN;
  const winnerHand =
    scene.pair > 0
      ? MIDDLE + scene.right * LEAN + ROPE_HALF
      : MIDDLE + scene.left * LEAN - ROPE_HALF;
  const electronsAt = pairAt + (winnerHand - pairAt) * scene.held;
  const svg = (
    <svg
      viewBox={`0 ${top} ${width} ${height}`}
      shapeRendering="crispEdges"
      className="mx-auto block w-full"
      style={{ maxWidth }}
    >
      <TugBeach width={width} top={top} height={HEIGHT} />
      {/* the tug, drawn on its own WIDTH-wide stretch, moved to the middle */}
      <g transform={`translate(${offset} 0)`}>
        {/* the middle line, drawn in the sand, where an equal share sits */}
        <line
          x1={MIDDLE}
          x2={MIDDLE}
          y1={STAND_TOP + 2}
          y2={HEIGHT}
          strokeWidth={0.5}
          strokeDasharray="1.5 1.5"
          stroke="#8a6a3a"
        />
        <Referee frame={refereeFrame} flag={flag} />
        <g role="img" aria-label={label}>
          {/* the rope, behind the bros' fists, back to their back hands */}
          <Rope pairAt={pairAt} gone={scene.ropeGone} />
          <TuggingBro
            bro={left}
            side="left"
            at={scene.left}
            tilt={tiltOf('left')}
            pose={poseOf('left')}
            crowned={crowned[0]}
            charge={chargeOf(left)}
          />
          <TuggingBro
            bro={right}
            side="right"
            at={scene.right}
            tilt={tiltOf('right')}
            pose={poseOf('right')}
            crowned={crowned[1]}
            charge={chargeOf(right)}
          />
          {/* the pair of electrons at the rope's middle, or once it's stolen,
            carried into the winner's hands: wholly theirs */}
          {[-3, 1].map((dx) => (
            <rect
              key={dx}
              x={electronsAt + dx}
              y={ROPE_Y - 1}
              width={2}
              height={2}
              stroke={INK}
              strokeWidth={0.4}
              className="fill-secondary-500"
            />
          ))}
        </g>
      </g>
    </svg>
  );
  if (!onSky) return svg;
  return (
    <div className="relative mx-auto w-full" style={{ maxWidth }}>
      {svg}
      {/* the controls in a row across the sky, over the Guide's head */}
      <div
        role="group"
        aria-label="Your match"
        className={cn(
          'absolute top-2 right-2 left-2 z-20 flex flex-wrap items-center justify-between gap-3 has-[[aria-expanded=true]]:z-40',
          ON_SKY,
        )}
      >
        {controls}
      </div>
      {(['left', 'right'] as const).map((side, i) => {
        const said = quips.filter((q) => q.side === side);
        if (!said.length) return null;
        const bro = side === 'left' ? left : right;
        const { sprite, x, tileX, tileTop } = placeBro(
          bro,
          side,
          scene[side],
          'stand',
          chargeOf(bro) !== undefined,
        );
        // the top of the head, or crown, turned with the bro's lean about their feet
        const turn =
          ((side === 'left' ? -1 : 1) * tiltOf(side) * Math.PI) / 180;
        const [px, py] = [x + sprite.width / 2, GROUND];
        const [dx, dy] = [
          tileX + sprite.tile.width / 2 - px,
          tileTop - (crowned[i] ? CROWN_HEIGHT : 0) - py,
        ];
        const headX = offset + px + dx * Math.cos(turn) - dy * Math.sin(turn);
        const headY = py + dx * Math.sin(turn) + dy * Math.cos(turn);
        const pct = (v: number, of: number) => `${(v / of) * 100}%`;
        const tailAt = pct(HEIGHT - headY + BUBBLE_GAP, height);
        return (
          <Fragment key={side}>
            {/* centerd over the bro, but kept on the beach */}
            <div
              role="note"
              aria-label={`${bro.name} says`}
              className="absolute z-10 flex flex-col gap-1 rounded-sm bg-white/90 px-2 py-1.5 font-pixel text-sm text-black shadow"
              style={{
                width: `${BUBBLE_WIDTH}rem`,
                bottom: `calc(${tailAt} + ${TAIL}px)`,
                left: `clamp(0.5rem, calc(${pct(headX, width)} - ${BUBBLE_WIDTH / 2}rem), calc(${pct(wordsFrom, width)} - ${BUBBLE_WIDTH + 0.5}rem))`,
              }}
            >
              {said.map((q) => (
                <p key={q.text}>{q.text}</p>
              ))}
            </div>
            {/* its tail, pointing right at them */}
            <div
              aria-hidden
              className="absolute z-10 h-0 w-0 border-x-transparent border-t-white/90"
              style={{
                bottom: tailAt,
                left: `calc(${pct(headX, width)} - ${TAIL}px)`,
                borderLeftWidth: TAIL,
                borderRightWidth: TAIL,
                borderTopWidth: TAIL,
                borderStyle: 'solid',
              }}
            />
          </Fragment>
        );
      })}
      {/* the Guide's words in a column on the extra beach at the bottom right,
          each on a panel to read */}
      <div
        style={{ width: `calc(${(WORDS_ROOM / width) * 100}% - 0.5rem)` }}
        className={cn(
          'absolute right-2 bottom-2 z-20 flex flex-col gap-1.5 text-sm',
          ON_SKY,
          '[&>*]:rounded-sm [&>*]:bg-white/85 [&>*]:px-2 [&>*]:py-1.5',
        )}
      >
        {words}
      </div>
    </div>
  );
}
