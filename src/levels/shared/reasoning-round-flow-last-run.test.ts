// A level's reasoning round records its item into the stage's last-run list
// the moment the round opens, so a child who leaves mid-round still gets
// another item next time.
import { describe, expect, it, vi } from 'vitest';
import { skillKey } from '../../learning/fact-key';
import { createLastRunItems } from '../../learning/last-run-items';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { ReasoningRoundFlow } from './reasoning-round-flow';
import { levelSkillItem, type ReasoningRoundPlan } from './reasoning-round-slot';

const SCOPE = 'p1:level:market:2';

/** Plans rounds the way a stage does: one rng, one shown set. */
function stagePlanner(): (skillId: string) => ReasoningRoundPlan {
  const rng = mulberry32(5);
  const shown = new Set<number>();
  return (skillId) => ({
    skillId,
    tier: 1,
    factKey: skillKey(skillId),
    item: levelSkillItem(skillId, rng, 1, {}, shown),
  });
}

describe("ReasoningRoundFlow and the stage's last run", () => {
  it('records the item as shown when the round opens, before any answer', () => {
    const store = createLastRunItems(null);
    const plan = stagePlanner()('wp-times-then-add');
    const flow = new ReasoningRoundFlow(plan, () => 0, store.begin(SCOPE));
    expect(flow.done).toBe(false);
    expect(store.begin(SCOPE).previous).toEqual([itemFingerprint(plan.item)]);
  });

  it('keeps the rounds in the order they open; a round never opened is not kept', () => {
    const store = createLastRunItems(null);
    const run = store.begin(SCOPE);
    const plan = stagePlanner();
    const [a, b, never] = ['wp-times-then-add', 'pattern-skip-count', 'wp-times-compare'].map(plan);
    if (!a || !b || !never) throw new Error('three rounds planned');
    new ReasoningRoundFlow(b, () => 0, run).takeHint();
    new ReasoningRoundFlow(a, () => 0, run).takeHint();
    const previous = store.begin(SCOPE).previous;
    expect(previous).toEqual([itemFingerprint(b.item), itemFingerprint(a.item)]);
    expect(previous).not.toContain(itemFingerprint(never.item));
  });

  it('records once per round: hints and answers add nothing', () => {
    const record = vi.fn();
    const plan = stagePlanner()('wp-times-then-add');
    const flow = new ReasoningRoundFlow(plan, () => 0, { previous: [], record });
    flow.takeHint();
    flow.answer({ stepIndex: 0, correct: false, answer: -1 });
    flow.answer({ stepIndex: 0, correct: true, answer: 0 });
    expect(record.mock.calls).toEqual([[itemFingerprint(plan.item)]]);
  });
});
