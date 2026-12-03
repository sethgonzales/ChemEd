import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '~/styles/theme-provider';
import { GuideProvider } from '~/components/guide';
import { DEFAULT_LOOK } from '~/utils/guide-look';
import { saveGuide } from '~/utils/guide-storage';
import Header from './header';

const playBloop = jest.fn();
jest.mock('~/utils/sounds', () => ({
  ...jest.requireActual('~/utils/sounds'),
  useBloop: () => playBloop,
}));

beforeEach(() => playBloop.mockClear());

function renderHeader(page = '/') {
  render(
    <ThemeProvider>
      <Header page={page} />
    </ThemeProvider>,
  );
}

describe('Header', () => {
  it('spells out ChemEd with element tiles', () => {
    renderHeader();
    for (const name of [
      'Carbon',
      'Helium',
      'Manganese',
      'Europium',
      'Dubnium',
    ]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
  });

  it('links to the home page', () => {
    renderHeader();
    expect(screen.getByRole('link', { name: 'ChemEd home' })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('bloops when an element tile is clicked, but not on hover', async () => {
    renderHeader();
    await userEvent.hover(screen.getByText('Carbon'));
    expect(playBloop).not.toHaveBeenCalled();
    await userEvent.click(screen.getByText('Carbon'));
    expect(playBloop).toHaveBeenCalled();
  });

  it('has a sound button for the volume', () => {
    renderHeader();
    expect(screen.getByRole('button', { name: 'Sound' })).toBeInTheDocument();
  });

  describe('scrolling down the page', () => {
    const scrollTo = (y: number) =>
      act(() => {
        Object.assign(window, { scrollY: y });
        window.dispatchEvent(new Event('scroll'));
      });

    beforeEach(() =>
      Object.defineProperty(document.documentElement, 'scrollHeight', {
        configurable: true,
        value: 5000,
      }),
    );
    afterEach(() => scrollTo(0));

    it('shrinks to symbols beside its buttons, and grows back at the top', () => {
      renderHeader();
      scrollTo(400);
      expect(screen.queryByText('Carbon')).not.toBeInTheDocument();
      expect(screen.getByText('He')).toBeInTheDocument();
      expect(
        screen.getByRole('link', { name: 'ChemEd home' }),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Sound' })).toBeInTheDocument();

      scrollTo(0);
      expect(screen.getByText('Carbon')).toBeInTheDocument();
    });
  });

  it('stays slim inside a simulation, even at the top of the page', () => {
    renderHeader('/periodic-table');
    expect(screen.queryByText('Carbon')).not.toBeInTheDocument();
    expect(screen.getByText('He')).toBeInTheDocument();
  });

  it('has a switch for the readable font', () => {
    renderHeader();
    expect(
      screen.getByRole('button', { name: 'Readable font' }),
    ).toBeInTheDocument();
  });

  it('includes the theme selector', () => {
    renderHeader();
    expect(screen.getByRole('button', { name: 'Dungeon' })).toBeInTheDocument();
  });

  it('leaves the theme selector out of the slim header on phones, keeping it on wider screens', () => {
    // with the Guide's button in the row too, a phone had no room left for it:
    // it squeezed down to an empty box. It stays at the top of the home page.
    renderHeader('/tug-of-bonds');
    const picker = screen.getByRole('button', { name: 'Dungeon' });
    expect(picker.closest('.hidden.sm\\:block')).not.toBeNull();
  });

  it('keeps the theme selector on phones at the top of the home page', () => {
    renderHeader('/');
    const picker = screen.getByRole('button', { name: 'Dungeon' });
    expect(picker.closest('.hidden')).toBeNull();
  });

  it('shows a synthetic element’s mass number in brackets', () => {
    renderHeader();
    expect(screen.getByText('[268]')).toBeInTheDocument(); // dubnium
  });
});

describe('the Guide’s button', () => {
  beforeEach(() => localStorage.clear());

  const renderWithGuide = () =>
    render(
      <ThemeProvider>
        <GuideProvider>
          <Header page="/" />
        </GuideProvider>
      </ThemeProvider>,
    );

  it('shows the student’s Guide and opens the design screen to change it', async () => {
    saveGuide(DEFAULT_LOOK);
    renderWithGuide();
    const button = screen.getByRole('button', { name: 'Change your Guide' });
    // the head is decorative: the button's name says what it does
    expect(button.querySelector('svg rect')).not.toBeNull();
    await userEvent.click(button);
    expect(
      screen.getByRole('dialog', { name: 'Design your Guide' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('is there from the first visit, with the Guide made at random', () => {
    renderWithGuide();
    expect(
      screen.getByRole('button', { name: 'Change your Guide' }),
    ).toBeInTheDocument();
  });
});
