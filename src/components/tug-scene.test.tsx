import { render, screen } from '@testing-library/react';
import { GuideProvider } from '~/components/guide';
import { composeGuide, DEFAULT_LOOK } from '~/utils/guide-look';
import { saveGuide } from '~/utils/guide-storage';
import { broBySymbol } from '~/constants/bros';
import { tugScene } from '~/utils/tug-of-bonds';
import TugScene, { sceneLayout } from './tug-scene';

const SCENE = {
  left: broBySymbol('Na')!,
  right: broBySymbol('F')!,
  scene: tugScene('Na', 'F', 0),
  pulling: false,
  crowned: [false, false] as [boolean, boolean],
  label: 'Sodium and Fluorine, ready to tug',
  refereeFrame: 'idle' as const,
  flag: null,
};

describe('sceneLayout', () => {
  it('puts the tug in the middle of the beach, with room for the Guide’s words on the right', () => {
    const { width, tugAt, wordsFrom } = sceneLayout(true);
    expect(tugAt).toBe(width / 2);
    expect(wordsFrom).toBeLessThan(width);
    // the tug's own stretch of beach ends before the words start
    expect(sceneLayout(false).width).toBeLessThanOrEqual(wordsFrom);
  });

  it('leaves sky above the Guide for the controls and bubbles, and sand below the bros', () => {
    const { headroom, footroom } = sceneLayout(true);
    expect(headroom).toBeGreaterThanOrEqual(20); // art px
    expect(footroom).toBeGreaterThanOrEqual(12);
  });

  it('is just the tug on a narrow screen, where the words sit below it', () => {
    const { width, tugAt } = sceneLayout(false);
    expect(tugAt).toBe(width / 2);
  });
});

describe('the referee', () => {
  it('is the student’s own Guide', () => {
    const look = { ...DEFAULT_LOOK, skin: 'green', build: 'b3' };
    saveGuide(look);
    render(
      <GuideProvider>
        <TugScene {...SCENE} />
      </GuideProvider>,
    );
    const referee = screen.getByRole('img', {
      name: 'Your Guide, in a referee’s shirt',
    });
    const fills = [...referee.querySelectorAll('rect')].map((r) =>
      r.getAttribute('fill'),
    );
    expect(fills).toContain(composeGuide(look).palette.S); // green skin
  });
});
