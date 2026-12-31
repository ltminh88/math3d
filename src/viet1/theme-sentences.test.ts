// The theme sentences of stages 13 and 14: three to five syllables, a scene
// of who and what where one fits, wrong words that fit neither the scene nor
// the words alone, and every syllable sound and unblocked.
import { describe, expect, it } from 'vitest';
import { LOOK_SVG_PICTURES } from '../english/content/look/look-svg-pictures';
import { SVG_PICTURES } from '../english/content/svg-pictures';
import { isBlockedSyllable } from './blocked-syllables';
import { isPartOf, PICTURE_NAMES, readsAlike, TABLE_PICTURES } from './sentence-checks';
import { STAGE9_SENTENCES } from './sentences-stage9';
import { STAGE10_SENTENCES } from './sentences-stage10';
import { STAGE11_SENTENCES } from './sentences-stage11';
import { STAGE12_SENTENCES } from './sentences-stage12';
import { isSoundSyllable, splitSyllable } from './syllable';
import type { ThemeSentence } from './theme-sentence';
import { STAGE13_THEME_SENTENCES } from './theme-sentences-stage13';
import { STAGE14_THEME_SENTENCES } from './theme-sentences-stage14';
import { STAGE15_THEME_SENTENCES } from './theme-sentences-stage15';
import { VIET_DRAWN_PICTURES } from './viet-drawn-pictures';

const STAGES: readonly (readonly [number, readonly ThemeSentence[]])[] = [
  [13, STAGE13_THEME_SENTENCES],
  [14, STAGE14_THEME_SENTENCES],
  [15, STAGE15_THEME_SENTENCES],
];

// The verb is the second card and its object the last card, in these tables
// and in the short sentences of stages 9 to 12 alike.
const verbObject = (cards: readonly string[]): string =>
  `${cards[1] ?? ''}|${cards[cards.length - 1] ?? ''}`;

const EARLIER = new Set(
  [
    STAGE9_SENTENCES,
    STAGE10_SENTENCES,
    STAGE11_SENTENCES,
    STAGE12_SENTENCES,
    STAGE13_THEME_SENTENCES,
    STAGE14_THEME_SENTENCES,
  ]
    .flat()
    .map((sentence) => verbObject(sentence.cards)),
);

const knownPicture = (picture: string): boolean =>
  picture.startsWith('svg:')
    ? picture.slice(4) in VIET_DRAWN_PICTURES ||
      picture.slice(4) in LOOK_SVG_PICTURES ||
      picture.slice(4) in SVG_PICTURES
    : TABLE_PICTURES.has(picture);

