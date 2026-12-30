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
import { headOf, shuffled } from './viet-pick';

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
  // Before a glide rhyme the sound is written qu, never c: no card pair joins c to oa.
  const glide = (rhyme: string): boolean =>
    /^(oa|oe|oă|oâ|uê|uy|uâ|uơ)/.test(rhyme) || rhyme.startsWith('oăng');
  const clean = (initialCards: string[], rhymeCards: string[], tones: Tone[]): boolean =>
    initialCards.every((initial) =>
      rhymeCards.every((rhyme) =>
        tones.every((tone) => {
          if (initial === 'c' && glide(rhyme)) return false;
          const joined = joinSyllable(initial, rhyme, tone);
          return !isBlockedSyllable(joined) && !names.has(joined);
        }),
      ),
    );
  // Cards are dealt one by one: the right card first, then a card easily mixed up with
  // it when the stage has taught one, then any card — each only while every joining of
  // the cards already lying there stays clean. A row that cannot fill is dealt again.
  let initialCards: string[] = [];
  let rhymeCards: string[] = [];
  let tones: Tone[] = [];
  const fill = <T>(row: T[], confusables: readonly T[], all: readonly T[]): boolean => {
    const tryCards = (cards: readonly T[], upTo: number): void => {
      for (const card of shuffled(rng, cards)) {
        if (row.length >= upTo) return;
        if (row.includes(card)) continue;
        row.push(card);
        if (!clean(initialCards, rhymeCards, tones)) row.pop();
      }
    };
    if (confusables.some((one) => !row.includes(one))) {
      tryCards(confusables, 2);
      if (row.length < 2) return false;
    }
    tryCards(all, 3);
    return row.length === 3;
  };
  let dealt = false;
  for (let attempt = 0; attempt < 200 && !dealt; attempt++) {
    initialCards = [head.initial];
    rhymeCards = [head.rhyme];
    tones = [head.tone];
    dealt =
      fill(
        tones,
        CONFUSABLE_TONES.includes(head.tone)
          ? CONFUSABLE_TONES.filter((tone) => tone !== head.tone)
          : [],
        'ctp'.includes(head.rhyme.slice(-1)) && head.rhyme.length > 1
          ? (['ngang', 'sac', 'nang'] as Tone[])
          : [...TONES],
      ) &&
      fill(rhymeCards, confusablesOf(CONFUSABLE_RHYMES, head.rhyme, known.rhymes), rhymes) &&
      fill(
        initialCards,
        confusablesOf(CONFUSABLE_INITIALS, head.initial, known.initials),
        initials,
      );
  }
  if (!dealt) throw new Error(`no clean build cards for ${word} at stage ${stage}`);
  initialCards = shuffled(rng, initialCards);
  rhymeCards = shuffled(rng, rhymeCards);
  tones = shuffled(rng, tones);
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
