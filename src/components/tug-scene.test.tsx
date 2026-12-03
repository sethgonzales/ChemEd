import { sceneLayout } from './tug-scene';

describe('sceneLayout', () => {
  it('puts the tug in the middle of the beach, with room for Mr. G’s words on the right', () => {
    const { width, tugAt, wordsFrom } = sceneLayout(true);
    expect(tugAt).toBe(width / 2);
    expect(wordsFrom).toBeLessThan(width);
    // the tug's own stretch of beach ends before the words start
    expect(sceneLayout(false).width).toBeLessThanOrEqual(wordsFrom);
  });

  it('leaves sky above Mr. G for the controls and bubbles, and sand below the bros', () => {
    const { headroom, footroom } = sceneLayout(true);
    expect(headroom).toBeGreaterThanOrEqual(20); // art px
    expect(footroom).toBeGreaterThanOrEqual(12);
  });

  it('is just the tug on a narrow screen, where the words sit below it', () => {
    const { width, tugAt } = sceneLayout(false);
    expect(tugAt).toBe(width / 2);
  });
});