describe('the theme sentences', () => {
  it.each(STAGES)('stage %i has 48 sentences, each 3 to 5 syllables and cards', (_s, sentences) => {
    expect(sentences).toHaveLength(48);
    expect(new Set(sentences.map((one) => one.cards.join('|'))).size).toBe(48);
    for (const sentence of sentences) {
      const text = sentence.cards.join(' ');
      expect(sentence.cards.length, text).toBeGreaterThanOrEqual(3);
      expect(sentence.cards.length, text).toBeLessThanOrEqual(5);
      expect(text.split(' ').length, text).toBeGreaterThanOrEqual(3);
      expect(text.split(' ').length, text).toBeLessThanOrEqual(5);
      expect(text, text).toBe(text.toLowerCase());
      expect(text, text).not.toContain('.');
    }
  });

  it('every syllable splits, is sound and unblocked', () => {
    for (const [, sentences] of STAGES)
      for (const sentence of sentences)
        for (const word of [...sentence.cards, ...sentence.wrong])
          for (const syllable of word.split(' ')) {
            expect(splitSyllable(syllable), word).toBeDefined();
            expect(isSoundSyllable(syllable), word).toBe(true);
            expect(isBlockedSyllable(syllable), word).toBe(false);
          }
  });

  it('the asked card stands in the sentence, the wrong words nowhere near it', () => {
    for (const [, sentences] of STAGES)
      for (const sentence of sentences) {
        expect(sentence.cards, sentence.asked).toContain(sentence.asked);
        expect(new Set(sentence.wrong).size, sentence.asked).toBe(2);
        for (const wrong of sentence.wrong) {
          expect(wrong, sentence.asked).not.toBe(sentence.asked);
          expect(isPartOf(wrong, sentence.asked), `${sentence.asked} / ${wrong}`).toBe(false);
          expect(isPartOf(sentence.asked, wrong), `${sentence.asked} / ${wrong}`).toBe(false);
          expect(wrong.split(' ').length, wrong).toBe(sentence.asked.split(' ').length);
          for (const card of sentence.cards)
            if (card !== sentence.asked) expect(wrong, card).not.toBe(card);
          for (const picture of sentence.pictures ?? [])
            expect(PICTURE_NAMES.get(picture)?.has(wrong), `${picture} / ${wrong}`).not.toBe(true);
        }
        const words = [sentence.asked, ...sentence.wrong];
        for (let i = 0; i < words.length; i++)
          for (let j = i + 1; j < words.length; j++)
            expect(readsAlike(words[i] ?? '', words[j] ?? ''), words.join(' / ')).toBe(false);
      }
  });

  it('no wrong word stands more than twice in one table', () => {
    for (const [, sentences] of STAGES) {
      const counts = new Map<string, number>();
      for (const sentence of sentences)
        for (const wrong of sentence.wrong) counts.set(wrong, (counts.get(wrong) ?? 0) + 1);
      for (const [wrong, count] of counts) expect(count, wrong).toBeLessThanOrEqual(2);
    }
  });

  it('at least 24 scenes, each known, no pair twice, each sharing one picture', () => {
    for (const [, sentences] of STAGES) {
      const scenes = sentences.filter((one) => one.pictures);
      expect(scenes.length).toBeGreaterThanOrEqual(24);
      const pairs = scenes.map((one) => (one.pictures ?? []).join('|'));
      expect(new Set(pairs).size).toBe(pairs.length);
      for (const scene of scenes) {
        for (const picture of scene.pictures ?? [])
          expect(knownPicture(picture), picture).toBe(true);
        expect(
          scenes.some(
            (other) =>
              other !== scene &&
              (scene.pictures ?? []).filter((picture) => other.pictures?.includes(picture))
                .length === 1,
          ),
          scene.cards.join(' '),
        ).toBe(true);
      }
      // At least eight scenes share their thing with a scene of another person.
      const sharingThing = scenes.filter((scene) =>
        scenes.some(
          (other) =>
            other !== scene &&
            other.pictures?.[1] === scene.pictures?.[1] &&
            other.pictures?.[0] !== scene.pictures?.[0],
        ),
      );
      expect(sharingThing.length).toBeGreaterThanOrEqual(8);
    }
  });

  it('stage 15 cuts at least 22 sentences that can share a card three at a time', () => {
    const cut = STAGE15_THEME_SENTENCES.filter((one) => one.cut);
    expect(cut.length).toBeGreaterThanOrEqual(22);
    const seconds = cut.map((one) => one.cards.slice(one.cut).join(' '));
    for (const [index, sentence] of cut.entries()) {
      const first = sentence.cards.slice(0, sentence.cut);
      expect(first.length, sentence.cards.join(' ')).toBeGreaterThanOrEqual(2);
      expect(['cầm', 'lấy', 'có', 'thích', 'mua']).not.toContain(first[first.length - 1]);
      for (const second of sentence.alsoTakes ?? []) {
        expect(seconds, second).toContain(second);
        expect(second).not.toBe(seconds[index]);
      }
    }
    // Two cut sentences stand on one card only when neither first half takes
    // the other's second half, and their second halves differ.
    const canShare = (a: number, b: number): boolean =>
      seconds[a] !== seconds[b] &&
      !(cut[a]?.alsoTakes ?? []).includes(seconds[b] ?? '') &&
      !(cut[b]?.alsoTakes ?? []).includes(seconds[a] ?? '');
    let triples = 0;
    for (let a = 0; a < cut.length; a++) {
      const partners = cut.filter((_, b) => b !== a && canShare(a, b)).length;
      expect(partners, cut[a]?.cards.join(' ')).toBeGreaterThanOrEqual(6);
      let mine = 0;
      for (let b = a + 1; b < cut.length; b++)
        for (let c = b + 1; c < cut.length; c++)
          if (canShare(a, b) && canShare(a, c) && canShare(b, c)) mine++;
      triples += mine;
    }
    for (let a = 0; a < cut.length; a++) {
      let mine = 0;
      for (let b = 0; b < cut.length; b++)
        for (let c = b + 1; c < cut.length; c++)
          if (b !== a && c !== a && canShare(a, b) && canShare(a, c) && canShare(b, c)) mine++;
      expect(mine, cut[a]?.cards.join(' ')).toBeGreaterThanOrEqual(10);
    }
    expect(triples).toBe(319);
  });

  it('at least 28 sentences have one order, no verb over four times', () => {
    for (const [stage, sentences] of STAGES) {
      expect(sentences.filter((one) => !one.manyOrders).length).toBeGreaterThanOrEqual(28);
      const verbs = new Map<string, number>();
      const pairs = new Set<string>();
      for (const sentence of sentences) {
        const verb = sentence.cards[1] ?? '';
        verbs.set(verb, (verbs.get(verb) ?? 0) + 1);
        const pair = verbObject(sentence.cards);
        expect(pairs.has(pair), pair).toBe(false);
        pairs.add(pair);
        if (stage === 15) expect(EARLIER.has(pair), pair).toBe(false);
      }
      for (const [verb, count] of verbs) expect(count, verb).toBeLessThanOrEqual(4);
    }
  });
});
