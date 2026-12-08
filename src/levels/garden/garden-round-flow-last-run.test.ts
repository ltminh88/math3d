// The garden records each round into the stage's last-run list when the round
// shows: the first one as the run opens, each next one when the child moves on.
import { describe, expect, it, vi } from 'vitest';
import { createLastRunItems } from '../../learning/last-run-items';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { GardenRoundFlow } from './garden-round-flow';
import { planGardenRounds } from './garden-round-plan';

const SCOPE = 'p1:level:garden:1';

/** Ends the live round the slow way: three misses reveal each step. */
function revealRound(flow: GardenRoundFlow): void {
  for (let i = 0; i < 100 && !flow.roundComplete; i++) flow.submit(-1);
}

describe("GardenRoundFlow and the stage's last run", () => {
  it('records the first round as the run opens and the next one when the child moves on', () => {
    const rounds = planGardenRounds([], {}, mulberry32(4), 3);
    const fps = rounds.map((r) => itemFingerprint(r.item));
    const store = createLastRunItems(null);
    const flow = new GardenRoundFlow(rounds, () => 0, store.begin(SCOPE));
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 1));
    revealRound(flow);
    expect(flow.roundComplete).toBe(true);
    flow.next();
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 2));
  });

  it('a round the child has not reached is not kept', () => {
    const rounds = planGardenRounds([], {}, mulberry32(4), 3);
    const fps = rounds.map((r) => itemFingerprint(r.item));
    const store = createLastRunItems(null);
    const flow = new GardenRoundFlow(rounds, () => 0, store.begin(SCOPE));
    flow.next();
    expect(flow.index).toBe(0);
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 1));
  });

  it('records each round once: an early next(), hints and answers add nothing', () => {
    const rounds = planGardenRounds([], {}, mulberry32(4), 3);
    const fps = rounds.map((r) => itemFingerprint(r.item));
    const record = vi.fn();
    const flow = new GardenRoundFlow(rounds, () => 0, { previous: [], record });
    flow.next();
    flow.takeHint();
    revealRound(flow);
    flow.next();
    expect(record.mock.calls).toEqual([[fps[0]], [fps[1]]]);
  });
});
