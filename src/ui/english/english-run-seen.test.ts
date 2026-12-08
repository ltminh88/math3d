// English anti-repeat (question-bank E2), at the run level: every round hands
// the recorder the shown item's fingerprint, a run never repeats a question
// while its slot has a fresh one, and the next run avoids what this run showed.
// The stored side (seen kept on the device, capped, never in a save code) is
// checked through the real recorder and the save-code encoder.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unitForSkill } from '../../english/content/units';
import { englishItemFingerprint } from '../../english/engine/english-item-fingerprint';
import { generateItem } from '../../english/engine/item-generators';
import type { ItemPlanner } from '../../english/engine/item-planner';
import { ENGLISH_BOOKS, type EnglishBook } from '../../english/english-books';
import type { EnglishItem } from '../../english/english-types';
import type { FactKey } from '../../learning/fact-key';
import { createLastRunItems } from '../../learning/last-run-items';
import type { FactStat } from '../../learning/learning-types';
import { newFactStat } from '../../learning/leitner-box';
import { RECENT_ITEMS_KEPT } from '../../learning/recent-items';
import { mulberry32 } from '../../learning/seeded-rng';
import { createSessionRecorder, type QuestionOutcome } from '../../learning/session-recorder';
import { FakeElement, stubDom } from '../../levels/shared/level-controller-test-harness';
import type { LevelLearning } from '../../levels/shared/level-types';
import { encodeSaveCodeCurrent } from '../../store/save-code-codec';
import { newProfile } from '../../store/save-schema';
import { getEnglishRunLive, startEnglishRun } from './english-run';
import { playEnglishRound } from './english-run-round';
import type { EnglishRoundContext } from './english-run-round-types';
import { createEnglishRunSpeech } from './english-run-speech';
import { buildEnglishRunShell } from './english-run-widgets';
import type { EnglishSpeaker } from './english-speaker';

interface PlayedRun {
  readonly outcomes: QuestionOutcome[];
  /** Fingerprints of the items the rounds showed, in order. */
  readonly shownFps: number[];
  readonly local: Record<FactKey, { seen?: number[] }>;
}

/** Plays one full run through the real recorder, tapping Next each round. */
async function playRun(
  book: EnglishBook,
  stage: number,
  seed: number,
  stats: Record<FactKey, FactStat>,
): Promise<PlayedRun> {
  const recorder = createSessionRecorder({
    profileId: 'p1',
    levelId: book.id,
    sessionNo: seed,
    getStat: (key) => stats[key],
    now: () => 1000,
    newId: () => 'id',
  });
  const outcomes: QuestionOutcome[] = [];
  const learning = {
    stats: () => stats,
    sessionNo: seed,
    planSession: () => [],
    record: (o: QuestionOutcome) => {
      outcomes.push(o);
      recorder.recordQuestion(o);
    },
    rng: mulberry32(seed),
  } as unknown as LevelLearning;
  const ui = new FakeElement();
  const run = startEnglishRun({ book, stage, ui: ui as unknown as HTMLElement, learning });
  const shownFps: number[] = [];
  for (let i = 0; i < book.roundsFor(stage); i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const item = getEnglishRunLive().item;
    if (item) shownFps.push(englishItemFingerprint(item));
    const root = ui.children[0] as FakeElement;
    const footer = root.children[3] as FakeElement;
    (footer.children[1] as FakeElement).click();
  }
  const result = await run;
  expect(result.completed).toBe(true);
  return { outcomes, shownFps, local: recorder.finish(true).local };
}

/** The stats a device holds after a run: the recorder's `seen` merged in. */
function withLocal(stats: Record<FactKey, FactStat>, run: PlayedRun): Record<FactKey, FactStat> {
  const next = { ...stats };
  for (const [key, local] of Object.entries(run.local)) {
    next[key] = { ...(next[key] ?? newFactStat()), seen: local.seen };
  }
  return next;
}

const look = ENGLISH_BOOKS.look;
const cec = ENGLISH_BOOKS.cec;

