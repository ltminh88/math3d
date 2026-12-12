// Seed-equal guard (Math plan Phase 8): the table-fact skills are new ids in new
// files, so every existing arithmetic skill must draw exactly the same items as
// before. Each skill's items for tiers 1–3 and seeds 0–99 are hashed; the pins were
// measured on the phase-6 branch before Phase 8. A later phase that adds a form to
// a skill changes its pin in the same commit, on purpose.
// Re-pinned in Math plan Phase 9: the six 3–5-digit mul/div skills (missing-digit form; the form draw shifts T1 too).
// Re-pinned in Math plan Phase 12: add-4digit, sub-4digit (mental-round uses round hundreds at T2+).
// Re-pinned in M8: the eleven large mul/div skills (a second shape one draw in three).
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import type { SkillTier } from '../learning/skill-tiers';
import { ARITHMETIC_SKILLS, arithmeticItemForSkill } from './arithmetic-item-for-skill';

function digest(skillId: string): string {
  let h = 0x811c9dc5;
  for (const tier of [1, 2, 3] as SkillTier[])
    for (let seed = 0; seed < 100; seed++) {
      const text = JSON.stringify(arithmeticItemForSkill(skillId, mulberry32(seed), tier));
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    }
  return (h >>> 0).toString(16).padStart(8, '0');
}

const PINS: Readonly<Record<string, string>> = {
  'add-sub-mental-round': '1318911c', // M7: second shape (pickForm draw)
  'add-sub-1000': '1230bdbe',
  'add-sub-1000-wp': 'c4f913f4', // owner-range table: owner follows the largest number
  'add-sub-1000-chain': '0d783cfa', // M7: second shape (pickForm draw)
  'add-4digit': 'ff839944',
  'sub-4digit': '920b9ee1',
  'add-sub-10000-wp': '59f28b63', // owner-range table: owner follows the largest number
  'add-5digit': '4c5c166d',
  'sub-5digit': 'fbd71b40',
  'add-sub-100000-wp': '70799753', // owner-range table: owner follows the largest number
  'add-sub-find-error': '5610e557',
  'add-missing-digit': '64a72bc7', // M7: second shape (pickForm draw)
  'mul-2d-1d': 'a818c2f3',
  'mul-tens-mental': '42225283',
  'mul-2d-1d-wp': 'be95ff5b', // R336: class drops 'i:pen' (not in ALL_NOUNS)
  'div-2d-1d': '317b7d06',
  'div-2d-1d-remainder': '911933a5',
  'div-tens-mental': 'f1322ec2',
  'div-2d-1d-wp': 'd1848c17',
  'mul-3d-1d': 'a43569da',
  'mul-hundreds-mental': '6a66437f',
  'mul-3d-1d-wp': '763bc317',
  'div-3d-1d': '1750b3fd',
  'div-3d-1d-remainder': 'bcc231dd',
  'div-hundreds-mental': '85acdd60',
  'div-reduce-times': '01ebaf3d',
  'mul-div-find-error': '077c8a03',
  'mul-4d-1d': 'f31216c3',
  'mul-thousands-mental': '5736ae37',
  'div-4d-1d': '33b7b27e',
  'div-4d-1d-remainder': '90df8b71',
  'div-thousands-mental': '6024fd14',
  'mul-5d-1d': 'c56d74ed',
  'div-5d-1d': '69d91561',
  'div-5d-1d-remainder': 'f6ff72e2',
  'mul-div-large-wp': '178b6e04',
  'mul-chain-operators': 'e7a2f7d9', // M7: second shape (pickForm draw)
  'add-sub-bug-choice': 'e91ec232',
  'add-sub-true-false': '2f3eb1e9',
  'add-sub-compare-estimate': 'dd0b3a19',
  'add-sub-number-line': 'bef9135d', // M7: second shape (pickForm draw)
  'add-sub-bar-model-wp': '5c508533', // owner-range table: name/noun drawn before branch, collective re-picks
  'add-sub-column': '76ffd1db',
  'add-sub-match': 'bef8c83b', // M7: second shape (pickForm draw)
  'add-sub-10000-bug-choice': '8b13129b',
  'add-sub-100000-bug-choice': 'e1e78f03',
};

const NEW_IN_PHASE_8 = ['mul-div-zero-one', 'table-facts-compare'];

describe('arithmetic seed-equal', () => {
  it('pins every arithmetic skill except the Phase 8 ones', () => {
    expect(Object.keys(PINS).sort()).toEqual(
      ARITHMETIC_SKILLS.filter((id) => !NEW_IN_PHASE_8.includes(id)).sort(),
    );
  });

  for (const skillId of Object.keys(PINS))
    it(`${skillId}: same seed, same items`, () => {
      expect(digest(skillId)).toBe(PINS[skillId]);
    });
});
