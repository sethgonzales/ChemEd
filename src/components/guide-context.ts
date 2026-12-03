import { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_LOOK, type GuideLook } from '~/utils/guide-look';

export type Mood = 'tip' | 'hint' | 'cheer' | 'nudge';

// unprompted: the Guide speaks up without the student asking or acting, so
// it's rationed
export type SayOptions = { unprompted?: boolean };

export type Guide = {
  say: (text: string, mood?: Mood, options?: SayOptions) => void;
  visible: boolean; // on screen (desktop, not hidden), so pages can lean on it
  look: GuideLook | null; // the student's Guide; null until it's read
  setLook: (look: GuideLook) => void; // changes it everywhere and saves it
  openDesigner: () => void; // the design screen, to change the Guide
};

// Without a provider (tests), asking the Guide to speak does nothing
export const GuideContext = createContext<Guide>({
  say: () => {},
  visible: false,
  look: null,
  setLook: () => {},
  openDesigner: () => {},
});

/** Lets any page ask the Guide to say something */
export const useGuide = () => useContext(GuideContext);

/**
 * The student's Guide, for drawing: null until this component has mounted.
 * The static page can't know the Guide, and much of the app hydrates (inside
 * Suspense) after the provider has read it, so drawing it straight away would
 * break hydration. Without a provider (tests) it's the default Guide.
 */
export function useGuideLook(): GuideLook | null {
  const { look } = useGuide();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted ? (look ?? DEFAULT_LOOK) : null;
}
