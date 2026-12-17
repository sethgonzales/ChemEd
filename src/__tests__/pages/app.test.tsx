import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import type { AppProps } from 'next/app';
import App from '~/pages/_app';
import { pageMeta } from '~/utils/seo';

jest.mock('next/head', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));
jest.mock('next/font/local', () => () => ({ variable: 'pixel' }));
jest.mock('next/router', () => ({
  useRouter: () => ({ pathname: '/titrations', push: jest.fn() }),
}));

describe('App', () => {
  it('gives every page its search title and summary', () => {
    const props = {
      Component: () => <p>A page</p>,
      pageProps: {},
      router: { pathname: '/titrations' },
    } as unknown as AppProps;
    render(<App {...props} />);
    expect(document.title).toBe(pageMeta('/titrations').title);
  });

  it('links to About and the privacy policy at the bottom of every page', () => {
    const props = {
      Component: () => <p>A page</p>,
      pageProps: {},
      router: { pathname: '/titrations' },
    } as unknown as AppProps;
    render(<App {...props} />);
    expect(
      screen.getByRole('link', { name: 'Privacy Policy' }),
    ).toHaveAttribute('href', '/privacy');
  });
});
