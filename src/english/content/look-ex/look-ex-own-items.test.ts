import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../../learning/seeded-rng';
import { buildLookExOwnItem } from '../../engine/look-ex-own-item';
import { LOOK_EX_OWN_ITEMS } from './look-ex-own-items';

describe('extra-book own-written items, every block', () => {
  it('builds every entry in the merged list', () => {
    expect(LOOK_EX_OWN_ITEMS.length).toBeGreaterThan(0);
    for (const entry of LOOK_EX_OWN_ITEMS) {
      const item = buildLookExOwnItem(entry, 1, mulberry32(1));
      expect(item.kind, `stage ${entry.stage} ${entry.kind}`).toBe(entry.kind);
      expect(item.skillId, `stage ${entry.stage} ${entry.kind}`).toBe(entry.skillId);
    }
  });
});
