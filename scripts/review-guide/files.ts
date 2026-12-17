// The app's source files, and those whose words reach the guide some other way.

import { readdirSync, readFileSync } from 'fs';
import { basename, join } from 'path';
import { extractCopy, type Copy } from './copy';

const SRC = join(process.cwd(), 'src');

const walk = (dir: string): string[] =>
  readdirSync(join(SRC, dir), { withFileTypes: true }).flatMap((e) => {
    const path = dir ? `${dir}/${e.name}` : e.name;
    return e.isDirectory() ? walk(path) : [path];
  });

/** Every source file that isn't a test, as a path under src/ */
export const sourceFiles = () =>
  walk('')
    .filter((f) => /\.tsx?$/.test(f))
    .filter((f) => !/\.test\.|__tests__|\.d\.ts$/.test(f))
    .sort();

// the page shows what its parser throws
const SHOWS_ERRORS = ['utils/reactions.ts'];

const cache = new Map<string, Copy[]>();
/** The words in a source file */
export function copyOf(file: string): Copy[] {
  if (!cache.has(file))
    cache.set(
      file,
      extractCopy(readFileSync(join(SRC, file), 'utf8'), basename(file), {
        errors: SHOWS_ERRORS.includes(file),
      }),
    );
  return cache.get(file)!;
}

/** Files with words that aren't listed as on-screen text, and why */
export const IN_TABLES: Record<string, string> = {
  'constants/balloon-world.ts': 'platforms, named in each flight',
  'constants/electrochemistry.ts': 'the reduction potentials',
  'constants/elements.ts': 'the elements, in the configuration key',
  'constants/guide-parts.ts': 'the designer’s options, listed in full',
  'constants/guide-tips.ts': 'the Guide’s tips, listed page by page',
  'constants/index.ts': 'the home page’s doors, listed in full',
  'constants/molecules.ts': 'the Lewis key',
  'constants/quest-chambers.ts': 'each chamber’s story and doors',
  'constants/reactions.ts': 'the balancing key',
  'constants/sources.ts': 'the source list',
  'constants/substances.ts': 'the substances table',
  'constants/titrations.ts': 'the analyte and indicator tables',
  'constants/tug-lines.ts': 'the bros’ lines',
  'constants/villains/alchemist.ts': 'a villain’s name',
  'constants/villains/djinn.ts': 'a villain’s name',
  'constants/villains/golem.ts': 'a villain’s name',
  'constants/villains/hydra.ts': 'a villain’s name',
  'constants/villains/lich.ts': 'a villain’s name',
  'constants/villains/slime.ts': 'a villain’s name',
  'constants/villains/sphinx.ts': 'a villain’s name',
  'constants/villains/weaver.ts': 'a villain’s name',
  'constants/villains/wraith.ts': 'a villain’s name',
  'constants/villains/wyrm.ts': 'a villain’s name',
  'styles/theme.ts': 'the themes, listed in full',
  // never on screen
  'components/page-head.tsx': 'tags for search engines',
  'pages/_document.tsx': 'page settings',
  'utils/beaker.ts': 'formulas it matches against',
  'utils/electrochemistry-lens.ts': 'ion symbols drawn in the close-up',
  'utils/music-player.ts': 'names of tunes',
  'utils/seo.ts': 'the sitemap and robots.txt',
};
