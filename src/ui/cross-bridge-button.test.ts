// The "Qua cầu" button shows only while the player stands on the west bank
// and the bridge is finished — the two facts the button needs to be useful.
import { describe, expect, it } from 'vitest';
import { BRIDGE_SEGMENTS } from '../config/world-constants';
import { shouldShowCrossBridge } from './cross-bridge-button';

describe('shouldShowCrossBridge', () => {
  it('shows on the west bank when the bridge is finished', () => {
    expect(shouldShowCrossBridge(0, BRIDGE_SEGMENTS)).toBe(true);
    expect(shouldShowCrossBridge(-12, BRIDGE_SEGMENTS)).toBe(true);
  });

  it('shows at the west-bank edge', () => {
    expect(shouldShowCrossBridge(3.7, BRIDGE_SEGMENTS)).toBe(true);
  });

  it('hides just past the west-bank edge (in the river band)', () => {
    expect(shouldShowCrossBridge(3.8, BRIDGE_SEGMENTS)).toBe(false);
  });

  it('hides on the bridge and on the east bank', () => {
    expect(shouldShowCrossBridge(7, BRIDGE_SEGMENTS)).toBe(false);
    expect(shouldShowCrossBridge(15, BRIDGE_SEGMENTS)).toBe(false);
  });

  it('hides on the west bank while the bridge is unfinished', () => {
    expect(shouldShowCrossBridge(0, 0)).toBe(false);
    expect(shouldShowCrossBridge(0, BRIDGE_SEGMENTS - 1)).toBe(false);
  });
});
