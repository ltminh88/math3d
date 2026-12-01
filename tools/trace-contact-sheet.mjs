// Trace contact sheet (expansion Phase 3A): render all 52 trace glyphs as
// one standalone HTML page the reviewer opens in a browser to eyeball the
// shapes, the start dots and the stroke order. Run from the repo root:
//   node tools/trace-contact-sheet.mjs
// Node 24 type-strips the glyph modules, so no build step is needed.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TRACE_GLYPHS_LOWER } from '../src/english/content/trace-glyphs-lower.ts';
import { TRACE_GLYPHS_UPPER } from '../src/english/content/trace-glyphs-upper.ts';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const out = join(
  root,
  'plans/261130-1445-english-island-expansion/reports/trace-contact-sheet.html',
);

const lower = 'abcdefghijklmnopqrstuvwxyz'.split('');
const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const figure = (glyph) => {
  const strokes = glyph.strokes
    .map(
      (stroke, i) =>
        `<path d="${stroke.d}" fill="none" stroke="#94a3b8" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<circle cx="${stroke.start[0]}" cy="${stroke.start[1]}" r="8" fill="#22c55e" stroke="#fff" stroke-width="2"/>` +
        `<text x="${stroke.start[0]}" y="${stroke.start[1] + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">${i + 1}</text>`,
    )
    .join('\n      ');
  return `<figure class="glyph">
    <figcaption>${glyph.letter} · ${glyph.strokes.length} nét</figcaption>
    <svg viewBox="0 0 100 100" role="img" aria-label="Chữ ${glyph.letter}">
      ${strokes}
    </svg>
  </figure>`;
};

const section = (title, letters, map) =>
  `<h2>${title}</h2>\n  <div class="grid">\n    ${letters.map((letter) => figure(map[letter])).join('\n    ')}\n  </div>`;

const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<title>Bảng chữ tô — Phase 3A</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 24px; color: #1e293b; }
  h1 { font-size: 20px; }
  p { max-width: 720px; line-height: 1.5; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px; }
  .glyph { margin: 0; border: 1px solid #e2e8f0; border-radius: 8px; padding: 8px; }
  .glyph figcaption { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
  .glyph svg { display: block; width: 100%; height: auto; }
</style>
</head>
<body>
<h1>Bảng chữ tô — Phase 3A (52 chữ)</h1>
<p>Chấm xanh có số là điểm bắt đầu của mỗi nét, số là thứ tự nét. Chữ thường viết theo
kiểu in trong sách (a và g một tầng). Soi: nét có đúng hướng không, chấm bắt đầu có
đúng chỗ không, chữ nào méo hay khó đọc.</p>
${section('Chữ thường', lower, TRACE_GLYPHS_LOWER)}
${section('Chữ hoa', upper, TRACE_GLYPHS_UPPER)}
</body>
</html>
`;

writeFileSync(out, html);
console.log(`wrote ${out} (${lower.length + upper.length} glyphs)`);
