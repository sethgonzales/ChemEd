import { render, screen, within } from '@testing-library/react';
import { GAMES, SIMULATIONS, SITE } from '~/constants';
import Home from '~/pages/index';

jest.mock('~/utils/sounds', () => ({ useDoorSound: () => jest.fn() }));

describe('Home page', () => {
  // the site's summary is for search engines, in the head (page-head.tsx)
  it('shows only the doors, not the search summary', () => {
    render(<Home />);
    expect(screen.queryByText(SITE.summary)).toBeNull();
  });

  it('puts the featured simulations first, apart from the rest', () => {
    render(<Home />);
    const games = screen.getByRole('region', { name: 'Featured simulations' });
    const sims = screen.getByRole('region', { name: 'Simulations' });
    expect(
      games.compareDocumentPosition(sims) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    for (const { title, ready } of GAMES)
      expect(
        within(games).getByRole(ready ? 'link' : 'button', {
          name: ready ? title : `${title} (coming soon)`,
        }),
      ).toBeInTheDocument();
    expect(
      within(sims).queryByRole('link', { name: 'Dungeon Quest' }),
    ).toBeNull();
  });

  it('opens Balloon Riser’s door now it’s built', () => {
    render(<Home />);
    expect(screen.getByRole('link', { name: 'Balloon Riser' })).toHaveAttribute(
      'href',
      '/balloon-riser',
    );
  });

  it('opens Tug of Bonds’ door', () => {
    render(<Home />);
    expect(screen.getByRole('link', { name: 'Tug of Bonds' })).toHaveAttribute(
      'href',
      '/tug-of-bonds',
    );
  });

  it('shows a card for every simulation', () => {
    render(<Home />);
    for (const { title, ready } of SIMULATIONS) {
      const name = ready ? title : `${title} (coming soon)`;
      expect(
        screen.getByRole(ready ? 'link' : 'button', { name }),
      ).toBeInTheDocument();
    }
  });

  it('navigates to the simulation page when a card is clicked', () => {
    render(<Home />);
    expect(
      screen.getByRole('link', { name: 'Periodic Table' }),
    ).toHaveAttribute('href', '/periodic-table');
  });

  // sealed doors are covered in card.test.tsx
  it('opens the Titrations door now it’s built', () => {
    render(<Home />);
    expect(screen.getByRole('link', { name: 'Titrations' })).toHaveAttribute(
      'href',
      '/titrations',
    );
  });

  it('opens the Dungeon Quest behind its own door', () => {
    render(<Home />);
    expect(screen.getByRole('link', { name: 'Dungeon Quest' })).toHaveAttribute(
      'href',
      '/dungeon-quest',
    );
  });

  it('opens Reaction Balancing behind its own door', () => {
    render(<Home />);
    expect(
      screen.getByRole('link', { name: 'Reaction Balancing' }),
    ).toHaveAttribute('href', '/reaction-balancing');
  });

  it('opens the Electrochemistry door now it’s built', () => {
    render(<Home />);
    expect(
      screen.getByRole('link', { name: 'Electrochemistry' }),
    ).toHaveAttribute('href', '/electrochemistry');
  });

  it('opens the Chemical Reactions door now it’s built', () => {
    render(<Home />);
    expect(
      screen.getByRole('link', { name: 'Chemical Reactions' }),
    ).toHaveAttribute('href', '/chemical-reactions');
  });
});
