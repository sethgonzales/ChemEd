import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { IconX } from '@tabler/icons-react';
import Button from '~/components/button';
import GuideSprite from '~/components/guide-sprite';
import Stage from '~/components/stage';
import Tabs from '~/components/tabs';
import {
  BUILDS,
  EYE_COLORS,
  FACES,
  FACIAL_HAIR,
  GOGGLES,
  HAIR_COLORS,
  HAIR_STYLES,
  LAB_COATS,
  SHIRTS,
  SKIN_TONES,
} from '~/constants/guide-parts';
import { cn } from '~/utils/cn';
import {
  randomLook,
  type GuideFrame,
  type GuideLook,
} from '~/utils/guide-look';
import { useEscape } from '~/utils/use-escape';
import { useMedia } from '~/utils/use-media';

const TICK_MS = 250; // animation step
const BLINK_EVERY_TICKS = 16; // a blink every 4 s
const THUMB_HEAD = 52; // px, a head-and-shoulders option
const THUMB_BODY = 72; // px, a whole-body option

type Part = keyof GuideLook;
type Option = { id: string; name: string };

// A choice shows its options either as pictures of the Guide wearing them,
// or as colour swatches
type Choice = {
  part: Part;
  label: string;
  options: Record<string, Option>;
} & (
  | { kind: 'picture'; body?: boolean }
  | { kind: 'swatch'; color: (id: string) => string }
);

const CHOICES: Record<Part, Choice> = {
  build: {
    part: 'build',
    label: 'Body type',
    options: BUILDS,
    kind: 'picture',
    body: true,
  },
  skin: {
    part: 'skin',
    label: 'Skin tone',
    options: SKIN_TONES,
    kind: 'swatch',
    color: (id) => SKIN_TONES[id].light,
  },
  face: {
    part: 'face',
    label: 'Face shape',
    options: FACES,
    kind: 'picture',
  },
  eyes: {
    part: 'eyes',
    label: 'Eye colour',
    options: EYE_COLORS,
    kind: 'swatch',
    color: (id) => EYE_COLORS[id].color,
  },
  facialHair: {
    part: 'facialHair',
    label: 'Facial hair',
    options: FACIAL_HAIR,
    kind: 'picture',
  },
  hair: {
    part: 'hair',
    label: 'Hair style',
    options: HAIR_STYLES,
    kind: 'picture',
  },
  hairColor: {
    part: 'hairColor',
    label: 'Hair colour',
    options: HAIR_COLORS,
    kind: 'swatch',
    color: (id) => HAIR_COLORS[id].light,
  },
  shirt: {
    part: 'shirt',
    label: 'Shirt',
    options: SHIRTS,
    kind: 'swatch',
    color: (id) => SHIRTS[id].light,
  },
  coat: {
    part: 'coat',
    label: 'Lab coat',
    options: LAB_COATS,
    kind: 'swatch',
    color: (id) => LAB_COATS[id].light,
  },
  goggles: {
    part: 'goggles',
    label: 'Goggles',
    options: GOGGLES,
    kind: 'picture',
  },
};

const TABS: { id: string; label: string; parts: Part[] }[] = [
  { id: 'body', label: 'Body', parts: ['build', 'skin'] },
  { id: 'face', label: 'Face', parts: ['face', 'eyes', 'facialHair'] },
  { id: 'hair', label: 'Hair', parts: ['hair', 'hairColor'] },
  { id: 'clothes', label: 'Clothes', parts: ['shirt', 'coat', 'goggles'] },
];

