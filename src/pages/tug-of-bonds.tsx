import { useState, type ReactNode } from 'react';
import Button from '~/components/button';
import Container from '~/components/container';
import Dropdown, { DropdownItem } from '~/components/dropdown';
import Stage from '~/components/stage';
import TugScene from '~/components/tug-scene';
import { BROS, broBySymbol, type Bro } from '~/constants/bros';
import { COVALENT_RADIUS_SOURCE } from '~/constants/covalent-radius';
import { IONIC_RADIUS_SOURCE } from '~/constants/ionic-radius';
import { ionCharge } from '~/utils/lewis';
import { ELECTRONEGATIVITY_SOURCE } from '~/constants/electronegativity';
import { IONIC_LINES_SOURCE } from '~/constants/tug-lines';
import { ARRIVE_PAUSE, useMusic } from '~/utils/music-player';
import { useMissSound, useTreasureSound } from '~/utils/sounds';
import { Said } from '~/components/typed-text';
import { cn } from '~/utils/cn';
import { quipsFor, type Quip } from '~/utils/tug-quips';
import {
  BOND_NAMES,
  BOND_TYPE_SOURCES,
  bondType,
  canTug,
  cleanPair,
  ionCharges,
  outcome,
  partnerFor,
  showsIon,
  rightCalls,
  tugScene,
  type BondType,
} from '~/utils/tug-of-bonds';
import { refereeSays, type Call } from '~/utils/tug-referee';
import { useFlightClock } from '~/utils/use-flight-clock';
import { useMedia } from '~/utils/use-media';

export const TUG_MS = 1800; // one tug, from Go to the verdict
const QUICK_TUG_MS = 800; // with reduced motion
// after an ionic tug: the bros blink between atom and ion, then stay ions
export const ION_MS = 900;

const CALLS = Object.keys(BOND_NAMES) as BondType[];

function BroPicker({
  side,
  bro,
  against,
  onPick,
}: {
  side: 'Left' | 'Right';
  bro: Bro;
  against?: Bro; // the other side's bro: only clean matches for them are offered
  onPick: (symbol: string) => void;
}) {
  const offered = against
    ? BROS.filter((b) => cleanPair(b.symbol, against.symbol))
    : BROS;
  return (
    <Dropdown
      label={`${bro.name} (${bro.symbol})`}
      ariaLabel={`${side} bro: ${bro.name}`}
      // in the bro's own colour, to stand apart from the call buttons
      style={{ backgroundColor: bro.color }}
      className="text-black hover:brightness-90"
      inline
    >
      {offered.map((b) => (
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
/** The bros' lines after a tug, one under another, for when there's no room by them */
function Script({
  quips,
  left,
  right,
}: {
  quips: Quip[];
  left: Bro;
  right: Bro;
}) {
  return (
    <dl className="flex flex-col gap-1 text-sm">
      {quips.map((q) => (
        <Line
          key={q.text}
          who={(q.side === 'left' ? left : right).name}
          said={q.text}
        />
      ))}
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

/** The Guide's calls as referee, typed out as they're said */
function Referee({ lines, onSky }: { lines: Call[]; onSky: boolean }) {
  return (
    <section
      aria-label="Your Guide, the referee"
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
  // any bro on the left; the right keeps up, swapped for a clean match if needed
  const pick = (side: 'left' | 'right') => (symbol: string) => {
    if (side === 'left') {
      setLeft(broBySymbol(symbol));
      setRight(broBySymbol(partnerFor(symbol, right.symbol)));
    } else setRight(broBySymbol(symbol));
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
  // once an ionic tug is over, the pair has moved: both bros become ions
  const charges = ionCharges(a, b);
  const ionClock = useFlightClock(
    phase === 'done' && charges && !reducedMotion ? `ion-${run}` : null,
    ION_MS,
    () => {},
  );
  const ionAt =
    phase === 'done' && charges ? (reducedMotion ? 1 : ionClock) : 0;
  const asIon = (s: string) => `${s}${ionCharge(charges![s])}`;
  // the Guide's flag goes up for the winner once it's over
  const flag =
    phase === 'done' && winner
      ? winner === a
        ? { side: 'left' as const, winner: left.name }
        : { side: 'right' as const, winner: right.name }
      : null;
  const crowned = (s: string) => phase === 'done' && s === winner;
  // the bros have their say once it's over
  const quips = phase === 'done' && call ? quipsFor(a, b, seed) : [];
  const label =
    phase === 'ready'
      ? `${left.name} and ${right.name} line up on either side of the rope, a shared pair of electrons in the middle.`
      : phase === 'tugging'
        ? `${left.name} and ${right.name} tug on the rope.`
        : bondType(a, b) === 'ionic'
          ? `${broBySymbol(winner!).name} walks off with the pair, and ${broBySymbol(loser!).name} lets go.${ionAt >= 1 && charges ? ` They’re now ${asIon(a)} and ${asIon(b)} ions.` : ''}`
          : winner
            ? `The pair leans toward ${broBySymbol(winner).name}.`
            : 'The pair stays in the middle.';

  const matchup = (
    <div
      className={cn('flex flex-wrap items-center', onSky ? 'gap-3' : 'gap-2')}
    >
      <BroPicker side="Left" bro={left} onPick={pick('left')} />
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
      {/* on the sky, they're said in bubbles by the bros instead */}
      {!onSky && quips.length > 0 && (
        <Script quips={quips} left={left} right={right} />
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
          {/* on the sky, the Guide asks for the call itself */}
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
                outline
                disabled={phase === 'tugging'}
                onClick={() => setCall(c)}
              >
                {BOND_NAMES[c]}
              </Button>
            ))}
            <Button
              main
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
      crowned={[crowned(a), crowned(b)]}
      quips={onSky ? quips : []}
      label={label}
      refereeFrame={phase === 'tugging' ? 'idle' : 'talk'}
      flag={flag}
      charges={showsIon(ionAt) ? charges : null}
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
        IONIC_RADIUS_SOURCE,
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
