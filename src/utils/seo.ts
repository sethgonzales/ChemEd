import { GAMES, INFO_PAGES, SIMULATIONS, SITE } from '~/constants';

const PAGES = [...GAMES, ...SIMULATIONS, ...INFO_PAGES];

type Meta = {
  title: string;
  description: string;
  url?: string; // its one true address, for the canonical link
};

/** The title, summary and address search results show for a page */
export function pageMeta(path: string): Meta {
  if (path === '/')
    return {
      title: SITE.title,
      description: SITE.summary,
      url: `${SITE.url}/`,
    };
  const page = PAGES.find((p) => p.path === path);
  if (!page) return { title: SITE.title, description: SITE.summary };
  return {
    title: `${page.searchTitle} | ${SITE.name}`,
    description: page.summary,
    url: `${SITE.url}${page.path}`,
  };
}

/** Every page Google should index (written to out/ at build time) */
export function sitemapXml() {
  const urls = [
    `${SITE.url}/`,
    ...PAGES.filter((p) => !('ready' in p) || p.ready).map(
      (p) => `${SITE.url}${p.path}`,
    ),
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((url) => `  <url><loc>${url}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
}

export function robotsTxt() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`;
}
