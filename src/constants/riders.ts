import {
  composeGuide,
  type GuideFrame,
  type GuideLook,
} from '~/utils/guide-look';

/**
 * The player's character in the games: any sprite on the Guide's 20 × 30
 * grid, sharing its frames. The student's own Guide, unless a game says
 * otherwise.
 */
export interface Rider {
  name: string; // for screen readers: "Your Guide in the balloon's basket"
  rows: (frame: GuideFrame) => string[];
  palette: Record<string, string>;
}

/** The student's Guide, as a rider */
export const guideRider = (look: GuideLook): Rider => ({
  name: 'Your Guide',
  rows: (frame) => composeGuide(look, frame).rows,
  palette: composeGuide(look).palette,
});
