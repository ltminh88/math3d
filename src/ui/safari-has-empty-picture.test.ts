// Older Safari (seen in 18.4 and 26.0) looks again at `:has(.x:not(:empty))` when text goes
// into .x, but not when an element does: the practice dialog would keep the layout it had
// before its picture came. So a sheet may ask that about the remark, which is text, and names
// the picture it waits for: `:has(.daily-scene > .dialog-scene)`. `:has(.x:empty)` and
// `:not(:has(.x:not(:empty)))` went stale for text as well.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '..');

/** Boxes that only ever hold text. */
const TEXT_BOXES = ['.feedback'];

/** Every `:has(...)` of a sheet, with the `:not(` before it if there is one. */
function hasSelectors(css: string): string[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const found: string[] = [];
  for (let at = text.indexOf(':has('); at >= 0; at = text.indexOf(':has(', at + 1)) {
    let depth = 1;
    let end = at + ':has('.length;
    for (; depth > 0 && end < text.length; end += 1) {
      if (text[end] === '(') depth += 1;
      if (text[end] === ')') depth -= 1;
    }
    const negated = text.slice(0, at).endsWith(':not(');
    found.push(`${negated ? ':not(' : ''}${text.slice(at, end)}`.replace(/\s+/g, ' '));
  }
  return found;
}

/** The ones older Safari leaves as they were when the box they ask about fills up. */
const staleSelectors = (css: string): string[] =>
  hasSelectors(css).filter((selector) => {
    if (!selector.includes(':empty')) return false;
    const asksForText = TEXT_BOXES.some((box) => selector === `:has(${box}:not(:empty))`);
    return !asksForText;
  });

describe('rules older Safari would leave stale', () => {
  it('knows the selectors that go stale from the ones that do not', () => {
    const picture = '.a:has(.daily-scene:not(:empty)) .b { gap: 0 }';
    expect(staleSelectors(picture)).toEqual([':has(.daily-scene:not(:empty))']);
    expect(staleSelectors('.a:has(.feedback:empty) { gap: 0 }')).toEqual([':has(.feedback:empty)']);
    expect(staleSelectors('.a:not(:has(.feedback:not(:empty))) { gap: 0 }')).toEqual([
      ':not(:has(.feedback:not(:empty))',
    ]);
    expect(staleSelectors('.a:has(.feedback:not(:empty)) { gap: 0 }')).toEqual([]);
    expect(staleSelectors('.a:has(.daily-scene > .dialog-scene) { gap: 0 }')).toEqual([]);
    expect(staleSelectors('.a:empty { gap: 0 }')).toEqual([]);
  });

  it('no sheet asks whether a box of elements is empty', () => {
    const sheets = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((file) =>
      file.endsWith('.css'),
    );
    expect(sheets.length).toBeGreaterThan(50);
    const stale = sheets.flatMap((file) =>
      staleSelectors(readFileSync(join(SRC, file), 'utf8')).map((s) => `${file}: ${s}`),
    );
    expect(stale).toEqual([]);
  });
});
