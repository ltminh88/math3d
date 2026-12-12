import { describe, expect, it } from 'vitest';
import { isEnglishPack } from './english-pack-contract';

const ITEM = {
  kind: 'place-sticker',
  skillId: 'en-lwb-place-sticker',
  source: 'pack',
  instruction: 'Put the ball under the desk.',
  stickers: [
    { word: 'ball', picture: 'img:ball' },
    { word: 'doll', picture: '🪆' },
    { word: 'robot', picture: '🤖' },
  ],
  places: [
    { phrase: 'under the desk', anchor: 'desk', picture: 'img:desk' },
    { phrase: 'on the bag', anchor: 'bag', picture: '🎒' },
    { phrase: 'next to the book', anchor: 'book', picture: '📖' },
  ],
  answerSticker: 0,
  answerPlace: 0,
};

const wb = (item: object, book = 'look-wb') => ({ version: 1, book, items: [item] });
const accepts = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(true);
const rejects = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(false);

describe('isEnglishPack: place-sticker', () => {
  it('accepts a command, three stickers, three places and both answer indices', () => {
    accepts({});
    accepts({ answerSticker: 2, answerPlace: 1 });
  });

  it('rejects a missing command or too few stickers or places', () => {
    rejects({ instruction: '' });
    rejects({ stickers: ITEM.stickers.slice(0, 2) });
    rejects({ places: ITEM.places.slice(0, 2) });
    rejects({ stickers: 'ball' });
    rejects({ places: 'desk' });
  });

  it('rejects duplicate stickers, duplicate places and empty picture fields', () => {
    rejects({ stickers: [ITEM.stickers[0], ITEM.stickers[0], ITEM.stickers[1]] });
    rejects({
      stickers: [ITEM.stickers[0], { word: 'doll', picture: 'img:ball' }, ITEM.stickers[2]],
    });
    rejects({ places: [ITEM.places[0], ITEM.places[0], ITEM.places[1]] });
    rejects({
      places: [
        ITEM.places[0],
        { phrase: 'on the bag', anchor: 'bag', picture: 'img:desk' },
        ITEM.places[2],
      ],
    });
    rejects({ stickers: [{ word: '', picture: '⚽' }, ...ITEM.stickers.slice(1)] });
    rejects({ places: [{ phrase: '', anchor: 'desk', picture: '🪑' }, ...ITEM.places.slice(1)] });
    rejects({
      places: [{ phrase: 'under the desk', anchor: '', picture: '🪑' }, ...ITEM.places.slice(1)],
    });
  });

  it('rejects answer indices outside the tray or the scene', () => {
    rejects({ answerSticker: -1 });
    rejects({ answerSticker: 3 });
    rejects({ answerSticker: 0.5 });
    rejects({ answerPlace: -1 });
    rejects({ answerPlace: 3 });
    rejects({ answerPlace: '0' });
  });

  it('belongs to the look-wb book only', () => {
    expect(isEnglishPack(wb(ITEM, 'look'))).toBe(false);
    expect(isEnglishPack(wb(ITEM, 'cec'))).toBe(false);
  });
});
