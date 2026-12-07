import { describe, expect, it } from 'vitest';
import { isEnglishPack } from './english-pack-contract';

const ITEM = {
  kind: 'sentence-builder',
  skillId: 'en-lwb-sentence-builder',
  source: 'pack',
  cards: ['Zibbet', 'hugs', 'a', 'quokka'],
  picture: 'img:look-wb-3-quokka',
  showPicture: true,
};

const wb = (item: object, book = 'look-wb') => ({ version: 1, book, items: [item] });
const accepts = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(true);
const rejects = (patch: object) => expect(isEnglishPack(wb({ ...ITEM, ...patch }))).toBe(false);

describe('isEnglishPack: sentence-builder', () => {
  it('accepts word cards in order, a picture and the picture flag', () => {
    accepts({});
    accepts({ showPicture: false, picture: '🐨' });
    accepts({ cards: ['Zibbet', 'hops'] });
    accepts({ cards: ['Zibbet', 'has', 'a', 'teddy bear'] });
  });

  it('rejects fewer than 2 cards, an empty or non-string card', () => {
    rejects({ cards: ['Zibbet'] });
    rejects({ cards: [] });
    rejects({ cards: ['Zibbet', ''] });
    rejects({ cards: ['Zibbet', 3] });
    rejects({ cards: 'Zibbet hops' });
  });

  it('rejects a card carrying the end mark the board adds itself', () => {
    rejects({ cards: ['Zibbet', 'hops.'] });
    rejects({ cards: ['Zibbet', 'hops', '.'] });
    rejects({ cards: ['Does', 'Zibbet', 'hop?'] });
    rejects({ cards: ['Zibbet', 'hops!'] });
  });

  it('rejects a missing or empty picture and a non-boolean flag', () => {
    rejects({ picture: '' });
    rejects({ picture: undefined });
    rejects({ showPicture: 'yes' });
    rejects({ showPicture: undefined });
  });

  it('belongs to the look-wb book only', () => {
    expect(isEnglishPack(wb(ITEM, 'look'))).toBe(false);
    expect(isEnglishPack(wb(ITEM, 'cec'))).toBe(false);
  });
});
