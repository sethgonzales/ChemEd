import { useEffect, useState } from 'react';
import { useGuideLook } from '~/components/guide-context';
import PixelArt from '~/components/pixel-art';
import {
  FLAME_PALETTES,
  QUEST_PALETTE,
  questOutfit,
} from '~/constants/quest-outfit';
import {
  composeGuide,
  GUIDE_HEIGHT,
  type GuideFrame,
} from '~/utils/guide-look';
import { PIXEL } from '~/utils/pixel';
import { useMedia } from '~/utils/use-media';

const HEIGHT = 96; // px: big enough to read, small enough to stay out of the way
const FLICKER_MS = 150; // between flame colours

interface Props {
  frame?: GuideFrame;
  className?: string;
  goggles?: boolean; // down over the eyes, for a wet lab
  cloak?: boolean; // hooded, with a lantern, for the Dungeon Quest
}

/** The lantern's flame colours, changing every so often unless motion is reduced */
function useFlame(on: boolean) {
  const reducedMotion = useMedia('(prefers-reduced-motion: reduce)');
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!on || reducedMotion) return;
    const id = setInterval(() => setStep((s) => s + 1), FLICKER_MS);
    return () => clearInterval(id);
  }, [on, reducedMotion]);
  return FLAME_PALETTES[reducedMotion ? 0 : step % FLAME_PALETTES.length];
}

/** The student's own Guide as crisp pixel art, dressed for where it is */
export default function YourGuide({
  frame = 'idle',
  className,
  goggles = false,
  cloak = false,
}: Props) {
  const look = useGuideLook();
  const flame = useFlame(cloak);
  if (!look) return null; // drawn once mounted, so hydration stays clean
  // under the hood the goggles stay up, as the cloak's face is drawn bare
  const { rows, palette } = composeGuide(
    look,
    frame,
    goggles && !cloak ? 'down' : 'up',
  );
  const label = cloak
    ? 'Your Guide, in a hooded cloak, carrying a lantern'
    : goggles
      ? 'Your Guide, wearing safety goggles'
      : 'Your Guide';
  return (
    <PixelArt
      rows={cloak ? questOutfit(rows) : rows}
      palette={cloak ? { ...palette, ...QUEST_PALETTE, ...flame } : palette}
      label={label}
      scale={HEIGHT / (GUIDE_HEIGHT * PIXEL)}
      className={className}
      data-frame={frame}
    />
  );
}
