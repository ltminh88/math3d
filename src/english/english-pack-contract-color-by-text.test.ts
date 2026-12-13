import { describe, expect, it } from 'vitest';
import { isEnglishPack } from './english-pack-contract';

const ITEM = {
  kind: 'color-by-text',
  skillId: 'en-lwb-color-by-text',
  source: 'pack',
  sentence: 'The cat is orange.',
  colors: [
    { word: 'orange', picture: 'img:orange' },
    { word: 'blue', picture: '🔵' },
    { word: 'green', picture: '🟢' },
  ],
  objects: [
    { word: 'cat', picture: 'img:cat' },
    { word: 'dog', picture: '🐶' },
    { word: 'rabbit', picture: '🐰' },
  ],
  answerColor: 0,
  answerObject: 0,
};

const wb = (item: object, book = 'look-wb') => ({ version: 1, book, items: [item] });
const accepts = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(true);
const rejects = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(false);

describe('isEnglishPack: color-by-text', () => {
  it('accepts a sentence, three colors, three objects and both answer indices', () => {
    accepts({});
    accepts({ answerColor: 2, answerObject: 1 });
  });

  it('rejects a fourth color or a fourth object: the board holds three of each', () => {
    rejects({ colors: [...ITEM.colors, { word: 'pink', picture: '🩷' }] });
    rejects({ objects: [...ITEM.objects, { word: 'bird', picture: '🐦' }] });
  });

  it('rejects a missing sentence or too few colors or objects', () => {
    rejects({ sentence: '' });
    rejects({ colors: ITEM.colors.slice(0, 2) });
    rejects({ objects: ITEM.objects.slice(0, 2) });
    rejects({ colors: 'orange' });
    rejects({ objects: 'cat' });
  });

  it('rejects duplicate colors, duplicate objects and empty picture fields', () => {
    rejects({ colors: [ITEM.colors[0], ITEM.colors[0], ITEM.colors[1]] });
    rejects({ colors: [ITEM.colors[0], { word: 'blue', picture: 'img:orange' }, ITEM.colors[2]] });
    rejects({ objects: [ITEM.objects[0], ITEM.objects[0], ITEM.objects[1]] });
    rejects({ objects: [ITEM.objects[0], { word: 'dog', picture: 'img:cat' }, ITEM.objects[2]] });
    rejects({ colors: [{ word: '', picture: '🟠' }, ...ITEM.colors.slice(1)] });
    rejects({ objects: [{ word: '', picture: '🐱' }, ...ITEM.objects.slice(1)] });
    rejects({ objects: [{ word: 'cat', picture: '' }, ...ITEM.objects.slice(1)] });
  });

  it('rejects answer indices outside the palette or the scene', () => {
    rejects({ answerColor: -1 });
    rejects({ answerColor: 3 });
    rejects({ answerColor: 0.5 });
    rejects({ answerObject: -1 });
    rejects({ answerObject: 3 });
    rejects({ answerObject: '0' });
  });

  it('belongs to the look-wb book only', () => {
    expect(isEnglishPack(wb(ITEM, 'look'))).toBe(false);
    expect(isEnglishPack(wb(ITEM, 'cec'))).toBe(false);
  });
});
