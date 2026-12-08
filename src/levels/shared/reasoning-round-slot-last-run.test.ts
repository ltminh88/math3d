// The stage's previous run: a level's skill item draws around the items the
// previous run of the same stage showed.
import { describe, expect, it } from 'vitest';
import { mulKey } from '../../learning/fact-key';
import { mulberry32 } from '../../learning/seeded-rng';
import { itemFingerprint } from '../../practice/item-fingerprint';
import { levelSkillItem, planReasoningRound } from './reasoning-round-slot';

const ID = 'wp-times-then-add';
const FACTS = [mulKey(3, 4), mulKey(3, 5), mulKey(4, 6)];

describe('levelSkillItem around the previous run', () => {
  it("an item the stage's previous run showed is not drawn again (same rng, empty seen)", () => {
    const first = levelSkillItem(ID, mulberry32(7), 1, {});
    const again = levelSkillItem(ID, mulberry32(7), 1, {}, new Set(), [itemFingerprint(first)]);
    expect(itemFingerprint(again)).not.toBe(itemFingerprint(first));
  });

  it("this stage's shown items stay avoided next to the previous run", () => {
    const rng = mulberry32(7);
    const shown = new Set<number>();
    const previous = [itemFingerprint(levelSkillItem(ID, mulberry32(7), 1, {}))];
    const a = levelSkillItem(ID, rng, 1, {}, shown, previous);
    const b = levelSkillItem(ID, rng, 1, {}, shown, previous);
    expect(previous).not.toContain(itemFingerprint(a));
    expect(previous).not.toContain(itemFingerprint(b));
    expect(itemFingerprint(b)).not.toBe(itemFingerprint(a));
  });

  it('an empty previous run is exactly the old draw (same item, same next rng value)', () => {
    const rngOld = mulberry32(11);
    const rngNew = mulberry32(11);
    const old = levelSkillItem(ID, rngOld, 2, {}, new Set());
    const now = levelSkillItem(ID, rngNew, 2, {}, new Set(), []);
    expect(itemFingerprint(now)).toBe(itemFingerprint(old));
    expect(rngNew()).toBe(rngOld());
  });
});

describe('planReasoningRound around the previous run', () => {
  /** The fingerprint of a forced round's item (stage 4: the round always plays). */
  const roundFp = (previous?: number[]): number => {
    const plan = planReasoningRound({
      stats: {},
      facts: FACTS,
      skills: [ID],
      rng: mulberry32(3),
      force: true,
      previous,
    });
    if (!plan) throw new Error('a forced round always plays');
    return itemFingerprint(plan.item);
  };

  it("the round's item is not the one the stage's previous run showed", () => {
    const fp = roundFp();
    expect(roundFp([fp])).not.toBe(fp);
  });

  it('no previous run: the same round as before', () => {
    expect(roundFp([])).toBe(roundFp());
  });
});
