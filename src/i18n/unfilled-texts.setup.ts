// Runs with every unit test file: a text shown with a `{name}` still in it fails the test that
// showed it. i18n.test.ts checks the raw behaviour on purpose, under its own `test` namespace.
import { afterEach, expect } from 'vitest';

afterEach(() => {
  const shown = (globalThis as { __unfilledTexts?: Set<string> }).__unfilledTexts;
  if (!shown?.size) return;
  const keys = [...shown].filter((key) => !key.startsWith('test.'));
  shown.clear();
  expect(keys, 'texts shown with an unfilled {name}').toEqual([]);
});
