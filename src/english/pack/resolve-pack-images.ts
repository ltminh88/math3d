// Pack pictures by reference: a pack item may name a picture as `img:<id>`, and the pack's own
// `images` map holds that picture as a data image. The run swaps each reference for the data
// image before the item is shown. Only the pack's own map is read and only `data:image/` values
// are used, so a pack can never make the game load an outside URL. A missing or unusable id
// falls back to the word bank's picture, then to the listen placeholder.
import { lookWordByName } from '../content/look/look-units';
import { wordByName } from '../content/word-bank';
import type { EnglishItem, EnglishPack, EnglishPictureChoice } from '../english-types';

const REF = 'img:';
const PLACEHOLDER = '🖼️';

const defaultBankPicture = (word: string): string | null =>
  lookWordByName(word)?.picture ?? wordByName(word)?.picture ?? null;

export function resolvePackImages(
  pack: EnglishPack,
  bankPicture: (word: string) => string | null = defaultBankPicture,
): EnglishItem[] {
  const images = pack.images ?? {};
  const imageFor = (ref: string): string | undefined => {
    const id = ref.slice(REF.length);
    const data = Object.hasOwn(images, id) ? images[id] : undefined;
    return data?.startsWith('data:image/') ? data : undefined;
  };
  const resolve = (picture: string, word: string): string =>
    picture.startsWith(REF) ? (imageFor(picture) ?? bankPicture(word) ?? PLACEHOLDER) : picture;
  const resolveAll = (choices: readonly EnglishPictureChoice[]): EnglishPictureChoice[] =>
    choices.map((c) => ({ word: c.word, picture: resolve(c.picture, c.word) }));
  const hasRef = (choices: readonly EnglishPictureChoice[]): boolean =>
    choices.some((c) => c.picture.startsWith(REF));

  return pack.items.map((item): EnglishItem => {
    switch (item.kind) {
      case 'listen-pick-picture':
      case 'same-initial-sound':
        return hasRef(item.choices) ? { ...item, choices: resolveAll(item.choices) } : item;
      case 'match-pairs':
        return hasRef(item.pairs) ? { ...item, pairs: resolveAll(item.pairs) } : item;
      case 'letter-pick':
        return item.picture?.startsWith(REF)
          ? { ...item, picture: imageFor(item.picture) ?? bankPicture(item.prompt) }
          : item;
      case 'order-words':
        return item.picture?.startsWith(REF)
          ? { ...item, picture: resolve(item.picture, item.words.join('')) }
          : item;
      case 'fill-pattern':
        return item.picture?.startsWith(REF)
          ? { ...item, picture: resolve(item.picture, item.sentence[item.blankIndex] ?? '') }
          : item;
      case 'true-false':
      case 'number-pictures':
        return item.pictures.some((p) => p.startsWith(REF))
          ? {
              ...item,
              pictures: item.pictures.map((p) =>
                p.startsWith(REF) ? (imageFor(p) ?? PLACEHOLDER) : p,
              ),
            }
          : item;
      case 'sentence-builder':
        return item.picture.startsWith(REF)
          ? { ...item, picture: resolve(item.picture, item.cards.at(-1) ?? '') }
          : item;
      case 'place-sticker': {
        const stickers = hasRef(item.stickers) ? resolveAll(item.stickers) : item.stickers;
        const places = item.places.some((place) => place.picture.startsWith(REF))
          ? item.places.map((place) => ({
              ...place,
              picture: resolve(place.picture, place.anchor),
            }))
          : item.places;
        return stickers === item.stickers && places === item.places
          ? item
          : { ...item, stickers, places };
      }
      case 'color-by-text': {
        const colors = hasRef(item.colors) ? resolveAll(item.colors) : item.colors;
        const objects = hasRef(item.objects) ? resolveAll(item.objects) : item.objects;
        return colors === item.colors && objects === item.objects
          ? item
          : { ...item, colors, objects };
      }
      case 'value-check':
        return hasRef(item.options) ? { ...item, options: resolveAll(item.options) } : item;
      case 'word-search':
        return item.words.some((w) => w.picture.startsWith(REF))
          ? {
              ...item,
              words: item.words.map((w) => ({ ...w, picture: resolve(w.picture, w.word) })),
            }
          : item;
      default:
        return item;
    }
  });
}
