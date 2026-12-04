import { describe, expect, it } from 'vitest';
import { LOOK_SKILL_WORDS, lookWordByName } from '../look/look-units';
import { PICTURE_STORIES } from './look-wb-picture-stories';
import { LOOK_WB_UNITS } from './look-wb-units';

/** Bank words whose pictures a child could mix up at a glance: one per board at most. */
const LOOK_ALIKE_FAMILIES: readonly (readonly string[])[] = [
  ['book', 'notebook', 'read a book', 'library', 'write a story'],
  ['cake', 'make a cake', 'candy', 'ice cream'],
  ['fish', 'go fishing', 'shark', 'whale', 'turtle', 'octopus'],
  ['lunch', 'lunchbox', 'tray'],
  ['eat', 'restaurant', 'kitchen', 'egg', 'soup'],
  ['school', 'classroom'],
  ['swim', 'swimming pool', 'swimsuit', 'sea', 'ocean', 'beach', 'island'],
  ['ball', 'play soccer', 'beach ball', 'play basketball'],
  ['kite', 'fly a kite'],
  ['bike', 'ride a bike'],
  ['mom', 'woman', 'aunt', 'grandma', 'sister', 'girl'],
  ['dad', 'man', 'uncle', 'grandpa', 'brother', 'boy'],
  ['shop', 'store', 'market'],
  ['house', 'bedroom', 'living room'],
  ['bath', 'bathroom', 'shower'],
  ['good morning', 'sun', 'beach'],
  ['good night', 'bed', 'bedroom', 'tired'],
];

/** Every LOOK word a workbook stage has taught by then: its own skills and every earlier one's. */
function knownWordsAt(stage: number): Set<string> {
  const known = new Set<string>();
  for (const unit of LOOK_WB_UNITS) {
    if (unit.stage > stage) continue;
    for (const skillId of unit.skillIds) {
      for (const word of LOOK_SKILL_WORDS[skillId] ?? []) known.add(word.word);
    }
  }
  return known;
}

/** The LOOK words a step needs: its picture word and each bank word or phrase in its line
 * (longest phrase first, so "good morning" never also counts as "good"). */
function wordsNeeded(step: { word: string; line: string }): string[] {
  const tokens = step.line
    .toLowerCase()
    .replace(/[.,!?]/g, '')
    .split(' ');
  const found = new Set<string>([step.word]);
  let i = 0;
  while (i < tokens.length) {
    let size = 3;
    for (; size >= 1; size--) {
      const phrase = tokens.slice(i, i + size).join(' ');
      const match = [phrase, phrase.replace(/s$/, '')].find((c) => lookWordByName(c));
      if (match && i + size <= tokens.length) {
        found.add(match);
        break;
      }
    }
    i += Math.max(size, 1);
  }
  return [...found];
}

const earliestStage = (needed: readonly string[]): number | undefined =>
  LOOK_WB_UNITS.map((u) => u.stage).find((stage) => {
    const known = knownWordsAt(stage);
    return needed.every((word) => known.has(word));
  });

describe('picture stories (written content)', () => {
  it('every step is a LOOK word with a picture, all different within a story', () => {
    expect(PICTURE_STORIES.some((s) => s.steps.length === 3)).toBe(true);
    expect(PICTURE_STORIES.some((s) => s.steps.length === 4)).toBe(true);
    for (const { steps } of PICTURE_STORIES) {
      expect(steps.length).toBeGreaterThanOrEqual(3);
      expect(steps.length).toBeLessThanOrEqual(4);
      const pictures = steps.map((step) => lookWordByName(step.word)?.picture);
      for (const [i, picture] of pictures.entries()) expect(picture, steps[i]?.word).toBeTruthy();
      expect(new Set(pictures).size).toBe(steps.length);
    }
  });

  it('no story shows two pictures from one look-alike family', () => {
    for (const { steps } of PICTURE_STORIES) {
      const words = steps.map((step) => step.word);
      for (const family of LOOK_ALIKE_FAMILIES) {
        const hits = words.filter((w) => family.includes(w));
        expect(hits.length, `${words.join(' > ')}: ${hits.join(', ')}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('each story starts at the first workbook stage that has taught all its words', () => {
    for (const { minStage, steps } of PICTURE_STORIES) {
      const needed = [...new Set(steps.flatMap(wordsNeeded))];
      expect(earliestStage(needed), steps.map((s) => s.word).join(' > ')).toBe(minStage);
    }
  });

  it('every line is one short American sentence that starts with I or We', () => {
    for (const { steps } of PICTURE_STORIES) {
      for (const { line } of steps) {
        expect(line).toMatch(/^(I|We) [a-z][A-Za-z ]*\.$/);
        expect(line.split(' ').length).toBeLessThanOrEqual(8);
        expect(line).not.toMatch(/\bhave a (bath|shower)\b/);
      }
    }
  });

  it('no two stories show the same pictures in the same order', () => {
    const keys = PICTURE_STORIES.map((s) => s.steps.map((step) => step.word).join('>'));
    expect(new Set(keys).size).toBe(keys.length);
  });
});
