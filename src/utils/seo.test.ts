import { GAMES, INFO_PAGES, SIMULATIONS, SITE } from '~/constants';
import { pageMeta, robotsTxt, sitemapXml } from './seo';

const pages = [...GAMES, ...SIMULATIONS];
const all = [...pages, ...INFO_PAGES];

describe('pageMeta: what search results show for a page', () => {
  it('gives the home page the site’s own title, summary and address', () => {
    expect(pageMeta('/')).toEqual({
      title: SITE.title,
      description: SITE.summary,
      url: 'https://chem-ed.com/',
    });
  });

  // in the words people search for, which aren't always the door's name
  it('gives every game and simulation its own title, ending with ChemEd', () => {
    for (const { path, searchTitle } of pages)
      expect(pageMeta(path).title).toBe(`${searchTitle} | ChemEd`);
    const titles = pages.map((p) => pageMeta(p.path).title);
    expect(new Set(titles).size).toBe(pages.length);
  });

  it('gives every page its own summary', () => {
    const summaries = ['/', ...all.map((p) => p.path)].map(
      (path) => pageMeta(path).description,
    );
    for (const summary of summaries) expect(summary).toBeTruthy();
    expect(new Set(summaries).size).toBe(summaries.length);
  });

  it('gives About and Privacy their own titles and addresses', () => {
    expect(pageMeta('/about')).toMatchObject({
      title: 'About ChemEd | ChemEd',
      url: 'https://chem-ed.com/about',
    });
    expect(pageMeta('/privacy').url).toBe('https://chem-ed.com/privacy');
  });

  it('points every page at its address on chem-ed.com, not the Firebase one', () => {
    expect(pageMeta('/titrations').url).toBe('https://chem-ed.com/titrations');
  });

  it('gives a page it doesn’t know the site’s title and no address', () => {
    const meta = pageMeta('/404');
    expect(meta.title).toBe(SITE.title);
    expect(meta.url).toBeUndefined();
  });
});

describe('sitemapXml', () => {
  it('lists the home page and every built page, and nothing else', () => {
    const xml = sitemapXml();
    const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(urls).toEqual([
      'https://chem-ed.com/',
      ...pages
        .filter((p) => p.ready)
        .map((p) => `https://chem-ed.com${p.path}`),
      'https://chem-ed.com/about',
      'https://chem-ed.com/privacy',
    ]);
    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>/);
    expect(xml).toContain(
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    );
  });
});

describe('robotsTxt', () => {
  it('lets every crawler in and tells them where the sitemap is', () => {
    const txt = robotsTxt();
    expect(txt).toContain('User-agent: *\nAllow: /');
    expect(txt).toContain('Sitemap: https://chem-ed.com/sitemap.xml');
  });
});
