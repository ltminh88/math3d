// Emits the pack function into a built deploy folder, then leak-scans it.
// Writes <deployDir>/api/english-pack.mjs with every present local pack
// inlined (no pack → the function answers 503 for every book). Fails (exit 1)
// when a static file outside api/ carries a pack string, or the function file
// is over the size cap. Never prints pack content.
// Usage: npx tsx tools/english-pack/emit-pack-function.mjs <deployDir> [--packs <dir>] [--max-mb <n>]
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { DEFAULT_PACK_DIR, loadLocalPacks } from './local-pack-files.ts';
import { collectPackStrings, scanDeployForLeaks } from './pack-leak-scan.ts';
import { renderPackFunctionSource } from './render-pack-function.ts';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    packs: { type: 'string', default: DEFAULT_PACK_DIR },
    'max-mb': { type: 'string', default: '45' },
  },
});
const deployDir = positionals[0];
if (!deployDir || !existsSync(join(deployDir, 'index.html'))) {
  console.error('usage: emit-pack-function.mjs <built deployDir with index.html> [--packs <dir>]');
  process.exit(2);
}

const packs = loadLocalPacks(values.packs);
const books = Object.keys(packs);
const outFile = join(deployDir, 'api', 'english-pack.mjs');
mkdirSync(join(deployDir, 'api'), { recursive: true });
writeFileSync(outFile, renderPackFunctionSource(packs));

const sizeMb = statSync(outFile).size / 1_000_000;
const maxMb = Number(values['max-mb']);
console.log(
  `emit: ${outFile} (${sizeMb.toFixed(2)} MB, packs: ${books.join(', ') || 'none — 503 only'})`,
);
if (!(sizeMb < maxMb)) {
  console.error(`emit: function file ${sizeMb.toFixed(2)} MB ≥ cap ${maxMb} MB`);
  process.exit(1);
}

const leaks = scanDeployForLeaks(deployDir, collectPackStrings(packs));
if (leaks.length > 0) {
  console.error(`leak scan: ${leaks.length} static file(s) carry pack text:`);
  for (const file of leaks) console.error(`  ${file}`);
  process.exit(1);
}
console.log('leak scan: ok (no pack string in any static file)');
