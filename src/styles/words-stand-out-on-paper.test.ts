// Words need 4.5 : 1 against what they stand on, large ones 3 : 1. The greys, greens and golds of the
// game reached 3.5 : 1 on its cream cards, and less over the scenes that shine through them. Here
// every fixed colour a sheet gives to words is set against the ground of the same rule, or else
// against the cream of the cards; words over a scene are measured in the browser.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = join(import.meta.dirname, '..');
const read = (file: string) => readFileSync(join(SRC, file), 'utf8');

type Rgb = readonly [number, number, number];
const PAPER: Rgb = [255, 252, 240];

/** Signs without words: the star before VLM's name, a medal, the cross that closes a dialog. */
const SIGNS = /__dot\b|\.completion-medal|\.dialog-close|::after|\bsvg\b/;

const TOKENS = new Map(
  [...read('styles/game/01-base-tokens-and-reset.css').matchAll(/(--[\w-]+): (#[0-9a-f]+);/g)].map(
    ([, name = '', value = '']) => [name, value],
  ),
);

/** A solid colour written as #rgb, #rrggbb or as one of the game's own tokens. */
function solid(value = ''): Rgb | null {
  const token = value.match(/^var\((--[\w-]+)/)?.[1];
  const hex = (token ? TOKENS.get(token) : value)?.match(/^#([0-9a-f]{6}|[0-9a-f]{3})\b/)?.[1];
  if (!hex) return null;
  const pairs = hex.length === 3 ? [...hex].map((digit) => digit + digit) : hex.match(/../g);
  const [r = 0, g = 0, b = 0] = (pairs ?? []).map((pair) => Number.parseInt(pair, 16));
  return [r, g, b];
}

function light([r, g, b]: Rgb): number {
  const part = (value: number) => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * part(r) + 0.7152 * part(g) + 0.0722 * part(b);
}

function contrast(a: Rgb, b: Rgb): number {
  const [hi = 0, lo = 0] = [light(a), light(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Every rule of a sheet with its own declarations, nested ones too. */
function rulesOf(css: string): { selector: string; own: Map<string, string> }[] {
  const rules: { selector: string; own: Map<string, string> }[] = [];
  const open: { selector: string; own: Map<string, string> }[] = [];
  let text = '';
  for (const char of css.replace(/\/\*[\s\S]*?\*\//g, '')) {
    if (char === '{') {
      open.push({ selector: text.trim().replace(/\s+/g, ' '), own: new Map() });
      text = '';
    } else if (char === '}' || char === ';') {
      const colon = text.indexOf(':');
      if (colon > 0)
        open.at(-1)?.own.set(text.slice(0, colon).trim(), text.slice(colon + 1).trim());
      text = '';
      if (char === '}') rules.push(...open.splice(-1));
    } else text += char;
  }
  return rules;
}

function faintWords(css: string): string[] {
  return rulesOf(css).flatMap(({ selector, own }) => {
    const color = own.get('color') ?? (/label/.test(selector) ? own.get('fill') : undefined);
    const ink = solid(color);
    const ground = solid(own.get('background') ?? own.get('background-color'));
    if (!ink || SIGNS.test(selector)) return [];
    // Light words without a ground of their own stand on a dark one that another rule gives them.
    if (!ground && light(ink) > 0.5) return [];
    const ratio = contrast(ink, ground ?? PAPER);
    const large = Number.parseFloat(own.get('font-size') ?? '') >= 24;
    return ratio < (large ? 3 : 4.5) ? [`${selector} { ${color} } ${ratio.toFixed(1)}`] : [];
  });
}

describe('the colours of words', () => {
  it('are told apart from faint ones', () => {
    expect(faintWords('p { color: #8a7346; }')).toEqual(['p { #8a7346 } 4.4']);
    expect(faintWords('p { color: #8a7346; font-size: 24px; }')).toEqual([]);
    expect(faintWords('p { color: #194f42; }')).toEqual([]);
    expect(faintWords('p { color: #194f42; background: #37755f; }')).toHaveLength(1);
    expect(faintWords('@media (width > 1px) { a { & b { color: #999; } } }')).toHaveLength(1);
    expect(faintWords('a::after, .x__dot { color: #999; }')).toEqual([]);
  });

  it('stand out on every card', () => {
    const sheets = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).filter((file) =>
      file.endsWith('.css'),
    );
    expect(sheets.length).toBeGreaterThan(50);
    expect(sheets.flatMap((file) => faintWords(read(file)).map((w) => `${file}: ${w}`))).toEqual(
      [],
    );
  });
});
