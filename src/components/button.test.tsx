import { render, screen } from '@testing-library/react';
import Button from './button';

describe('Button', () => {
  it('fills the main action with the accent, without calling it pressed', () => {
    render(<Button main>Go!</Button>);
    const go = screen.getByRole('button', { name: 'Go!' });
    expect(go).toHaveClass('bg-secondary-500');
    expect(go).not.toHaveAttribute('aria-pressed');
  });

  it('can show a pressed button with just an accent outline, not a fill', () => {
    render(
      <Button pressed outline>
        Ionic
      </Button>,
    );
    const ionic = screen.getByRole('button', { name: 'Ionic' });
    expect(ionic).toHaveAttribute('aria-pressed', 'true');
    expect(ionic).not.toHaveClass('bg-secondary-500');
    expect(ionic).toHaveClass('ring-inset', 'ring-secondary-500');
  });

  it('fills a pressed button by default', () => {
    render(<Button pressed>Ionic</Button>);
    expect(screen.getByRole('button', { name: 'Ionic' })).toHaveClass(
      'bg-secondary-500',
    );
  });
});
