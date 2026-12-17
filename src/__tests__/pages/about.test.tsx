import { render, screen } from '@testing-library/react';
import { GAMES, SIMULATIONS, SITE } from '~/constants';
import About from '~/pages/about';

describe('About page', () => {
  it('has its own heading', () => {
    render(<About />);
    expect(
      screen.getByRole('heading', { name: 'About ChemEd' }),
    ).toBeInTheDocument();
  });

  it('links to every built simulation', () => {
    render(<About />);
    for (const { title, path, ready } of [...GAMES, ...SIMULATIONS])
      if (ready)
        expect(screen.getByRole('link', { name: title })).toHaveAttribute(
          'href',
          path,
        );
  });

  it('gives an email to get in touch', () => {
    render(<About />);
    expect(screen.getByRole('link', { name: SITE.contact })).toHaveAttribute(
      'href',
      `mailto:${SITE.contact}`,
    );
  });

  it('links to the privacy policy', () => {
    render(<About />);
    expect(
      screen.getByRole('link', { name: 'privacy policy' }),
    ).toHaveAttribute('href', '/privacy');
  });
});
