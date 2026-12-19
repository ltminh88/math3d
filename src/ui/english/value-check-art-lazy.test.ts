// The value-check scene drawings load only when a lesson can play that kind: the widget
// mount every English round goes through must not statically reach any scene-art file, or
// every English lesson downloads and parses the drawings again.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = resolve(__dirname, '../..');

/** Every source file reachable through static relative imports (dynamic `import()` excluded). */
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
      const target = resolve(dirname(file), `${match[1] ?? match[2]}.ts`);
      // CSS side-effect imports resolve to a `.css.ts` that does not exist; only follow code.
      if (!target.endsWith('.css.ts')) stack.push(target);
    }
  }
  return seen;
}

describe('value-check scene art loading', () => {
  it('the widget mount statically reaches no scene-art file', () => {
    const graph = [...staticImportGraph('ui/english/english-widget-mount.ts')].map((file) =>
      file.slice(SRC.length + 1),
    );
    const art = graph.filter((file) => /value-check-scene/.test(file));
    expect(art).toEqual([]);
  });
});
