// A round with the book loaded: the book's item comes first, and once the child has met it the
// round asks one of the game's own questions instead of the same book item again.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unitForSkill } from '../../english/content/units';
import { englishItemFingerprint } from '../../english/engine/english-item-fingerprint';
import { generateItem } from '../../english/engine/item-generators';
import type { EnglishItem } from '../../english/english-types';
import { createLastRunItems } from '../../learning/last-run-items';
import type { FactStat } from '../../learning/learning-types';
import { newFactStat } from '../../learning/leitner-box';
import { mulberry32 } from '../../learning/seeded-rng';
import { stubDom } from '../../levels/shared/level-controller-test-harness';
import type { LevelLearning } from '../../levels/shared/level-types';
import { playEnglishRound } from './english-run-round';
import { createEnglishRunSpeech } from './english-run-speech';
import { buildEnglishRunShell } from './english-run-widgets';
import type { EnglishSpeaker } from './english-speaker';

const SKILL = 'en-letters-a-d';
const unit = unitForSkill(SKILL);
const drawn = (seed: number): EnglishItem =>
  generateItem(SKILL, 'letter-pick', 1, unit, mulberry32(seed));
const book = drawn(11);
const BOOK = englishItemFingerprint(book);
/** Every question the game itself can ask in this slot, the book's one left out. */
const OWN = [
  ...new Set(Array.from({ length: 400 }, (_, seed) => englishItemFingerprint(drawn(seed)))),
].filter((fingerprint) => fingerprint !== BOOK);

/** Plays one round of a child who met `seen` before (oldest first), with one book item loaded. */
async function playRound(seen: number[]) {
  const shell = buildEnglishRunShell(document as unknown as Document, { onParentUnlock: () => {} });
  const speaker = {
    isAvailable: () => false,
    speak: async () => 'started',
    dispose: () => {},
  } as unknown as EnglishSpeaker;
  const stat: FactStat = { ...newFactStat(), seen };
  const usedPack = new Set<number>();
  let shown: EnglishItem | null = null;
  let remembered: number | undefined;
  const done = playEnglishRound({
    round: 0,
    total: 1,
    planner: { next: () => ({ skillId: SKILL, kind: 'letter-pick', source: 'own' }) },
    last: null,
    unit,
    bookId: 'cec',
    learning: {
      stats: () => ({ [`sk:${SKILL}`]: stat }),
      sessionNo: 1,
      planSession: () => [],
      record: (outcome: { seenFingerprint?: number }) => {
        remembered = outcome.seenFingerprint;
      },
      rng: mulberry32(1),
    } as unknown as LevelLearning,
    packItems: [book],
    packRefItems: [book],
    packGate: { stage: 1, itemStages: [1] },
    usedPack,
    shown: [],
    lastRun: createLastRunItems(null).begin('one round'),
    shell,
    speaker,
    speech: createEnglishRunSpeech(speaker, shell.say),
    aborted: () => false,
    setLive: (next) => {
      shown = next.item;
    },
  });
  await new Promise((resolve) => setTimeout(resolve, 0));
  shell.resolveNext();
  await done;
  return {
    shown: englishItemFingerprint(shown as unknown as EnglishItem),
    remembered,
    bookUsed: usedPack.has(0),
  };
}

describe('a round with the book loaded', () => {
  beforeEach(() => stubDom());
  afterEach(() => vi.unstubAllGlobals());

  it("plays the book's item to a child who has not met it", async () => {
    expect(await playRound([])).toEqual({ shown: BOOK, remembered: BOOK, bookUsed: true });
  });

  it("asks one of the game's own questions once the book's item was met", async () => {
    const { shown, remembered, bookUsed } = await playRound([BOOK]);
    expect(OWN).toContain(shown);
    expect(remembered).toBe(shown);
    expect(bookUsed).toBe(false);
  });

  it("asks the own question that is left before the book's item comes back", async () => {
    const [left, ...met] = OWN;
    expect((await playRound([BOOK, ...met])).shown).toBe(left);
  });

  it("comes back to the book's item when it was met longest ago", async () => {
    expect((await playRound([BOOK, ...OWN])).shown).toBe(BOOK);
  });
});
