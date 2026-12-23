// A number of four or more digits is written in groups of three ("1 000"). With an ordinary
// space between the groups a narrow card breaks the line there, and a child reads "1" at the
// end of one line and "000" at the start of the next. The texts of the levels and the remarks
// after a wrong answer therefore join the groups with a narrow space that never breaks (U+202F).
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '..');

/** Every table of shown texts under `folder`, as paths. */
const textTables = (folder: string): string[] =>
  readdirSync(join(SRC, folder), { recursive: true, encoding: 'utf8' })
    .filter((name) => /strings[^/]*\.ts$/.test(name) && !name.endsWith('.test.ts'))
    .map((name) => join(folder, name));

const withoutComments = (code: string): string =>
  code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

describe('big numbers in shown texts', () => {
  const tables = [...textTables('levels'), ...textTables('practice')];

  it('looks at the tables of the levels and of the practice remarks', () => {
    expect(tables.length).toBeGreaterThan(20);
    expect(tables).toContain(join('levels', 'garden', 'garden-strings.ts'));
    expect(tables).toContain(join('practice', 'wrong-answer-strings.ts'));
  });

  it.each(tables)('%s never lets a line break inside a number', (table) => {
    const code = withoutComments(readFileSync(join(SRC, table), 'utf8'));
    expect(code.match(/.{0,24}\d(?!\u202f)\s\d{3}(?!\d).{0,12}/g) ?? []).toEqual([]);
  });
});
