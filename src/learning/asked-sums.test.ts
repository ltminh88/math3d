// The device remembers the sums of a grade-1 skill one by one, like the facts of the times tables:
// here through the real recorder, as a run writes them.
import { describe, expect, it } from 'vitest';
import { grade1ItemForSkill } from '../grade1/grade1-item-for-skill';
import { itemForSkill } from '../practice/item-for-skill';
import { mergeFactStat } from '../store/progress-local-merge';
import { askedSums, missedSums } from './asked-sums';
import type { FactStat } from './learning-types';
import { newFactStat } from './leitner-box';
import { mulberry32 } from './seeded-rng';
import { createSessionRecorder } from './session-recorder';

const KEY = 'sk:g1-add-within-10';

/** A question of the skill about this sum. */
function about(sum: string) {
  for (let seed = 1; seed < 5000; seed++) {
    const item = grade1ItemForSkill('g1-add-within-10', mulberry32(seed), 1);
    if (item.sum === sum) return item;
  }
  throw new Error(`never asked: ${sum}`);
}

const recorderOver = (stat?: FactStat) =>
  createSessionRecorder({
    profileId: 'p1',
    levelId: 'math1',
    sessionNo: 1,
    getStat: () => stat,
    now: () => 1000,
    newId: () => 'id',
  });

type Try = { firstTry?: boolean; correct?: boolean; usedHint?: boolean };

/** What is remembered after these questions, on top of what was known before. */
function afterTries(
  tries: readonly (readonly [string, Try])[],
  before?: readonly string[],
): FactStat {
  const known = { ...newFactStat(), ...(before ? { sums: [...before] } : {}) };
  const recorder = recorderOver(known);
  for (const [sum, { firstTry = true, correct = true, usedHint = false }] of tries)
    recorder.recordQuestion({
      factKey: KEY,
      ms: 3000,
      correct,
      firstTry,
      usedHint,
      wrongAnswers: firstTry ? [] : [9],
      item: about(sum),
    });
  const { delta, local } = recorder.finish();
  const row = { ...known, profileId: 'p1', key: KEY };
  return mergeFactStat(row, delta.facts[KEY] as never, local[KEY], 1);
}

describe('the sums a device remembers', () => {
  it('each once, the last one asked at the end', () => {
    const stat = afterTries([
      ['3+4', {}],
      ['2+5', {}],
      ['3+4', {}],
    ]);
    expect(askedSums(stat)).toEqual(['2+5', '3+4']);
    expect(missedSums(stat)).toEqual([]);
  });

  it('a sum counts as missed after a wrong answer, or when the game had to show it', () => {
    const stat = afterTries([
      ['3+4', { firstTry: false }],
      ['2+5', { firstTry: false, correct: false }],
      ['1+1', {}],
    ]);
    expect(missedSums(stat)).toEqual(['3+4', '2+5']);
  });

  it('until it is right at the first try without help', () => {
    const missed = afterTries([['3+4', { firstTry: false }]]).sums;
    expect(missedSums(afterTries([['3+4', { usedHint: true }]], missed))).toEqual(['3+4']);
    expect(missedSums(afterTries([['3+4', {}]], missed))).toEqual([]);
  });

  it('a hint alone makes no missed sum', () => {
    expect(missedSums(afterTries([['3+4', { usedHint: true }]]))).toEqual([]);
  });

  it('nothing of the kind for a skill without sums', () => {
    const recorder = recorderOver();
    const key = 'sk:num-order-1000';
    recorder.recordQuestion({
      factKey: key,
      ms: 3000,
      correct: true,
      firstTry: true,
      usedHint: false,
      wrongAnswers: [],
      item: itemForSkill('num-order-1000', mulberry32(1), 1),
    });
    expect(recorder.finish().local[key]?.sums).toBeUndefined();
  });
});
