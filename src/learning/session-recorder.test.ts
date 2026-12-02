import { describe, expect, it } from 'vitest';
import { itemFingerprint } from '../practice/item-fingerprint';
import { itemForSkill } from '../practice/item-for-skill';
import type { ReasoningItem } from '../reasoning/reasoning-types';
import { newFactStat } from './leitner-box';
import { mulberry32 } from './seeded-rng';
import { createSessionRecorder, type QuestionOutcome } from './session-recorder';

const make = (stats = {}) => {
  let t = 1000;
  return createSessionRecorder({
    profileId: 'p1',
    levelId: 'bridge',
    sessionNo: 3,
    getStat: (k) => (stats as Record<string, ReturnType<typeof newFactStat>>)[k],
    now: () => (t += 10),
    newId: () => 'batch-1',
  });
};
const clean = (factKey: string, ms = 4000): QuestionOutcome => ({
  factKey,
  ms,
  correct: true,
  firstTry: true,
  usedHint: false,
  wrongAnswers: [],
});

describe('session recorder', () => {
  it('builds a sync-shaped delta with additive counters', () => {
    const r = make();
    r.recordQuestion(clean('mul:2x3'));
    r.recordQuestion({
      factKey: 'mul:2x3',
      ms: 9000,
      correct: true,
      firstTry: false,
      usedHint: true,
      wrongAnswers: [5],
    });
    const { delta, local } = r.finish();
    // R285/R286: the second question (1 wrong + hint) pays half — 2 XP + 2
    // coins, not the old 5 + 5 — so the run totals 12 XP / 7 coins.
    expect(delta).toMatchObject({ batchId: 'batch-1', profileId: 'p1', v: 1, xp: 12, coins: 7 });
    expect(delta.facts['mul:2x3']).toMatchObject({ a: 3, c: 2, ms: 13000, box: 1 });
    expect(local['mul:2x3']?.errs).toEqual([5]);
    expect(delta.levels.bridge).toEqual({ stars: 1, bestScore: 12 });
  });

  it('splits English coins into eCoins and omits eCoins when zero (S5)', () => {
    const r = make();
    r.recordQuestion(clean('mul:2x3'));
    r.recordQuestion({ ...clean('sk:en-look-cat'), coinKind: 'E' });
    const { delta } = r.finish();
    expect(delta.coins).toBe(5);
    expect(delta.eCoins).toBe(5);
  });

  it('English coins follow the same tiers: 5 / 2 / 0 by wrongs (R285/R286)', () => {
    const r = make();
    r.recordQuestion({ ...clean('sk:en-cat'), coinKind: 'E' });
    r.recordQuestion({
      ...clean('sk:en-dog'),
      coinKind: 'E',
      firstTry: false,
      wrongAnswers: [0],
    });
    r.recordQuestion({
      ...clean('sk:en-bird'),
      coinKind: 'E',
      firstTry: false,
      wrongAnswers: [0, 1],
    });
    const { delta } = r.finish();
    expect(delta.eCoins).toBe(7);
    expect(delta.coins).toBe(0);
    expect(delta.xp).toBe(15);
  });

  it('tiers by missCount even when wrongAnswers is empty (R289)', () => {
    const r = make();
    // A choice/match/order wrong never lands in wrongAnswers — the tier
    // still counts it: 1 miss pays half, 2 pay nothing.
    r.recordQuestion({ ...clean('sk:choice-a'), firstTry: false, missCount: 1 });
    r.recordQuestion({ ...clean('sk:choice-b'), firstTry: false, missCount: 2 });
    r.recordQuestion({ ...clean('sk:choice-c'), missCount: 0 });
    const { delta } = r.finish();
    expect(delta.xp).toBe(15);
    expect(delta.coins).toBe(7);
    // The box still sees no wrong attempts for these outcomes (R79/R90):
    // each fact keeps its box, none drops.
    expect(delta.facts['sk:choice-a']).toMatchObject({ a: 1, c: 1, box: 1 });
    expect(delta.facts['sk:choice-b']).toMatchObject({ a: 1, c: 1, box: 1 });
    expect(delta.facts['sk:choice-c']).toMatchObject({ a: 1, c: 1, box: 2 });
  });

  it('a session-level coinKind pays the whole run in E (English island host)', () => {
    let t = 1000;
    const r = createSessionRecorder({
      profileId: 'p1',
      levelId: 'island',
      sessionNo: 3,
      getStat: () => undefined,
      now: () => (t += 10),
      newId: () => 'batch-1',
      coinKind: 'E',
    });
    r.recordQuestion(clean('sk:en-cat'));
    r.recordQuestion(clean('sk:en-dog'));
    const { delta } = r.finish();
    expect(delta.eCoins).toBe(10);
    expect(delta.coins).toBe(0);
  });

  it('omits eCoins from the delta when no English question was answered', () => {
    const r = make();
    r.recordQuestion(clean('mul:2x3'));
    expect(r.finish().delta.eCoins).toBeUndefined();
  });

  it('uses the stored box as the starting point', () => {
    const r = make({ 'mul:5x5': { ...newFactStat(), box: 3, attempts: 4 } });
    r.recordQuestion(clean('mul:5x5'));
    expect(r.finish().delta.facts['mul:5x5']?.box).toBe(4);
  });

  it('counts a revealed question as one wrong attempt with no reward', () => {
    const r = make();
    r.recordQuestion({
      factKey: 'mul:2x4',
      ms: 6000,
      correct: false,
      firstTry: false,
      usedHint: true,
      wrongAnswers: [],
    });
    const { delta } = r.finish();
    expect(delta.facts['mul:2x4']).toMatchObject({ a: 1, c: 0 });
    expect(delta.xp).toBe(0);
    expect(delta.coins).toBe(0);
  });

  it('drops a fact at most one box per question, however many wrong attempts', () => {
    const r = make({ 'mul:6x7': { ...newFactStat(), box: 5, attempts: 9 } });
    r.recordQuestion({
      factKey: 'mul:6x7',
      ms: 12000,
      correct: true,
      firstTry: false,
      usedHint: true,
      wrongAnswers: [40, 48],
    });
    const { delta, local } = r.finish();
    expect(delta.facts['mul:6x7']).toMatchObject({ a: 3, c: 1, box: 4 });
    expect(local['mul:6x7']?.errs).toEqual([40, 48]);

    const r2 = make({ 'mul:6x7': { ...newFactStat(), box: 5, attempts: 9 } });
    r2.recordQuestion({
      factKey: 'mul:6x7',
      ms: 12000,
      correct: false,
      firstTry: false,
      usedHint: true,
      wrongAnswers: [40, 48, 36],
    });
    expect(r2.finish().delta.facts['mul:6x7']).toMatchObject({ a: 3, c: 0, box: 4 });
  });

  it('a choice question with a bug keeps the box and gains one bug (R79)', () => {
    // A wrong choice pick, then correct: on main the box stays (only firstTry
    // is lost); the bug lands in the bug bank only.
    const r = make({ 'sk:add-sub-1000': { ...newFactStat(), box: 3, attempts: 4 } });
    r.recordQuestion({
      factKey: 'sk:add-sub-1000',
      ms: 6000,
      correct: true,
      firstTry: false,
      usedHint: false,
      wrongAnswers: [],
      bugs: ['forgot-carry'],
    });
    const { delta, local } = r.finish();
    expect(delta.facts['sk:add-sub-1000']).toMatchObject({ a: 1, c: 1, box: 3 });
    expect(local['sk:add-sub-1000']?.bugs).toEqual(['forgot-carry']);
  });

  it('records the shown item fingerprint into seen for every outcome', () => {
    const itemA = itemForSkill('mul-tens-mental', mulberry32(1), 1);
    const itemB = itemForSkill('mul-tens-mental', mulberry32(2), 1);
    const fpA = itemFingerprint(itemA);
    const fpB = itemFingerprint(itemB);
    // Right.
    const r = make();
    r.recordQuestion({ ...clean('mul:2x3'), item: itemA });
    expect(r.finish().local['mul:2x3']?.seen).toEqual([fpA]);
    // Wrong: attempts still counted, seen still recorded.
    const r2 = make();
    r2.recordQuestion({
      factKey: 'mul:2x3',
      ms: 6000,
      correct: false,
      firstTry: false,
      usedHint: false,
      wrongAnswers: [5],
      item: itemA,
    });
    const done2 = r2.finish();
    expect(done2.delta.facts['mul:2x3']).toMatchObject({ a: 1, c: 0 });
    expect(done2.local['mul:2x3']?.seen).toEqual([fpA]);
    // Two different items in one session accumulate newest-last.
    const r3 = make();
    r3.recordQuestion({ ...clean('mul:2x3'), item: itemA });
    r3.recordQuestion({ ...clean('mul:2x3'), item: itemB });
    expect(r3.finish().local['mul:2x3']?.seen).toEqual([fpA, fpB]);
  });

  it('a choice bug still adds seen but no attempt and no box move (R79)', () => {
    const itemA = itemForSkill('mul-tens-mental', mulberry32(1), 1);
    const r = make({ 'sk:add-sub-1000': { ...newFactStat(), box: 3, attempts: 4 } });
    r.recordQuestion({
      factKey: 'sk:add-sub-1000',
      ms: 6000,
      correct: true,
      firstTry: false,
      usedHint: false,
      wrongAnswers: [],
      bugs: ['forgot-carry'],
      item: itemA,
    });
    const { delta, local } = r.finish();
    expect(delta.facts['sk:add-sub-1000']).toMatchObject({ a: 1, c: 1, box: 3 });
    expect(local['sk:add-sub-1000']?.bugs).toEqual(['forgot-carry']);
    expect(local['sk:add-sub-1000']?.seen).toEqual([itemFingerprint(itemA)]);
  });

  it('an outcome without an item leaves seen untouched', () => {
    const r = make();
    r.recordQuestion(clean('mul:2x3'));
    expect(r.finish().local['mul:2x3']?.seen).toBeUndefined();
  });

  it('scales the box threshold by the shown item step count (R213)', () => {
    const fiveStepItem: ReasoningItem = {
      skillId: 'add-sub-column',
      tier: 1,
      story: { key: 'test-story' },
      steps: [1, 2, 3, 4, 5].map((n) => ({
        kind: 'number' as const,
        prompt: { key: 'test-step' },
        answer: n,
      })),
      work: [],
    };
    // 5 steps: 30 s is under 40 s, 45 s is over.
    const r = make({ 'sk:add-sub-column': { ...newFactStat(), box: 2 } });
    r.recordQuestion({ ...clean('sk:add-sub-column', 30000), item: fiveStepItem });
    expect(r.finish().delta.facts['sk:add-sub-column']?.box).toBe(3);
    const r2 = make({ 'sk:add-sub-column': { ...newFactStat(), box: 2 } });
    r2.recordQuestion({ ...clean('sk:add-sub-column', 45000), item: fiveStepItem });
    expect(r2.finish().delta.facts['sk:add-sub-column']?.box).toBe(2);
    // No item: the old 8 s threshold still applies.
    const r3 = make({ 'sk:add-sub-column': { ...newFactStat(), box: 2 } });
    r3.recordQuestion(clean('sk:add-sub-column', 9000));
    expect(r3.finish().delta.facts['sk:add-sub-column']?.box).toBe(2);
  });

  it('shifts recent once per question in local state', () => {
    const r = make();
    r.recordQuestion(clean('mul:2x3'));
    r.recordQuestion({
      ...clean('mul:2x3'),
      correct: true,
      firstTry: false,
      wrongAnswers: [5],
    });
    expect(r.finish().local['mul:2x3']?.recent).toBe(0b10);
  });

  it('counts the recorded tries in recentCount (R133)', () => {
    const r = make();
    r.recordQuestion(clean('mul:2x3'));
    r.recordQuestion({
      ...clean('mul:2x3'),
      correct: true,
      firstTry: false,
      wrongAnswers: [5],
    });
    expect(r.finish().local['mul:2x3']?.recentCount).toBe(2);
  });

  it('a seeded stat counts only its live questions in recentCount (R133)', () => {
    // Walkthrough seed: 3/3, no `recent`. One live correct question must not
    // let `attempts` (4) become the denominator for a 1-bit mask.
    const r = make({ 'sk:add-sub-1000': { ...newFactStat(), box: 4, attempts: 3, correct: 3 } });
    r.recordQuestion(clean('sk:add-sub-1000'));
    const local = r.finish().local['sk:add-sub-1000'];
    expect(local?.recent).toBe(0b1);
    expect(local?.recentCount).toBe(1);
  });

  it('recentCount caps at 10 like the mask', () => {
    const r = make();
    for (let i = 0; i < 12; i++) r.recordQuestion(clean('mul:2x3'));
    const local = r.finish().local['mul:2x3'];
    expect(local?.recent).toBe(0b1111111111);
    expect(local?.recentCount).toBe(10);
  });

  it('a later question in the same session can drop the fact one more box', () => {
    const r = make({ 'mul:6x7': { ...newFactStat(), box: 3, attempts: 9 } });
    const miss: QuestionOutcome = {
      factKey: 'mul:6x7',
      ms: 5000,
      correct: true,
      firstTry: false,
      usedHint: false,
      wrongAnswers: [40, 41],
    };
    r.recordQuestion(miss);
    r.recordQuestion(miss);
    expect(r.finish().delta.facts['mul:6x7']?.box).toBe(1);
  });

  it('a later stage records only its own stageStars slot, never stage 1’s stars', () => {
    const r = createSessionRecorder({
      profileId: 'p1',
      levelId: 'field',
      sessionNo: 3,
      stage: 3,
      getStat: () => undefined,
      now: () => 1000,
      newId: () => 'batch-1',
    });
    r.recordQuestion(clean('mul:3x4'));
    const { delta } = r.finish();
    expect(delta.levels.field).toEqual({ stars: 0, bestScore: 10, stageStars: [0, 0, 3] });
  });

  it('awards stars on clean play and omits the level when abandoned', () => {
    const r = make();
    for (let i = 0; i < 10; i++) r.recordQuestion(clean('mul:2x2'));
    expect(r.finish().delta.levels.bridge?.stars).toBe(3);
    const r2 = make();
    r2.recordQuestion(clean('mul:2x2'));
    expect(r2.finish(false).delta.levels).toEqual({});
  });
});
