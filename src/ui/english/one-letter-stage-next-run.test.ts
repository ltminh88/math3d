// Two words begin with X. The stage of X asks about them in half of its first-letter questions, so
// the run has to tell the draw what the last one has shown: both words may have been in it.
import { expect, it } from 'vitest';
import { unitForStage } from '../../english/content/units';
import { englishItemFingerprint } from '../../english/engine/english-item-fingerprint';
import { generateItem } from '../../english/engine/item-generators';
import { mulberry32 } from '../../learning/seeded-rng';
import type { LevelLearning } from '../../levels/shared/level-types';
import { itemForRound } from './english-run-round-item';
import type { EnglishRoundContext } from './english-run-round-types';

const unit = unitForStage(43);
const skillId = 'en-letters-u-x';

/** What the questions about the letter of the stage are remembered by. */
const own = new Set(
  Array.from({ length: 60 }, (_, seed) =>
    englishItemFingerprint(
      generateItem(skillId, 'letter-pick', 2, unit, mulberry32(seed), { askedLetter: 'own' }),
    ),
  ),
);

/** The questions of 60 runs that begin after `previous`, with `shown` already played. */
async function drawn(previous: readonly number[], shown: readonly number[]): Promise<number[]> {
  const fingerprints: number[] = [];
  for (let seed = 1; seed <= 60; seed++) {
    const ctx = {
      unit,
      learning: { stats: () => ({}), rng: mulberry32(seed) } as unknown as LevelLearning,
      lastRun: { previous, record: () => {} },
      packItems: [],
      packRefItems: [],
      packGate: { stage: unit.stage, itemStages: [] },
      usedPack: new Set<number>(),
      shown,
    } as unknown as EnglishRoundContext;
    const { fingerprint } = await itemForRound(ctx, {
      skillId,
      kind: 'letter-pick',
      source: 'own',
    });
    fingerprints.push(fingerprint);
  }
  return fingerprints;
}

it('a word of the last run, or of this one, does not come again for want of another', async () => {
  expect(unit.title).toBe('X');
  expect(own.size).toBe(2);
  const [first, second] = [...own] as [number, number];
  const about = async (previous: number[], shown: number[]) =>
    (await drawn(previous, shown)).filter((fp) => own.has(fp));
  expect((await about([], [])).length, 'half of the questions').toBeGreaterThan(20);
  expect(new Set(await about([first], [])), 'the other one is left').toEqual(new Set([second]));
  expect(await about([first, second], [])).toEqual([]);
  expect(await about([first], [second])).toEqual([]);
});
