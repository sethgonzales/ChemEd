import Button from '~/components/button';
import { useGuide } from '~/components/guide';
import GuideSprite from '~/components/guide-sprite';

const HEAD = 24; // px, to sit in the header row like the icons beside it

/** The Guide's head in the header: opens the design screen to change it */
export default function GuideButton() {
  const { look, openDesigner } = useGuide();
  if (!look) return null;
  return (
    <Button onClick={openDesigner}>
      <GuideSprite look={look} head height={HEAD} className="-my-0.5" />
      <span className="sr-only">Change your Guide</span>
    </Button>
  );
}
