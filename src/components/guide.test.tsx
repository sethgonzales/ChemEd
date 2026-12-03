import { act, fireEvent, render, screen } from '@testing-library/react';
import { PAGE_TIPS } from '~/constants/guide-tips';
import {
  UNPROMPTED_GAP_MS,
  bubbleDuration,
  WELCOME_DELAY_MS,
} from '~/utils/guide';
import { IN_GAME_PAGES, WET_LABS } from '~/constants/guide-tips';
import { DEFAULT_LOOK, randomLook } from '~/utils/guide-look';
import { loadGuide, saveGuide } from '~/utils/guide-storage';
import { GuideProvider, useGuide } from './guide';

const playTreasure = jest.fn();
const playThunk = jest.fn();
jest.mock('~/utils/sounds', () => ({
  useTreasureSound: () => playTreasure,
  useThunk: () => playThunk,
  useTick: () => () => {}, // the design screen's tabs
}));

function mockScreen({ desktop = true, reducedMotion = false } = {}) {
  window.matchMedia = jest.fn((query: string) => ({
    matches: query.includes('min-width')
      ? desktop
      : query.includes('reduce')
        ? reducedMotion
        : false,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })) as unknown as typeof window.matchMedia;
}

const HINT = 'Try changing the coefficient in front of O₂.';

function Page() {
  const { say, visible } = useGuide();
  return (
    <>
      <button onClick={() => say(HINT, 'hint')}>Get a hint</button>
      <button onClick={() => say('Balanced!', 'cheer')}>Balance it</button>
      <button
        onClick={() => say('Watch the oxygen.', 'hint', { unprompted: true })}
      >
        Wander off
      </button>
      {['A', 'B'].map((name) => (
        <button
          key={name}
          onClick={() =>
            say(`Unprompted ${name}`, 'nudge', { unprompted: true })
          }
        >
          Nudge {name}
        </button>
      ))}
      <p data-testid="visible">{visible ? 'showing' : 'not showing'}</p>
    </>
  );
}

const guide = () => screen.queryByRole('button', { name: /^Your Guide/ });
const bubble = () => screen.queryByRole('status');
const frame = () =>
  document
    .querySelector('svg[aria-label="Your Guide"]')
    ?.getAttribute('data-frame');
const walker = () => screen.getByTestId('guide-walker');

// no page by default, so the Guide only speaks when a test asks it to
function renderGuide(page?: string) {
  return render(
    <GuideProvider page={page}>
      <Page />
    </GuideProvider>,
  );
}

const LEWIS = PAGE_TIPS['/lewis-structures'];
const REACTIONS = PAGE_TIPS['/reaction-balancing'];
const waitForWelcome = () =>
  act(() => jest.advanceTimersByTime(WELCOME_DELAY_MS + 50));
const closeBubble = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Close message' }));

