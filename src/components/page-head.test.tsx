import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { pageMeta } from '~/utils/seo';
import PageHead from './page-head';

// next/head needs Next's own render; its tags go straight to React here
jest.mock('next/head', () => ({
  __esModule: true,
  default: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

// head tags have no roles to query by, and React 19 lifts them into <head>
const tag = (selector: string) => document.head.querySelector(selector);

describe('PageHead', () => {
  it('gives a page its title, summary and canonical address on chem-ed.com', () => {
    const meta = pageMeta('/titrations');
    render(<PageHead path="/titrations" />);
    expect(tag('title')).toHaveTextContent(meta.title);
    expect(tag('meta[name="description"]')).toHaveAttribute(
      'content',
      meta.description,
    );
    expect(tag('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://chem-ed.com/titrations',
    );
  });

  it('gives links shared in chats and classrooms the same title and summary', () => {
    const meta = pageMeta('/dungeon-quest');
    render(<PageHead path="/dungeon-quest" />);
    expect(tag('meta[property="og:title"]')).toHaveAttribute(
      'content',
      meta.title,
    );
    expect(tag('meta[property="og:description"]')).toHaveAttribute(
      'content',
      meta.description,
    );
    expect(tag('meta[property="og:url"]')).toHaveAttribute('content', meta.url);
    expect(tag('meta[property="og:site_name"]')).toHaveAttribute(
      'content',
      'ChemEd',
    );
  });

  it('leaves out the canonical address on a page it doesn’t know', () => {
    render(<PageHead path="/404" />);
    expect(tag('title')).toHaveTextContent(pageMeta('/404').title);
    expect(tag('link[rel="canonical"]')).toBeNull();
    expect(tag('meta[property="og:url"]')).toBeNull();
  });
});
