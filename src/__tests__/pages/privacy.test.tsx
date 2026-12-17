import { render, screen } from '@testing-library/react';
import { SITE } from '~/constants';
import Privacy from '~/pages/privacy';

describe('Privacy page', () => {
  it('has its own heading', () => {
    render(<Privacy />);
    expect(
      screen.getByRole('heading', { name: 'Privacy Policy' }),
    ).toBeInTheDocument();
  });

  it('links to Google’s own policy and its opt-out, for the analytics', () => {
    render(<Privacy />);
    expect(
      screen.getByRole('link', { name: 'Google’s Privacy Policy' }),
    ).toHaveAttribute('href', 'https://policies.google.com/privacy');
    expect(
      screen.getByRole('link', { name: 'Google Analytics opt-out add-on' }),
    ).toHaveAttribute('href', 'https://tools.google.com/dlpage/gaoptout');
  });

  it('gives an email for questions', () => {
    render(<Privacy />);
    expect(screen.getByRole('link', { name: SITE.contact })).toHaveAttribute(
      'href',
      `mailto:${SITE.contact}`,
    );
  });
});
