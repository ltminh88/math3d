// Reads the git-ignored local pack files (`<dir>/pack-cec.json`,
// `<dir>/pack-look.json`, `<dir>/pack-look-wb.json`). A missing file means "no pack for that book"; a
// present one must pass validateLocalPack, else loading fails.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { validateLocalPack } from './local-pack-validation';
import type { LocalPackFile, PackBookId, PackSet } from './pack-handler';

export const DEFAULT_PACK_DIR = '.english-pack';
export const PACK_BOOKS: readonly PackBookId[] = ['cec', 'look', 'look-wb'];

export const packFilePath = (dir: string, book: PackBookId): string =>
  join(dir, `pack-${book}.json`);

export function isPackBook(value: unknown): value is PackBookId {
  return typeof value === 'string' && (PACK_BOOKS as readonly string[]).includes(value);
}

/** Loads one book's pack, or null when absent. Throws (no content in the message) when invalid. */
export function loadLocalPack(dir: string, book: PackBookId): LocalPackFile | null {
  const file = packFilePath(dir, book);
  if (!existsSync(file)) return null;
  let value: unknown;
  try {
    value = JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    throw new Error(`${file}: not valid JSON`);
  }
  const errors = validateLocalPack(value, book);
  if (errors.length > 0) throw new Error(`${file}:\n  ${errors.join('\n  ')}`);
  return value as LocalPackFile;
}

export function loadLocalPacks(dir: string): PackSet {
  const packs: PackSet = {};
  for (const book of PACK_BOOKS) {
    const pack = loadLocalPack(dir, book);
    if (pack) packs[book] = pack;
  }
  return packs;
}

/** Every non-test source file under `root`, as repo-relative path → text. */
export function readSourceTree(root: string, base = root): Record<string, string> {
  const out: Record<string, string> = {};
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) Object.assign(out, readSourceTree(path, base));
    else if (/\.(ts|json)$/.test(entry.name) && !/\.test\.ts$/.test(entry.name))
      out[relative(base, path).split(sep).join('/')] = readFileSync(path, 'utf8');
  }
  return out;
}
