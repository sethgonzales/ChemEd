// Writes out/sitemap.xml and out/robots.txt after every build, from the app's
// own page list, so a new page is in the sitemap without anyone remembering.

import { writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import { createJiti } from 'jiti';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const jiti = createJiti(import.meta.url, {
  alias: { '~': join(root, 'src') },
});
const { robotsTxt, sitemapXml } = await jiti.import('../src/utils/seo.ts');

writeFileSync(join(root, 'out/sitemap.xml'), sitemapXml());
writeFileSync(join(root, 'out/robots.txt'), robotsTxt());
console.log('Wrote out/sitemap.xml and out/robots.txt');
