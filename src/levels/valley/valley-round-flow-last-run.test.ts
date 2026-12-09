// The valley records each round into the stage's last-run list when the round
// shows: the first one as the run opens, each next one when the child moves on.
import { describe, expect, it, vi } from 'vitest';
import { createLastRunItems } from '../../learning/last-run-items';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { buildValleyRounds, ValleyRoundFlow } from './valley-round-flow';

const SCOPE = 'p1:level:valley:1';

describe("ValleyRoundFlow and the stage's last run", () => {
  const roundsFor = () =>
    buildValleyRounds(
      [
        { skillId: 'geo-midpoint', tier: 1 },
        { skillId: 'geo-circle-parts', tier: 1 },
      ],
      mulberry32(4),
    );

  it('records the first round as the run opens and the next one when the child moves on', () => {
    const rounds = roundsFor();
    const fps = rounds.map((r) => itemFingerprint(r.item));
    const store = createLastRunItems(null);
    const flow = new ValleyRoundFlow(rounds, () => 0, store.begin(SCOPE));
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 1));
    flow.completeSteps();
    flow.next();
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 2));
  });

  it('a round the child has not reached is not kept', () => {
    const rounds = roundsFor();
    const fps = rounds.map((r) => itemFingerprint(r.item));
    const store = createLastRunItems(null);
    const flow = new ValleyRoundFlow(rounds, () => 0, store.begin(SCOPE));
    flow.next();
    expect(flow.index).toBe(0);
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 1));
  });

  it('records each round once: an early next(), hints and answers add nothing', () => {
    const rounds = roundsFor();
    const fps = rounds.map((r) => itemFingerprint(r.item));
    const record = vi.fn();
    const flow = new ValleyRoundFlow(rounds, () => 0, { previous: [], record });
    flow.next();
    flow.takeHint();
    flow.completeSteps();
    flow.next();
    expect(record.mock.calls).toEqual([[fps[0]], [fps[1]]]);
  });
});
