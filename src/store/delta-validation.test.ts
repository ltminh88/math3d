import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { SessionDelta } from '../learning/learning-types';
import { createSessionRecorder } from '../learning/session-recorder';
import { InvalidDeltaError, validateDelta } from './delta-validation';
import { openGameStore } from './game-store';

const delta = (facts: SessionDelta['facts']): SessionDelta => ({
  batchId: 'b1',
  profileId: 'p1',
  clientTs: 1,
  v: 1,
  facts,
  levels: {},
  xp: 0,
  coins: 0,
});
const fact = { a: 1, c: 1, ms: 900, box: 2, seenAt: 5 };

describe('validateDelta with skill keys', () => {
  it('accepts catalog skills next to × / : facts and rejects unknown skills', () => {
    expect(() =>
      validateDelta(delta({ 'mul:2x3': fact, 'sk:div-rem-ceil': fact }), 'p1'),
    ).not.toThrow();
    for (const key of ['sk:made-up-skill', 'sk:', 'skill:div-rem-ceil'])
      expect(() => validateDelta(delta({ [key]: fact }), 'p1'), key).toThrow(InvalidDeltaError);
  });

  it('accepts integer eCoins and rejects a fractional one (S5)', () => {
    expect(() => validateDelta({ ...delta({}), eCoins: 5 }, 'p1')).not.toThrow();
    expect(() => validateDelta({ ...delta({}), eCoins: 1.5 }, 'p1')).toThrow(InvalidDeltaError);
  });

  it('a recorded skill session commits to the store and reloads', async () => {
    let n = 0;
    const newId = () => `id-${++n}`;
    const name = `skill-delta-${Date.now()}`;
    const store = await openGameStore({ dbName: name, newId });
    const profileId = store.getSnapshot().profile.id;
    const recorder = createSessionRecorder({
      profileId,
      levelId: 'bridge',
      sessionNo: 1,
      getStat: (key) => store.getSnapshot().factStats[key],
      now: () => 1000,
      newId,
    });
    // Choice / verdict misses carry no numeric wrong answer.
    recorder.recordQuestion({
      factKey: 'sk:tf-explain',
      ms: 4000,
      correct: true,
      firstTry: false,
      usedHint: false,
      wrongAnswers: [],
    });
    recorder.recordQuestion({
      factKey: 'sk:div-rem-ceil',
      ms: 3000,
      correct: true,
      firstTry: true,
      usedHint: false,
      wrongAnswers: [],
    });
    await store.commitSession(recorder.finish().delta);
    store.close();
    const reopened = await openGameStore({ dbName: name, newId });
    const stats = reopened.getSnapshot().factStats;
    expect(stats['sk:div-rem-ceil']).toMatchObject({ attempts: 1, correct: 1, box: 2 });
    expect(stats['sk:tf-explain']).toMatchObject({ attempts: 1, correct: 1, box: 1 });
    reopened.close();
  });
});

describe('validateDelta with stage stars', () => {
  const withLevels = (stageStars: readonly number[]) => ({
    ...delta({}),
    levels: { island: { stars: 1, bestScore: 0, stageStars } },
  });

  it('accepts 49 and 52 stage-star entries (the two English books)', () => {
    expect(() =>
      validateDelta(withLevels(Array.from({ length: 49 }, () => 1)), 'p1'),
    ).not.toThrow();
    expect(() =>
      validateDelta(withLevels(Array.from({ length: 52 }, () => 1)), 'p1'),
    ).not.toThrow();
  });

  it('rejects 65 entries and a star value above 3', () => {
    expect(() => validateDelta(withLevels(Array.from({ length: 65 }, () => 1)), 'p1')).toThrow(
      InvalidDeltaError,
    );
    expect(() => validateDelta(withLevels([1, 4]), 'p1')).toThrow(InvalidDeltaError);
  });

  it('accepts a look-wb level with 21 stage stars and rejects 65', () => {
    const workbook = (count: number) => ({
      ...delta({}),
      levels: {
        'look-wb': { stars: 1, bestScore: 0, stageStars: Array.from({ length: count }, () => 1) },
      },
    });
    expect(() => validateDelta(workbook(21), 'p1')).not.toThrow();
    expect(() => validateDelta(workbook(65), 'p1')).toThrow(InvalidDeltaError);
  });

  it('a stage-9 island run commits and survives reload', async () => {
    let n = 0;
    const newId = () => `id-${++n}`;
    const name = `stage9-delta-${Date.now()}`;
    const store = await openGameStore({ dbName: name, newId });
    const profileId = store.getSnapshot().profile.id;
    const record = async (stage?: number) => {
      const recorder = createSessionRecorder({
        profileId,
        levelId: 'island',
        sessionNo: 1,
        ...(stage === undefined ? {} : { stage }),
        getStat: (key) => store.getSnapshot().factStats[key],
        now: () => 1000,
        newId,
      });
      recorder.recordQuestion({
        factKey: 'sk:en-letters-a-d',
        ms: 4000,
        correct: true,
        firstTry: true,
        usedHint: false,
        wrongAnswers: [],
      });
      await store.commitSession(recorder.finish().delta);
    };
    // Stage 1 first: the store only keeps `stageStars` once stage 1 has stars
    // (the `stageStars[0] === stars` invariant), and real play reaches stage 9
    // only through the gate chain anyway.
    await record();
    await record(9);
    store.close();
    const reopened = await openGameStore({ dbName: name, newId });
    const stageStars = reopened.getSnapshot().levelProgress.island?.stageStars;
    expect(stageStars).toHaveLength(9);
    expect(stageStars?.[8]).toBeGreaterThan(0);
    reopened.close();
  });
});

describe('validateDelta with look-ex stage stars', () => {
  const lookEx = (count: number) => ({
    ...delta({}),
    levels: {
      'look-ex': { stars: 1, bestScore: 0, stageStars: Array.from({ length: count }, () => 1) },
    },
  });

  it('accepts 57 look-ex stages and rejects 65', () => {
    expect(() => validateDelta(lookEx(57), 'p1')).not.toThrow();
    expect(() => validateDelta(lookEx(65), 'p1')).toThrow(InvalidDeltaError);
  });
});
