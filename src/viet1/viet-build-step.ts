// The build-a-syllable step: an `order` step whose nine tiles lie in three rows.
import type { Rng } from '../learning/seeded-rng';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import {
  CONFUSABLE_INITIALS,
  CONFUSABLE_RHYMES,
  CONFUSABLE_TONES,
  confusablesOf,
} from './same-sound';
import { joinSyllable, TONE_NAMES, TONES, type Tone } from './syllable';
import type { VietItem } from './viet-item';
import { headOf, pick, shuffled } from './viet-pick';

/** Cards for building or splitting: three rows of three, the right part in each row among
 * near ones a child easily mixes up with it. No joining of the cards is a blocked syllable
 * or another right name of the picture. A draw that cannot fill a row cleanly is drawn
 * again, so a row never stands with fewer than three cards. */
export function buildStep(
  rng: Rng,
  stage: number,
  word: string,
  alsoCalled: readonly string[] = [],
): VietItem['steps'] {
  const head = headOf(word) as NonNullable<ReturnType<typeof headOf>>;
  const known = learnedBy(stage);
  const initials = [...known.initials].filter((initial) => initial !== '');
  const rhymes = [...known.rhymes];
  // alsoCalled holds the syllables of other names; the word itself is the right joining.
  const names = new Set(alsoCalled.filter((name) => name !== word));
  const clean = (initialCards: string[], rhymeCards: string[], tones: Tone[]): boolean =>
    initialCards.every((initial) =>
      rhymeCards.every((rhyme) =>
        tones.every((tone) => {
          const joined = joinSyllable(initial, rhyme, tone);
          return !isBlockedSyllable(joined) && !names.has(joined);
        }),
      ),
    );
  // One row: the right card, one card easily mixed up with it when the stage has taught
  // such a card, and one more, shuffled.
  const drawRow = (right: string, all: string[], confusables: string[]): string[] => {
    const wrong: string[] = [];
    if (confusables.length) wrong.push(pick(rng, confusables));
    for (const value of shuffled(
      rng,
      all.filter((one) => one !== right && !wrong.includes(one)),
    )) {
      if (wrong.length >= 2) break;
      wrong.push(value);
    }
    return shuffled(rng, [right, ...wrong]);
  };
  let initialCards: string[] = [];
  let rhymeCards: string[] = [];
  let tones: Tone[] = [];
  for (let attempt = 0; attempt < 1000; attempt++) {
    tones = drawRow(
      head.tone,
      // A rhyme ending in c, t or p: only sắc, nặng and no mark stand in the row.
      'ctp'.includes(head.rhyme.slice(-1)) ? ['ngang', 'sac', 'nang'] : [...TONES],
      CONFUSABLE_TONES.includes(head.tone)
        ? CONFUSABLE_TONES.filter((tone) => tone !== head.tone)
        : [],
    ) as Tone[];
    rhymeCards = drawRow(
      head.rhyme,
      rhymes,
      confusablesOf(CONFUSABLE_RHYMES, head.rhyme, known.rhymes),
    );
    initialCards = drawRow(
      head.initial,
      initials,
      confusablesOf(CONFUSABLE_INITIALS, head.initial, known.initials),
    );
    if (
      initialCards.length === 3 &&
      rhymeCards.length === 3 &&
      tones.length === 3 &&
      clean(initialCards, rhymeCards, tones)
    )
      break;
    if (attempt === 999) throw new Error(`no clean build cards for ${word} at stage ${stage}`);
  }
  const toneCards = tones.map((tone) => TONE_NAMES[tone]);
  const tiles = [...initialCards, ...rhymeCards, ...toneCards];
  return [
    {
      kind: 'order',
      prompt: { key: '' },
      tiles: tiles.map((tile) => ({ key: 'word', params: { word: tile } })),
      answer: [
        initialCards.indexOf(head.initial),
        3 + rhymeCards.indexOf(head.rhyme),
        6 + tones.indexOf(head.tone),
      ],
      rows: { initials: initialCards, rhymes: rhymeCards, tones: toneCards },
    },
  ];
}
