import { ELECTRONEGATIVITY } from './electronegativity';
import { BROS } from './bros';

describe('the bros', () => {
  it('are the elements used to teach bonding, each once', () => {
    const symbols = BROS.map((b) => b.symbol);
    expect(new Set(symbols).size).toBe(symbols.length);
    for (const s of ['H', 'C', 'N', 'O', 'F', 'Cl', 'Na', 'K', 'Mg'])
      expect(symbols).toContain(s);
  });

  it('pull with their cited Pauling electronegativity', () => {
    for (const b of BROS) expect(b.en).toBe(ELECTRONEGATIVITY[b.symbol]);
  });

  it('each have a name and a colour of their own', () => {
    for (const b of BROS) expect(b.name).not.toBe('');
    const colors = BROS.map((b) => b.color);
    expect(new Set(colors).size).toBe(colors.length);
  });
});
