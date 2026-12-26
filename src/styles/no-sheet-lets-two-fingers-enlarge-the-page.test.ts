// Two fingers on a question must not enlarge the page: over the world nothing brings it back. The
// base sheet says so for every element. `manipulation` on a button would undo it twice over: it
// allows the two fingers again, and in a list that scrolls Safari makes "nothing at all" of the two
// rules together, so that a finger on the button could not scroll the list.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '..');
const sheet = (file: string): string =>
  readFileSync(join(SRC, file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

describe('two fingers and the page', () => {
  it('the base sheet leaves every element one finger to scroll with, and no more', () => {
    const base = sheet('styles/game/01-base-tokens-and-reset.css');
    expect(base).toMatch(/\*,\s*::backdrop\s*\{\s*touch-action: pan-x pan-y;\s*\}/);
  });

  it('no other sheet allows more: it only takes a drag for itself', () => {
    const sheets = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter(
      (file) => file.endsWith('.css') && !file.endsWith('01-base-tokens-and-reset.css'),
    );
    expect(sheets.length).toBeGreaterThan(50);
    const rules = sheets.flatMap((file) =>
      (sheet(file).match(/touch-action:[^;}]*/g) ?? []).map((rule) => `${file}: ${rule}`),
    );
    expect(rules.length).toBeGreaterThan(5);
    expect(rules.filter((rule) => !rule.endsWith('touch-action: none'))).toEqual([]);
  });

  it('nor does a script', () => {
    const scripts = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((file) =>
      /(?<!\.test)\.ts$/.test(file),
    );
    const rules = scripts.flatMap((file) => {
      const written = readFileSync(join(SRC, file), 'utf8').match(/touch-?action\W+\w[\w -]*/gi);
      return (written ?? []).map((rule) => `${file}: ${rule}`);
    });
    expect(rules).toEqual([expect.stringMatching(/pointer-input\.ts: touchAction = 'none$/)]);
  });
});
