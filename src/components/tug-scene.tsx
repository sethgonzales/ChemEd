import { PixelRuns } from '~/components/pixel-art';
import type { Bro } from '~/constants/bros';
import {
  PALETTE,
  SPRITE_HEIGHT as MR_G_HEIGHT,
  SPRITE_WIDTH as MR_G_WIDTH,
  spriteRows,
  type Frame,
} from '~/constants/mr-g-sprite';
import { REFEREE_PALETTE, refereeOutfit } from '~/constants/referee-outfit';
import {
  ARM_SCALE,
  BACK_HAND,
  broSprite,
  HAND,
  SPRITE_HEIGHT,
  SPRITE_WIDTH,
  TILE,
} from '~/utils/bro-sprite';
import TugBeach from '~/components/tug-beach';
import { PIXEL } from '~/utils/pixel';
import type { tugScene } from '~/utils/tug-of-bonds';

// The scene is drawn in art pixels and scaled to fit, so it's the same picture
// on a phone as on a desktop and nobody walks out of it.
const WIDTH = 150; // art px
const HEIGHT = 66; // art px
const MIDDLE = WIDTH / 2;
const GROUND = 58; // y where the bros stand, on the sand
const LEAN = 13; // art px per lean unit
const ROPE_HALF = 18; // art px from the pair to each fist
const ROPE_END = ROPE_HALF + HAND.x - BACK_HAND.x + 1; // art px, past the back hand
const PULL_TILT = 8; // degrees a bro leans back while pulling
const FALL_TILT = 22; // degrees the robbed bro staggers back
const BRO_TOP = GROUND - SPRITE_HEIGHT;
const ROPE_Y = BRO_TOP + HAND.y; // through the middle of the fists
// how far a stolen rope's loose end droops, so even the whip's overshoot
// (about 1.3 times this) stays above the sand
const DROOP = (GROUND - 1 - ROPE_Y) / 1.3; // art px
const REEL_IN = 0.35; // how much of the loose end the winner pulls in

// Mr. G on a referee's stand, high enough that the rope passes under him
const MR_G_SCALE = 0.8;
const STAND_TOP = ROPE_Y - 5;
const STAND_HALF = 9;

const LABEL_HALF = 22; // art px, half the widest crown label ("Super Chad")
const INK = '#1f2937'; // outlines, so labels and electrons read on sky or sand

const CROWN = {
  rows: ['Y..Y..Y', 'YY.Y.YY', 'YYYYYYY', 'YyYyYyY'],
  palette: { Y: '#facc15', y: '#ca8a04' },
};

export type Crown = 'Super Chad' | 'Chad' | 'Beta' | null;

function TuggingBro({
  bro,
  side,
  at,
  tilt,
  crown,
  pose,
}: {
  bro: Bro;
  side: 'left' | 'right';
  pose: 'stand' | 'pull';
  at: number; // lean units
  tilt: number; // degrees, leaning back away from the rope
  crown: Crown;
}) {
  const sprite = broSprite(bro, side === 'left' ? 'right' : 'left', pose);
  // each bro's fist sits a rope's half-length out from where they're pulled to
  const fist = MIDDLE + at * LEAN + (side === 'left' ? -ROPE_HALF : ROPE_HALF);
  const x = side === 'left' ? fist - HAND.x : fist - (SPRITE_WIDTH - HAND.x);
  const tileX =
    x + (side === 'left' ? TILE.x : SPRITE_WIDTH - TILE.x - TILE.width);
  const rotate = side === 'left' ? -tilt : tilt;
  return (
    <g transform={`rotate(${rotate} ${x + SPRITE_WIDTH / 2} ${GROUND})`}>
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
        x={tileX + TILE.width / 2}
        y={BRO_TOP + TILE.height - 2.5}
        textAnchor="middle"
        fontSize={5.5}
        className="font-pixel"
        fill="#111827"
      >
        {bro.symbol}
      </text>
      {crown && (
        <>
          {crown !== 'Beta' && (
            <g transform={`translate(${tileX + 2.5} ${BRO_TOP - 5})`}>
              <PixelRuns {...CROWN} />
            </g>
          )}
          <text
            // kept inside the scene when its bro has walked to the edge
            x={Math.min(
              Math.max(tileX + TILE.width / 2, LABEL_HALF),
              WIDTH - LABEL_HALF,
            )}
            y={BRO_TOP - (crown === 'Beta' ? 2 : 7)}
            textAnchor="middle"
            fontSize={4.5}
            stroke={INK}
            strokeWidth={0.8}
            paintOrder="stroke"
            className={
              crown === 'Beta'
                ? 'font-pixel fill-white'
                : 'font-pixel fill-secondary-500'
            }
          >
            {crown}
          </text>
        </>
      )}
    </g>
  );
}

