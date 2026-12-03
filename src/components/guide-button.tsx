import Button from '~/components/button';
import { useGuide, useGuideLook } from '~/components/guide-context';
import GuideSprite from '~/components/guide-sprite';

const HEAD = 28; // px; the -my-1 keeps the row as tall as its 20px icons

/** The Guide's head in the header: opens the design screen to change it */
export default function GuideButton() {
  const { openDesigner } = useGuide();
  const look = useGuideLook(); // once mounted, so hydration stays clean
  if (!look) return null;
  return (
    <Button onClick={openDesigner}>
      <GuideSprite look={look} head height={HEAD} className="-my-1" />
      <span className="sr-only">Change your Guide</span>
    </Button>
  );
}
