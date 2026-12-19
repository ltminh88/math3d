// Leak scan for the deploy folder: no static file may carry pack text. Pack
// strings are the content leaves of every item (metadata such as kind,
// skillId, source and picture keys (`picture`, `pictures`) is excluded —
// those legitimately appear in the bundle), every string array joined by spaces, the JSON form of word
// arrays (`words`, `sentence`, `text`, `lines` — how a bundle would hold them), and
// the image data. A picture card's vocabulary label of 1–2 words is left out
// (`pack-card-labels.ts`). Only the emitted function itself is skipped. Results name
// files only, never the matching text.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { withoutCardLabels } from './pack-card-labels';
import type { PackSet } from './pack-handler';

/** Minimum length for a pack string without a space (a single token). */
export const MIN_LEAK_LENGTH = 12;
/** Minimum length for a pack string with a space (a phrase or sentence). */
export const MIN_SPACED_LEAK_LENGTH = 8;
export const PACK_FUNCTION_PATH = 'api/english-pack.mjs';
const METADATA_KEYS = new Set(['kind', 'skillId', 'source', 'case', 'picture', 'pictures']);
// A value-check item's own `key` and `clipId` are identifiers the bundle builds the way it
// builds picture keys, and the pack shape check pins their form; on any other kind (or
// nested deeper) those fields are content and stay in the scan.
const VALUE_CHECK_ID_KEYS = new Set(['key', 'clipId']);
const WORD_ARRAY_KEYS = new Set(['words', 'sentence', 'text', 'lines']);

/** Content strings of `value` (and joined string arrays); JSON forms of word arrays into `jsonOut`. */
export function collectLeaves(
  value: unknown,
  out: Set<string>,
  jsonOut?: Set<string>,
  key?: string,
  itemRoot = false,
): void {
  if (typeof value === 'string') {
    out.add(value);
  } else if (Array.isArray(value)) {
    if (value.length > 1 && value.every((v) => typeof v === 'string')) {
      out.add(value.join(' '));
      if (jsonOut && key && WORD_ARRAY_KEYS.has(key)) jsonOut.add(JSON.stringify(value));
    }
    for (const v of value) collectLeaves(v, out, jsonOut);
  } else if (typeof value === 'object' && value !== null) {
    const valueCheckIds = itemRoot && (value as { kind?: unknown }).kind === 'value-check';
    for (const [k, v] of Object.entries(value)) {
      if (METADATA_KEYS.has(k)) continue;
      if (valueCheckIds && VALUE_CHECK_ID_KEYS.has(k)) continue;
      collectLeaves(v, out, jsonOut, k);
    }
  }
}

const longEnough = (s: string): boolean =>
  s.length >= (s.includes(' ') ? MIN_SPACED_LEAK_LENGTH : MIN_LEAK_LENGTH);

/** Every pack string long enough to be a leak (items, word-array JSON, image data). */
export function collectPackStrings(packs: PackSet): string[] {
  const out = new Set<string>();
  const json = new Set<string>();
  for (const pack of Object.values(packs)) {
    for (const stage of Object.values(pack?.stages ?? {})) {
      for (const item of stage.items)
        collectLeaves(withoutCardLabels(item), out, json, undefined, true);
      for (const data of Object.values(stage.images ?? {})) out.add(data);
    }
  }
  return [...[...out].filter(longEnough), ...json];
}

function listFiles(root: string, dir: string, out: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      listFiles(root, path, out);
    } else if (entry.isFile() && path !== join(root, PACK_FUNCTION_PATH)) {
      out.push(path);
    }
  }
}

/** Relative paths (posix) of static files in `deployDir` (the emitted function skipped) holding a pack string. */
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
