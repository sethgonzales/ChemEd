// Small helpers for writing the guide's HTML.

export const esc = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export type Cell = string | { html: string };
const cell = (c: Cell) => (typeof c === 'string' ? esc(c) : c.html);

export const p = (text: Cell, className = '') =>
  `<p${className && ` class="${className}"`}>${cell(text)}</p>`;

export const h = (level: 2 | 3 | 4 | 5, text: string, id = '') =>
  `<h${level}${id && ` id="${id}"`}>${esc(text)}</h${level}>`;

export const list = (items: Cell[]) =>
  items.length
    ? `<ul>${items.map((i) => `<li>${cell(i)}</li>`).join('')}</ul>`
    : '';

interface TableOptions {
  widths?: number[]; // percentages
  attr?: string; // marks each row
}

/** What a set of questions share, and what's left of each */
export function template(prompts: string[]) {
  const [first] = prompts;
  if (prompts.every((q) => q === first))
    return { shared: first, parts: prompts.map(() => '') };
  let start = 0;
  while (prompts.every((q) => q[start] === first[start])) start++;
  // back to the start of the word
  start = first.lastIndexOf(' ', start - 1) + 1;
  const ends = prompts.map((q) => q.slice(start));
  let end = 0;
  while (
    ends.every(
      (q) => end < q.length - 1 && q.at(-1 - end) === ends[0].at(-1 - end),
    )
  )
    end++;
  // and on to the end of it
  const tail = first.slice(first.length - end);
  end = tail.length - Math.max(0, tail.search(/[^\p{L}\p{N}]/u));
  return {
    shared: `${first.slice(0, start)}…${first.slice(first.length - end)}`,
    parts: ends.map((q) => q.slice(0, q.length - end)),
  };
}

/** Short answers in columns: what's asked about, then the answer */
export const answers = (
  rows: [asked: string, answer: string, note?: string][],
) =>
  `<ul class="answers">${rows
    .map(
      ([asked, answer, note]) =>
        `<li>${esc(asked)}: <b>${esc(answer)}</b>${note ? ` <span class="shown">(${esc(note)})</span>` : ''}</li>`,
    )
    .join('')}</ul>`;

/** A table of questions, answers, controls or lines */
export function table(
  head: string[],
  rows: Cell[][],
  { widths = [], attr = '' }: TableOptions = {},
): string {
  if (!rows.length) return '';
  const cols = head
    .map((_, i) => `<col${widths[i] ? ` style="width:${widths[i]}%"` : ''}>`)
    .join('');
  const ths = head.map((t) => `<th>${esc(t)}</th>`).join('');
  const trs = rows
    .map(
      (r) =>
        `<tr${attr && ` ${attr}`}>${r.map((c) => `<td>${cell(c)}</td>`).join('')}</tr>`,
    )
    .join('');
  return `<table><colgroup>${cols}</colgroup><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`;
}

/** Lines of dialogue: when each is said, and the words */
export const said = (rows: [when: string, ...lines: string[]][]) =>
  table(
    ['When', 'What’s said'],
    rows.map(([when, ...lines]) => [
      when,
      { html: lines.map((l) => `<div class="line">${esc(l)}</div>`).join('') },
    ]),
    { widths: [28, 72] },
  );
