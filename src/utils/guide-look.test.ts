import { colord, extend } from 'colord';
import a11yPlugin from 'colord/plugins/a11y';
import { balloonOutfit } from '~/constants/balloon-outfit';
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
import { questOutfit } from '~/constants/quest-outfit';
import { refereeOutfit } from '~/constants/referee-outfit';
import {
  composeGuide,
  DEFAULT_LOOK,
  GUIDE_FRAMES,
  GUIDE_HEIGHT,
  GUIDE_WIDTH,
  guideName,
  knownLook,
  randomLook,
  type GuideLook,
} from './guide-look';

import { createRng } from './quest';

extend([a11yPlugin]);

const ids = (o: Record<string, unknown>) => Object.keys(o);
const count = (rows: string[], letters: string) =>
  [...rows.join('')].filter((p) => letters.includes(p)).length;

// every shape a Guide can take (colours are palette swaps, checked apart)
const shapes: GuideLook[] = ids(BUILDS).flatMap((build) =>
  ids(FACES).flatMap((face) =>
    ids(HAIR_STYLES).flatMap((hair) =>
      ids(FACIAL_HAIR).flatMap((facialHair) =>
        ids(GOGGLES).map((goggles) => ({
          ...DEFAULT_LOOK,
          build,
          face,
          hair,
          facialHair,
          goggles,
        })),
      ),
    ),
  ),
);

describe('the Guide’s choices', () => {
  it('offers 11 hair styles and bald, and 4 kinds of facial hair and none', () => {
    expect(ids(HAIR_STYLES)).toHaveLength(12);
    expect(ids(HAIR_STYLES)).toContain('medium');
    expect(HAIR_STYLES.spaceBuns.name).toBe('Space buns');
    expect(HAIR_STYLES.braids.name).toBe('Braids');
    expect(ids(HAIR_STYLES)).toContain('bald');
    expect(ids(FACIAL_HAIR)).toHaveLength(5);
    expect(ids(FACIAL_HAIR)).toContain('none');
  });

  it('offers 3 face shapes, each its own look', () => {
    expect(ids(FACES)).toHaveLength(3);
    const drawn = ids(FACES).map((face) =>
      composeGuide({ ...DEFAULT_LOOK, face }, 'idle').rows.join(''),
    );
    expect(new Set(drawn).size).toBe(3);
  });

  it('offers a pink shirt', () => {
    expect(SHIRTS.pink.name).toBe('Pink');
  });

  it('gives every hair style its own look', () => {
    const drawn = ids(HAIR_STYLES).map((hair) =>
      composeGuide({ ...DEFAULT_LOOK, hair }, 'idle').rows.join(''),
    );
    expect(new Set(drawn).size).toBe(drawn.length);
  });
});

describe('randomLook', () => {
  it('only ever picks parts the app has', () => {
    for (let i = 0; i < 200; i++) {
      const look = randomLook();
      expect(knownLook(look)).toEqual(look); // nothing fell back
    }
  });

  it('can land on every option of every choice', () => {
    const seen: Record<string, Set<string>> = {};
    for (let i = 0; i < 2000; i++)
      for (const [k, id] of Object.entries(randomLook()))
        (seen[k] ??= new Set()).add(id);
    expect(seen.build.size).toBe(ids(BUILDS).length);
    expect(seen.face.size).toBe(ids(FACES).length);
    expect(seen.skin.size).toBe(ids(SKIN_TONES).length);
    expect(seen.hair.size).toBe(ids(HAIR_STYLES).length);
    expect(seen.eyes.size).toBe(ids(EYE_COLORS).length);
    expect(seen.facialHair.size).toBe(ids(FACIAL_HAIR).length);
    expect(seen.coat.size).toBe(ids(LAB_COATS).length);
  });

  it('gives few Guides facial hair, so Randomize shows a wide spread of people', () => {
    const random = createRng(7);
    const looks = Array.from({ length: 4000 }, () => randomLook(random));
    const share = (test: (l: GuideLook) => boolean) =>
      looks.filter(test).length / looks.length;
    // about a quarter with any, so most are clean-shaven
    expect(share((l) => l.facialHair !== 'none')).toBeGreaterThan(0.2);
    expect(share((l) => l.facialHair !== 'none')).toBeLessThan(0.3);
    // and a full beard is rare
    expect(share((l) => l.facialHair === 'beard')).toBeLessThan(0.1);
  });
});

describe('guideName', () => {
  it('is "Guide" until students can name theirs', () => {
    expect(guideName()).toBe('Guide');
  });
});

