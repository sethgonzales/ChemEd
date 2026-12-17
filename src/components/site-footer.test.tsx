import { render, screen, within } from '@testing-library/react';
import SiteFooter from './site-footer';

describe('SiteFooter', () => {
  it('links to About and the privacy policy', () => {
    render(<SiteFooter />);
    const nav = within(screen.getByRole('contentinfo'));
    expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute(
      'href',
      '/about',
    );
    expect(nav.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
  });
});
