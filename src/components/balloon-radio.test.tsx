import { render, screen, within } from '@testing-library/react';
import BalloonRadio from './balloon-radio';

describe('BalloonRadio', () => {
  it('shows the student’s Guide in its flying outfit, saying its piece', () => {
    render(<BalloonRadio>Next stop: Red Mesa.</BalloonRadio>);
    const radio = screen.getByRole('region', { name: 'Your Guide' });
    expect(
      within(radio).getByRole('img', {
        name: 'Your Guide, in flying goggles and a scarf',
      }),
    ).toBeInTheDocument();
    expect(within(radio).getByText('Next stop: Red Mesa.')).toBeInTheDocument();
  });

  it('talks in the game’s pixel font, so the stylized-text setting reaches it', () => {
    render(<BalloonRadio>Next stop: Red Mesa.</BalloonRadio>);
    // font-pixel turns plain when the student picks the readable font
    expect(screen.getByText('Next stop: Red Mesa.')).toHaveClass('font-pixel');
    // a weight up from the body text, so the pixels read clearly
    expect(screen.getByText('Next stop: Red Mesa.')).toHaveClass('font-medium');
    // a size up from the small print, for reading while flying
    expect(screen.getByText('Next stop: Red Mesa.')).toHaveClass('text-base');
  });

  it('takes any rider, for a student’s avatar later', () => {
    render(
      <BalloonRadio
        rider={{
          name: 'Sam',
          rows: () => Array(30).fill('.'.repeat(20)),
          palette: {},
        }}
      >
        Hi
      </BalloonRadio>,
    );
    expect(screen.getByRole('region', { name: 'Sam' })).toBeInTheDocument();
  });
});
