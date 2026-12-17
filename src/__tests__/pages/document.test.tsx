/**
 * @jest-environment node
 */
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Document from '~/pages/_document';

// next/document's parts need Next's own render; plain tags show what goes in the head
jest.mock('next/document', () => ({
  Html: ({ children }: { children: ReactNode }) => (
    <html lang="en">{children}</html>
  ),
  // a stand-in for next/document's Head, so a plain tag is the point here
  // eslint-disable-next-line @next/next/no-head-element
  Head: ({ children }: { children: ReactNode }) => <head>{children}</head>,
  Main: () => null,
  NextScript: () => null,
}));

describe('the page head', () => {
  it('gives the tab ChemEd’s icon, with the old one for browsers without SVG icons', () => {
    const html = renderToStaticMarkup(<Document />);
    expect(html).toContain(
      '<link rel="icon" href="/favicon.svg" type="image/svg+xml"/>',
    );
    expect(html).toContain(
      '<link rel="icon" href="/favicon.ico" sizes="any"/>',
    );
  });

  it('stops phones turning numbers into phone links, which breaks hydration', () => {
    // Safari on iPhone linked a citation's page range (2832–2838) before React
    // loaded, so the page no longer matched what React expected
    const html = renderToStaticMarkup(<Document />);
    expect(html).toContain(
      '<meta name="format-detection" content="telephone=no"/>',
    );
  });
});
