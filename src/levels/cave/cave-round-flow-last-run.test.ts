// The cave records each chamber into the stage's last-run list when the
// chamber shows: the first one as the run opens, each next one when the child
// moves on.
import { describe, expect, it, vi } from 'vitest';
import { createLastRunItems } from '../../learning/last-run-items';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { buildCaveChambers, CAVE_SKILLS } from './cave-chamber-formats';
import { CaveRoundFlow } from './cave-round-flow';

const SCOPE = 'p1:level:cave:1';

/** Ends the live chamber the slow way: three misses reveal each step. */
function revealChamber(flow: CaveRoundFlow): void {
  for (let i = 0; i < 100 && !flow.roundComplete; i++) flow.answer(-1);
}

describe("CaveRoundFlow and the stage's last run", () => {
  it('records the first chamber as the run opens and the next one when the child moves on', () => {
    const chambers = buildCaveChambers(CAVE_SKILLS.slice(0, 3), {}, mulberry32(6));
    const fps = chambers.map((c) => itemFingerprint(c.item));
    const store = createLastRunItems(null);
    const flow = new CaveRoundFlow(chambers, () => 0, store.begin(SCOPE));
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 1));
    revealChamber(flow);
    expect(flow.roundComplete).toBe(true);
    flow.next();
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 2));
  });

  it('a chamber the child has not reached is not kept', () => {
    const chambers = buildCaveChambers(CAVE_SKILLS.slice(0, 3), {}, mulberry32(6));
    const fps = chambers.map((c) => itemFingerprint(c.item));
    const store = createLastRunItems(null);
    const flow = new CaveRoundFlow(chambers, () => 0, store.begin(SCOPE));
    flow.next();
    expect(flow.index).toBe(0);
    expect(store.begin(SCOPE).previous).toEqual(fps.slice(0, 1));
  });

  it('records each chamber once: an early next(), hints and answers add nothing', () => {
    const chambers = buildCaveChambers(CAVE_SKILLS.slice(0, 3), {}, mulberry32(6));
    const fps = chambers.map((c) => itemFingerprint(c.item));
    const record = vi.fn();
    const flow = new CaveRoundFlow(chambers, () => 0, { previous: [], record });
    flow.next();
    flow.takeHint();
    revealChamber(flow);
    flow.next();
    expect(record.mock.calls).toEqual([[fps[0]], [fps[1]]]);
  });
});
