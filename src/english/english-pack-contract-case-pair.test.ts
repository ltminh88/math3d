import { describe, expect, it } from 'vitest';
import { isEnglishPack } from './english-pack-contract';

const ITEM = {
  kind: 'case-pair',
  skillId: 'en-lwb-case-pair',
  source: 'pack',
  prompt: 'Which letter goes with A?',
  letter: 'a',
  keyWord: 'apple',
  choices: ['b', 'a', 'e', 'g'],
  answer: 1,
};

const wb = (item: object, book = 'look-wb') => ({ version: 1, book, items: [item] });
const accepts = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(true);
const rejects = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(false);

describe('isEnglishPack: case-pair', () => {
  it('accepts a prompt, target letter, key word, four choices and the answer index', () => {
    accepts({});
    accepts({ letter: 'b', keyWord: 'ball', choices: ['a', 'b', 'e', 'g'] });
  });

  it('rejects a missing prompt or key word, a bad letter, or the wrong choice count', () => {
    rejects({ prompt: '' });
    rejects({ keyWord: '' });
    rejects({ letter: 'A' });
    rejects({ letter: 'ab' });
    rejects({ choices: ['a', 'b', 'e'] });
    rejects({ choices: ['a', 'b', 'e', 'G'] });
    rejects({ choices: ['b', 'a', 'e', 'e'] });
  });

  it('rejects an answer that is not the target letter', () => {
    rejects({ answer: 0 });
    rejects({ answer: 4 });
  });
});
