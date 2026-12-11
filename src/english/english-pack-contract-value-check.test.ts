import { describe, expect, it } from 'vitest';
import { isEnglishPack } from './english-pack-contract';

const ITEM = {
  kind: 'value-check',
  skillId: 'en-lwb-value-check',
  source: 'pack',
  prompt: 'Who is kind?',
  value: 'kind',
  hint: 'Look for someone sharing.',
  options: [
    { word: 'ball', picture: 'img:share' },
    { word: 'kite', picture: 'data:image/svg+xml,b' },
    { word: 'doll', picture: 'data:image/svg+xml,c' },
  ],
  answer: 0,
};

const wb = (item: object, book = 'look-wb') => ({ version: 1, book, items: [item] });
const accepts = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(true);
const rejects = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(false);

describe('isEnglishPack: value-check', () => {
  it('accepts a prompt, value, hint, three scenes and the answer index', () => {
    accepts({});
    accepts({ answer: 2 });
  });

  it('rejects a missing prompt, value or hint, or too few scenes', () => {
    rejects({ prompt: '' });
    rejects({ value: '' });
    rejects({ hint: '' });
    rejects({ options: ITEM.options.slice(0, 2) });
    rejects({ options: 'ball' });
  });

  it('rejects duplicate scenes and empty picture fields', () => {
    rejects({ options: [ITEM.options[0], ITEM.options[0], ITEM.options[1]] });
    rejects({
      options: [ITEM.options[0], { word: 'kite', picture: 'img:share' }, ITEM.options[2]],
    });
    rejects({ options: [{ word: '', picture: 'data:image/svg+xml,a' }, ...ITEM.options.slice(1)] });
    rejects({ options: [{ word: 'ball', picture: '' }, ...ITEM.options.slice(1)] });
  });

  it('rejects an answer index outside the scenes', () => {
    rejects({ answer: -1 });
    rejects({ answer: 3 });
    rejects({ answer: 0.5 });
    rejects({ answer: '0' });
  });

  it('belongs to the look-wb book only', () => {
    expect(isEnglishPack(wb(ITEM, 'look'))).toBe(false);
    expect(isEnglishPack(wb(ITEM, 'cec'))).toBe(false);
  });
});