/** One choice's options, as radio buttons the arrow keys move between */
function ChoiceGroup({
  choice,
  look,
  onPick,
}: {
  choice: Choice;
  look: GuideLook;
  onPick: (id: string) => void;
}) {
  const ids = Object.keys(choice.options);
  const picked = look[choice.part];
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const labelId = useId();

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const step = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (index + step + ids.length) % ids.length;
    onPick(ids[next]);
    buttons.current[next]?.focus();
  };

  return (
    <div className="flex flex-col gap-1.5">
      <h3 id={labelId} className="font-pixel text-base">
        {choice.label}
      </h3>
      <div
        role="radiogroup"
        aria-labelledby={labelId}
        className="flex flex-wrap gap-2"
      >
        {ids.map((id, i) => {
          const { name } = choice.options[id];
          const on = id === picked;
          let face: ReactNode;
          if (choice.kind === 'swatch')
            face = (
              <span
                // a faint edge, so dark colours still show on the dark button
                className="block size-8 ring-1 ring-inset ring-white/25"
                style={{ backgroundColor: choice.color(id) }}
              />
            );
          else
            face = (
              <GuideSprite
                look={{ ...look, [choice.part]: id }}
                head={!choice.body}
                height={choice.body ? THUMB_BODY : THUMB_HEAD}
              />
            );
          return (
            <button
              key={id}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={name}
              title={name}
              // only the picked option is in the Tab order; arrows reach the rest
              tabIndex={on ? 0 : -1}
              onClick={() => onPick(id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                'rounded-md p-1.5 cursor-pointer bg-primary-700 hover:bg-primary-800',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                on && 'bg-primary-800 ring-4 ring-inset ring-secondary-500',
              )}
            >
              {face}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** The Guide, idling and blinking now and then */
function useBlink() {
  const [frame, setFrame] = useState<GuideFrame>('idle');
  useEffect(() => {
    let tick = 0;
    const timer = setInterval(() => {
      tick += 1;
      setFrame(tick % BLINK_EVERY_TICKS === 0 ? 'blink' : 'idle');
    }, TICK_MS);
    return () => clearInterval(timer);
  }, []);
  return frame;
}

interface Props {
  initial: GuideLook;
  onDone: (look: GuideLook) => void;
  // changing a Guide later can be called off; designing the first one can't
  onCancel?: () => void;
}

/** Where a student designs their Guide: on a first visit, and from the header */
export default function GuideDesigner({ initial, onDone, onCancel }: Props) {
  const [look, setLook] = useState(initial);
  const frame = useBlink();
  const wide = useMedia('(min-width: 768px)');
  const titleId = useId();
  const dialog = useRef<HTMLDivElement>(null);

  useEscape(() => onCancel?.(), !!onCancel);
  // focus starts in the dialog, and the page behind doesn't scroll
  useEffect(() => {
    dialog.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  const pick = (part: Part, id: string) => setLook({ ...look, [part]: id });

  return (
    <div className="fixed inset-0 z-[1000] overflow-y-auto bg-black/60 p-3 sm:p-6">
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'pixel-frame [--frame-fill:var(--color-primary-500)] [--frame-outline:var(--color-primary-700)]',
          'relative mx-auto flex max-w-4xl flex-col gap-4 px-5 py-5 text-white sm:px-7 focus:outline-none',
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id={titleId} className="font-pixel text-2xl text-secondary">
              Design your Guide
            </h2>
            <p className="text-sm">
              Your Guide comes with you all through ChemEd. Pick what you like,
              or press Random.
            </p>
          </div>
          {onCancel && (
            <button
              type="button"
              aria-label="Close"
              onClick={onCancel}
              className="rounded-lg p-1 cursor-pointer hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-white"
            >
              <IconX size={22} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-col gap-4 md:grid md:grid-cols-[auto_1fr] md:items-start">
          <Stage label="Your Guide" className="items-center md:sticky md:top-0">
            <GuideSprite
              look={look}
              frame={frame}
              height={wide ? 240 : 150}
              label="Your Guide"
            />
          </Stage>
          <div className="flex min-w-0 flex-col gap-3">
            <Tabs
              label="Parts of your Guide"
              panelClassName="flex flex-col gap-4"
              tabs={TABS.map((t) => ({
                id: t.id,
                label: t.label,
                content: t.parts.map((part) => (
                  <ChoiceGroup
                    key={part}
                    choice={CHOICES[part]}
                    look={look}
                    onPick={(id) => pick(part, id)}
                  />
                )),
              }))}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setLook(randomLook())}>Random</Button>
          <Button main onClick={() => onDone(look)}>
            Let’s go!
          </Button>
        </div>
      </div>
    </div>
  );
}
