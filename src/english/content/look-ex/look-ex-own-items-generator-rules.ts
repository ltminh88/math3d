// The word-choice rules of the generator that makes an own-written entry's kind, checked
// for every entry of a block: a written item must keep the same fairness rules as the
// generated item it stands in for on that script slot.
import { expect } from 'vitest';
import { pictureFillWrongWordOk } from '../../engine/items/picture-fill-item';
import { LOOK_U8_ANIMAL_ABILITIES } from '../look/look-u8-animal-abilities';
import { lookWordByName } from '../look/look-units';
import { clearOnBoard } from '../look-wb/look-wb-clear-pictures';
import { WORD_SEARCH_GRID_SIZES } from '../look-wb/look-wb-kind-support';
import { lookAlike } from '../look-wb/look-wb-look-alike-families';
import { wordsOf } from '../look-wb/look-wb-sentence-words';
import { CVC_SPELL_FROM_STAGE, CVC_SPELL_WORDS, SPELL_WORDS } from '../look-wb/look-wb-spell-words';
import { TRUE_FALSE_OBJECT_WORDS } from '../look-wb/look-wb-true-false-objects';
import { WORD_SEARCH_WORDS } from '../look-wb/look-wb-word-search-words';
import type { LookExOwnEntry } from './look-ex-own-item-types';
import { contentStageOf } from './look-ex-stage-table';
import { lookExUnitForStage } from './look-ex-units';
import { LOOK_EX_WORD_SEARCH } from './look-ex-word-search-words';

const NUMBER_WORDS = ['one', 'two', 'three', 'four', 'five'];

/** Sentence glue that names no thing, beside the objects, colours and counts. */
const TRUE_FALSE_GLUE =
  "i we my our a an the this that it it's is are there there's here see have has in on at with and can can't not no yes".split(
    ' ',
  );

const COLOR_WORDS = [
  'red',
  'blue',
  'green',
  'pink',
  'black',
  'white',
  'brown',
  'yellow',
  'purple',
  'orange',
  'gray',
];

