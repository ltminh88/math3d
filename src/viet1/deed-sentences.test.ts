// The deed sentences of stage 16: three to five syllables, a scene only on
// a sentence without "không", and pairs about one thing where exactly one
// of the two is the right thing to do.
import { describe, expect, it } from 'vitest';
import { LOOK_SVG_PICTURES } from '../english/content/look/look-svg-pictures';
import { SVG_PICTURES } from '../english/content/svg-pictures';
import { isBlockedSyllable } from './blocked-syllables';
import { STAGE16_DEED_SENTENCES } from './deed-sentences-stage16';
import { TABLE_PICTURES } from './sentence-checks';
import { isSoundSyllable, splitSyllable } from './syllable';
import { VIET_DRAWN_PICTURES } from './viet-drawn-pictures';

const knownPicture = (picture: string): boolean =>
  picture.startsWith('svg:')
    ? picture.slice(4) in VIET_DRAWN_PICTURES ||
      picture.slice(4) in LOOK_SVG_PICTURES ||
      picture.slice(4) in SVG_PICTURES
    : TABLE_PICTURES.has(picture);

describe('the deed sentences', () => {
  it('48 sentences, 3 to 5 syllables, 22 to 26 of them good', () => {
    expect(STAGE16_DEED_SENTENCES).toHaveLength(48);
    expect(new Set(STAGE16_DEED_SENTENCES.map((one) => one.cards.join('|'))).size).toBe(48);
    const good = STAGE16_DEED_SENTENCES.filter((one) => one.good).length;
    expect(good).toBeGreaterThanOrEqual(22);
    expect(good).toBeLessThanOrEqual(26);
    for (const sentence of STAGE16_DEED_SENTENCES) {
      const text = sentence.cards.join(' ');
      expect(text.split(' ').length, text).toBeGreaterThanOrEqual(3);
      expect(text.split(' ').length, text).toBeLessThanOrEqual(5);
      expect(text, text).toBe(text.toLowerCase());
      for (const syllable of text.split(' ')) {
        expect(splitSyllable(syllable), text).toBeDefined();
        expect(isSoundSyllable(syllable), text).toBe(true);
        expect(isBlockedSyllable(syllable), text).toBe(false);
      }
    }
  });

  it('at least 16 scenes, only on sentences without "không"', () => {
    const scenes = STAGE16_DEED_SENTENCES.filter((one) => one.pictures);
    expect(scenes.length).toBeGreaterThanOrEqual(16);
    for (const sentence of STAGE16_DEED_SENTENCES) {
      if (sentence.cards.includes('không')) expect(sentence.pictures).toBeUndefined();
      for (const picture of sentence.pictures ?? [])
        expect(knownPicture(picture), picture).toBe(true);
    }
  });

  it('at least 12 pairs about one thing, one with "không", exactly one good', () => {
    const byAbout = new Map<string, typeof STAGE16_DEED_SENTENCES>();
    for (const sentence of STAGE16_DEED_SENTENCES)
      byAbout.set(sentence.about, [...(byAbout.get(sentence.about) ?? []), sentence]);
    const pairs = [...byAbout.values()].filter((group) => group.length === 2);
    const closest = pairs.filter(
      (group) => group.filter((one) => one.cards.includes('không')).length === 1,
    );
    expect(closest.length).toBeGreaterThanOrEqual(12);
    for (const group of closest)
      expect(group.filter((one) => one.good).length, group[0]?.about).toBe(1);
    const notDoingGood = closest.filter((group) =>
      group.some((one) => one.cards.includes('không') && !one.good),
    );
    expect(notDoingGood.length).toBeGreaterThanOrEqual(4);
  });

  it('one sentence a scene, and scenes that can be wrong on either side', () => {
    const scenes = STAGE16_DEED_SENTENCES.filter((one) => one.pictures);
    const pairs = scenes.map((one) => (one.pictures ?? []).join('|'));
    expect(new Set(pairs).size).toBe(pairs.length);
    const twoSided = scenes.filter((one) => {
      const [first, second] = one.pictures ?? [];
      return (
        scenes.some((other) => other !== one && other.pictures?.[0] === first) &&
        scenes.some((other) => other !== one && other.pictures?.[1] === second)
      );
    });
    expect(twoSided.length).toBeGreaterThanOrEqual(16);
  });

  it('a pair about one thing cuts its cards the same way after "không"', () => {
    const byAbout = new Map<string, typeof STAGE16_DEED_SENTENCES>();
    for (const sentence of STAGE16_DEED_SENTENCES)
      byAbout.set(sentence.about, [...(byAbout.get(sentence.about) ?? []), sentence]);
    for (const group of byAbout.values()) {
      const withNot = group.find((one) => one.cards.includes('không'));
      const without = group.find((one) => !one.cards.includes('không'));
      if (!withNot || !without) continue;
      const at = withNot.cards.indexOf('không');
      expect(withNot.cards.slice(at + 1), withNot.about).toEqual(
        without.cards.slice(without.cards.length - (withNot.cards.length - at - 1)),
      );
    }
  });
});
