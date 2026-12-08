// An English round draws around the previous run's items: the previous run's
// fingerprints come last in `seen`, so they return only after every older one,
// and the round records what it shows.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unitForSkill } from '../../english/content/units';
import { englishItemFingerprint } from '../../english/engine/english-item-fingerprint';
import { generateItem } from '../../english/engine/item-generators';
import type { ItemPlanner } from '../../english/engine/item-planner';
import type { EnglishItem } from '../../english/english-types';
import { createLastRunItems } from '../../learning/last-run-items';
import { mulberry32 } from '../../learning/seeded-rng';
import { stubDom } from '../../levels/shared/level-controller-test-harness';
import type { LevelLearning } from '../../levels/shared/level-types';
import { playEnglishRound } from './english-run-round';
import type { EnglishRoundContext } from './english-run-round-types';
import { createEnglishRunSpeech } from './english-run-speech';
import { buildEnglishRunShell } from './english-run-widgets';
import type { EnglishSpeaker } from './english-speaker';

describe('English round avoids the previous run', () => {
  beforeEach(() => stubDom());
  afterEach(() => vi.unstubAllGlobals());

  /** Two pack items for the same letter-pick slot, with different fingerprints. */
  function packPair(): { a: EnglishItem; b: EnglishItem } {
    const unit = unitForSkill('en-letters-a-d');
    const a = generateItem('en-letters-a-d', 'letter-pick', 1, unit, mulberry32(11));
    const b = generateItem('en-letters-a-d', 'letter-pick', 1, unit, mulberry32(23));
    expect(englishItemFingerprint(a)).not.toBe(englishItemFingerprint(b));
    return { a, b };
  }

  /** Plays one round whose previous run is `previous`, returns the shown item. */
  async function playOnePackRound(previous: readonly number[]): Promise<{
    shown: EnglishItem | null;
    recorded: readonly number[];
  }> {
    const { a, b } = packPair();
    const store = createLastRunItems(null);
    const seeding = store.begin('pack');
    for (const fp of previous) seeding.record(fp);
    const lastRun = store.begin('pack');
    const shell = buildEnglishRunShell(document as unknown as Document, {
      onParentUnlock: () => {},
    });
    const speaker = {
      isAvailable: () => false,
      speak: async () => 'started',
      dispose: () => {},
    } as unknown as EnglishSpeaker;
    const speech = createEnglishRunSpeech(speaker, shell.say);
    let shownItem: EnglishItem | null = null;
    const planner: ItemPlanner = {
      next: () => ({ skillId: 'en-letters-a-d', kind: 'letter-pick', source: 'own' }),
    };
    const learning = {
      stats: () => ({}),
      sessionNo: 1,
      planSession: () => [],
      record: () => {},
      rng: mulberry32(1),
    } as unknown as LevelLearning;
    const ctx: EnglishRoundContext = {
      round: 0,
      total: 1,
      planner,
      last: null,
      unit: unitForSkill('en-letters-a-d'),
      bookId: 'cec',
      learning,
      packItems: [a, b],
      packRefItems: [a, b],
      packGate: { stage: 1, itemStages: [1, 1] },
      usedPack: new Set<number>(),
      shown: [],
      lastRun,
      shell,
      speaker,
      speech,
      aborted: () => false,
      setLive: (next) => {
        shownItem = next.item;
      },
    };
    const done = playEnglishRound(ctx);
    await new Promise((resolve) => setTimeout(resolve, 0));
    shell.resolveNext();
    await done;
    return { shown: shownItem, recorded: store.begin('pack').previous };
  }

  it('previous holds pack A, pack B unseen → the round shows B and records it', async () => {
    const { a, b } = packPair();
    const { shown, recorded } = await playOnePackRound([englishItemFingerprint(a)]);
    expect(shown).not.toBeNull();
    expect(englishItemFingerprint(shown as EnglishItem)).toBe(englishItemFingerprint(b));
    expect(recorded).toEqual([englishItemFingerprint(b)]);
  });

  it('previous empty → the round shows A, as before', async () => {
    const { a } = packPair();
    const { shown, recorded } = await playOnePackRound([]);
    expect(shown).not.toBeNull();
    expect(englishItemFingerprint(shown as EnglishItem)).toBe(englishItemFingerprint(a));
    expect(recorded).toEqual([englishItemFingerprint(a)]);
  });
});