/** The word-choice rules of the generator that makes this entry's kind. */
export function expectGeneratorRules(entry: LookExOwnEntry): void {
  const at = `stage ${entry.stage} ${entry.kind}`;
  const contentStage = contentStageOf(lookExUnitForStage(entry.stage));
  const clear = (word: string): boolean => {
    const bank = lookWordByName(word);
    return bank !== undefined && clearOnBoard(bank);
  };
  switch (entry.kind) {
    case 'match-pairs': {
      for (const word of entry.words)
        expect(clear(word), `${at} "${word}" clear on board`).toBe(true);
      const pictures = entry.words.map((w) => lookWordByName(w)?.picture);
      expect(new Set(pictures).size, `${at} pictures differ`).toBe(pictures.length);
      if (entry.skillId === 'en-lwb-sentence-match') {
        entry.words.forEach((word, i) => {
          for (const other of entry.words.slice(i + 1)) {
            expect(lookAlike(word, other), `${at} "${word}/${other}" not look-alike`).toBe(false);
          }
        });
        expect(entry.sentences, `${at} sentence board carries sentences`).toBeDefined();
        entry.sentences?.forEach((sentence, i) => {
          const named = wordsOf(sentence);
          expect(named.length, `${at} "${sentence}" at most 6 words`).toBeLessThanOrEqual(6);
          const own = entry.words[i] as string;
          expect(
            named.some((w) => w === own || w === `${own}s` || w === `${own}es`),
            `${at} "${sentence}" names ${own}`,
          ).toBe(true);
          for (const other of entry.words.filter((w) => w !== own)) {
            expect(
              named.some((w) => w === other || w === `${other}s` || w === `${other}es`),
              `${at} "${sentence}" does not name ${other}`,
            ).toBe(false);
          }
        });
      } else {
        expect(entry.sentences, `${at} word board carries no sentences`).toBeUndefined();
      }
      break;
    }
    case 'fill-pattern': {
      if (entry.pictureWord !== undefined) {
        const answer = entry.sentence[entry.blankIndex] as string;
        expect(entry.pictureWord, `${at} picture is the blank's word`).toBe(answer);
        expect(clear(answer), `${at} "${answer}" pictured clearly`).toBe(true);
        for (const option of entry.options.filter((o) => o !== answer)) {
          expect(
            pictureFillWrongWordOk(answer, option),
            `${at} wrong option "${option}" cannot stay true`,
          ).toBe(true);
        }
      }
      break;
    }
    case 'word-search': {
      const own = LOOK_EX_WORD_SEARCH[entry.stage];
      const pool = own?.words ?? WORD_SEARCH_WORDS[contentStage] ?? [];
      const size = own?.size ?? WORD_SEARCH_GRID_SIZES[contentStage];
      expect(size, `${at} grid size`).toBeDefined();
      expect(entry.words, `${at} word count for the grid`).toHaveLength(size === 6 ? 4 : 5);
      for (const word of entry.words) {
        expect(pool, `${at} "${word}" in the stage's search list`).toContain(word);
      }
      break;
    }
    case 'sentence-builder': {
      expect(clear(entry.word), `${at} "${entry.word}" pictured clearly`).toBe(true);
      const named = wordsOf(entry.sentence);
      for (const banned of ['can', 'is', 'in', 'on', 'at', ...COLOR_WORDS]) {
        expect(named, `${at} "${entry.sentence}" has no "${banned}"`).not.toContain(banned);
      }
      break;
    }
    case 'true-false': {
      for (const word of entry.pictureWords) {
        expect(TRUE_FALSE_OBJECT_WORDS, `${at} "${word}" is a true/false object`).toContain(word);
      }
      // The sentence may only name a listed object (plural allowed): a place or another
      // thing ("This is a zoo." over the giraffe picture) reads as true to the child even
      // when the answer is false. Colours and counts are the generator's other templates,
      // and the action after "can" ("The cow can walk.") names no thing.
      const objects = new Set(
        TRUE_FALSE_OBJECT_WORDS.flatMap((word) => [word, `${word}s`, `${word}es`]),
      );
      const named = wordsOf(entry.sentence);
      const canAt = named.findIndex((word) => word === 'can' || word === "can't");
      named.forEach((word, i) => {
        const allowed =
          objects.has(word) ||
          COLOR_WORDS.includes(word) ||
          NUMBER_WORDS.includes(word) ||
          TRUE_FALSE_GLUE.includes(word) ||
          i === canAt + 1;
        expect(
          allowed,
          `${at} "${entry.sentence}" names only true/false objects, not "${word}"`,
        ).toBe(true);
      });
      const namedObjects = TRUE_FALSE_OBJECT_WORDS.filter((word) =>
        named.some((w) => w === word || w === `${word}s` || w === `${word}es`),
      );
      if (entry.answer) {
        expect(
          namedObjects.some((word) => entry.pictureWords.includes(word)),
          `${at} "${entry.sentence}" names a pictured object`,
        ).toBe(true);
      } else {
        for (const word of namedObjects.filter((w) => !entry.pictureWords.includes(w))) {
          for (const pictured of entry.pictureWords) {
            expect(
              lookAlike(word, pictured),
              `${at} "${entry.sentence}" does not name look-alike "${word}" of "${pictured}"`,
            ).toBe(false);
          }
        }
      }
      const modalAt = named.findIndex((word) => word === 'can' || word === "can't");
      if (modalAt >= 0) {
        const animal = namedObjects[0];
        const abilities = animal ? LOOK_U8_ANIMAL_ABILITIES[animal] : undefined;
        if (animal && abilities) {
          const verb = named[modalAt + 1] as string;
          const claimPositive = named[modalAt] === 'can';
          const expected = claimPositive === entry.answer ? abilities.can : abilities.cannot;
          expect(
            expected.includes(verb),
            `${at} "${entry.sentence}" keeps the ${animal} ability table`,
          ).toBe(true);
        }
      }
      break;
    }
    case 'order-words': {
      const pool = contentStage >= CVC_SPELL_FROM_STAGE ? CVC_SPELL_WORDS : SPELL_WORDS;
      expect(pool, `${at} "${entry.word}" in the spelling list`).toContain(entry.word);
      break;
    }
    default:
      break;
  }
}
