// The "Qua cầu" target shows only when every condition holds: finished bridge,
// near one of the two bridge mouths, normal play, no other invitation, touch.
import { describe, expect, it } from 'vitest';
import { BRIDGE_SEGMENTS } from '../config/world-constants';
import { CROSS_BRIDGE_RADIUS } from '../world/cross-bridge-walk';
import { type CrossBridgeVisibility, shouldShowCrossBridge } from './cross-bridge-button';

function input(over: Partial<CrossBridgeVisibility> = {}): CrossBridgeVisibility {
  return {
    playerX: 3,
    playerZ: 0,
    bridgeCount: BRIDGE_SEGMENTS,
    hasOtherInvitation: false,
    paused: false,
    dialogOpen: false,
    inLevel: false,
    isTouch: true,
    ...over,
  };
}

describe('shouldShowCrossBridge', () => {
  it('shows near the west mouth when the bridge is finished', () => {
    expect(shouldShowCrossBridge(input())).toBe(true);
    expect(shouldShowCrossBridge(input({ playerX: 3, playerZ: 5 }))).toBe(true);
  });

  it('shows near the east mouth when the bridge is finished', () => {
    expect(shouldShowCrossBridge(input({ playerX: 11, playerZ: 0 }))).toBe(true);
    expect(shouldShowCrossBridge(input({ playerX: 11, playerZ: -5 }))).toBe(true);
  });

  it('hides at the spawn (-6, 6): too far from either mouth', () => {
    expect(shouldShowCrossBridge(input({ playerX: -6, playerZ: 6 }))).toBe(false);
  });

  it('hides at exactly the radius (strictly closer than 8)', () => {
    expect(shouldShowCrossBridge(input({ playerX: 3, playerZ: CROSS_BRIDGE_RADIUS }))).toBe(false);
    expect(shouldShowCrossBridge(input({ playerX: 3, playerZ: CROSS_BRIDGE_RADIUS - 0.1 }))).toBe(
      true,
    );
  });

  it('hides while the bridge is unfinished', () => {
    expect(shouldShowCrossBridge(input({ bridgeCount: 0 }))).toBe(false);
    expect(shouldShowCrossBridge(input({ bridgeCount: BRIDGE_SEGMENTS - 1 }))).toBe(false);
  });

  it('hides when another invitation is showing', () => {
    expect(shouldShowCrossBridge(input({ hasOtherInvitation: true }))).toBe(false);
  });

  it('hides when paused, when a dialog is open, and when in a level', () => {
    expect(shouldShowCrossBridge(input({ paused: true }))).toBe(false);
    expect(shouldShowCrossBridge(input({ dialogOpen: true }))).toBe(false);
    expect(shouldShowCrossBridge(input({ inLevel: true }))).toBe(false);
  });

  it('hides on a non-touch screen', () => {
    expect(shouldShowCrossBridge(input({ isTouch: false }))).toBe(false);
  });

  it('hides on the bridge deck and over the water, between the two banks', () => {
    expect(shouldShowCrossBridge(input({ playerX: 7, playerZ: 0 }))).toBe(false);
    expect(shouldShowCrossBridge(input({ playerX: 5, playerZ: 0 }))).toBe(false);
    expect(shouldShowCrossBridge(input({ playerX: 9, playerZ: 0 }))).toBe(false);
  });

  it('shows up to the edge of each bank and not one step past it', () => {
    expect(shouldShowCrossBridge(input({ playerX: 3.7, playerZ: 0 }))).toBe(true);
    expect(shouldShowCrossBridge(input({ playerX: 3.8, playerZ: 0 }))).toBe(false);
    expect(shouldShowCrossBridge(input({ playerX: 10.3, playerZ: 0 }))).toBe(true);
    expect(shouldShowCrossBridge(input({ playerX: 10.2, playerZ: 0 }))).toBe(false);
  });
});
