import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { ENGLISH_BOOKS } from '../english-books';
import type { EnglishItemKind, EnglishSkillId, EnglishUnit } from '../english-types';
import { englishItemFingerprint } from './english-item-fingerprint';
import * as freshModule from './fresh-english-item';
import { freshEnglishItem } from './fresh-english-item';
import { generateItem } from './item-generators';

interface Slot {
  readonly skillId: EnglishSkillId;
  readonly kind: EnglishItemKind;
  readonly unit: EnglishUnit;
}

/** LOOK stage 12 "U1 Câu hỏi": the unit's question sentences to order (6 or more). */
const sixPool: Slot = {
  skillId: 'en-look-u1-pattern-questions',
  kind: 'order-words',
  unit: ENGLISH_BOOKS.look.unitForStage(12),
};
/** CEC stage 9 "A–D nhận biết", cut to its first 4 words, to hear and pick. */
const fourPool: Slot = {
  skillId: 'en-words-a-d',
  kind: 'listen-pick-picture',
  unit: {
    ...ENGLISH_BOOKS.cec.unitForStage(9),
    words: ENGLISH_BOOKS.cec.unitForStage(9).words.slice(0, 4),
  },
};

/** `rounds` draws in a row on one slot, each seeing the earlier ones. */
function drawRun(slot: Slot, seed: number, rounds: number, seen: readonly number[] = []): number[] {
  const rng = mulberry32(seed);
  const shown: number[] = [];
  for (let i = 0; i < rounds; i++) {
    const { item, fingerprint } = freshEnglishItem(slot.skillId, slot.kind, 1, slot.unit, rng, {}, [
      ...seen,
      ...shown,
    ]);
    expect(fingerprint).toBe(englishItemFingerprint(item));
    shown.push(fingerprint);
  }
  return shown;
}

const poolOf = (slot: Slot): Set<number> => {
  const rng = mulberry32(99);
  const fps = new Set<number>();
  for (let i = 0; i < 400; i++) {
    fps.add(englishItemFingerprint(generateItem(slot.skillId, slot.kind, 1, slot.unit, rng)));
  }
  return fps;
};

const SEEDS = Array.from({ length: 20 }, (_, i) => i + 1);

describe('freshEnglishItem', () => {
  it('with empty seen equals generateItem on the same seed (item and next rng value)', () => {
    for (const slot of [sixPool, fourPool]) {
      const a = mulberry32(7);
      const expected = generateItem(slot.skillId, slot.kind, 2, slot.unit, a);
      const b = mulberry32(7);
      const got = freshEnglishItem(slot.skillId, slot.kind, 2, slot.unit, b, {}, []);
      expect(got.item).toEqual(expected);
      expect(b()).toBe(a());
    }
  });

  it('the slots hold at least 6 and exactly 4 questions', () => {
    expect(poolOf(sixPool).size).toBeGreaterThanOrEqual(6);
    expect(poolOf(fourPool).size).toBe(4);
  });

  it.each(SEEDS)('seed %i: a run never repeats while the pool has a fresh question', (seed) => {
    const size = poolOf(sixPool).size;
    expect(new Set(drawRun(sixPool, seed, size)).size).toBe(size);
  });

  it.each(SEEDS)(
    'seed %i: a 4-question pool over 10 rounds shows each before any repeats',
    (seed) => {
      const run = drawRun(fourPool, seed, 10);
      for (let i = 0; i + 4 <= run.length; i++) {
        expect(new Set(run.slice(i, i + 4)).size).toBe(4);
      }
    },
  );

  it.each(SEEDS)('seed %i: questions remembered from earlier runs come last', (seed) => {
    const pool = [...poolOf(sixPool)];
    const remembered = pool.slice(0, pool.length - 2);
    const run = drawRun(sixPool, seed, 2, remembered);
    expect(new Set(run)).toEqual(new Set(pool.slice(pool.length - 2)));
  });
});

describe('freshPlannedItem own fallback', () => {
  it('extra-book stage 1 round 7 plays the own greetings word board', () => {
    const unit = ENGLISH_BOOKS['look-ex'].unitForStage(1);
    const slot = unit.script?.[6];
    expect(slot?.skillId).toBe('en-lwb-sentence-match');
    const planned = {
      skillId: slot?.skillId as EnglishSkillId,
      kind: slot?.kind as EnglishItemKind,
      source: 'own' as const,
      ...(slot?.ownFallback ? { ownFallback: slot.ownFallback } : {}),
    };
    const { item } = freshModule.freshPlannedItem(planned, 1, unit, mulberry32(7), []);
    expect(item.skillId).toBe('en-look-starter-greetings');
    expect(item.kind).toBe('match-pairs');
  });
});
