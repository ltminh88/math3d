// The workshop records each round into the stage's last-run list when the round
// shows: the first one as the run opens, each next one when the child moves on.
import { describe, expect, it, vi } from 'vitest';
import { createLastRunItems } from '../../learning/last-run-items';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { WorkshopRoundFlow } from './workshop-round-flow';
import { planWorkshopRounds } from './workshop-round-plan';

const SCOPE = 'p1:level:workshop:1';

describe("WorkshopRoundFlow and the stage's last run", () => {
  const roundsFor = () =>
    planWorkshopRounds(['meas-temperature-compare', 'meas-ml-calc'], {}, mulberry32(4));

  it('records the first round as the run opens and the next one when the child moves on', () => {
    const rounds = roundsFor();
    const fps = rounds.map((r) => itemFingerprint(r.item));
    const store = createLastRunItems(null);
    const flow = new WorkshopRoundFlow(rounds, () => 0, store.begin(SCOPE));
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 1));
    flow.finishRound();
    flow.next();
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 2));
  });

  it('a round the child has not reached is not kept: hints, answers and the finish add nothing', () => {
    const rounds = roundsFor();
    const fps = rounds.map((r) => itemFingerprint(r.item));
    const store = createLastRunItems(null);
    const flow = new WorkshopRoundFlow(rounds, () => 0, store.begin(SCOPE));
    flow.takeHint();
    flow.answer(false, 3);
    flow.finishRound();
    expect(flow.index).toBe(0);
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 1));
  });

  it('records each round once: hints and answers add nothing', () => {
    const rounds = roundsFor();
    const fps = rounds.map((r) => itemFingerprint(r.item));
    const record = vi.fn();
    const flow = new WorkshopRoundFlow(rounds, () => 0, { previous: [], record });
    flow.takeHint();
    flow.answer(true);
    flow.finishRound();
    flow.next();
    expect(record.mock.calls).toEqual([[fps[0]], [fps[1]]]);
  });
});
