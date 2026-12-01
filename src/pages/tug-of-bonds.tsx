import { useState, type ReactNode } from 'react';
import Button from '~/components/button';
import Container from '~/components/container';
import Dropdown, { DropdownItem } from '~/components/dropdown';
import Stage from '~/components/stage';
import TugScene, { type Crown } from '~/components/tug-scene';
import { BROS, broBySymbol, type Bro } from '~/constants/bros';
import { COVALENT_RADIUS_SOURCE } from '~/constants/covalent-radius';
import { ELECTRONEGATIVITY_SOURCE } from '~/constants/electronegativity';
import {
  DRAW_LINES,
  FLUORINE_WINS,
  IONIC_LINES,
  IONIC_LINES_SOURCE,
  lineFor,
  POLAR_LINES,
} from '~/constants/tug-lines';
import { ARRIVE_PAUSE, useMusic } from '~/utils/music-player';
import { useMissSound, useTreasureSound } from '~/utils/sounds';
import { Said } from '~/components/typed-text';
import { cn } from '~/utils/cn';
import {
  BOND_NAMES,
  BOND_TYPE_SOURCES,
  bondType,
  canTug,
  cleanPair,
  outcome,
  rightCalls,
  tugScene,
  type BondType,
} from '~/utils/tug-of-bonds';
import { refereeSays, type Call } from '~/utils/tug-referee';
import { useFlightClock } from '~/utils/use-flight-clock';
import { useMedia } from '~/utils/use-media';

export const TUG_MS = 1800; // one tug, from Go to the verdict
const QUICK_TUG_MS = 800; // with reduced motion

const CALLS = Object.keys(BOND_NAMES) as BondType[];

function BroPicker({
  side,
  bro,
  against,
  onPick,
}: {
  side: 'Left' | 'Right';
  bro: Bro;
  against: Bro; // the other side's bro: only clean matches for them are offered
  onPick: (symbol: string) => void;
}) {
  return (
    <Dropdown
      label={`${bro.name} (${bro.symbol})`}
      ariaLabel={`${side} bro: ${bro.name}`}
      // in the bro's own colour, to stand apart from the call buttons
      style={{ backgroundColor: bro.color }}
      className="text-black hover:brightness-90"
      readable
      inline
    >
      {BROS.filter((b) => cleanPair(b.symbol, against.symbol)).map((b) => (
        <DropdownItem
          key={b.symbol}
          selected={b === bro}
          onSelect={() => onPick(b.symbol)}
        >
          {`${b.name} (${b.symbol})`}
        </DropdownItem>
      ))}
    </Dropdown>
  );
}

/** What each bro says once the rope settles */
function Script({
  left,
  right,
  seed,
}: {
  left: Bro;
  right: Bro;
  seed: number;
}) {
  const { winner, loser } = outcome(left.symbol, right.symbol);
  const type = bondType(left.symbol, right.symbol);
  if (!winner || !loser) {
    const l = lineFor(DRAW_LINES, seed);
    return (
      <dl className="flex flex-col gap-1 text-sm">
        <Line who={left.name} said={l.left} />
        <Line who={right.name} said={l.right} />
      </dl>
    );
  }
  const w = broBySymbol(winner);
  const lo = broBySymbol(loser);
  const l = lineFor(type === 'ionic' ? IONIC_LINES : POLAR_LINES, seed);
  return (
    <dl className="flex flex-col gap-1 text-sm">
      <Line
        who={w.name}
        said={winner === 'F' ? lineFor(FLUORINE_WINS, seed) : l.winner}
      />
      <Line who={lo.name} said={l.loser} />
      {l.after && <Line who={lo.name} said={l.after} />}
    </dl>
  );
}

function Line({ who, said }: { who: string; said: string }) {
  return (
    <div className="flex gap-2">
      <dt className="font-semibold">{who}:</dt>
      <dd>{said}</dd>
    </div>
  );
}

/** Mr. G's calls as referee, typed out as he says them */
function Referee({ lines, onSky }: { lines: Call[]; onSky: boolean }) {
  return (
    <section
      aria-label="Mr. G, the referee"
      className={cn('font-pixel', !onSky && 'bg-primary-700 p-3')}
    >
      <div role="status" className="flex flex-col gap-1.5">
        {lines.map((l) => (
          <p
            key={l.text}
            className={l.right ? 'font-semibold text-green-300' : undefined}
          >
            <Said>{l.text}</Said>
          </p>
        ))}
      </div>
    </section>
  );
}

