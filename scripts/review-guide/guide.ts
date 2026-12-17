// The whole ChemEd guide as one HTML document, ready to print to PDF.

import { SOURCES } from '~/constants/sources';
import { copyOf } from './files';
import { esc, h, list, p, table } from './html';
import { SECTIONS, type Section } from './sections';
import { STYLES } from './styles';

const slug = (text: string) => text.toLowerCase().replace(/[^a-z]+/g, '-');

/** Everything else on screen, by where it appears */
const textOf = (s: Section) =>
  s.files
    .map(({ file, title }) => {
      const copy = copyOf(file);
      const of = (kind: 'text' | 'label') =>
        copy.filter((c) => c.kind === kind).map((c) => c.text);
      if (!copy.length) return '';
      const labels = of('label');
      return (
        h(5, title) +
        p(`src/${file}`, 'file') +
        list(of('text')) +
        (labels.length
          ? p({
              html: `<b>Names and labels:</b> ${labels.map(esc).join(' · ')}`,
            })
          : '')
      );
    })
    .join('');

const section = (s: Section) => {
  const id = slug(s.title);
  return `<section class="page">${h(2, s.title, id)}${s.about
    .map((t) => p(t))
    .join('')}${h(3, 'Controls', `${id}-controls`)}${s.controls
    .map(
      (g) =>
        (s.controls.length > 1 ? h(5, g.title) : '') +
        table(
          ['Control', 'What it does'],
          g.items.map((c) => [{ html: `<b>${esc(c.name)}</b>` }, c.does]),
          { widths: [28, 72] },
        ),
    )
    .join('')}${
    s.answers
      ? h(3, 'Questions and answers', `${id}-answers`) + s.answers()
      : ''
  }${h(3, 'Dialogue', `${id}-dialogue`)}${s.dialogue()}${h(
    3,
    'All the text on screen',
    `${id}-text`,
  )}<div class="copy">${textOf(s)}</div></section>`;
};

const contents = () =>
  [...new Set(SECTIONS.map((s) => s.part))]
    .map(
      (part) =>
        `<h4>${part}</h4><ul class="contents">${SECTIONS.filter(
          (s) => s.part === part,
        )
          .map((s) => {
            const id = slug(s.title);
            const link = (to: string, text: string) =>
              `<a href="#${id}${to}">${esc(text)}</a>`;
            return `<li><b>${link('', s.title)}</b> ${[
              link('-controls', 'Controls'),
              ...(s.answers ? [link('-answers', 'Questions and answers')] : []),
              link('-dialogue', 'Dialogue'),
              link('-text', 'Text'),
            ].join(' · ')}</li>`;
          })
          .join('')}</ul>`,
    )
    .join('');

const cover = () =>
  `<section><h1>The ChemEd guide</h1>${p(
    'Every page, control, question, answer and line of dialogue in ChemEd, in one place.',
    'lead',
  )}${contents()}<ul class="contents"><li><b><a href="#sources">Sources</a></b></li></ul>${h(
    4,
    'How to read it',
  )}${list([
    'Each part of the app has the same four sections: its controls, its questions with their answers, its dialogue, and all its text.',
    'Answers are worked out by the app’s own code, so they’re what it marks as right.',
    'Words in {braces} stand for something the app fills in, like {element}. Where a line has two versions, both are shown: (add / take away).',
    'Where a question’s numbers are made up fresh each time, there are examples and the method instead of a full list.',
    'This file is generated. To change its words, change the app, then run npm run guide.',
  ])}</section>`;

const sources = () =>
  `<section class="page">${h(2, 'Sources', 'sources')}${p(
    'Every source the app cites, and what it takes from each.',
  )}${table(
    ['What it backs', 'Source'],
    Object.values(SOURCES).map((s) => [
      s.topic,
      {
        html: `${esc(`${s.author} (${s.year}). `)}<cite>${esc(s.title)}</cite>. ${esc(s.publisher)}. <a href="${esc(s.url)}">${esc(s.url)}</a>${s.accessed ? `, accessed ${s.accessed}` : ''}`,
      },
    ]),
    { widths: [42, 58] },
  )}</section>`;

export const guideHtml = () =>
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>The ChemEd guide</title><style>${STYLES}</style></head><body>${cover()}${SECTIONS.map(
    section,
  ).join('')}${sources()}</body></html>`;
