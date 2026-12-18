// Overlap gate: fails (exit 1) when any own sentence in src/english/content/**
// equals a sentence of the book's local pack. Prints file:line only, never the
// sentence. No pack for the book → nothing to check (exit 0).
// Usage: npx tsx tools/english-pack/check-overlap.mjs --book cec|look|look-wb|look-ex [--packs <dir>]
import { parseArgs } from 'node:util';
import { DEFAULT_PACK_DIR, isPackBook, loadLocalPack, readSourceTree } from './local-pack-files.ts';
import { findSentenceOverlaps, packSentences } from './sentence-overlap.ts';

const CONTENT_ROOT = 'src/english/content';

const { values } = parseArgs({
  options: { book: { type: 'string' }, packs: { type: 'string', default: DEFAULT_PACK_DIR } },
});
if (!isPackBook(values.book)) {
  console.error('usage: check-overlap.mjs --book cec|look|look-wb|look-ex [--packs <dir>]');
  process.exit(2);
}

const pack = loadLocalPack(values.packs, values.book);
if (!pack) {
  console.log(`check-overlap: no ${values.book} pack in ${values.packs} — skipped`);
  process.exit(0);
}

const files = readSourceTree(CONTENT_ROOT);
const hits = findSentenceOverlaps(packSentences(pack), files);
if (hits.length > 0) {
  console.error(
    `check-overlap: ${hits.length} own sentence(s) equal a ${values.book} pack sentence:`,
  );
  for (const { file, line } of hits) console.error(`  ${CONTENT_ROOT}/${file}:${line}`);
  process.exit(1);
}
console.log(
  `check-overlap: ${values.book} ok (${Object.keys(files).length} content files, no overlap)`,
);
