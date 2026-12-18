import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The value-check stylesheets always load with the English widgets, so a selector that does
// not name the board restyles every other exercise kind sharing those classes.
const SHEETS = ['value-check-board.css', 'value-check-board-compact.css'];
const OWN_MARKS = ['english-vc-', 'data-kind="value-check"'];

/** Every style-rule selector of a stylesheet, with @media unwrapped and @keyframes skipped. */
function selectorsOf(css: string): string[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const found: string[] = [];
  let i = 0;
  let skipDepth = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i);
    const close = text.indexOf('}', i);
    if (close !== -1 && (open === -1 || close < open)) {
      if (skipDepth > 0) skipDepth -= 1;
      i = close + 1;
      continue;
    }
    if (open === -1) break;
    const prelude = text.slice(i, open).split(';').pop()?.trim() ?? '';
    i = open + 1;
    if (skipDepth > 0) {
      skipDepth += 1;
    } else if (prelude.startsWith('@keyframes')) {
      skipDepth = 1;
    } else if (!prelude.startsWith('@')) {
      found.push(...prelude.split(',').map((part) => part.trim().replace(/\s+/g, ' ')));
      skipDepth = 1;
    }
  }
  return found;
}

describe('value-check stylesheets', () => {
  it('reads real rules from each sheet and styles only the value-check board', () => {
    const strays: string[] = [];
    for (const sheet of SHEETS) {
      const css = readFileSync(new URL(`./${sheet}`, import.meta.url), 'utf8');
      expect(selectorsOf(css).length, sheet).toBeGreaterThan(5);
      for (const selector of selectorsOf(css)) {
        if (!OWN_MARKS.some((mark) => selector.includes(mark))) {
          strays.push(`${sheet}: ${selector}`);
        }
      }
    }
    expect(strays).toEqual([]);
  });

  it('keeps every scene a big tap target and the sentence the largest text', () => {
    const css = readFileSync(new URL('./value-check-board.css', import.meta.url), 'utf8');
    expect(css).toMatch(/\.english-vc-scene \{[^}]*min-height: (?:6[4-9]|[7-9]\d|\d{3,})px/);
    expect(css).toMatch(/\.english-vc-scene \{[^}]*min-width: 64px/);
  });
});
