import { discHalfWidths } from './tug-beach';

describe('the beach', () => {
  it('draws the sun round, as wide as it is tall, not a coin on its edge', () => {
    for (const r of [4, 6]) {
      const halves = discHalfWidths(r);
      expect(halves).toHaveLength(2 * r); // its height
      expect(2 * Math.max(...halves)).toBe(2 * r); // its width
      expect(halves).toEqual([...halves].reverse());
    }
  });
});
