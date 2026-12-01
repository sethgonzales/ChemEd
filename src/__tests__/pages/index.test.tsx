import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GAMES, SIMULATIONS } from '~/constants';
import Home from '~/pages/index';

const push = jest.fn();
jest.mock('next/router', () => ({ useRouter: () => ({ push }) }));
jest.mock('~/utils/sounds', () => ({ useDoorSound: () => jest.fn() }));

beforeEach(() => push.mockClear());

describe('Home page', () => {
  it('puts the games first, apart from the simulations', () => {
    render(<Home />);
    const games = screen.getByRole('region', { name: 'Games' });
    const sims = screen.getByRole('region', { name: 'Simulations' });
    expect(
      games.compareDocumentPosition(sims) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    for (const { title, ready } of GAMES)
      expect(
        within(games).getByRole('button', {
          name: ready ? title : `${title} (coming soon)`,
        }),
      ).toBeInTheDocument();
    expect(
      within(sims).queryByRole('button', { name: 'Dungeon Quest' }),
    ).toBeNull();
  });

  it('opens Balloon Riser’s door now it’s built', async () => {
    render(<Home />);
    await userEvent.click(
      screen.getByRole('button', { name: 'Balloon Riser' }),
    );
    expect(push).toHaveBeenCalledWith('/balloon-riser');
  });

  it('opens Tug of Bonds’ door', async () => {
    render(<Home />);
    await userEvent.click(screen.getByRole('button', { name: 'Tug of Bonds' }));
    expect(push).toHaveBeenCalledWith('/tug-of-bonds');
  });

  it('shows a card for every simulation', () => {
    render(<Home />);
    for (const { title, ready } of SIMULATIONS) {
      const name = ready ? title : `${title} (coming soon)`;
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
  });

  it('navigates to the simulation page when a card is clicked', async () => {
    render(<Home />);
    await userEvent.click(
      screen.getByRole('button', { name: 'Periodic Table' }),
    );
    expect(push).toHaveBeenCalledWith('/periodic-table');
  });

  // sealed doors are covered in card.test.tsx
  it('opens the Titrations door now it’s built', async () => {
    render(<Home />);
    await userEvent.click(screen.getByRole('button', { name: 'Titrations' }));
    expect(push).toHaveBeenCalledWith('/titrations');
  });

  it('opens the Dungeon Quest behind its own door', async () => {
    render(<Home />);
    await userEvent.click(
      screen.getByRole('button', { name: 'Dungeon Quest' }),
    );
    expect(push).toHaveBeenCalledWith('/dungeon-quest');
  });

  it('opens Reaction Balancing behind its own door', async () => {
    render(<Home />);
    await userEvent.click(
      screen.getByRole('button', { name: 'Reaction Balancing' }),
    );
    expect(push).toHaveBeenCalledWith('/reaction-balancing');
  });

  it('opens the Electrochemistry door now it’s built', async () => {
    render(<Home />);
    await userEvent.click(
      screen.getByRole('button', { name: 'Electrochemistry' }),
    );
    expect(push).toHaveBeenCalledWith('/electrochemistry');
  });

  it('opens the Chemical Reactions door now it’s built', async () => {
    render(<Home />);
    await userEvent.click(
      screen.getByRole('button', { name: 'Chemical Reactions' }),
    );
    expect(push).toHaveBeenCalledWith('/chemical-reactions');
  });
});
