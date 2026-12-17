import { extractCopy } from './copy';

const texts = (code: string) => extractCopy(code).map((c) => c.text);

describe('reading the copy out of a component', () => {
  it('reads JSX text as one line, with placeholders for values', () => {
    expect(
      texts('const a = <p>Room {room + 1} of\n  {chamber.rooms}</p>;'),
    ).toEqual(['Room {room} of {rooms}']);
  });

  it('keeps inline elements in their sentence', () => {
    expect(
      texts('const a = <p>Go to <a href="/x">Reaction Balancing</a>.</p>;'),
    ).toEqual(['Go to Reaction Balancing.']);
  });

  it('reads template strings, with both sides of a small choice', () => {
    expect(
      texts("const a = `${streak} coin${n === 1 ? '' : 's'} in a row!`;"),
    ).toEqual(['{streak} coin(s) in a row!']);
    expect(
      texts("const a = `Then ${c < 0 ? 'add' : 'take away'} the charge.`;"),
    ).toEqual(['Then (add / take away) the charge.']);
  });

  it('marks accessible names and labels apart from text', () => {
    expect(
      extractCopy(
        'const a = <Stage label="Voltaic cell"><p>Open circuit.</p></Stage>;',
      ),
    ).toEqual([
      { kind: 'label', text: 'Voltaic cell' },
      { kind: 'text', text: 'Open circuit.' },
    ]);
  });

  it('reads both branches of a choice in JSX', () => {
    expect(
      texts("const a = <Button>{last ? 'Finish' : 'Next leg'}</Button>;"),
    ).toEqual(['Finish', 'Next leg']);
  });

  it('reads names and sentences in plain data', () => {
    expect(
      texts("const A = { id: 'x', name: 'Classic', said: 'Respect, bro.' };"),
    ).toEqual(['Classic', 'Respect, bro.']);
  });

  it('leaves out class names, imports, types, ids and drawing paths', () => {
    expect(
      texts(`
        import a from 'some module here';
        type T = 'A type name';
        const c = cn('flex Items-center gap-2', on && 'Bg-white p-2');
        const b = <i className="Flex gap-2" d="M1 1 L2 2" id="An id" />;
        const u = data['Some key'];
      `),
    ).toEqual([]);
  });

  it('lists a repeated line once', () => {
    expect(texts('const a = <><b>Reset</b><b>Reset</b></>;')).toEqual([
      'Reset',
    ]);
  });

  it('reads a plain .ts file’s generics as types, not JSX', () => {
    const code =
      "const pick = <T>(xs: T[]) => xs[0];\nconst a = 'Nice work, bro.';";
    expect(extractCopy(code, 'lines.ts').map((c) => c.text)).toEqual([
      'Nice work, bro.',
    ]);
  });

  it('joins a sentence built with +', () => {
    expect(
      texts(
        "const a = `Cell: ${left}` + (on ? ', connected. ' : ', open. ') + 'No current flows.';",
      ),
    ).toEqual(['Cell: {left}(, connected. / , open. )No current flows.']);
  });

  it('keeps a sentence with a semicolon', () => {
    expect(texts("const a = 'Nothing reacts; ions drift.';")).toEqual([
      'Nothing reacts; ions drift.',
    ]);
  });

  it('leaves out media queries and errors only a developer sees', () => {
    expect(
      texts(
        "const a = useMedia('(prefers-reduced-motion: reduce)'); throw new Error('No such atom');",
      ),
    ).toEqual([]);
  });

  it('keeps thrown errors when asked, for a page that shows them', () => {
    const code = "throw new Error('Each side needs at least one formula.');";
    expect(extractCopy(code, 'a.ts', { errors: true })).toEqual([
      { kind: 'text', text: 'Each side needs at least one formula.' },
    ]);
  });

  it('reads every line of a lookup picked from on the spot', () => {
    expect(
      texts(
        "const a = { right: `Right: ${name}.`, wrong: 'Not quite there.' }[verdict];",
      ),
    ).toEqual(['Right: {name}.', 'Not quite there.']);
  });

  it('reads equations with values in them', () => {
    expect(
      texts(
        'const a = `${NAMES[t]}: ΔEN = ${x} − ${y}`; const b = `n = ${v} mol`;',
      ),
    ).toEqual(['{names}: ΔEN = {x} − {y}', 'n = {v} mol']);
  });

  it('reads one-word labels in a lookup', () => {
    expect(texts("const A = { ionic: 'Ionic', on: 'flex' };")).toEqual([
      'Ionic',
    ]);
  });
});
