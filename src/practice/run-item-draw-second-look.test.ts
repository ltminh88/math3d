// The second, longer look of a run's skill draw never ends worse than the
// first: an item of the previous run beats one this run already showed.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../learning/seeded-rng';
import { drawFreshItem } from './fresh-item-draw';
import { itemFingerprint } from './item-fingerprint';
import { itemForSkill } from './item-for-skill';
import type { PracticeItem } from './practice-scene';
import { drawRunItem } from './run-item-draw';

vi.mock('./fresh-item-draw', () => ({ drawFreshItem: vi.fn() }));

const draw = vi.mocked(drawFreshItem);

/** Two money-recognize items with different fingerprints. */
function twoItems(): [PracticeItem, PracticeItem] {
  const rng = mulberry32(20261208);
  const first = itemForSkill('money-recognize', rng, 1);
  for (let i = 0; i < 200; i++) {
    const other = itemForSkill('money-recognize', rng, 1);
    if (itemFingerprint(other) !== itemFingerprint(first)) return [first, other];
  }
  throw new Error('money-recognize drew a single item 200 times');
}

describe('drawRunItem second look', () => {
  beforeEach(() => draw.mockReset());

  it('keeps the first look when the second only finds an item of this run', () => {
    const [fromPrevious, fromThisRun] = twoItems();
    draw.mockReturnValueOnce(fromPrevious).mockReturnValueOnce(fromThisRun);
    const item = drawRunItem(
      'money-recognize',
      mulberry32(1),
      1,
      [],
      [itemFingerprint(fromPrevious)],
      [itemFingerprint(fromThisRun)],
    );
    expect(draw).toHaveBeenCalledTimes(2);
    expect(item).toBe(fromPrevious);
  });

  it('takes the second look when it is at least as old as the first', () => {
    const [fromThisRun, fromPrevious] = twoItems();
    draw.mockReturnValueOnce(fromThisRun).mockReturnValueOnce(fromPrevious);
    const item = drawRunItem(
      'money-recognize',
      mulberry32(1),
      1,
      [],
      [itemFingerprint(fromPrevious)],
      [itemFingerprint(fromThisRun)],
    );
    expect(item).toBe(fromPrevious);
  });
});
