import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { LOOK_EX_OWN_ITEMS } from '../content/look-ex/look-ex-own-items';
import { lookExUnitForStage } from '../content/look-ex/look-ex-units';
import { ENGLISH_BOOKS } from '../english-books';
import { englishItemFingerprint } from './english-item-fingerprint';
import { freshPlannedItem } from './fresh-english-item';
import { buildLookExOwnItem } from './look-ex-own-item';
import { drawLookExOwnItem } from './look-ex-own-item-draw';

const fingerprintsOf = (stage: number, kind: string): number[] =>
  LOOK_EX_OWN_ITEMS.filter((e) => e.stage === stage && e.kind === kind).map((e) =>
    englishItemFingerprint(buildLookExOwnItem(e, 1, mulberry32(1))),
  );

describe('extra-book own-written draw', () => {
  it('a stage 21 builder round draws a written entry for that slot', () => {
    const unit = lookExUnitForStage(21);
    const planned = {
      skillId: 'en-lwb-sentence-builder' as const,
      kind: 'sentence-builder' as const,
      source: 'own' as const,
    };
    const { item, fingerprint } = freshPlannedItem(planned, 1, unit, mulberry32(7), []);
    expect(item.kind).toBe('sentence-builder');
    expect(fingerprintsOf(21, 'sentence-builder')).toContain(fingerprint);
  });

  it('an own-fallback slot takes entries of the fallback skill and kind', () => {
    const unit = lookExUnitForStage(21);
    const planned = {
      skillId: 'en-lwb-sentence-match' as const,
      kind: 'match-pairs' as const,
      source: 'own' as const,
      ownFallback: {
        skillId: 'en-lwb-sentence-builder' as const,
        kind: 'sentence-builder' as const,
      },
    };
    const drawn = drawLookExOwnItem(planned, 1, unit, mulberry32(7), []);
    expect(drawn?.item.skillId).toBe('en-lwb-sentence-builder');
    expect(drawn?.item.kind).toBe('sentence-builder');
  });

  it('when every fitting entry is seen, the generated pool plays', () => {
    const unit = lookExUnitForStage(24);
    const planned = {
      skillId: 'en-lwb-color-by-text' as const,
      kind: 'color-by-text' as const,
      source: 'own' as const,
    };
    const seen = fingerprintsOf(24, 'color-by-text');
    expect(drawLookExOwnItem(planned, 1, unit, mulberry32(7), seen)).toBeNull();
    const { item } = freshPlannedItem(planned, 1, unit, mulberry32(7), seen);
    expect(item.kind).toBe('color-by-text');
    expect(seen).not.toContain(englishItemFingerprint(item));
  });

  it('other books never draw a written entry', () => {
    // Stage 24 of the extra book writes coloring entries; the same coloring slot in the
    // LOOK book must not draw them, so only the extra-book gate keeps this null.
    const unit = ENGLISH_BOOKS.look.unitForStage(24);
    const planned = {
      skillId: 'en-lwb-color-by-text' as const,
      kind: 'color-by-text' as const,
      source: 'own' as const,
    };
    expect(drawLookExOwnItem(planned, 1, unit, mulberry32(7), [])).toBeNull();
  });

  it('with some entries seen, the one fresh entry is drawn at every seed', () => {
    const unit = lookExUnitForStage(21);
    const planned = {
      skillId: 'en-lwb-sentence-builder' as const,
      kind: 'sentence-builder' as const,
      source: 'own' as const,
    };
    const all = fingerprintsOf(21, 'sentence-builder');
    const fresh = all[all.length - 1] as number;
    const seen = all.slice(0, -1);
    for (let seed = 1; seed <= 20; seed++) {
      const drawn = drawLookExOwnItem(planned, 1, unit, mulberry32(seed), seen);
      expect(drawn?.fingerprint).toBe(fresh);
    }
  });

  it('an unfair written payload fails loudly instead of playing', () => {
    const rng = mulberry32(5);
    expect(() =>
      buildLookExOwnItem(
        {
          stage: 28,
          skillId: 'en-look-u6-pattern',
          kind: 'fill-pattern',
          sentence: ['It', 'is', 'a', 'bed'],
          blankIndex: 3,
          options: ['bed', 'bag'],
          pictureWord: 'bed',
        },
        1,
        rng,
      ),
    ).toThrow(/3 distinct options/);
    expect(() =>
      buildLookExOwnItem(
        {
          stage: 30,
          skillId: 'en-lwb-true-false',
          kind: 'true-false',
          sentence: 'It is a ball.',
          answer: true,
          pictureWords: [],
        },
        1,
        rng,
      ),
    ).toThrow(/needs a picture/);
    expect(() =>
      buildLookExOwnItem(
        {
          stage: 24,
          skillId: 'en-lwb-color-by-text',
          kind: 'color-by-text',
          object: 'eye',
          objectDistractors: ['nose', 'mouth'],
          color: 'brown',
          colorDistractors: ['brown', 'green'],
        },
        1,
        rng,
      ),
    ).toThrow(/a color repeats/);
    expect(() =>
      buildLookExOwnItem(
        {
          stage: 22,
          skillId: 'en-look-read-answer',
          kind: 'read-and-answer',
          text: ['I have two eyes.'],
          question: 'How many eyes do I have?',
          choices: ['two', 'one'],
          answer: 'two',
        },
        1,
        rng,
      ),
    ).toThrow(/3 distinct choices/);
  });

  it('payloads for the remaining kinds build their existing item shapes', () => {
    const rng = mulberry32(5);
    const judge = buildLookExOwnItem(
      {
        stage: 30,
        skillId: 'en-lwb-true-false',
        kind: 'true-false',
        sentence: 'It is a ball.',
        answer: true,
        pictureWords: ['ball'],
      },
      1,
      rng,
    );
    expect(judge.kind).toBe('true-false');
    const fill = buildLookExOwnItem(
      {
        stage: 28,
        skillId: 'en-look-u6-pattern',
        kind: 'fill-pattern',
        sentence: ['It', 'is', 'a', 'bed'],
        blankIndex: 3,
        options: ['bed', 'bag', 'door'],
        pictureWord: 'bed',
      },
      1,
      rng,
    );
    expect(fill.kind).toBe('fill-pattern');
    if (fill.kind === 'fill-pattern') expect(fill.picture).toBeDefined();
    const search = buildLookExOwnItem(
      {
        stage: 29,
        skillId: 'en-lwb-word-search',
        kind: 'word-search',
        words: ['hand', 'foot', 'nose', 'eye'],
      },
      1,
      rng,
    );
    expect(search.kind).toBe('word-search');
    if (search.kind === 'word-search') {
      expect(search.rows).toHaveLength(6);
      expect(search.words.map((w) => w.word)).toEqual(['hand', 'foot', 'nose', 'eye']);
    }
  });
});
