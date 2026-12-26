// The copy of a run being played comes and goes between two shots and carries ids made anew on
// every render: with it in the capture, two renders of the same build would differ.
import { describe, expect, it } from 'vitest';
import { RUNS_IN_HAND_STORAGE_KEY } from '../../src/ui/run-in-hand';
import { stableStorage, stableStorageWrites } from './capture-stable-profile-scopes.mjs';

const kept = JSON.stringify({ 'some-run': { delta: { batchId: 'some-run' } } });

describe('the run in hand in parity captures', () => {
  it('is left out of the storage of a shot, everything else stays', () => {
    expect(stableStorage({ [RUNS_IN_HAND_STORAGE_KEY]: kept, 'math3d.settings': '{}' })).toEqual({
      'math3d.settings': '{}',
    });
  });

  it('is left out of the written values, everything else stays in its order', () => {
    expect(
      stableStorageWrites([
        ['set', 'math3d.settings', '{}'],
        ['set', RUNS_IN_HAND_STORAGE_KEY, kept],
        ['set', RUNS_IN_HAND_STORAGE_KEY, '{}'],
        ['remove', 'math3d.settings'],
        ['clear'],
      ]),
    ).toEqual([['set', 'math3d.settings', '{}'], ['remove', 'math3d.settings'], ['clear']]);
  });
});
