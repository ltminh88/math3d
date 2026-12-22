import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Hint-rung sheets may only shrink a panel once a hint, the wrong-answer
// feedback or the next button shows; asking keeps its original sizes. The
// exceptions below apply while asking on purpose, each with its reason.
const SHEETS = [
  'math-panel-hint-rungs.css',
  'math-panel-hint-rungs-scenes.css',
  'math-panel-hint-rungs-portrait.css',
  'math-panel-hint-rungs-workshop.css',
];
const GATES = ['.hint-area:not([hidden])', '.feedback:not(:empty)', '-next'];
const EXCEPTIONS: Record<string, string> = {
  // The pad column split is the one asking layout change allowed.
  '.level-layer :is( .forest-panel, .tower-panel, .garden-panel, .workshop-panel, .cave-panel, .market-panel, .numberfort-panel )':
    'pad column split while asking',
  // Zoom buttons must clear the guide before any hint opens.
  '.level-layer:has(:is(.garden-panel, .numberfort-panel)) .level-zoom':
    'zoom clear of guide while asking',
  // Touch targets stay at least 45 px in every state.
  '.level-layer :is(.workshop-walk-next, .workshop-place-row)': 'touch target size',
  '.level-layer:has(.hint-area:not([hidden]), .feedback:not(:empty)) :is(.garden-hint-button, .cave-hint-button, .market-hint-button, .numberfort-hint-button, .valley-hint-button, .city-hint-button, .workshop-hint-button)':
    'touch target size',
};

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

/** Every selector with @media unwrapped and nested `&` resolved to its parent. */
function selectorsOf(css: string): string[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const found: string[] = [];
  const stack: string[] = [];
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf('{', i);
    const close = text.indexOf('}', i);
    if (close !== -1 && (open === -1 || close < open)) {
      stack.pop();
      i = close + 1;
      continue;
    }
    if (open === -1) break;
    const prelude = text.slice(i, open).split(';').pop()?.trim() ?? '';
    i = open + 1;
    if (prelude.startsWith('@')) {
      stack.push('');
      continue;
    }
    const parent = [...stack].reverse().find(Boolean) ?? '';
    const resolved = splitSelectorList(prelude).map((sel) =>
      sel.includes('&') ? sel.replaceAll('&', parent) : parent ? `${parent} ${sel}` : sel,
    );
    // A rule whose block only holds nested rules is a parent, not a leaf;
    // recording it too is harmless because its children carry the gate.
    found.push(...resolved);
    stack.push(resolved.join(', '));
  }
  return found;
}

describe('hint-rungs stylesheets', () => {
  it('reads real rules from each sheet', () => {
    for (const sheet of SHEETS) {
      const css = readFileSync(new URL(`./${sheet}`, import.meta.url), 'utf8');
      expect(selectorsOf(css).length, sheet).toBeGreaterThan(5);
    }
    expect(selectorsOf('@media (x) { .a:has(.b) { & .c { f: g; } } }')).toEqual([
      '.a:has(.b)',
      '.a:has(.b) .c',
    ]);
  });

  it('only shrink once a hint, feedback or next button shows', () => {
    const strays: string[] = [];
    for (const sheet of SHEETS) {
      const css = readFileSync(new URL(`./${sheet}`, import.meta.url), 'utf8');
      for (const selector of selectorsOf(css))
        if (!GATES.some((gate) => selector.includes(gate)) && !(selector in EXCEPTIONS))
          strays.push(`${sheet}: ${selector}`);
    }
    expect(strays).toEqual([]);
  });
});
