// The build-a-syllable step: an `order` step whose nine tiles lie in three rows.
import type { Rng } from '../learning/seeded-rng';
import { isBlockedSyllable } from './blocked-syllables';
import { learnedBy } from './learning-order';
import { joinSyllable, TONE_NAMES, TONES, type Tone } from './syllable';
import type { VietItem } from './viet-item';
import { headOf, shuffled } from './viet-pick';

/** Cards for building or splitting: three rows of three, the right part in each row among
 * near ones, no card joining to a blocked syllable with any other card. A draw that cannot
 * fill a row cleanly is drawn again, so a row never stands with one card. */
export function buildStep(rng: Rng, stage: number, word: string): VietItem['steps'] {
  const head = headOf(word) as NonNullable<ReturnType<typeof headOf>>;
  const known = learnedBy(stage);
  const initials = [...known.initials].filter((initial) => initial !== '');
  const rhymes = [...known.rhymes];
  const clean = (initialsTry: string[], rhymesTry: string[], tonesTry: Tone[]): boolean =>
    initialsTry.every((initial) =>
      rhymesTry.every((rhyme) =>
        tonesTry.every((tone) => !isBlockedSyllable(joinSyllable(initial, rhyme, tone))),
      ),
    );
  const drawCards = (right: string, all: string[], others: (v: string) => boolean): string[] => {
    const cards = [right];
    for (const value of shuffled(
      rng,
      all.filter((v) => v !== right),
    ))
      if (cards.length < 3 && others(value)) cards.push(value);
    return shuffled(rng, cards);
  };
  let initialCards: string[] = [];
  let rhymeCards: string[] = [];
  let tones: Tone[] = [];
  for (let attempt = 0; attempt < 200; attempt++) {
    tones = drawCards(head.tone, [...TONES], () => true) as Tone[];
    rhymeCards = drawCards(head.rhyme, rhymes, (rhyme) => clean([head.initial], [rhyme], tones));
    initialCards = drawCards(head.initial, initials, (initial) =>
      clean([initial], rhymeCards, tones),
    );
    if (
      initialCards.length === 3 &&
      rhymeCards.length === 3 &&
      tones.length === 3 &&
      clean(initialCards, rhymeCards, tones)
    )
      break;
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
