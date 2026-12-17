// Shared checks for a block of own-written extra-book items: each stage holds at least its
// target count, every entry is reachable from a real script slot of its stage and drawable
// through the real draw, fingerprints never repeat, every written line uses only words the
// stage has taught plus everyday glue words, and every entry keeps the word-choice rules of
// the generator that makes its kind. Each block keeps its own target test on top of these.
import { expect } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { englishItemFingerprint } from '../../engine/english-item-fingerprint';
import { pictureFillWrongWordOk } from '../../engine/items/picture-fill-item';
import {
  buildLookExOwnItem,
  drawLookExOwnItem,
  fitsPlannedRound,
  lookExOwnEntryTexts,
} from '../../engine/look-ex-own-item';
import { isEnglishPack } from '../../english-pack-contract';
import { lookWordByName } from '../look/look-units';
import { clearOnBoard, lookWbFirstLetterPool } from '../look-wb/look-wb-clear-pictures';
import { oneAnswerProblems } from '../look-wb/look-wb-generated-item-checks';
import { WORD_SEARCH_GRID_SIZES } from '../look-wb/look-wb-kind-support';
import {
  EVERYDAY_WORDS_LATER_STAGES,
  EVERYDAY_WORDS_STAGES_2_3,
  wordsOf,
} from '../look-wb/look-wb-sentence-words';
import { CVC_SPELL_FROM_STAGE, CVC_SPELL_WORDS, SPELL_WORDS } from '../look-wb/look-wb-spell-words';
import { TRUE_FALSE_OBJECT_WORDS } from '../look-wb/look-wb-true-false-objects';
import { WORD_SEARCH_WORDS } from '../look-wb/look-wb-word-search-words';
import { lookExKnownWordList } from './look-ex-known-words';
import type { LookExOwnEntry } from './look-ex-own-item-types';
import { contentStageOf } from './look-ex-stage-table';
import { lookExUnitForStage } from './look-ex-units';
import { LOOK_EX_WORD_SEARCH } from './look-ex-word-search-words';

/** Question glue a reading question may use beside taught and everyday words. */
const QUESTION_WORDS = ['what', 'how', 'many', 'do', 'where', 'color'];

/** The lines an entry shows the child, for the taught-words check. */
function entryLines(entry: LookExOwnEntry): string[] {
  switch (entry.kind) {
    case 'letter-pick':
    case 'order-words':
      return [entry.word];
    case 'match-pairs':
      return entry.sentences ? [...entry.sentences] : [...entry.words];
    case 'word-search':
      return [...entry.words];
    case 'sentence-builder':
      return [entry.sentence, entry.word];
    case 'read-and-answer':
      return [...entry.text, entry.question, ...entry.choices];
    case 'color-by-text':
      return [
        `The ${entry.object} is ${entry.color}.`,
        ...entry.objectDistractors,
        ...entry.colorDistractors,
      ];
    case 'true-false':
      return [entry.sentence, ...entry.pictureWords];
    case 'fill-pattern':
      return [entry.sentence.join(' '), ...entry.options, entry.question ?? ''];
  }
}

/** Words of `line` the stage has neither taught nor allowed as glue. */
function untaughtIn(entry: LookExOwnEntry, line: string): string[] {
  const taught = new Set(lookExKnownWordList(entry.stage).flatMap((w) => wordsOf(w.word)));
  const glue = new Set([
    ...EVERYDAY_WORDS_STAGES_2_3,
    ...EVERYDAY_WORDS_LATER_STAGES,
    ...QUESTION_WORDS,
  ]);
  const known = (word: string): boolean =>
    [word, word.replace(/s$/, ''), word.replace(/es$/, '')].some(
      (form) => taught.has(form) || glue.has(form),
    );
  return wordsOf(line).filter((word) => !known(word));
}

