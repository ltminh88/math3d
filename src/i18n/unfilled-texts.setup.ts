// Runs with every unit test file: a text shown with a `{name}` still in it fails the test that
// showed it, or the file when a hook showed it after the last test. i18n.test.ts checks the raw
// behaviour on purpose, under its own `test` namespace.
import { afterAll, afterEach, expect } from 'vitest';

function failOnUnfilledTexts(): void {
  const shown = (globalThis as { __unfilledTexts?: Set<string> }).__unfilledTexts;
  if (!shown?.size) return;
  const keys = [...shown].filter((key) => !key.startsWith('test.'));
  shown.clear();
  expect(keys, 'texts shown with an unfilled {name}').toEqual([]);
}

afterEach(failOnUnfilledTexts);
afterAll(failOnUnfilledTexts);
