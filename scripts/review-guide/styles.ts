// The guide's print styles. The Lewis drawings are the app's own, so the few
// Tailwind classes they use are written out here.

export const STYLES = `
@page {
  size: Letter; margin: 16mm 14mm;
  @bottom-left { content: 'The ChemEd guide'; font: 8pt sans-serif; color: #7a7a86; }
  @bottom-right { content: counter(page); font: 8pt sans-serif; color: #7a7a86; }
}
* { box-sizing: border-box; }
body { font: 9.5pt/1.4 -apple-system, 'Helvetica Neue', Arial, sans-serif; color: #1c1c22; margin: 0; }
h1 { font-size: 30pt; margin: 0 0 4pt; }
h2 { font-size: 21pt; margin: 0 0 6pt; padding-bottom: 4pt; border-bottom: 3px solid #65a30d; }
h3 { font-size: 14pt; margin: 18pt 0 4pt; color: #3f6212; }
h4 { font-size: 11.5pt; margin: 14pt 0 3pt; }
h5 { font-size: 9.5pt; margin: 10pt 0 3pt; color: #44444f; }
h2, h3, h4, h5 { break-after: avoid; line-height: 1.2; }
p { margin: 0 0 5pt; }
.lead { font-size: 12pt; color: #44444f; }
.page { break-before: page; }
a { color: #3f6212; text-decoration: none; overflow-wrap: anywhere; }
ul { margin: 0 0 6pt; padding-left: 14pt; }
li { margin: 0 0 1.5pt; }
.contents { list-style: none; padding: 0; }
.contents b { display: inline-block; min-width: 130pt; }
table { width: 100%; border-collapse: collapse; margin: 3pt 0 8pt; table-layout: fixed; font-size: 8.5pt; }
th { text-align: left; background: #ecefe6; }
th, td { padding: 2.5pt 5pt; border-bottom: 0.5pt solid #d4d4dc; vertical-align: top; overflow-wrap: break-word; }
tr, figure, .worked { break-inside: avoid; }
thead { display: table-header-group; }
.answers { columns: 3; column-gap: 14pt; list-style: none; padding: 0; font-size: 8.5pt; }
.answers li { break-inside: avoid; }
.sub { display: block; margin-top: 8pt; font-size: 11pt; color: #3f6212; }
p:has(.sub) { break-after: avoid; }
.line + .line { margin-top: 3pt; }
.shown { color: #5b5b66; font-size: 8pt; }
.copy { font-size: 8.5pt; }
.file { color: #7a7a86; font: 7.5pt ui-monospace, Menlo, monospace; margin-bottom: 2pt; break-after: avoid; }
.molecules { display: flex; flex-wrap: wrap; gap: 6pt; align-items: flex-start; }
figure { margin: 0; padding: 5pt; border: 0.5pt solid #d4d4dc; max-width: 100%; }
figure > div { display: flex; flex-wrap: wrap; }
figure p { margin: 2pt 0; }
figure .note { max-width: 330pt; color: #5b5b66; }
.lewis { display: block; zoom: 0.55; }
.lewis svg { display: block; overflow: visible; }
.lewis .hit { fill: transparent; stroke: transparent; }
.lewis .fill-white { fill: white; }
.lewis .fill-current { fill: currentColor; }
.lewis .text-base { font-size: 16px; }
.lewis .text-\\[11px\\] { font-size: 11px; }
.lewis .text-\\[9px\\] { font-size: 9px; }
.lewis .text-xs { font-size: 12px; }
.lewis .font-semibold { font-weight: 600; }
.lewis .text-rose-600 { color: #e11d48; }
`;
