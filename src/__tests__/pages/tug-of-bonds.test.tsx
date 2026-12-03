import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { sceneLayout } from '~/components/tug-scene';
import { BROS, broBySymbol } from '~/constants/bros';
import { cleanPair } from '~/utils/tug-of-bonds';
import TugOfBonds, { ION_MS, TUG_MS } from '~/pages/tug-of-bonds';

const music: (string | null)[] = [];
jest.mock('~/utils/music-player', () => ({
  ...jest.requireActual('~/utils/music-player'),
  useMusic: (place: string | null) => {
    music.push(place);
  },
}));

beforeEach(() => {
  jest.useFakeTimers();
  music.length = 0;
});
afterEach(() => jest.useRealTimers());

const user = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

async function choose(u: ReturnType<typeof user>, side: string, name: string) {
  await u.click(
    screen.getByRole('button', { name: new RegExp(`^${side} bro`) }),
  );
  await u.click(
    screen.getByRole('button', { name: new RegExp(`^${name} \\(`) }),
  );
}

async function tug(u: ReturnType<typeof user>, call: string) {
  await u.click(screen.getByRole('button', { name: call }));
  await u.click(screen.getByRole('button', { name: 'Go!' }));
  act(() => jest.advanceTimersByTime(TUG_MS + 100));
}