export default function TugOfBonds() {
  useMusic('tug', false, ARRIVE_PAUSE);
  const [left, setLeft] = useState(broBySymbol('Na'));
  const [right, setRight] = useState(broBySymbol('F'));
  const [call, setCall] = useState<BondType | null>(null);
  const [run, setRun] = useState(0); // counts tugs, so each runs its own clock
  const [phase, setPhase] = useState<'ready' | 'tugging' | 'done'>('ready');
  const [seed, setSeed] = useState(0);

  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  // wide enough to play it all on the beach's sky; narrower, it stacks
  const onSky = useMedia('(min-width: 1024px)');
  const playTreasure = useTreasureSound();
  const playMiss = useMissSound();
  const t = useFlightClock(
    phase === 'ready' ? null : `tug-${run}`,
    reducedMotion ? QUICK_TUG_MS : TUG_MS,
    () => {
      setPhase('done');
      if (call && rightCalls(left.symbol, right.symbol).includes(call))
        playTreasure();
      else playMiss();
    },
  );

  const reset = () => {
    setPhase('ready');
    setCall(null);
  };
  const pick = (side: 'left' | 'right') => (symbol: string) => {
    (side === 'left' ? setLeft : setRight)(broBySymbol(symbol));
    reset();
  };
  const go = () => {
    setSeed(Math.floor(Math.random() * 1000));
    setRun((r) => r + 1);
    setPhase('tugging');
  };

  const [a, b] = [left.symbol, right.symbol];
  const allowed = canTug(a, b);
  const scene = tugScene(
    a,
    b,
    phase === 'ready' ? 0 : phase === 'done' ? 1 : t,
  );
  const { winner, loser } = outcome(a, b);
  // Mr. G's flag goes up for the winner once it's over
  const flag =
    phase === 'done' && winner
      ? winner === a
        ? { side: 'left' as const, winner: left.name }
        : { side: 'right' as const, winner: right.name }
      : null;
  const crownOf = (s: string): Crown =>
    phase !== 'done'
      ? null
      : s === winner
        ? s === 'F'
          ? 'Super Chad'
          : 'Chad'
        : s === loser
          ? 'Beta'
          : null;
  const label =
    phase === 'ready'
      ? `${left.name} and ${right.name} line up on either side of the rope, a shared pair of electrons in the middle.`
      : phase === 'tugging'
        ? `${left.name} and ${right.name} tug on the rope.`
        : bondType(a, b) === 'ionic'
          ? `${broBySymbol(winner!).name} walks off with the pair, and ${broBySymbol(loser!).name} lets go.`
          : winner
            ? `The pair leans toward ${broBySymbol(winner).name}.`
            : 'The pair stays in the middle.';

  const matchup = (
    <div
      className={cn('flex flex-wrap items-center', onSky ? 'gap-3' : 'gap-2')}
    >
      <BroPicker side="Left" bro={left} against={right} onPick={pick('left')} />
      <span className="font-pixel">vs</span>
      <BroPicker
        side="Right"
        bro={right}
        against={left}
        onPick={pick('right')}
      />
    </div>
  );
  const words = (
    <>
      <Referee lines={refereeSays(left, right, phase, call)} onSky={onSky} />
      {phase === 'done' && call && (
        <Script left={left} right={right} seed={seed} />
      )}
    </>
  );
  const calls = (
    <>
      {phase === 'done' ? (
        <div className="font-pixel">
          <Button pressed onClick={reset}>
            Rematch
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {/* on the sky, Mr. G asks for the call himself */}
          {!onSky && <p className="text-sm">Call it, then hit Go:</p>}
          <div
            role="group"
            aria-label="Your call"
            className={cn(
              'flex flex-wrap font-pixel',
              onSky ? 'gap-3' : 'gap-2',
            )}
          >
            {CALLS.map((c) => (
              <Button
                key={c}
                pressed={call === c}
                disabled={phase === 'tugging'}
                onClick={() => setCall(c)}
              >
                {BOND_NAMES[c]}
              </Button>
            ))}
            <Button
              disabled={!call || !allowed || phase === 'tugging'}
              onClick={go}
            >
              Go!
            </Button>
          </div>
        </div>
      )}
    </>
  );
  // with words and controls, they play on its sky
  const tugOfWar = (words?: ReactNode, controls?: ReactNode) => (
    <TugScene
      words={words}
      controls={controls}
      left={left}
      right={right}
      scene={scene}
      pulling={phase === 'tugging'}
      crowns={[crownOf(a), crownOf(b)]}
      label={label}
      refereeFrame={phase === 'tugging' ? 'idle' : 'talk'}
      flag={flag}
    />
  );

  return (
    <Container
      game
      header="Tug of Bonds"
      description="Pick two atoms and call the bond. Their arms are their electronegativity and their size is their atomic radius (not to scale): watch where the shared pair ends up."
      backHref="/"
      sources={[
        ELECTRONEGATIVITY_SOURCE,
        COVALENT_RADIUS_SOURCE,
        ...BOND_TYPE_SOURCES,
        IONIC_LINES_SOURCE,
      ]}
    >
      {onSky ? (
        <Stage label="The tug of war">
          {tugOfWar(
            words,
            <>
              {matchup}
              {calls}
            </>,
          )}
        </Stage>
      ) : (
        <div className="flex flex-col gap-4">
          {matchup}
          <Stage label="The tug of war">
            {tugOfWar()}
            {words}
          </Stage>
          {calls}
        </div>
      )}
    </Container>
  );
}