/** Stage counts reach their targets, every entry is reachable, fingerprints are distinct. */
export function expectOwnItemTargets(
  entries: readonly LookExOwnEntry[],
  targets: Readonly<Record<number, number>>,
): void {
  for (const entry of entries) {
    expect(entry.stage in targets, `stage ${entry.stage} has a target`).toBe(true);
  }
  for (const [stage, target] of Object.entries(targets)) {
    const count = entries.filter((e) => e.stage === Number(stage)).length;
    expect(count, `stage ${stage} own-written count`).toBeGreaterThanOrEqual(target);
  }
  const fingerprints = new Set<number>();
  for (const entry of entries) {
    const unit = lookExUnitForStage(entry.stage);
    const reachable = (unit.script ?? []).some((slot) => fitsPlannedRound(entry, slot, unit));
    expect(reachable, `stage ${entry.stage} ${entry.skillId}/${entry.kind} reachable`).toBe(true);
    const fingerprint = englishItemFingerprint(buildLookExOwnItem(entry, 1, mulberry32(1)));
    expect(fingerprints.has(fingerprint), `stage ${entry.stage} ${entry.kind} fingerprint`).toBe(
      false,
    );
    fingerprints.add(fingerprint);
  }
}

/** Every written line uses taught or glue words, and every answer is the only right one. */
export function expectOwnItemSentenceRules(entries: readonly LookExOwnEntry[]): void {
  for (const entry of entries) {
    for (const line of entryLines(entry)) {
      expect(untaughtIn(entry, line), `stage ${entry.stage} "${line}"`).toEqual([]);
    }
    // Building the item proves every pictured word has a picture.
    const item = buildLookExOwnItem(entry, 1, mulberry32(3));
    expect(item.kind).toBe(entry.kind);
    expect(item.skillId).toBe(entry.skillId);
    expect(oneAnswerProblems(item), `stage ${entry.stage} ${entry.kind} one answer`).toEqual([]);
    expect(
      isEnglishPack({ version: 1, book: 'look-ex', items: [item] }),
      `stage ${entry.stage} ${entry.kind} pack contract`,
    ).toBe(true);
    if (entry.kind === 'letter-pick') {
      const pool = lookWbFirstLetterPool({
        stage: contentStageOf(lookExUnitForStage(entry.stage)),
      }).map((w) => w.word);
      expect(pool, `stage ${entry.stage} first-letter word`).toContain(entry.word);
    }
    for (const text of lookExOwnEntryTexts(entry)) expect(text.trim()).not.toBe('');
    expectGeneratorRules(entry);
  }
}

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
function expectGeneratorRules(entry: LookExOwnEntry): void {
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
            expect(named, `${at} "${sentence}" does not name ${other}`).not.toContain(other);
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

/**
 * Every entry comes out of the real draw on a real script round of its stage: with every
 * other fitting entry already seen, the draw returns this one.
 */
export function expectOwnItemsDrawable(
  entries: readonly LookExOwnEntry[],
  targets: Readonly<Record<number, number>>,
): void {
  for (const entry of entries) {
    expect(entry.stage in targets, `stage ${entry.stage} has a target`).toBe(true);
    const unit = lookExUnitForStage(entry.stage);
    const rounds = (unit.script ?? []).filter((slot) => fitsPlannedRound(entry, slot, unit));
    expect(rounds.length, `stage ${entry.stage} ${entry.kind} fits a script round`).toBeGreaterThan(
      0,
    );
    const fingerprint = englishItemFingerprint(buildLookExOwnItem(entry, 1, mulberry32(1)));
    const seen = entries
      .filter(
        (other) => other !== entry && rounds.some((slot) => fitsPlannedRound(other, slot, unit)),
      )
      .map((other) => englishItemFingerprint(buildLookExOwnItem(other, 1, mulberry32(1))));
    const drawn = drawLookExOwnItem(
      { ...(rounds[0] as object), source: 'own' } as Parameters<typeof drawLookExOwnItem>[0],
      1,
      unit,
      mulberry32(5),
      seen,
    );
    expect(drawn?.fingerprint, `stage ${entry.stage} ${entry.kind} drawn`).toBe(fingerprint);
  }
}