/** Mr. G on his stand above the middle line */
function Referee({ frame }: { frame: Frame }) {
  const w = MR_G_WIDTH * MR_G_SCALE;
  const h = MR_G_HEIGHT * MR_G_SCALE;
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
      <g role="img" aria-label="Mr. G, in a referee’s shirt">
        <svg
          x={MIDDLE - w / 2}
          y={STAND_TOP - h}
          width={w}
          height={h}
          viewBox={`0 0 ${MR_G_WIDTH} ${MR_G_HEIGHT}`}
        >
          <PixelRuns
            rows={refereeOutfit(spriteRows(frame, false))}
            palette={{ ...PALETTE, ...REFEREE_PALETTE }}
          />
        </svg>
      </g>
    </>
  );
}

interface Props {
  left: Bro;
  right: Bro;
  scene: ReturnType<typeof tugScene>;
  pulling: boolean; // the bros lean back into it
  crowns: [Crown, Crown];
  label: string; // what's happening, for screen readers
  refereeFrame: Frame; // Mr. G, talking or not
}

const ROPE_COLOR = '#7c3f12';

/**
 * The rope: taut between both bros, or once it's stolen, taut to the winner
 * with the loose end whipping down and lying slack on the sand
 */
function Rope({
  pairAt,
  winner,
  slack,
}: {
  pairAt: number;
  winner: number; // -1 the left bro, 1 the right
  slack: number;
}) {
  if (!slack)
    return (
      <rect
        x={pairAt - ROPE_END}
        y={ROPE_Y - 0.5}
        width={2 * ROPE_END}
        height={1}
        fill={ROPE_COLOR}
      />
    );
  const loose = Math.round(ROPE_END * (1 - REEL_IN * Math.min(1, slack)));
  return (
    <g fill={ROPE_COLOR}>
      <rect
        x={winner > 0 ? pairAt : pairAt - ROPE_END}
        y={ROPE_Y - 0.5}
        width={ROPE_END}
        height={1}
      />
      {Array.from({ length: loose }, (_, i) => (
        <rect
          key={i}
          x={winner > 0 ? pairAt - i - 1 : pairAt + i}
          y={ROPE_Y - 0.5 + Math.round(slack * DROOP * (i / loose) ** 2)}
          width={1}
          height={1}
        />
      ))}
    </g>
  );
}

/** Two bros, a rope and the pair of electrons they tug on, Mr. G refereeing */
export default function TugScene({
  left,
  right,
  scene,
  pulling,
  crowns,
  label,
  refereeFrame,
}: Props) {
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
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      shapeRendering="crispEdges"
      className="mx-auto block w-full"
      style={{ maxWidth: WIDTH * PIXEL * 1.5 }}
    >
      <TugBeach width={WIDTH} height={HEIGHT} />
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
      <Referee frame={refereeFrame} />
      <g role="img" aria-label={label}>
        {/* the rope, behind the bros' fists, back to their back hands */}
        <Rope
          pairAt={pairAt}
          winner={Math.sign(scene.pair)}
          slack={scene.slack}
        />
        <TuggingBro
          bro={left}
          side="left"
          at={scene.left}
          tilt={tiltOf('left')}
          pose={poseOf('left')}
          crown={crowns[0]}
        />
        <TuggingBro
          bro={right}
          side="right"
          at={scene.right}
          tilt={tiltOf('right')}
          pose={poseOf('right')}
          crown={crowns[1]}
        />
        {/* the shared pair of electrons at the rope's middle */}
        {[-3, 1].map((dx) => (
          <rect
            key={dx}
            x={pairAt + dx}
            y={ROPE_Y - 1}
            width={2}
            height={2}
            stroke={INK}
            strokeWidth={0.4}
            className="fill-secondary-500"
          />
        ))}
      </g>
    </svg>
  );
}