beforeEach(() => {
  jest.useFakeTimers();
  localStorage.clear();
  saveGuide(DEFAULT_LOOK); // a Guide already designed, so the design screen stays shut
  playTreasure.mockClear();
  playThunk.mockClear();
  sessionStorage.clear();
  mockScreen();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('the Guide in the corner', () => {
  it('stays off phones', () => {
    mockScreen({ desktop: false });
    renderGuide();
    expect(guide()).toBeNull();
  });

  it('stands in the corner on desktop', () => {
    renderGuide();
    expect(guide()).toBeInTheDocument();
    expect(bubble()).toBeNull();
  });

  it('labels its bubble with its name', () => {
    renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Get a hint' }));
    expect(bubble()).toHaveTextContent(/^Guide:/);
  });

  it('talks in the pixel font, so the stylized-text setting reaches its bubble', () => {
    renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Get a hint' }));
    // font-pixel turns plain when the student picks the readable font
    expect(bubble()).toHaveClass('font-pixel');
  });

  it('introduces itself with a tip when clicked', () => {
    renderGuide('/lewis-structures');
    fireEvent.click(guide()!);
    expect(bubble()).toHaveTextContent("Hi, I'm your Guide!");
    expect(bubble()).toHaveTextContent(LEWIS[0]);
  });

  it('welcomes you to a page with its first tip', () => {
    renderGuide('/lewis-structures');
    expect(bubble()).toBeNull();
    waitForWelcome();
    expect(bubble()).toHaveTextContent("Hi, I'm your Guide!");
    expect(bubble()).toHaveTextContent(LEWIS[0]);
  });

  it('welcomes you to each page once a session, introducing itself only once', () => {
    const { rerender } = renderGuide('/lewis-structures');
    waitForWelcome();
    closeBubble();

    rerender(
      <GuideProvider page="/reaction-balancing">
        <Page />
      </GuideProvider>,
    );
    waitForWelcome();
    expect(bubble()).toHaveTextContent(REACTIONS[0]);
    expect(bubble()).not.toHaveTextContent(/Hi, I'm your Guide/);
    closeBubble();

    rerender(
      <GuideProvider page="/lewis-structures">
        <Page />
      </GuideProvider>,
    );
    waitForWelcome();
    expect(bubble()).toBeNull();
  });

  it('cycles through the page tips when clicked', () => {
    renderGuide('/lewis-structures');
    waitForWelcome();
    const seen = LEWIS.slice(1).map(() => {
      fireEvent.click(guide()!);
      return bubble()?.textContent;
    });
    LEWIS.slice(1).forEach((tip, i) => expect(seen[i]).toContain(tip));
    fireEvent.click(guide()!);
    expect(bubble()).toHaveTextContent(LEWIS[0]);
  });

  it('skips the welcome while hidden', () => {
    localStorage.setItem('chem.guide.hidden', 'true');
    renderGuide('/lewis-structures');
    waitForWelcome();
    fireEvent.click(screen.getByRole('button', { name: 'Show your Guide' }));
    expect(bubble()).toBeNull();
  });

  it('skips the welcome on phones', () => {
    mockScreen({ desktop: false });
    renderGuide('/lewis-structures');
    waitForWelcome();
    mockScreen();
    expect(bubble()).toBeNull();
  });

  it('says what a page asks it to', () => {
    renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Get a hint' }));
    expect(bubble()).toHaveTextContent(HINT);
  });

  it('plays the treasure sound when it cheers, but not for hints', () => {
    renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Get a hint' }));
    expect(playTreasure).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Balance it' }));
    expect(playTreasure).toHaveBeenCalledTimes(1);
  });

  it('thunks when you check and it isn’t right yet: a hint you asked for', () => {
    renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Get a hint' }));
    expect(playThunk).toHaveBeenCalledTimes(1);
  });

  it('doesn’t thunk for cheers, or for hints and nudges it offers unasked', () => {
    renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Balance it' }));
    fireEvent.click(screen.getByRole('button', { name: 'Wander off' }));
    act(() => jest.advanceTimersByTime(UNPROMPTED_GAP_MS));
    fireEvent.click(screen.getByRole('button', { name: 'Nudge A' }));
    expect(playThunk).not.toHaveBeenCalled();
  });

  it('plays the treasure sound on phones too, where it’s off screen', () => {
    mockScreen({ desktop: false });
    renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Balance it' }));
    expect(playTreasure).toHaveBeenCalledTimes(1);
  });

  it('closes the bubble by itself after a while', () => {
    renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Get a hint' }));
    act(() => jest.advanceTimersByTime(bubbleDuration(HINT) + 100));
    expect(bubble()).toBeNull();
  });

  it('closes the bubble with its close button or Escape', () => {
    renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Get a hint' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close message' }));
    expect(bubble()).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Get a hint' }));
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(bubble()).toBeNull();
  });

  it('talks while its bubble is open, and blinks while idle', () => {
    renderGuide();
    const seen = new Set<string | null | undefined>();
    for (let i = 0; i < 40; i++) {
      act(() => jest.advanceTimersByTime(250));
      seen.add(frame());
    }
    expect(seen).toContain('blink');
    expect(seen).not.toContain('talk');

    fireEvent.click(screen.getByRole('button', { name: 'Get a hint' }));
    seen.clear();
    for (let i = 0; i < 8; i++) {
      act(() => jest.advanceTimersByTime(250));
      seen.add(frame());
    }
    expect(seen).toContain('talk');
  });

  it('wanders along the bottom now and then', () => {
    renderGuide();
    const start = walker().style.transform;
    act(() => jest.advanceTimersByTime(45000));
    expect(walker().style.transform).not.toBe(start);
  });

  it('stays put when reduced motion is on', () => {
    mockScreen({ reducedMotion: true });
    renderGuide();
    const start = walker().style.transform;
    act(() => jest.advanceTimersByTime(90000));
    expect(walker().style.transform).toBe(start);
  });

  it('can be hidden and brought back, and remembers', () => {
    const { unmount } = renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Hide your Guide' }));
    expect(guide()).toBeNull();
    unmount();

    renderGuide();
    expect(guide()).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Show your Guide' }));
    expect(guide()).toBeInTheDocument();
  });

  it('lets pages ask for help even without a guide', () => {
    render(<Page />);
    expect(() =>
      fireEvent.click(screen.getByRole('button', { name: 'Get a hint' })),
    ).not.toThrow();
  });

  it('speaks unprompted at most once every two minutes', () => {
    renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Nudge A' }));
    expect(bubble()).toHaveTextContent('Unprompted A');
    closeBubble();

    fireEvent.click(screen.getByRole('button', { name: 'Nudge B' }));
    expect(bubble()).toBeNull();

    act(() => jest.advanceTimersByTime(UNPROMPTED_GAP_MS));
    fireEvent.click(screen.getByRole('button', { name: 'Nudge B' }));
    expect(bubble()).toHaveTextContent('Unprompted B');
  });

  it('always answers when asked, even just after speaking unprompted', () => {
    renderGuide();
    fireEvent.click(screen.getByRole('button', { name: 'Nudge A' }));
    closeBubble();
    fireEvent.click(screen.getByRole('button', { name: 'Get a hint' }));
    expect(bubble()).toHaveTextContent(HINT);
  });

  it('tells pages whether it’s on screen', () => {
    const { unmount } = renderGuide();
    expect(screen.getByTestId('visible')).toHaveTextContent(/^showing/);
    fireEvent.click(screen.getByRole('button', { name: 'Hide your Guide' }));
    expect(screen.getByTestId('visible')).toHaveTextContent('not showing');
    unmount();

    localStorage.clear();
    saveGuide(DEFAULT_LOOK);
    mockScreen({ desktop: false });
    renderGuide();
    expect(screen.getByTestId('visible')).toHaveTextContent('not showing');
  });
});

