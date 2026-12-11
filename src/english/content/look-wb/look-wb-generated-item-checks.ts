// Test-side checks for generated LOOK workbook items: the text a child reads or hears in an item,
// and the reasons an item could have more (or less) than one right answer.
import { grammaticalOrders } from '../../engine/sentence-builder-grammar';
import type { EnglishItem } from '../../english-types';
import { lookWordByName } from '../look/look-units';
import { LOOK_ALIKE_FAMILIES, lookAlike } from './look-wb-look-alike-families';

/** Every word, sentence or choice the item shows or speaks. */
export function itemTexts(item: EnglishItem): string[] {
  switch (item.kind) {
    case 'listen-pick-picture':
      return [item.word, ...item.choices.map((c) => c.word)];
    case 'match-pairs':
      return item.pairs.map((p) => p.word);
    case 'fill-pattern':
      return [item.sentence.join(' '), ...item.options, item.question ?? ''];
    case 'order-words':
      return item.skillId === 'en-lwb-spell'
        ? [item.words.join('')]
        : [item.words.join(' '), item.question ?? ''];
    case 'letter-pick':
      return [item.prompt];
    case 'read-and-answer':
      return [...item.text, item.question, ...item.choices];
    case 'true-false':
      return [item.sentence];
    case 'number-pictures':
      return [...item.lines];
    case 'word-search':
      return item.words.map((w) => w.word);
    case 'sentence-builder':
      return [item.cards.join(' ')];
    case 'place-sticker':
      return [
        item.instruction,
        ...item.stickers.map((sticker) => sticker.word),
        ...item.places.map((place) => place.phrase),
      ];
    case 'color-by-text':
      return [
        item.sentence,
        ...item.colors.map((color) => color.word),
        ...item.objects.map((object) => object.word),
      ];
      return [item.prompt, item.hint, ...item.options.map((option) => option.word)];
    case 'case-pair':
      // The key word is the phonics teaching word for the letter, not a LOOK unit word.
      return [item.prompt];
    default:
      return [];
  }
}

const distinct = (values: readonly string[]): boolean => new Set(values).size === values.length;

const pairsLookAlike = (words: readonly string[]): boolean =>
  words.some((a, i) => words.some((b, j) => i < j && lookAlike(a, b)));

const inFamily = (word: string): boolean => LOOK_ALIKE_FAMILIES.some((f) => f.includes(word));

