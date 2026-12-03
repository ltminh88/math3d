// Leak scan for the deploy folder: no static file may carry pack text. Pack
// strings are the content leaves of every item (metadata such as kind,
// skillId, source and picture keys is excluded — those legitimately appear in
// the bundle) plus every joined string array, and the image data. Results
// name files only, never the matching text.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { PackSet } from './pack-handler';

export const MIN_LEAK_LENGTH = 12;
const METADATA_KEYS = new Set(['kind', 'skillId', 'source', 'case', 'picture']);

export function collectLeaves(value: unknown, out: Set<string>): void {
  if (typeof value === 'string') {
    out.add(value);
  } else if (Array.isArray(value)) {
    if (value.length > 1 && value.every((v) => typeof v === 'string')) out.add(value.join(' '));
    for (const v of value) collectLeaves(v, out);
  } else if (typeof value === 'object' && value !== null) {
    for (const [key, v] of Object.entries(value)) {
      if (!METADATA_KEYS.has(key)) collectLeaves(v, out);
    }
  }
}

/** Every pack string of at least `minLength` chars (items and image data). */
export function collectPackStrings(packs: PackSet, minLength = MIN_LEAK_LENGTH): string[] {
  const out = new Set<string>();
  for (const pack of Object.values(packs)) {
    for (const stage of Object.values(pack?.stages ?? {})) {
      collectLeaves(stage.items, out);
      for (const data of Object.values(stage.images ?? {})) out.add(data);
    }
  }
  return [...out].filter((s) => s.length >= minLength);
}

function listFiles(root: string, dir: string, out: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (dir === root && entry.name === 'api') continue;
      listFiles(root, path, out);
    } else if (entry.isFile()) {
      out.push(path);
    }
  }
}

/** Relative paths (posix) of static files in `deployDir` (top-level `api/` skipped) holding a pack string. */
export function scanDeployForLeaks(deployDir: string, packStrings: readonly string[]): string[] {
  const needles = packStrings.flatMap((s) => {
    const escaped = JSON.stringify(s).slice(1, -1);
    return escaped === s ? [s] : [s, escaped];
  });
  const files: string[] = [];
  listFiles(deployDir, deployDir, files);
  return files
    .filter((file) => {
      const content = readFileSync(file);
      return needles.some((n) => content.includes(n));
    })
    .map((file) => relative(deployDir, file).split(sep).join('/'));
}