describe('the Guide’s safety goggles', () => {
  const pictured = () => screen.getByRole('img', { name: /^Your Guide/ });

  it.each(WET_LABS)('wears them over its eyes in the %s lab', (page) => {
    renderGuide(page);
    expect(pictured()).toHaveAccessibleName(
      'Your Guide, wearing safety goggles',
    );
  });

  it('pushes them up on pages without chemicals', () => {
    renderGuide('/lewis-structures');
    expect(pictured()).toHaveAccessibleName('Your Guide');
  });
});

describe('pages where the Guide is already in the game', () => {
  it.each(IN_GAME_PAGES)('stays out of the corner on %s', (page) => {
    renderGuide(page);
    expect(guide()).toBeNull();
    expect(screen.getByTestId('visible')).toHaveTextContent('not showing');
  });
});

describe('the Guide in the Dungeon Quest', () => {
  it('wears a hooded cloak and carries a lantern', () => {
    renderGuide('/dungeon-quest');
    expect(
      screen.getByRole('img', { name: /^Your Guide/ }),
    ).toHaveAccessibleName('Your Guide, in a hooded cloak, carrying a lantern');
  });
});

describe('the student’s Guide', () => {
  const look = { ...randomLook(), face: 'pointed', coat: 'mint' };

  function Look() {
    const { look, setLook } = useGuide();
    return (
      <>
        <p data-testid="look">{look ? JSON.stringify(look) : 'none'}</p>
        <button onClick={() => setLook({ ...DEFAULT_LOOK, coat: 'pink' })}>
          Pink coat
        </button>
      </>
    );
  }

  beforeEach(() => localStorage.clear());

  it('is the one saved in this browser', () => {
    saveGuide(look);
    render(
      <GuideProvider>
        <Look />
      </GuideProvider>,
    );
    expect(JSON.parse(screen.getByTestId('look').textContent!)).toEqual(look);
  });

  it('is made at random on a visit, and not kept unless the student changes it', () => {
    const visit = (r: number) => {
      jest.spyOn(Math, 'random').mockReturnValue(r);
      const { unmount } = render(
        <GuideProvider>
          <Look />
        </GuideProvider>,
      );
      const made = JSON.parse(screen.getByTestId('look').textContent!);
      unmount();
      jest.restoreAllMocks();
      return made;
    };
    const first = visit(0.99);
    expect(first).toMatchObject({ skin: 'blue', hair: 'spiky' });
    expect(loadGuide()).toBeNull();
    // nothing was kept, so the next visit makes another
    expect(visit(0)).not.toEqual(first);
  });

  it('changes everywhere at once, and is saved for next time', () => {
    saveGuide(look);
    render(
      <GuideProvider>
        <Look />
      </GuideProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Pink coat' }));
    expect(screen.getByTestId('look')).toHaveTextContent('"coat":"pink"');
    expect(loadGuide()).toEqual({ ...DEFAULT_LOOK, coat: 'pink' });
  });
});

describe('designing the Guide', () => {
  const designer = () =>
    screen.queryByRole('dialog', { name: 'Design your Guide' });

  function App() {
    const { openDesigner } = useGuide();
    return (
      <main data-testid="app">
        <button onClick={openDesigner}>Change your Guide</button>
      </main>
    );
  }

  const renderApp = () =>
    render(
      <GuideProvider>
        <App />
      </GuideProvider>,
    );

  beforeEach(() => localStorage.clear());

  it('doesn’t get in the way on a first visit: the app is ready to use', () => {
    renderApp();
    expect(designer()).not.toBeInTheDocument();
    expect(screen.getByTestId('app').closest('[inert]')).toBeNull();
  });

  it('keeps the Guide a student already has', () => {
    saveGuide({ ...DEFAULT_LOOK, coat: 'pink' });
    renderApp();
    expect(loadGuide()).toEqual({ ...DEFAULT_LOOK, coat: 'pink' });
  });

  it('opens from the app, with the app out of reach behind it', () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Change your Guide' }));
    expect(designer()).toBeInTheDocument();
    expect(screen.getByTestId('app').closest('[inert]')).not.toBeNull();
  });

  it('doesn’t keep a random Guide the student only looked at', () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Change your Guide' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(loadGuide()).toBeNull();
  });

  it('closes without saving', () => {
    saveGuide(DEFAULT_LOOK);
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Change your Guide' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(designer()).not.toBeInTheDocument();
    expect(screen.getByTestId('app').closest('[inert]')).toBeNull();
    expect(loadGuide()).toEqual(DEFAULT_LOOK);
  });

  it('opens on the Guide the student has, and saves the changes with Let’s go!', () => {
    saveGuide({ ...DEFAULT_LOOK, coat: 'pink' });
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Change your Guide' }));
    jest.spyOn(Math, 'random').mockReturnValue(0); // the first of everything
    fireEvent.click(screen.getByRole('button', { name: 'Randomize' }));
    fireEvent.click(screen.getByRole('button', { name: 'Let’s go!' }));
    expect(designer()).not.toBeInTheDocument();
    expect(loadGuide()).toMatchObject({ hair: 'bald', coat: 'white' });
    jest.restoreAllMocks();
  });
});
