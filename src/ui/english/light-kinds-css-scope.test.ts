import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The light-kinds compact sheets load with four kinds, so a selector that does
// not name one of them restyles every other exercise kind sharing those classes.
// Every rule also carries the asking-panel prefix: without it the compact
// layout leaks into the daily-practice dialog, which has no asking panel.
const SHEETS = ['light-kinds-compact.css', 'light-kinds-landscape.css'];
const OWN_MARKS = [
  'data-kind="order-words"',
  'data-kind="sentence-builder"',
  'data-kind="match-pairs"',
  'data-kind="true-false"',
  'english-spell',
  'english-sb-',
  'english-tf-',
  'english-pair-columns--sentences',
];

/** Splits a selector list on its top-level commas, not the ones inside `:is(...)`. */
function splitSelectorList(list: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of list) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (char === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else current += char;
  }
  parts.push(current);
  return parts.map((part) => part.trim().replace(/\s+/g, ' '));
}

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
      found.push(...splitSelectorList(prelude));
      skipDepth = 1;
    }
  }
  return found;
}

describe('light-kinds stylesheets', () => {
  it('reads real rules from each sheet', () => {
    for (const sheet of SHEETS) {
      const css = readFileSync(new URL(`./${sheet}`, import.meta.url), 'utf8');
      expect(selectorsOf(css).length, sheet).toBeGreaterThan(5);
    }
    expect(
      selectorsOf(
        '@media (x) { .a, .b :is(.c, .d) > .e { f: g; } } @keyframes k { 0%, 50% { h: i; } }',
      ),
    ).toEqual(['.a', '.b :is(.c, .d) > .e']);
  });

  it('style only the light-kinds', () => {
    const strays: string[] = [];
    for (const sheet of SHEETS) {
      const css = readFileSync(new URL(`./${sheet}`, import.meta.url), 'utf8');
      for (const selector of selectorsOf(css))
        if (!OWN_MARKS.some((mark) => selector.includes(mark)))
          strays.push(`${sheet}: ${selector}`);
    }
    expect(strays).toEqual([]);
  });

  it('stay inside the asking panel', () => {
    const strays: string[] = [];
    for (const sheet of SHEETS) {
      const css = readFileSync(new URL(`./${sheet}`, import.meta.url), 'utf8');
      for (const selector of selectorsOf(css))
        if (!selector.startsWith('.english-panel--asking')) strays.push(`${sheet}: ${selector}`);
    }
    expect(strays).toEqual([]);
  });
});
