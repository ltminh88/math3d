// The extra book's content must not ride in the eagerly loaded chunks. The readiness check
// runs on every boot (it decides whether the extra-book gate exists), so it reads a tiny
// per-stage table only; the stage units and their scripts load with the English book, and the
// written sentences, stories and word lists load only with the item generators (a lazy chunk).
import { readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = resolve(__dirname, '../..');

/**
 * Every source file reachable through static relative imports, re-exports (`export … from`) and
 * side-effect imports (`import type` and `export type` skipped).
 */
function staticImportGraph(entry: string): Set<string> {
  const seen = new Set<string>();
  const stack = [resolve(SRC, entry)];
  while (stack.length > 0) {
    const file = stack.pop() as string;
    if (seen.has(file)) continue;
    seen.add(file);
    const source = readFileSync(file, 'utf8');
    const pattern =
      /^(?:import|export)\s+(?!type\b)[^;]*?from\s+'(\.[^']+)';|^import\s+'(\.[^']+)';/gms;
    for (const match of source.matchAll(pattern)) {
      stack.push(resolve(dirname(file), `${match[1] ?? match[2]}.ts`));
    }
  }
  return seen;
}

const relative = (files: Set<string>): string[] =>
  [...files].map((f) => f.slice(SRC.length + 1)).sort();

const bytes = (files: Set<string>): number =>
  [...files].reduce((sum, f) => sum + statSync(f).size, 0);

describe('extra-book chunk split', () => {
  it('readiness reads only the per-stage table, never the units or any content', () => {
    const graph = staticImportGraph('levels/look-ex/look-ex-readiness.ts');
    expect(relative(graph)).toEqual([
      'english/content/look-ex/look-ex-stage-table.ts',
      'levels/look-ex/look-ex-readiness.ts',
    ]);
    expect(bytes(graph)).toBeLessThan(12_000);
  });

  it('the stage units never pull in the written workbook content or the item generators', () => {
    const graph = relative(staticImportGraph('english/content/look-ex/look-ex-units.ts'));
    const lazyOnly = [
      'english/content/look-wb/look-wb-match-sentences.ts',
      'english/content/look-wb/look-wb-picture-stories.ts',
      'english/content/look-wb/look-wb-builder-sentences.ts',
      'english/content/look-wb/look-wb-spell-words.ts',
      'english/content/look-wb/look-wb-word-search-words.ts',
      'english/content/look-wb/look-wb-true-false-objects.ts',
      'english/content/look-ex/look-ex-word-search-words.ts',
    ];
    for (const file of lazyOnly) expect(graph, file).not.toContain(file);
    expect(graph.filter((f) => f.startsWith('english/engine/'))).toEqual([]);
  });
});
