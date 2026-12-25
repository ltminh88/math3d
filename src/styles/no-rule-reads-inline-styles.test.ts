// Every element pays for a rule that asks for `[style…]`: Chrome then writes out the inline style
// of whatever changes its own. The labels on the map do that in every frame, so a single such rule,
// meant for the pictures in the questions, doubled the work on their styles. Mark the elements with
// a class or a data attribute and ask for that.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '..');

/** Every `[style…]` a sheet asks for, comments left out. */
function inlineStyleSelectors(css: string): string[] {
  return css.replace(/\/\*[\s\S]*?\*\//g, '').match(/\[\s*style\s*(?:[~|^$*]?=[^\]]*)?\]/g) ?? [];
}

describe('rules that read inline styles', () => {
  it('knows them from other attributes', () => {
    expect(inlineStyleSelectors('svg[style*="--x"] { r: 1px }')).toEqual(['[style*="--x"]']);
    expect(inlineStyleSelectors('a:not([style]) { r: 1px }')).toEqual(['[style]']);
    expect(inlineStyleSelectors('a[data-style="x"], b[styled] { r: 1px }')).toEqual([]);
    expect(inlineStyleSelectors('/* never [style] */ a { r: 1px }')).toEqual([]);
  });

  it('no sheet has one', () => {
    const sheets = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((file) =>
      file.endsWith('.css'),
    );
    expect(sheets.length).toBeGreaterThan(50);
    const found = sheets.flatMap((file) =>
      inlineStyleSelectors(readFileSync(join(SRC, file), 'utf8')).map((s) => `${file}: ${s}`),
    );
    expect(found).toEqual([]);
  });
});
