// The market and numberfort controllers open each round's flow with the stage's
// last run: opening a round records its item there, once, as the round shows.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineStrings } from '../../i18n/i18n';
import { skillKey } from '../../learning/fact-key';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { itemForSkill } from '../../practice/item-for-skill';
import { MarketRoundController } from '../market/market-round-controller';
import { marketStrings } from '../market/market-strings';
import { NumberfortRoundController } from '../numberfort/numberfort-round-controller';
import { numberfortStrings } from '../numberfort/numberfort-strings';
import { created, FakeElement, fakeLevelContext, stubDom } from './level-controller-test-harness';
import type { LevelContext } from './level-types';
import type { ReasoningRoundPlan } from './reasoning-round-slot';

vi.mock('../../ui/dialog-scenes/dialog-scene-registry', () => ({ renderScene: () => null }));

function fakePanel() {
  return {
    showRound: vi.fn(),
    setFeedback: vi.fn(),
    offerHint: vi.fn(),
    clearHint: vi.fn(),
    showHint: vi.fn(),
    popReward: vi.fn(),
    setAnswered: vi.fn(),
    hint: new FakeElement(),
    sceneHost: new FakeElement(),
    cardHost: new FakeElement(),
  };
}

/** A stage-3 context whose last run is a spy. */
function contextWithLastRun(): { ctx: LevelContext; record: ReturnType<typeof vi.fn> } {
  const record = vi.fn();
  const base = fakeLevelContext(3);
  const learning = { ...base.learning, lastRun: { previous: [], record } };
  return { ctx: { ...base, learning } as LevelContext, record };
}

function planFor(skillId: string, seed: number): ReasoningRoundPlan {
  const item = itemForSkill(skillId, mulberry32(seed), 1);
  return { skillId, tier: item.tier, factKey: skillKey(skillId), item };
}

const hooks = { onRoundDone: () => {}, onLevelDone: () => {} };

describe("market and numberfort rounds and the stage's last run", () => {
  afterEach(() => {
    created.length = 0;
    vi.unstubAllGlobals();
  });

  it('market: opening the first round records its item once', () => {
    stubDom();
    const { ctx, record } = contextWithLastRun();
    const first = planFor('money-change-back', 7);
    const rounds = [first, planFor('money-recognize', 7)];
    const cs = marketStrings(defineStrings);
    new MarketRoundController(ctx, cs, rounds, fakePanel() as never, hooks).startRound();
    expect(record.mock.calls).toEqual([[itemFingerprint(first.item)]]);
  });

  it('numberfort: opening the first round records its item once', () => {
    stubDom();
    const { ctx, record } = contextWithLastRun();
    const first = planFor('add-4digit', 7);
    const rounds = [first, planFor('add-4digit', 8)];
    const cs = numberfortStrings(defineStrings);
    new NumberfortRoundController(ctx, cs, rounds, fakePanel() as never, hooks).startRound();
    expect(record.mock.calls).toEqual([[itemFingerprint(first.item)]]);
  });
});
