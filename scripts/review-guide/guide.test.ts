/** @jest-environment node */
import { GAMES, SIMULATIONS } from '~/constants';
import { BROS } from '~/constants/bros';
import { COUPLES } from '~/constants/electrochemistry';
import { GENERAL_TIPS, PAGE_TIPS } from '~/constants/guide-tips';
import { MOLECULES } from '~/constants/molecules';
import { CHAMBERS } from '~/constants/quest-chambers';
import { REACTIONS } from '~/constants/reactions';
import { SOURCES } from '~/constants/sources';
import {
  DRAW_LINES,
  FLUORINE_WINS,
  IONIC_LINES,
  POLAR_LINES,
} from '~/constants/tug-lines';
import { LEVELS } from '~/utils/balloon-game';
import { PREDICT_POOL, predict } from '~/utils/predict';
import { cleanPair } from '~/utils/tug-of-bonds';
import { guideHtml } from './guide';
import { esc } from './html';
import { copyOf, IN_TABLES, sourceFiles } from './files';
import { SECTIONS } from './sections';

const html = guideHtml();
const missing = (lines: string[]) =>
  lines.filter((l) => !html.includes(esc(l)));

describe('the ChemEd guide', () => {
  it('has a section for every simulation and game', () => {
    const titles = SECTIONS.map((s) => s.title);
    for (const { title } of [...SIMULATIONS, ...GAMES])
      expect(titles).toContain(title);
  });

  it('gives every source file with words in it a place', () => {
    const placed = [
      ...SECTIONS.flatMap((s) => s.files.map((f) => f.file)),
      ...Object.keys(IN_TABLES),
    ];
    const worded = sourceFiles().filter((f) => copyOf(f).length);
    expect(worded.filter((f) => !placed.includes(f))).toEqual([]);
    expect(placed.filter((f, i) => placed.indexOf(f) !== i)).toEqual([]);
    expect(placed.filter((f) => !sourceFiles().includes(f))).toEqual([]);
  });

  it('only describes controls the app has', () => {
    for (const s of SECTIONS) {
      const words = s.files.flatMap((f) => copyOf(f.file).map((c) => c.text));
      for (const c of s.controls.flatMap((g) => g.items))
        expect({
          section: s.title,
          control: c.name,
          found: words.some((w) => w.includes(c.find ?? c.name)),
        }).toEqual({ section: s.title, control: c.name, found: true });
    }
  });

  it('prints every line on screen', () => {
    for (const s of SECTIONS)
      for (const f of s.files)
        expect({
          file: f.file,
          missing: missing(copyOf(f.file).map((c) => c.text)),
        }).toEqual({ file: f.file, missing: [] });
  });

  it('prints everything the Guide and the bros say', () => {
    expect(
      missing([
        ...Object.values(PAGE_TIPS).flat(),
        ...GENERAL_TIPS,
        ...DRAW_LINES.flatMap((l) => [l.left, l.right]),
        ...[...POLAR_LINES, ...IONIC_LINES].flatMap((l) => [
          l.winner,
          l.loser,
          ...(l.after ? [l.after] : []),
        ]),
        ...FLUORINE_WINS,
      ]),
    ).toEqual([]);
  });

  it('prints every chamber’s story, doors and villain', () => {
    expect(
      missing(
        CHAMBERS.flatMap((c) => [
          c.villain.name,
          ...c.story,
          ...c.doors.flatMap((d) => [d.name, d.story]),
        ]),
      ),
    ).toEqual([]);
  });

  it('answers every problem the simulations set', () => {
    expect(missing(REACTIONS.map((r) => r.name))).toEqual([]);
    expect(missing(MOLECULES.map((m) => m.name))).toEqual([]);
    expect(missing(COUPLES.map((c) => c.metal))).toEqual([]);
    expect(
      missing(
        PREDICT_POOL.map(predict).flatMap((p) =>
          p.products ? [p.equation, p.netIonic] : [p.reason],
        ),
      ),
    ).toEqual([]);
  });

  it('answers every match Tug of Bonds offers, and flies every balloon level', () => {
    const matches = BROS.flatMap((a, i) =>
      BROS.slice(i).filter((b) => cleanPair(a.symbol, b.symbol)),
    );
    expect(html.match(/data-match/g)).toHaveLength(matches.length);
    expect(missing(LEVELS.map((l) => l.title))).toEqual([]);
  });

  it('lists every source', () => {
    expect(missing(Object.values(SOURCES).map((s) => s.url))).toEqual([]);
  });

  it('leaves no gaps where a value should be', () => {
    expect(html).not.toMatch(/undefined|\bNaN\b|\[object/);
  });
});