describe('English run anti-repeat (E2)', () => {
  beforeEach(() => stubDom());
  afterEach(() => vi.unstubAllGlobals());

  it.each([1, 2, 3, 4, 5])(
    'LOOK 12 seed %i: each round records the shown fingerprint, none twice',
    async (seed) => {
      const run = await playRun(look, 12, seed, {});
      expect(run.outcomes).toHaveLength(look.roundsFor(12));
      expect(run.outcomes.map((o) => o.seenFingerprint)).toEqual(run.shownFps);
      expect(new Set(run.shownFps).size).toBe(run.shownFps.length);
    },
  );

  it('after a run the skill stats hold the shown fingerprints, newest last', async () => {
    const run = await playRun(look, 12, 1, {});
    const byKey = new Map<FactKey, number[]>();
    for (const o of run.outcomes) {
      byKey.set(o.factKey, [...(byKey.get(o.factKey) ?? []), o.seenFingerprint as number]);
    }
    for (const [key, fps] of byKey) expect(run.local[key]?.seen).toEqual(fps);
  });

  it('the next run avoids the questions the last run showed', async () => {
    const first = await playRun(cec, 1, 3, {});
    const second = await playRun(cec, 1, 3, withLocal({}, first));
    expect(second.shownFps.filter((fp) => first.shownFps.includes(fp))).toEqual([]);
  });
});

describe('English seen on stored learning data (E2, safety-critical)', () => {
  beforeEach(() => stubDom());
  afterEach(() => vi.unstubAllGlobals());

  it('leaves a math skill seen untouched and reads an English stat without seen as empty', async () => {
    const mathSeen = [11, 22, 33];
    const stats: Record<FactKey, FactStat> = {
      'sk:mul-tens-mental': { ...newFactStat(), attempts: 3, seen: mathSeen },
      // An old save: the English skill was played before E2 and has no seen.
      'sk:en-look-u1-pattern-questions': { ...newFactStat(), attempts: 4 },
    };
    const run = await playRun(look, 12, 2, stats);
    expect(run.local['sk:mul-tens-mental']).toBeUndefined();
    expect(stats['sk:mul-tens-mental']?.seen).toEqual(mathSeen);
    const english = run.local['sk:en-look-u1-pattern-questions']?.seen ?? [];
    expect(english.length).toBeGreaterThan(0);
    expect(english.every((fp) => Number.isInteger(fp) && fp >= 0)).toBe(true);
  });

  it('keeps at most 24 fingerprints per English skill over many runs', async () => {
    let stats: Record<FactKey, FactStat> = {};
    for (let seed = 1; seed <= 25; seed++)
      stats = withLocal(stats, await playRun(cec, 1, seed, stats));
    const lengths = Object.values(stats).map((s) => s.seen?.length ?? 0);
    expect(Math.max(...lengths)).toBe(RECENT_ITEMS_KEPT);
  });

  it('never puts English seen into a save code', async () => {
    const run = await playRun(look, 12, 4, {});
    const played = withLocal({}, run);
    const snapshot = (factStats: Record<FactKey, FactStat>) => ({
      profile: newProfile('p1'),
      factStats,
      levelProgress: {},
      wallet: { xp: 0, coins: 0, eCoins: 0 },
      ownedCosmetics: [],
      sessionCount: 1,
      gameMeta: { table: 0, combo: 0, started: true },
    });
    const withoutSeen = Object.fromEntries(
      Object.entries(played).map(([k, s]) => [k, { ...s, seen: undefined }]),
    );
    const audio = { sound: true, music: false };
    expect(Object.values(played).some((s) => (s.seen?.length ?? 0) > 0)).toBe(true);
    expect(encodeSaveCodeCurrent(snapshot(played), audio)).toBe(
      encodeSaveCodeCurrent(snapshot(withoutSeen), audio),
    );
  });
});

describe('English round avoids the previous run (phase 03)', () => {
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
