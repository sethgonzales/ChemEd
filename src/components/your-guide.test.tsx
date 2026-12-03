import { act, render, screen } from '@testing-library/react';
import { QUEST_PALETTE } from '~/constants/quest-outfit';
import { GuideProvider } from '~/components/guide';
import {
  composeGuide,
  DEFAULT_LOOK,
  GUIDE_HEIGHT,
  GUIDE_WIDTH,
} from '~/utils/guide-look';
import { saveGuide } from '~/utils/guide-storage';
import YourGuide from './your-guide';

const fills = (container: HTMLElement) =>
  [...container.querySelectorAll('rect')].map((r) => r.getAttribute('fill'));

beforeEach(() => localStorage.clear());

describe('YourGuide', () => {
  it('is an image named for the student’s Guide', () => {
    render(<YourGuide />);
    expect(screen.getByRole('img', { name: 'Your Guide' })).toBeInTheDocument();
  });

  it('stands 96px tall, small enough to stay out of the way', () => {
    render(<YourGuide />);
    const img = screen.getByRole('img', { name: 'Your Guide' });
    expect(img).toHaveAttribute('height', '96');
    expect(img).toHaveAttribute(
      'width',
      String((96 * GUIDE_WIDTH) / GUIDE_HEIGHT),
    );
  });

  it('is the Guide the student made', () => {
    const look = { ...DEFAULT_LOOK, coat: 'pink', skin: 'green' };
    saveGuide(look);
    const { container } = render(
      <GuideProvider>
        <YourGuide />
      </GuideProvider>,
    );
    const { palette } = composeGuide(look);
    expect(fills(container)).toContain(palette.C); // the pink coat
    expect(fills(container)).toContain(palette.S); // green skin
  });

  it('draws the frame it is given', () => {
    const { container, rerender } = render(<YourGuide frame="idle" />);
    const idle = container.innerHTML;
    rerender(<YourGuide frame="blink" />);
    expect(container.innerHTML).not.toBe(idle);
  });
});

describe('YourGuide in a wet lab', () => {
  it('says it’s wearing safety goggles, pulled down over its eyes', () => {
    const { container } = render(<YourGuide goggles />);
    expect(
      screen.getByRole('img', { name: 'Your Guide, wearing safety goggles' }),
    ).toBeInTheDocument();
    // drawn as the goggles-down picture: one rect per run of a row's colour
    const runs = composeGuide(DEFAULT_LOOK, 'idle', 'down').rows.reduce(
      (n, row) => n + (row.match(/([^.])\1*/g) ?? []).length,
      0,
    );
    expect(container.querySelectorAll('rect')).toHaveLength(runs);
  });
});

describe('YourGuide in the dungeon', () => {
  afterEach(() => jest.useRealTimers());

  it('wears a hooded cloak and carries a lantern', () => {
    const { container } = render(<YourGuide cloak />);
    expect(
      screen.getByRole('img', {
        name: 'Your Guide, in a hooded cloak, carrying a lantern',
      }),
    ).toBeInTheDocument();
    expect(fills(container)).toContain(QUEST_PALETTE.V); // the cloak
    // the lab coat is covered
    expect(fills(container)).not.toContain(
      composeGuide(DEFAULT_LOOK).palette.C,
    );
  });

  it('has a flickering lantern flame', () => {
    jest.useFakeTimers();
    const { container } = render(<YourGuide cloak />);
    const seen = new Set<string>();
    for (let i = 0; i < 6; i++) {
      seen.add(fills(container).join());
      act(() => jest.advanceTimersByTime(200));
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it('holds the flame still with reduced motion', () => {
    jest.useFakeTimers();
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    const { container } = render(<YourGuide cloak />);
    const first = fills(container).join();
    act(() => jest.advanceTimersByTime(1000));
    expect(fills(container).join()).toBe(first);
    window.matchMedia = original;
  });
});
