import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from 'vitest';
import { WORD_BANK_E_H } from '../../english/content/word-bank-e-h';
import { ENGLISH_BOOKS, type EnglishBook } from '../../english/english-books';
import type { EnglishItemKind, EnglishUnit } from '../../english/english-types';
import { rewardPolicyFor } from '../../learning/reward-policy';
import type { QuestionOutcome } from '../../learning/session-recorder';
import { FakeElement, stubDom } from '../../levels/shared/level-controller-test-harness';
import type { LevelLearning } from '../../levels/shared/level-types';
import type { LearnerKind } from '../../store/save-schema';
import { type EnglishRunResult, getEnglishRunLive, startEnglishRun } from './english-run';

const learner = vi.hoisted(() => ({ kind: 'grade3' as LearnerKind }));
vi.mock('../active-learner', () => ({ activeLearner: () => learner.kind }));

const lettersBook = (): EnglishBook => {
  const cec = ENGLISH_BOOKS.cec;
  const unit: EnglishUnit = {
    id: 'unit-9',
    stage: 9,
    title: 'E–H+',
    skillIds: ['en-letters-e-h'],
    words: WORD_BANK_E_H,
    items: [],
    rounds: 10,
  };
  return {
    ...cec,
    roundsFor: (stage) => (stage === 9 ? 10 : cec.roundsFor(stage)),
    unitForStage: (stage) => (stage === 9 ? unit : cec.unitForStage(stage)),
  };
};

const fakeLearning = (record: Mock): LevelLearning =>
  ({
    stats: () => ({}),
    sessionNo: 2,
    planSession: () => [],
    record,
    rng: () => 0.5,
  }) as unknown as LevelLearning;

async function playAndCollect(
  book: EnglishBook = lettersBook(),
  stage = 9,
): Promise<{
  kinds: EnglishItemKind[];
  outcomes: QuestionOutcome[];
  result: EnglishRunResult;
}> {
  const record = vi.fn();
  const ui = new FakeElement();
  const run: Promise<EnglishRunResult> = startEnglishRun({
    book,
    stage,
    ui: ui as unknown as HTMLElement,
    learning: fakeLearning(record),
  });
  const root = ui.children[0] as FakeElement;
  const next = (root.children[3] as FakeElement).children[1] as FakeElement;
  const kinds: EnglishItemKind[] = [];
  for (let i = 0; i < book.roundsFor(stage); i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    const item = getEnglishRunLive().item;
    if (item) kinds.push(item.kind);
    next.click();
  }
  const result = await run;
  return { kinds, outcomes: record.mock.calls.map((c) => c[0] as QuestionOutcome), result };
}

describe('English island round reward policy', () => {
  beforeEach(() => stubDom());
  afterEach(() => vi.unstubAllGlobals());

  it.each(['grade3', 'grade1'] as const)('%s: every round carries its policy', async (kind) => {
    learner.kind = kind;
    const { kinds, outcomes } = await playAndCollect();
    expect(outcomes).toHaveLength(10);
    expect(kinds).toHaveLength(10);
    const policies = outcomes.map((o) => o.rewardPolicy);
    expect(policies).toEqual(kinds.map((k) => rewardPolicyFor(kind, k, 'cec')));
    if (kind === 'grade3') expect(policies).toContain('praise-only');
    else expect(policies.every((p) => p === 'full')).toBe(true);
  });

  it('the celebration card hears whether every round was praise-only', async () => {
    learner.kind = 'grade3';
    const grade3 = await playAndCollect();
    expect(grade3.outcomes.every((o) => o.rewardPolicy === 'praise-only')).toBe(true);
    expect(grade3.result.bonusPolicy).toBe('praise-only');
    learner.kind = 'grade1';
    expect((await playAndCollect()).result.bonusPolicy).toBeUndefined();
  });

  it('grade3 on CEC: every word round pays half', async () => {
    learner.kind = 'grade3';
    const { kinds, outcomes, result } = await playAndCollect(ENGLISH_BOOKS.cec, 1);
    const policies = outcomes.map((o) => o.rewardPolicy);
    expect(policies).toContain('half');
    expect(policies).toEqual(kinds.map((k) => rewardPolicyFor('grade3', k, 'cec')));
    expect(result.bonusPolicy).toBe('half');
  });

  it('grade3 on LOOK: word rounds pay in full', async () => {
    learner.kind = 'grade3';
    const { kinds, outcomes, result } = await playAndCollect(ENGLISH_BOOKS.look, 1);
    const policies = outcomes.map((o) => o.rewardPolicy);
    expect(policies).toContain('full');
    expect(policies).not.toContain('half');
    expect(policies).toEqual(kinds.map((k) => rewardPolicyFor('grade3', k, 'look')));
    expect(result.bonusPolicy).toBeUndefined();
  });

  it('grade1 on CEC: every word round pays in full', async () => {
    learner.kind = 'grade1';
    const { outcomes } = await playAndCollect(ENGLISH_BOOKS.cec, 1);
    expect(outcomes.every((o) => o.rewardPolicy === 'full')).toBe(true);
  });
});
