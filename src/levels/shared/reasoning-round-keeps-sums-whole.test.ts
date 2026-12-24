// What a challenge round says about an answer names sums as well, so it holds them in one piece.
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemForSkill } from '../../practice/item-for-skill';
import { created, FakeElement, stubDom } from './level-controller-test-harness';
import { mountReasoningRound } from './reasoning-round-panel';

const REMARK = 'Bạn đặt tính lại 42 + 47, tính từ phải sang trái nhé.';
vi.mock('./wrong-answer-feedback', async (original) => ({
  ...(await original<object>()),
  wrongAnswerFeedback: () => REMARK,
}));

beforeEach(() => {
  created.length = 0;
  stubDom();
});
afterEach(() => vi.unstubAllGlobals());

it('a sum in the remark of a challenge round is one piece', () => {
  const item = itemForSkill('div-rem-floor', mulberry32(7), 1);
  mountReasoningRound({
    ui: new FakeElement(),
    signal: new AbortController().signal,
    audio: { tone: vi.fn(), hint: vi.fn(), correct: vi.fn() },
    announce: vi.fn(),
    plan: { skillId: 'div-rem-floor', tier: 1, factKey: 'sk:div-rem-floor', item },
    eyebrow: '',
    title: '',
    onRecorded: () => ({ xp: 0 }),
    nextLabel: '',
    onNext: vi.fn(),
  } as never);
  const { answer } = item.steps[0] as { answer: number };
  for (const key of `${answer + 1}✓`) created.find((e) => e.textContent === key)?.click();
  const remark = created.find((e) => e.className.startsWith('feedback'));
  expect(remark?.textContent).toBe(REMARK);
  expect(remark?.children.filter((c) => c.className === 'kit-expr')).toHaveLength(1);
});