describe('composeGuide', () => {
  it('fits every Guide on the 20 × 30 grid, in every frame, goggles up or down', () => {
    for (const look of shapes)
      for (const frame of GUIDE_FRAMES)
        for (const goggles of ['up', 'down'] as const) {
          const { rows, palette } = composeGuide(look, frame, goggles);
          expect(rows).toHaveLength(GUIDE_HEIGHT);
          for (const row of rows) expect(row).toHaveLength(GUIDE_WIDTH);
          // every pixel has a colour
          for (const p of new Set(rows.join('')))
            if (p !== '.') expect(palette[p]).toBeDefined();
        }
  });

  it('keeps both eyes showing whatever the hair, beard or goggles', () => {
    for (const look of shapes)
      for (const goggles of ['up', 'down'] as const) {
        const { rows } = composeGuide(look, 'idle', goggles);
        expect(count(rows, 'E')).toBe(4); // two pixels of iris each
        expect(count(rows, 'w')).toBe(2); // and a white beside each
      }
  });

  it('shows the eyes against every skin tone, and each iris against its white', () => {
    for (const skin of Object.values(SKIN_TONES))
      for (const eye of Object.values(EYE_COLORS)) {
        const { palette } = composeGuide(
          { ...DEFAULT_LOOK, skin: skin.id, eyes: eye.id },
          'idle',
        );
        const best = Math.max(
          colord(palette.w).contrast(palette.S),
          colord(palette.E).contrast(palette.S),
        );
        expect(best).toBeGreaterThanOrEqual(2.5);
        expect(colord(palette.E).contrast(palette.w)).toBeGreaterThanOrEqual(
          1.5,
        );
      }
  });

  it('closes the eyes to blink, opens the mouth to talk and moves the legs to walk', () => {
    for (const look of shapes) {
      const idle = composeGuide(look, 'idle').rows;
      expect(count(composeGuide(look, 'blink').rows, 'wE')).toBe(0);
      expect(count(composeGuide(look, 'talk').rows, 'M')).toBeGreaterThan(
        count(idle, 'M'),
      );
      for (const walk of ['walk1', 'walk2'] as const)
        expect(composeGuide(look, walk).rows.slice(26)).not.toEqual(
          idle.slice(26),
        );
    }
  });

  it('fills the whole chin with a full beard, on every face shape', () => {
    for (const face of ids(FACES))
      for (const frame of ['idle', 'talk'] as const) {
        const { rows } = composeGuide(
          { ...DEFAULT_LOOK, face, facialHair: 'beard' },
          frame,
        );
        // from the mouth down to the jaw (the neck below stays bare)
        expect(count(rows.slice(12, 16), 'Ss')).toBe(0);
      }
  });

  it('keeps facial hair off the mouth, so talking still shows', () => {
    for (const look of shapes)
      expect(count(composeGuide(look, 'talk').rows, 'M')).toBe(
        count(composeGuide({ ...look, facialHair: 'none' }, 'talk').rows, 'M'),
      );
  });

  it('wears its goggles up on its head, or down over its eyes in a wet lab', () => {
    for (const look of shapes) {
      const goggleRows = (rows: string[]) =>
        rows.flatMap((r, y) => (/[Gg]/.test(r) ? [y] : []));
      const up = goggleRows(composeGuide(look, 'idle', 'up').rows);
      const down = goggleRows(composeGuide(look, 'idle', 'down').rows);
      expect(Math.max(...up)).toBeLessThan(6);
      expect(down).toEqual(expect.arrayContaining([7, 8, 9]));
    }
  });

  it('colours each choice: skin, hair, eyes, shirt, lab coat', () => {
    const look: GuideLook = {
      ...DEFAULT_LOOK,
      skin: 'purple',
      hairColor: 'pink',
      eyes: 'gold',
      shirt: 'teal',
      coat: 'mint',
    };
    const { palette } = composeGuide(look, 'idle');
    expect(palette.S).toBe(SKIN_TONES.purple.light);
    expect(palette.H).toBe(HAIR_COLORS.pink.light);
    expect(palette.E).toBe(EYE_COLORS.gold.color);
    expect(palette.R).toBe(SHIRTS.teal.light);
    expect(palette.C).toBe(LAB_COATS.mint.light);
  });

  it('falls back to the default for anything it doesn’t know, rather than breaking', () => {
    const odd = { ...DEFAULT_LOOK, hair: 'mohawk-2099', skin: 'chrome' };
    expect(composeGuide(odd, 'idle')).toEqual(
      composeGuide(DEFAULT_LOOK, 'idle'),
    );
  });

  it('wears every outfit: the quest’s cloak, the referee’s shirt, the flight jacket', () => {
    for (const look of shapes) {
      const { rows } = composeGuide(look, 'idle');
      const cloaked = questOutfit(rows);
      expect(cloaked).toHaveLength(GUIDE_HEIGHT);
      expect(count(cloaked, 'E')).toBe(4); // the face shows under the hood
      const referee = refereeOutfit(rows);
      expect(count(referee, 'CcRr')).toBe(0); // all stripes
      expect(count(referee, 'E')).toBe(4);
      expect(balloonOutfit(rows).length).toBeLessThan(GUIDE_HEIGHT);
    }
  });
});
