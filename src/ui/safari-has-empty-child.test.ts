// Safari (seen in 26.7) does not look again at `:has(> .x:not(:empty))` when .x is filled or
// emptied: the rule stays as it was until something else restyles the parent. The practice
// dialog kept its roomy layout on iPads that way and scrolled past its buttons. Without the
// `>` Safari does look again, so sheets must write `:has(.x:not(:empty))`.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '..');

/** The text between the brackets of every `:has(...)`. */
function hasArguments(css: string): string[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const found: string[] = [];
  for (let at = text.indexOf(':has('); at >= 0; at = text.indexOf(':has(', at + 1)) {
    const start = at + ':has('.length;
    let depth = 1;
    let end = start;
    for (; depth > 0 && end < text.length; end += 1) {
      if (text[end] === '(') depth += 1;
      if (text[end] === ')') depth -= 1;
    }
    found.push(text.slice(start, end - 1));
  }
  return found;
}

/** The selectors in `:has(...)` that ask whether a direct child is empty. */
function emptyChildSelectors(css: string): string[] {
  return hasArguments(css)
    .flatMap((list) => list.split(','))
    .map((selector) => selector.trim().replace(/\s+/g, ' '))
    .filter((selector) => /^> ?[^ >+~]+$/.test(selector) && selector.includes(':empty'));
}

describe('rules Safari would leave stale', () => {
  it('knows the selector that goes stale from the ones that do not', () => {
    expect(emptyChildSelectors('.a:has(> .b:not(:empty)) .c { gap: 0 }')).toEqual([
      '> .b:not(:empty)',
    ]);
    expect(emptyChildSelectors('.a:has(.x,\n  > .b:empty) { gap: 0 }')).toEqual(['> .b:empty']);
    expect(emptyChildSelectors('.a:has(.b:not(:empty)) { gap: 0 }')).toEqual([]);
    expect(emptyChildSelectors('.a:has(> .b > .c:not(:empty)) { gap: 0 }')).toEqual([]);
    expect(emptyChildSelectors('.a:has(> .b:not([hidden])) { gap: 0 }')).toEqual([]);
  });

  it('no sheet waits for a direct child to fill up', () => {
    const sheets = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((file) =>
      file.endsWith('.css'),
    );
    expect(sheets.length).toBeGreaterThan(50);
    const stale = sheets.flatMap((file) =>
      emptyChildSelectors(readFileSync(join(SRC, file), 'utf8')).map((s) => `${file}: ${s}`),
    );
    expect(stale).toEqual([]);
  });
});