describe('Tug of Bonds page', () => {
  it('keeps a tug short: the verdict comes in under two seconds', () => {
    expect(TUG_MS).toBeLessThanOrEqual(2000);
  });

  it('plays its own theme', () => {
    render(<TugOfBonds />);
    expect(music[0]).toBe('tug');
  });

  it('puts the student’s Guide in the ring as the referee, asking for a call', () => {
    render(<TugOfBonds />);
    const ring = screen.getByRole('region', { name: 'The tug of war' });
    expect(
      within(ring).getByRole('img', {
        name: /Your Guide, in a referee’s shirt/,
      }),
    ).toBeInTheDocument();
    expect(
      within(ring).getByRole('region', { name: 'Your Guide, the referee' }),
    ).toHaveTextContent(/call it/i);
  });

  it('waits for the student to call the bond before Go', async () => {
    const u = user();
    render(<TugOfBonds />);
    expect(screen.getByRole('button', { name: 'Go!' })).toBeDisabled();
    await u.click(screen.getByRole('button', { name: 'Ionic' }));
    expect(screen.getByRole('button', { name: 'Ionic' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Go!' })).toBeEnabled();
  });

  it('lets fluorine steal sodium’s electron: ionic, called right', async () => {
    const u = user();
    render(<TugOfBonds />);
    await choose(u, 'Left', 'Sodium');
    await choose(u, 'Right', 'Fluorine');
    await tug(u, 'Ionic');
    const verdict = screen.getByRole('status');
    expect(verdict).toHaveTextContent('Ionic');
    expect(verdict).toHaveTextContent('3.05');
    expect(verdict).toHaveTextContent(/called it/i);
  });

  it('calls carbon and hydrogen a draw, and says when the call was wrong', async () => {
    const u = user();
    render(<TugOfBonds />);
    await choose(u, 'Left', 'Carbon');
    await choose(u, 'Right', 'Hydrogen');
    await tug(u, 'Polar covalent');
    const verdict = screen.getByRole('status');
    expect(verdict).toHaveTextContent('Nonpolar covalent');
    expect(verdict).toHaveTextContent('0.35');
    expect(verdict).toHaveTextContent(/not quite/i);
  });

  it('crowns the stronger puller of a polar bond', async () => {
    const u = user();
    render(<TugOfBonds />);
    await choose(u, 'Left', 'Oxygen');
    await choose(u, 'Right', 'Fluorine');
    await tug(u, 'Polar covalent');
    expect(screen.getByRole('status')).toHaveTextContent(
      /fluorine gets more of the pair/i,
    );
  });

  // the names a picker offers
  async function offered(u: ReturnType<typeof user>, side: string) {
    await u.click(
      screen.getByRole('button', { name: new RegExp(`^${side} bro`) }),
    );
    const names = screen
      .getAllByRole('button', { name: /^[A-Z][a-z]+ \([A-Z][a-z]?\)$/ })
      .map((b) => b.textContent);
    await u.keyboard('{Escape}');
    return names;
  }

  it('offers only clean matches: a metal’s partners are nonmetals it steals from', async () => {
    const u = user();
    render(<TugOfBonds />); // sodium against fluorine
    const right = await offered(u, 'Right');
    expect(right).toContain('Fluorine (F)');
    expect(right).toContain('Chlorine (Cl)');
    for (const borderline of ['Carbon (C)', 'Hydrogen (H)', 'Potassium (K)'])
      expect(right).not.toContain(borderline);
  });

  it('offers every bro on the left, whoever is on the right', async () => {
    const u = user();
    render(<TugOfBonds />);
    await choose(u, 'Left', 'Oxygen');
    await choose(u, 'Right', 'Carbon');
    const left = await offered(u, 'Left');
    expect(left).toHaveLength(BROS.length);
  });

  it('swaps the right bro for a clean partner when the left one doesn’t match them', async () => {
    const u = user();
    render(<TugOfBonds />); // sodium against fluorine
    await choose(u, 'Left', 'Potassium'); // still clean with fluorine: kept
    expect(
      screen.getByRole('button', { name: /^Right bro: Fluorine/ }),
    ).toBeInTheDocument();
    await choose(u, 'Left', 'Carbon');
    await choose(u, 'Right', 'Hydrogen');
    await choose(u, 'Left', 'Sodium'); // sodium and hydrogen aren't clean
    const right = screen.getByRole('button', { name: /^Right bro/ });
    expect(right).not.toHaveAccessibleName(/Hydrogen/);
    const symbol = right.getAttribute('aria-label')!;
    const bro = BROS.find((b) => symbol.endsWith(b.name))!;
    expect(cleanPair('Na', bro.symbol)).toBe(true);
  });

  it('lists the bros by name and symbol only, without their values', async () => {
    const u = user();
    render(<TugOfBonds />);
    await u.click(screen.getByRole('button', { name: /^Left bro/ }));
    expect(
      screen.getByRole('button', { name: 'Sodium (Na)' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/0\.93/)).not.toBeInTheDocument();
  });

  it('has the Guide raise the flag for the winner, and keep it down for a draw', async () => {
    const u = user();
    render(<TugOfBonds />);
    const flag = /raising the flag/i;
    expect(screen.queryByRole('img', { name: flag })).not.toBeInTheDocument();
    await choose(u, 'Left', 'Sodium');
    await choose(u, 'Right', 'Fluorine');
    await tug(u, 'Ionic');
    expect(
      screen.getByRole('img', { name: /raising the flag for Fluorine/ }),
    ).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: 'Rematch' }));
    await choose(u, 'Left', 'Carbon');
    await choose(u, 'Right', 'Sulfur');
    await tug(u, 'Nonpolar covalent');
    expect(screen.queryByRole('img', { name: flag })).not.toBeInTheDocument();
  });

  it('starts a rematch with the same bros', async () => {
    const u = user();
    render(<TugOfBonds />);
    await tug(u, 'Ionic');
    await u.click(screen.getByRole('button', { name: 'Rematch' }));
    expect(screen.queryByText(/ΔEN =/)).toBeNull();
    expect(screen.getByRole('status')).toHaveTextContent(/call it/i);
    expect(screen.getByRole('button', { name: 'Go!' })).toBeDisabled();
  });

  it('describes the tug for screen readers', async () => {
    const u = user();
    render(<TugOfBonds />);
    await choose(u, 'Left', 'Sodium');
    await choose(u, 'Right', 'Fluorine');
    await tug(u, 'Ionic');
    expect(
      screen.getByRole('img', { name: /fluorine walks off with the pair/i }),
    ).toBeInTheDocument();
  });

  it('turns an ionic pair into ions: charges on both, after the blinks', async () => {
    const u = user();
    render(<TugOfBonds />);
    await choose(u, 'Left', 'Calcium');
    await choose(u, 'Right', 'Oxygen');
    await tug(u, 'Ionic');
    const ring = screen.getByRole('region', { name: 'The tug of war' });
    act(() => jest.advanceTimersByTime(ION_MS + 100));
    // each charge beside its bro's symbol
    expect(within(ring).getByText('2+')).toBeInTheDocument();
    expect(within(ring).getByText('2−')).toBeInTheDocument();
    expect(
      within(ring).getByRole('img', { name: /Ca2\+ and O2− ions/ }),
    ).toBeInTheDocument();
  });

  it('leaves a covalent pair as atoms, with no charges', async () => {
    const u = user();
    render(<TugOfBonds />);
    await choose(u, 'Left', 'Carbon');
    await choose(u, 'Right', 'Oxygen');
    await tug(u, 'Polar covalent');
    act(() => jest.advanceTimersByTime(ION_MS + 100));
    const ring = screen.getByRole('region', { name: 'The tug of war' });
    expect(within(ring).getByText('C')).toBeInTheDocument();
    expect(within(ring).queryByText(/^\d?[+−]$/)).toBeNull();
  });

  it('cites its electronegativities and the bond type guide', () => {
    render(<TugOfBonds />);
    expect(
      screen.getByText(/Electronegativities of the elements/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Chemistry 2e, section 7.2/)).toBeInTheDocument();
  });

  it('cites the atomic radii the bros are sized by, and says they’re not to scale', () => {
    render(<TugOfBonds />);
    expect(screen.getByText(/Covalent radii revisited/)).toBeInTheDocument();
    expect(screen.getByText(/not to scale/i)).toBeInTheDocument();
  });

  it('cites the ionic radii the ions are sized by', () => {
    render(<TugOfBonds />);
    expect(screen.getByText(/^Ionic radii/)).toBeInTheDocument();
  });
});

describe('Tug of Bonds, on a wide screen', () => {
  const narrow = window.matchMedia;
  beforeEach(() => {
    window.matchMedia = (query: string) =>
      ({
        ...narrow(query),
        matches: query.includes('min-width'),
      }) as MediaQueryList;
  });
  afterEach(() => {
    window.matchMedia = narrow;
  });

  it('plays it all inside the game: the pickers, the Guide’s words and the calls are on the beach', async () => {
    const u = user();
    render(<TugOfBonds />);
    const ring = screen.getByRole('region', { name: 'The tug of war' });
    for (const name of [/^Left bro/, /^Right bro/, /^Ionic$/, /^Go!$/])
      expect(within(ring).getByRole('button', { name })).toBeInTheDocument();
    await tug(u, 'Ionic');
    expect(
      within(ring).getByRole('button', { name: 'Rematch' }),
    ).toBeInTheDocument();
  });

  it('has each bro say their lines in a bubble by them, not in the Guide’s column', async () => {
    const u = user();
    render(<TugOfBonds />); // sodium on the left, fluorine on the right
    await tug(u, 'Ionic');
    const ring = screen.getByRole('region', { name: 'The tug of war' });
    const sodium = within(ring).getByRole('note', { name: 'Sodium says' });
    const fluorine = within(ring).getByRole('note', { name: 'Fluorine says' });
    // each centred over its own bro: sodium's left of the middle, fluorine's right
    const centre = (el: HTMLElement) =>
      parseFloat(el.style.left.match(/calc\(([\d.]+)%/)![1]);
    expect(centre(sodium)).toBeLessThan(50);
    expect(centre(fluorine)).toBeGreaterThan(50);
    const column = screen.getByRole('region', {
      name: 'Your Guide, the referee',
    }).parentElement!;
    expect(column).not.toContainElement(sodium);
    expect(column).not.toContainElement(fluorine);
    // said in the game's text, like the Guide's
    expect(sodium).toHaveClass('font-pixel');
  });

  it('keeps the scene its own height: the beach runs on sideways, with a strip for the Guide’s words', () => {
    render(<TugOfBonds />);
    const ring = screen.getByRole('region', { name: 'The tug of war' });
    const [x, y, width, height] = ring
      .querySelector('svg[viewBox]')!
      .getAttribute('viewBox')!
      .split(' ')
      .map(Number);
    // as tall as the narrow screen's scene, only wider
    const narrow = sceneLayout(false);
    expect([x, y, height]).toEqual([0, narrow.top, narrow.height]);
    expect(width).toBeGreaterThan(narrow.width * 1.2);
  });

  it('puts the pickers, the calls and Go in one row at the top left, wrapping only when it must', () => {
    render(<TugOfBonds />);
    const controls = screen.getByRole('group', { name: 'Your match' });
    for (const name of [/^Left bro/, /^Right bro/, /^Ionic$/, /^Go!$/])
      expect(
        within(controls).getByRole('button', { name }),
      ).toBeInTheDocument();
    expect(controls).toHaveClass(
      'top-2',
      'left-2',
      'flex-wrap',
      'justify-between', // the pickers apart from the calls
    );
    expect(controls).not.toHaveClass('flex-col');
  });

  it('puts the Guide’s words in a column at the bottom right, like Balloon Riser’s hints', () => {
    render(<TugOfBonds />);
    const words = screen.getByRole('region', {
      name: 'Your Guide, the referee',
    });
    const column = words.parentElement!;
    expect(column).toHaveClass('bottom-2', 'right-2', 'flex-col', 'text-black');
  });
});

describe('Tug of Bonds, on a phone', () => {
  it('keeps the calls under the scene, where there’s room for them', () => {
    render(<TugOfBonds />);
    const ring = screen.getByRole('region', { name: 'The tug of war' });
    expect(
      within(ring).queryByRole('button', { name: 'Go!' }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go!' })).toBeInTheDocument();
  });
});

describe('Tug of Bonds’ buttons', () => {
  it('fills Go as the main action, and marks the chosen call with an outline only', async () => {
    const u = user();
    render(<TugOfBonds />);
    await u.click(screen.getByRole('button', { name: 'Ionic' }));
    expect(screen.getByRole('button', { name: 'Go!' })).toHaveClass(
      'bg-secondary-500',
    );
    const ionic = screen.getByRole('button', { name: 'Ionic' });
    expect(ionic).toHaveAttribute('aria-pressed', 'true');
    expect(ionic).not.toHaveClass('bg-secondary-500');
  });
});

describe('Tug of Bonds’ pickers', () => {
  it('follow the game’s text setting, in the pixel font like everything else', () => {
    render(<TugOfBonds />);
    const picker = screen.getByRole('button', { name: /^Left bro/ });
    expect(picker).toHaveClass('font-pixel');
    expect(picker).not.toHaveClass('font-sans');
  });

  it('wears each bro’s own colour, apart from the call buttons', async () => {
    const u = user();
    render(<TugOfBonds />);
    const left = screen.getByRole('button', { name: /^Left bro/ });
    expect(left).toHaveStyle({ backgroundColor: broBySymbol('Na').color });
    await choose(u, 'Right', 'Chlorine');
    expect(screen.getByRole('button', { name: /^Right bro/ })).toHaveStyle({
      backgroundColor: broBySymbol('Cl').color,
    });
    expect(screen.getByRole('button', { name: 'Ionic' })).not.toHaveStyle({
      backgroundColor: broBySymbol('Na').color,
    });
  });
});
