// Writes the ChemEd guide to docs/guide/chemed-guide.pdf: npm run guide
// Prints with Chrome; set CHROME to its path if it isn't in the usual place.

import { execFileSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { createJiti } from 'jiti';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const pdf = join(root, 'docs/guide/chemed-guide.pdf');
const chrome =
  process.env.CHROME ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
if (!existsSync(chrome))
  throw new Error(`No Chrome at ${chrome}. Set CHROME to its path.`);

process.chdir(root);
// runs the app's own TypeScript, so the guide uses the same data and rules
const jiti = createJiti(import.meta.url, {
  alias: { '~': join(root, 'src') },
  jsx: { runtime: 'automatic' },
});
const { guideHtml } = await jiti.import('./guide.ts');

const work = mkdtempSync(join(tmpdir(), 'chemed-guide-'));
try {
  const page = join(work, 'guide.html');
  writeFileSync(page, guideHtml());
  mkdirSync(dirname(pdf), { recursive: true });
  execFileSync(
    chrome,
    [
      '--headless',
      '--disable-gpu',
      `--user-data-dir=${join(work, 'profile')}`,
      '--no-pdf-header-footer',
      '--generate-pdf-document-outline',
      `--print-to-pdf=${pdf}`,
      pathToFileURL(page).href,
    ],
    { stdio: 'ignore', timeout: 180000 },
  );
  console.log(`Wrote ${pdf}`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
