import PixelArt from '~/components/pixel-art';
import {
  composeGuide,
  GUIDE_HEIGHT,
  type GuideFrame,
  type GuideLook,
} from '~/utils/guide-look';
import { PIXEL } from '~/utils/pixel';

const HEAD_ROWS = 17; // down to the neck, for thumbnails and the header button

interface Props {
  look: GuideLook;
  frame?: GuideFrame;
  goggles?: 'up' | 'down';
  height: number; // px, for the whole Guide (or the head, with head)
  head?: boolean; // just the head and shoulders' top
  label?: string; // without one it's decorative
  className?: string;
}

/** The student's Guide as crisp pixel art, assembled from their choices */
export default function GuideSprite({
  look,
  frame = 'idle',
  goggles = 'up',
  height,
  head = false,
  label,
  className,
}: Props) {
  const { rows, palette } = composeGuide(look, frame, goggles);
  const shown = head ? rows.slice(0, HEAD_ROWS) : rows;
  const tall = head ? HEAD_ROWS : GUIDE_HEIGHT;
  return (
    <PixelArt
      rows={shown}
      palette={palette}
      label={label}
      scale={height / (tall * PIXEL)}
      className={className}
      data-frame={frame}
    />
  );
}
