// Pack builder (skeleton). Takes an already-extracted local JSON for one book
// (the shape of LocalPackFile in pack-handler.ts, keyed by stage), validates
// it (isEnglishPack per stage, source "pack", each response < 4.5 MB) and
// writes the pack file. Extraction from the books is the reviewer's separate
// step. `--dummy` writes placeholder packs for every book (own text only) to
// a separate folder, so a dummy can never be emitted by the default deploy.
// Usage:
//   npx tsx tools/english-pack/build-pack.mjs --book cec|look|look-wb|look-ex --src <json> [--out <file>]
//   npx tsx tools/english-pack/build-pack.mjs --dummy [--out-dir .english-pack-dummy]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { parseArgs } from 'node:util';
import { buildDummyPack } from './dummy-pack.ts';
import { DEFAULT_PACK_DIR, isPackBook, PACK_BOOKS, packFilePath } from './local-pack-files.ts';
import { validateLocalPack } from './local-pack-validation.ts';

const { values } = parseArgs({
  options: {
    book: { type: 'string' },
    src: { type: 'string' },
    out: { type: 'string' },
    dummy: { type: 'boolean', default: false },
    'out-dir': { type: 'string', default: '.english-pack-dummy' },
  },
});

function writePack(file, pack, book) {
  const errors = validateLocalPack(pack, book);
  if (errors.length > 0) {
    console.error(`build-pack: ${book} pack invalid:\n  ${errors.join('\n  ')}`);
    process.exit(1);
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(pack));
  const stages = Object.keys(pack.stages).length;
  console.log(`build-pack: wrote ${file} (${book}, ${stages} stage(s))`);
}

if (values.dummy) {
  for (const book of PACK_BOOKS)
    writePack(packFilePath(values['out-dir'], book), buildDummyPack(book), book);
  process.exit(0);
}

if (!isPackBook(values.book) || !values.src) {
  console.error(
    'usage: build-pack.mjs --book cec|look|look-wb|look-ex --src <json> [--out <file>] | --dummy',
  );
  process.exit(2);
}
let source;
try {
  source = JSON.parse(readFileSync(values.src, 'utf8'));
} catch {
  console.error(`build-pack: cannot read JSON from ${values.src}`);
  process.exit(1);
}
writePack(values.out ?? packFilePath(DEFAULT_PACK_DIR, values.book), source, values.book);
