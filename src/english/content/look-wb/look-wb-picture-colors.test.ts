import { describe, expect, it } from 'vitest';
import { TRUE_FALSE_COLORS } from '../../engine/items/true-false-item';
import { lookWordByName } from '../look/look-units';
import { MATCH_SENTENCES } from './look-wb-match-sentences';
import { PICTURE_STORIES } from './look-wb-picture-stories';

const COLOR_WORDS = [
  'red',
  'blue',
  'green',
  'yellow',
  'pink',
  'purple',
  'black',
  'white',
  'brown',
  'orange',
  'gray',
];

/** The colors each picture clearly shows on the child's iPad (Apple emoji), kept by hand. */
const PICTURE_COLORS: Readonly<Record<string, readonly string[]>> = {
  '🔴': ['red'],
  '🔵': ['blue'],
  '🟢': ['green'],
  '🟡': ['yellow'],
  '🟣': ['purple'],
  '⚫': ['black'],
  '🎒': ['red'],
  '🖍️': ['red'],
  '🪆': ['red'],
  '🎈': ['red'],
  '🦋': ['blue'],
  '🐷': ['pink'],
  '👢': ['brown'],
  '🍌': ['yellow'],
  '🍇': ['purple'],
  '🍎': ['red'],
};

const colorsIn = (text: string): string[] =>
  COLOR_WORDS.filter((color) => new RegExp(`\\b${color}\\b`, 'i').test(text));

function expectColorsShown(text: string, word: string): void {
  const picture = lookWordByName(word)?.picture ?? '';
  for (const color of colorsIn(text)) {
    expect(PICTURE_COLORS[picture] ?? [], `"${text}" names ${color}, ${picture}`).toContain(color);
  }
}

describe('color words match their pictures', () => {
  it('a match sentence names only a color its picture shows', () => {
    for (const { sentence, word } of MATCH_SENTENCES) expectColorsShown(sentence, word);
  });

  it('a true-false color picture shows its own color', () => {
    for (const color of TRUE_FALSE_COLORS) expectColorsShown(`It's ${color}.`, color);
  });

  it('a picture story line names only a color its picture shows', () => {
    for (const story of PICTURE_STORIES) {
      for (const step of story.steps) expectColorsShown(step.line, step.word);
    }
  });
});