/** Why the item may not have exactly one right answer (empty: it has exactly one). */
export function oneAnswerProblems(item: EnglishItem): string[] {
  const problems: string[] = [];
  const need = (ok: boolean, why: string) => {
    if (!ok) problems.push(why);
  };
  switch (item.kind) {
    case 'listen-pick-picture': {
      const words = item.choices.map((c) => c.word);
      need(words.filter((w) => w === item.word).length === 1, 'answer not once');
      need(distinct(item.choices.map((c) => c.picture)), 'two choices share a picture');
      need(!pairsLookAlike(words), 'two choices look alike');
      need(words.length >= 3, 'fewer than 3 choices');
      break;
    }
    case 'match-pairs': {
      need(distinct(item.pairs.map((p) => p.word)), 'two cards say the same');
      need(distinct(item.pairs.map((p) => p.picture)), 'two pictures are the same');
      if (item.skillId !== 'en-lwb-sentence-match')
        need(!pairsLookAlike(item.pairs.map((p) => p.word)), 'two pictures look alike');
      need(item.pairs.length >= 3, 'fewer than 3 pairs');
      break;
    }
    case 'fill-pattern': {
      const answer = item.sentence[item.blankIndex] as string;
      need(item.options.filter((o) => o === answer).length === 1, 'answer not once');
      need(distinct(item.options), 'two options are the same');
      need(item.picture !== undefined, 'a fill with no picture fits every option');
      const others = item.options.filter((o) => o !== answer);
      const picture = (w: string) =>
        lookWordByName(w)?.picture ?? lookWordByName(w.replace(/s$/, ''))?.picture;
      need(!others.some((o) => picture(o) === item.picture), 'a wrong option has the picture');
      need(item.options.length >= 3, 'fewer than 3 options');
      break;
    }
    case 'letter-pick':
      need(item.choices.filter((c) => c === item.answer).length === 1, 'answer not once');
      need(distinct(item.choices), 'two letters are the same');
      need(!inFamily(item.prompt), 'the picture could be another word');
      break;
    case 'read-and-answer':
      need(item.choices.filter((c) => c === item.answer).length === 1, 'answer not once');
      need(distinct(item.choices), 'two choices are the same');
      need(item.choices.length >= 3, 'a two-way choice: a hint leaves the answer');
      break;
    case 'order-words':
      need(item.skillId === 'en-lwb-spell', 'plain word order');
      need(item.words.length >= 3, 'too few tiles');
      break;
    case 'true-false':
      need(typeof item.answer === 'boolean', 'no yes/no answer');
      need(item.pictures.length >= 1, 'no picture to check');
      break;
    case 'number-pictures':
      need(distinct(item.pictures), 'two pictures are the same');
      need([...item.order].sort().join() === item.order.map((_, i) => i).join(), 'bad order');
      break;
    case 'word-search':
      need(distinct(item.words.map((w) => w.word)), 'a word twice');
      need(distinct(item.words.map((w) => w.picture)), 'a picture twice');
      break;
    case 'sentence-builder':
      need(grammaticalOrders(item.cards).length === 1, 'more than one order');
      break;
    case 'place-sticker': {
      const stickerWords = item.stickers.map((sticker) => sticker.word);
      const anchors = item.places.map((place) => place.anchor);
      need(item.stickers.length >= 3, 'fewer than 3 stickers');
      need(distinct(stickerWords), 'two stickers say the same');
      need(distinct(item.stickers.map((sticker) => sticker.picture)), 'two stickers look the same');
      need(!pairsLookAlike(stickerWords), 'two stickers look alike');
      need(item.places.length >= 3, 'fewer than 3 places');
      need(distinct(item.places.map((place) => place.phrase)), 'two places say the same');
      need(distinct(anchors), 'two places are by the same word');
      need(distinct(item.places.map((place) => place.picture)), 'two places look the same');
      need(!pairsLookAlike(anchors), 'two places look alike');
      need(
        Number.isInteger(item.answerSticker) &&
          item.answerSticker >= 0 &&
          item.answerSticker < item.stickers.length,
        'answer sticker out of range',
      );
      need(
        Number.isInteger(item.answerPlace) &&
          item.answerPlace >= 0 &&
          item.answerPlace < item.places.length,
        'answer place out of range',
      );
      break;
    }
    case 'color-by-text': {
      const colorWords = item.colors.map((color) => color.word);
      const objectWords = item.objects.map((object) => object.word);
      need(item.colors.length === 3, 'not exactly 3 colors');
      need(distinct(colorWords), 'two colors say the same');
      need(distinct(item.colors.map((color) => color.picture)), 'two colors look the same');
      need(item.objects.length === 3, 'not exactly 3 objects');
      need(distinct(objectWords), 'two objects say the same');
      need(distinct(item.objects.map((object) => object.picture)), 'two objects look the same');
      need(!pairsLookAlike(objectWords), 'two objects look alike');
      need(
        Number.isInteger(item.answerColor) &&
          item.answerColor >= 0 &&
          item.answerColor < item.colors.length,
        'answer color out of range',
      );
      need(
        Number.isInteger(item.answerObject) &&
          item.answerObject >= 0 &&
          item.answerObject < item.objects.length,
        'answer object out of range',
      );
      break;
    }
    case 'case-pair': {
      need(item.choices.length === 4, 'not 4 letters');
      need(distinct(item.choices), 'two letters are the same');
      need(item.choices[item.answer] === item.letter, 'answer is not the target letter');
      break;
    }
      need(item.options.length >= 3, 'fewer than 3 scenes');
      need(distinct(item.options.map((option) => option.word)), 'two scenes say the same');
      need(distinct(item.options.map((option) => option.picture)), 'two scenes look the same');
      need(
        Number.isInteger(item.answer) && item.answer >= 0 && item.answer < item.options.length,
        'answer out of range',
      );
      break;
    }
    default:
      problems.push(`kind ${item.kind} is not checked`);
  }
  return problems;
}
