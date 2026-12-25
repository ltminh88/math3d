// Two habits of Safari on iPhones and iPads that no test browser has: held sideways an iPhone
// enlarges the words of every block wider than the phone is upright, and before iOS 18.4 a button
// without a padding of its own was 10 px wider on each side. The base sheet settles both.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const base = readFileSync(
  new URL('./game/01-base-tokens-and-reset.css', import.meta.url),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//g, '');

describe('the sizes of the game on an iPhone', () => {
  it('leaves the words as large as the sheets make them', () => {
    expect(base).toMatch(
      /@supports \(-webkit-touch-callout: none\) \{\s*html \{\s*-webkit-text-size-adjust: 100%;/,
    );
  });

  it('gives every button the side padding other browsers give it', () => {
    expect(base).toMatch(/(^|\n)button \{[^}]*\n\s*padding: 1px 6px;/);
  });
});
