// A workshop run draws around the previous run: the fence round and the
// instruments round must not come back as the plain plan dealt them.
import { describe, expect, it } from 'vitest';
import { skillKey } from '../../learning/fact-key';
import type { FactStat } from '../../learning/learning-types';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { must } from '../shared/level-controller-test-harness';
import { planWorkshopRounds } from './workshop-round-plan';

const stat = (box: number): FactStat =>
  ({ box, attempts: 3, correct: 2, totalMs: 9000, lastSeenSession: 1 }) as unknown as FactStat;

describe('planWorkshopRounds draws around the previous run', () => {
  it('the fence round avoids the plain fence item when it shares the floor', () => {
    // Only the fence fingerprint is passed as `previous`, so the floor stays
    // the plain floor: the fence line alone must make the round differ. The
    // boxes put both rounds at tier 2, where seed 4 deals a 10-by-4 floor:
    // its fence pool holds two forms (the plain one and the mixed-units one),
    // so the draw can actually pick the other one.
    const stats = {
      [skillKey('meas-area-rect')]: stat(3),
      [skillKey('meas-perimeter-rect')]: stat(3),
    };
    const skills = ['meas-area-rect', 'meas-perimeter-rect'];
    const plain = planWorkshopRounds(skills, stats, mulberry32(4));
    const fps = plain.map((r) => itemFingerprint(r.item));
    const drawn = planWorkshopRounds(skills, stats, mulberry32(4), [fps[1] as number]);
    expect(itemFingerprint(must(drawn[1], 'fence round').item)).not.toBe(fps[1]);
  });

  it('the instruments round avoids the plain instruments item', () => {
    const skills = ['meas-temperature-compare'];
    const plain = planWorkshopRounds(skills, {}, mulberry32(4));
    const fps = plain.map((r) => itemFingerprint(r.item));
    const drawn = planWorkshopRounds(skills, {}, mulberry32(4), fps);
    expect(itemFingerprint(must(drawn[0], 'instruments round').item)).not.toBe(fps[0]);
  });
});
