import { useEffect, useState } from 'react';
import Button from '~/components/button';
import { useGuide } from '~/components/guide';
import GuideSprite from '~/components/guide-sprite';

const HEAD = 28; // px; the -my-1 keeps the row as tall as its 20px icons

/** The Guide's head in the header: opens the design screen to change it */
export default function GuideButton() {
  const { look, openDesigner } = useGuide();
  // The static page can't know the Guide, and the header hydrates after the
  // provider has read it; drawing it only once mounted keeps hydration clean
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || !look) return null;
  return (
    <Button onClick={openDesigner}>
      <GuideSprite look={look} head height={HEAD} className="-my-1" />
      <span className="sr-only">Change your Guide</span>
    </Button>
  );
}
