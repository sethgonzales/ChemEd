import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Card from './card';

const mockDoorSound = jest.fn();
jest.mock('~/utils/sounds', () => ({ useDoorSound: () => mockDoorSound }));

beforeEach(() => mockDoorSound.mockClear());

const door = {
  title: 'Lewis Structures',
  color: '#3b82f6',
  art: 'lewis' as const,
};

describe('Card (a chamber door)', () => {
  it('draws its door art in the app’s 4px pixels, like everything else', () => {
    const { container } = render(
      <Card {...door} ready href="/lewis-structures" />,
    );
    const art = container.querySelector('svg[viewBox]')!;
    const [, , cols, rows] = art
      .getAttribute('viewBox')!
      .split(' ')
      .map(Number);
    expect(art).toHaveAttribute('width', String(cols * 4));
    expect(art).toHaveAttribute('height', String(rows * 4));
  });

  // a real link, so search engines can follow it to the page
  it('is a link to its page, and thuds open when clicked', async () => {
    render(<Card {...door} ready href="/lewis-structures" />);
    const link = screen.getByRole('link', { name: 'Lewis Structures' });
    expect(link).toHaveAttribute('href', '/lewis-structures');
    await userEvent.click(link);
    expect(mockDoorSound).toHaveBeenCalled();
  });

  it('shows the simulation’s art', () => {
    render(<Card {...door} ready href="/lewis-structures" />);
    expect(
      screen
        .getByRole('link', { name: 'Lewis Structures' })
        .querySelector('svg rect'),
    ).not.toBeNull();
  });

  it('is sealed, saying coming soon, when the simulation isn’t built', async () => {
    render(<Card {...door} ready={false} href="/lewis-structures" />);
    const sealed = screen.getByRole('button', {
      name: 'Lewis Structures (coming soon)',
    });
    expect(sealed).toHaveAttribute('aria-disabled', 'true');
    expect(sealed).toHaveTextContent('Coming soon');
    expect(screen.queryByRole('link')).toBeNull();
    await userEvent.click(sealed);
    expect(mockDoorSound).not.toHaveBeenCalled();
  });
});
